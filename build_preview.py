import base64
from pathlib import Path
import re

page = Path("index.html").read_text()
names = ("recorded-content.js", "ui-translations.js", "recorded-translations.js", "event-panels.js", "player-awards.js", "club-slides.js", "chip-ledger.js", "app.js", "notification-center.js", "player-wallet.js")
scripts = [Path(name).read_text() for name in names]

def asset_url(name, mime_type):
    encoded = base64.b64encode(Path("assets", name).read_bytes()).decode()
    return f"data:{mime_type};base64," + encoded

images = set(re.findall(r"image: '([\w-]+\.webp)'", scripts[0]))
images.update({name.replace('.webp', '-thumb.webp') for name in images if name.startswith('news-')})
image_count = len(images)
lookups = ',\n'.join(f'  "{name}": "{asset_url(name, "image/webp")}"' for name in sorted(images))
app = names.index('app.js')
scripts[app] = scripts[app].replace('return `assets/${escapeHtml(filename)}`;', 'return embeddedImageUrls[filename];')
scripts[app] = f"const embeddedImageUrls = {{\n{lookups}\n}};\n" + scripts[app]
# Use the same stylesheet order as the editable player. All icons are inline SVG.
def inline_style(match):
    return '<style>\n' + Path(match[1]).read_text() + '</style>'

page = re.sub(r'<link rel="stylesheet" href="([\w-]+\.css)">', inline_style, page)
for name, source in zip(names, scripts):
    page = page.replace(f'  <script defer src="{name}"></script>\n', '')
    page = page.replace('</body>', '<script>\n' + source + '\n</script>\n</body>')
assert 'src="assets/' not in page and 'url("assets/' not in page and 'href="styles.css"' not in page
assert 'return embeddedImageUrls[filename];' in page
assert page.count('data:image/webp;base64,') == image_count
assert '@font-face' not in page and 'data:font/' not in page and '<link rel="stylesheet"' not in page
output = Path("prototype.html.new")
output.write_text(page)
output.replace('prototype.html')
print(f'prototype.html · {len(page.encode())} bytes · {image_count} embedded WebP · system fonts')
