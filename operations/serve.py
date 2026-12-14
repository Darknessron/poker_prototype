"""Serve the operations preview and share cover slides on explicitly bound addresses."""

import argparse
import base64
from contextlib import ExitStack
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import re
from socket import AF_INET6
from threading import Lock, Thread
from urllib.parse import urlsplit

from build_preview import TARGET, build


SLIDES = "/club-slides.json"
MAX_IMAGE = 2 * 1024 * 1024
MAX_REQUEST = 32 * 1024 * 1024
IMAGE_TYPES = {"data:image/" + mime + ";base64" for mime in ("png", "jpeg", "webp", "avif")}
CLUBS = {"studio", "river"}
LANGUAGES = ("zh-Hant", "zh-Hans", "en")
CAPTIONS = ("coverTitle", "coverMeta", "imageAlt")
INTERNAL = re.compile(
    r"#(?:club/[\w-]+(?:/(?:news|events|cash|history|info))?"
    r"|event/[\w-]+(?:/(?:overview|players|participation|standings|format))?)", re.ASCII
)


def normalized_caption(value):
    if isinstance(value, str):
        return value
    if isinstance(value, dict) and all(isinstance(value.get(lang, ""), str) for lang in LANGUAGES):
        return {lang: value.get(lang, "") for lang in LANGUAGES}
    raise ValueError("Invalid slide caption.")


def valid_href(href):
    if href == "" or INTERNAL.fullmatch(href):
        return True
    if not re.match(r"https?://[^/]", href, re.I) or re.search(r"[\s\\\x00-\x1f\x7f]", href):
        return False
    parsed = urlsplit(href)
    return bool(parsed.hostname and parsed.username is None and parsed.password is None
                and (parsed.port is None or 0 <= parsed.port <= 65535))


def normalized_slide(slide):
    if not isinstance(slide, dict):
        raise ValueError("Invalid slide.")
    cover, href, featured = slide.get("cover"), slide.get("href", ""), slide.get("featured", False)
    prefix, _, encoded = cover.partition(",") if isinstance(cover, str) else ("", "", "")
    if prefix not in IMAGE_TYPES or len(encoded) > ((MAX_IMAGE + 2) // 3) * 4:
        raise ValueError("Invalid cover image.")
    if not 0 < len(base64.b64decode(encoded, validate=True)) <= MAX_IMAGE:
        raise ValueError("Invalid cover image.")
    if not isinstance(href, str) or not valid_href(href) or not isinstance(featured, bool):
        raise ValueError("Invalid slide link or featured flag.")
    return {"cover": cover, "href": href, "featured": featured,
            **{key: normalized_caption(slide.get(key, "")) for key in CAPTIONS}}


class PreviewHandler(BaseHTTPRequestHandler):
    slides = {}
    slides_lock = Lock()
    timeout = 15

    def send_payload(self, status, body, content_type, *, include_body=True, origin=None):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        if content_type == "application/json":
            self.send_header("Vary", "Origin")
            if origin:
                self.send_header("Access-Control-Allow-Origin", origin)
        else:
            self.send_header("X-River-Slides", "1")
        self.end_headers()
        if include_body:
            self.wfile.write(body)

    def send_json(self, status, value, origin=None):
        self.send_payload(status, json.dumps(value).encode(), "application/json", origin=origin)

    def do_HEAD(self):
        self.send_preview(include_body=False)

    def do_GET(self):
        if self.path.partition("?")[0] != SLIDES:
            self.send_preview()
            return
        origin = self.headers.get("Origin")
        host = self.headers.get("Host", "")
        if origin and origin != "http://" + host:
            try:
                hostname = urlsplit("http://" + host).hostname or ""
            except ValueError:
                hostname = ""
            player_host = "[" + hostname + "]" if ":" in hostname else hostname
            if not hostname or origin != "http://" + player_host + ":8000":
                self.send_json(403, {"ok": False})
                return
        with self.slides_lock:
            snapshot = dict(self.slides)
        self.send_json(200, snapshot, origin)

    def do_POST(self):
        if self.path.partition("?")[0] != SLIDES:
            self.send_error(404)
            return
        host = self.headers.get("Host")
        if not host or self.headers.get("Origin") != "http://" + host:
            self.send_json(403, {"ok": False})
            return
        if self.headers.get_content_type() != "application/json":
            self.send_json(415, {"ok": False})
            return
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if size > MAX_REQUEST:
                self.send_json(413, {"ok": False})
                return
            if size <= 0:
                raise ValueError("Empty request.")
            payload = json.loads(self.rfile.read(size))
            if not isinstance(payload, dict):
                raise ValueError("Invalid request.")
            if set(payload) == {"reset"} and payload["reset"] is True:
                with self.slides_lock:
                    self.slides.clear()
            else:
                club_id, slides = payload.get("id"), payload.get("slides")
                if not isinstance(club_id, str) or club_id not in CLUBS or not isinstance(slides, list):
                    raise ValueError("Invalid club or slides.")
                published = [normalized_slide(slide) for slide in slides]
                with self.slides_lock:
                    self.slides[club_id] = published
        except (ValueError, TimeoutError, RecursionError):
            self.send_json(400, {"ok": False})
            return
        self.send_json(200, {"ok": True})

    def send_preview(self, include_body=True):
        path = self.path.partition("?")[0]
        if path == "/favicon.ico":
            self.send_response(204)
            self.end_headers()
        elif path in ("/", "/index.html"):
            self.send_payload(200, TARGET.read_bytes(), "text/html; charset=utf-8", include_body=include_body)
        else:
            self.send_error(404)


class IPv6Server(ThreadingHTTPServer):
    address_family = AF_INET6


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8888)
    parser.add_argument("--bind", action="append", help="Bind address; repeat for more than one (default: 127.0.0.1).")
    args = parser.parse_args()
    build()
    with ExitStack() as stack:
        servers = []
        port = args.port
        for address in dict.fromkeys(args.bind or ["127.0.0.1"]):
            server_type = IPv6Server if ":" in address else ThreadingHTTPServer
            server = stack.enter_context(server_type((address, port), PreviewHandler))
            servers.append(server)
            port = server.server_port
            display = "localhost" if address == "127.0.0.1" else "[" + address + "]" if ":" in address else address
            print(f"River Room  http://{display}:{port}/", flush=True)
        for server in servers[1:]:
            Thread(target=server.serve_forever, daemon=True).start()
        try:
            servers[0].serve_forever()
        except KeyboardInterrupt:
            pass
        finally:
            for server in servers[1:]:
                server.shutdown()
