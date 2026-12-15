import base64
from pathlib import Path
import re

page = Path("index.html").read_text()
css = Path("styles.css").read_text()
names = ("recorded-content.js", "ui-translations.js", "recorded-translations.js", "event-panels.js", "player-awards.js", "club-slides.js", "app.js", "notification-center.js")
scripts = [Path(name).read_text() for name in names]

def asset_url(name, mime_type):
    encoded = base64.b64encode(Path("assets", name).read_bytes()).decode()
    return f"data:{mime_type};base64," + encoded

asset_types = {"webp": "image/webp", "woff2": "font/woff2"}
css_images = re.findall(r"assets/[\w-]+\.webp", css)
css = re.sub(
    r"assets/([\w-]+\.(webp|woff2))",
    lambda match: asset_url(match.group(1), asset_types[match.group(2)]),
    css,
)
images = set(re.findall(r"image: '([\w-]+\.webp)'", scripts[0]))
images.update({name.replace('.webp', '-thumb.webp') for name in images if name.startswith('news-')})
image_count = len(css_images) + len(images)
lookups = ',\n'.join(f'  "{name}": "{asset_url(name, "image/webp")}"' for name in sorted(images))
app = names.index('app.js')
scripts[app] = scripts[app].replace('return `assets/${escapeHtml(filename)}`;', 'return embeddedImageUrls[filename];')
scripts[app] = f"const embeddedImageUrls = {{\n{lookups}\n}};\n" + scripts[app]
font_notices = []
for name in ("barlow-ofl.txt", "noto-sans-ofl.txt"):
    notice = Path("assets", name).read_text(encoding="utf-8").strip()
    assert "-->" not in notice
    font_notices.append(f"<!--\n{notice}\n-->\n")
page = page.replace('<link rel="stylesheet" href="styles.css">', ''.join(font_notices) + '<style>\n' + css + '</style>')
for stylesheet in ('club-slides.css', 'notification-center.css', 'player-awards.css'):
    page = page.replace(f'<link rel="stylesheet" href="{stylesheet}">', '<style>\n' + Path(stylesheet).read_text() + '</style>')
for name, source in zip(names, scripts):
    page = page.replace(f'  <script defer src="{name}"></script>\n', '')
    page = page.replace('</body>', '<script>\n' + source + '\n</script>\n</body>')
assert 'src="assets/' not in page and 'url("assets/' not in page and 'href="styles.css"' not in page
assert 'return embeddedImageUrls[filename];' in page
assert page.count('data:image/webp;base64,') == image_count
assert page.count('data:font/woff2;base64,') == 4
output = Path("prototype.html.new")
output.write_text(page)
output.replace('prototype.html')
print(f'prototype.html · {len(page.encode())} bytes · {image_count} embedded WebP · 4 embedded WOFF2')
