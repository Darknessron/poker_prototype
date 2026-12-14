"""Rebuild the bundled player from the editable source. Only Python 3 is required."""
from pathlib import Path
import base64
import re

root = Path(__file__).resolve().parent
output = root.parent / 'prototype.html'

def asset(match):
    path = root / match[0]
    mime = {'.webp': 'image/webp', '.woff2': 'font/woff2'}[path.suffix]
    return 'data:' + mime + ';base64,' + base64.b64encode(path.read_bytes()).decode('ascii')

def inline(match):
    name = match[1]
    source = (root / name).read_text(encoding='utf-8')
    tag = 'style' if name.endswith('.css') else 'script'
    source = re.sub(r'assets/[\w-]+\.(?:webp|woff2)', asset, source)
    return '<' + tag + '>\n' + source + '\n</' + tag + '>'

html = (root / 'index.html').read_text(encoding='utf-8')
html = re.sub(r'<link rel="stylesheet" href="([\w-]+\.css)">', inline, html)
html = re.sub(r'<script src="([\w-]+\.js)"></script>', inline, html)
if '<script src=' in html or 'href="styles.css"' in html:
    raise ValueError('An external source was left in the bundled HTML.')
staged = output.with_suffix('.html.new')
staged.write_text(html, encoding='utf-8')
staged.replace(output)
print('Updated', output.name)
