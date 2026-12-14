"""Bundle the River Room operations prototype into a directly openable HTML file."""

from base64 import b64encode
from pathlib import Path
import json
import mimetypes
import re

SOURCE = Path(__file__).resolve().parent
ASSETS = SOURCE.parent / "assets"
TARGET = SOURCE / "prototype.html"
STYLESHEET = re.compile(r'<link rel="stylesheet" href="([^"]+)">')
SCRIPT = re.compile(r'<script src="([^"]+)"></script>')
ASSET_URL = re.compile(r'\.\./assets/([\w.-]+)')
SEED_ASSET = re.compile(r"asset\('([\w.-]+)'\)")


def data_url(name):
    mime_type, _ = mimetypes.guess_type(name)
    content = b64encode((ASSETS / name).read_bytes()).decode("ascii")
    return f"data:{mime_type};base64,{content}"


def inline_css(match):
    source = (SOURCE / match[1]).read_text()
    source = ASSET_URL.sub(lambda asset: data_url(asset[1]), source)
    return f"<style>\n{source}\n</style>"


def inline_script(match):
    source = (SOURCE / match[1]).read_text()
    if match[1] == "seed.js":
        assets = {name: data_url(name) for name in SEED_ASSET.findall(source)}
        original = "const asset = (name) => '../assets/' + name;"
        if original not in source or not assets:
            raise ValueError("Seed asset declaration is missing")
        source = source.replace(original, "const asset = (name) => mediaFiles[name];")
        source = source.replace("  const asset", "  const mediaFiles = " + json.dumps(assets) + ";\n  const asset", 1)
    source = re.sub(r"</script", r"<\\/script", source, flags=re.IGNORECASE)
    return f"<script>\n{source}\n</script>"


def build():
    page = (SOURCE / "index.html").read_text()
    page = STYLESHEET.sub(inline_css, page)
    page = SCRIPT.sub(inline_script, page)
    license_text = (ASSETS / "barlow-ofl.txt").read_text().replace("--", "—")
    license_text = "\n".join(line.rstrip() for line in license_text.split("\n"))
    page = page.replace("</body>", f"<!-- Bundled Barlow Semi Condensed font\n{license_text}\n-->\n</body>")
    temporary = TARGET.with_suffix(".html.new")
    temporary.write_text(page, encoding="utf-8")
    temporary.replace(TARGET)
    print(TARGET)


if __name__ == "__main__":
    build()
