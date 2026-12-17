// Optional offline export. Run with Node.js from the player handoff.
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('./', import.meta.url);
const read = file => readFileSync(file, 'utf8');
const image = name => 'data:image/webp;base64,' +
  readFileSync(new URL('assets/' + name, root)).toString('base64');

function playerScript(source) {
  const content = read(new URL('recorded-content.js', root));
  const names = new Set(['prize-trophy.webp']);
  for (const [, name] of content.matchAll(/image: '([\w-]+\.webp)'/g)) {
    names.add(name);
    if (name.startsWith('news-')) names.add(name.replace('.webp', '-thumb.webp'));
  }
  const lookup = [...names].sort().map(name => `  "${name}": "${image(name)}"`).join(',\n');
  const line = 'return `assets/${escapeHtml(filename)}`;';
  if (!names.size || !source.includes(line)) throw Error('Missing player image lookup');
  return `const embeddedImageUrls = {\n${lookup}\n};\n` +
    source.replace(line, 'return embeddedImageUrls[filename];');
}

function bundle() {
  const deferred = [];
  const html = read(new URL('index.html', root))
    .replace('href="assets/favicon.svg"', () => {
      const svg = readFileSync(new URL('assets/favicon.svg', root));
      return 'href="data:image/svg+xml;base64,' + svg.toString('base64') + '"';
    })
    .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, file) => {
      const css = read(new URL(file, root)).replace(/(?:\.\.\/)?assets\/([\w-]+\.webp)/g, (_, name) => image(name));
      return '<style>\n' + css + '</style>';
    })
    .replace(/(  )?<script( defer)? src="([^"]+)"><\/script>(\n?)/g, (_, indent, defer, file, end) => {
      let source = read(new URL(file, root));
      if (file === 'app.js') source = playerScript(source);
      const script = '<script>\n' + source.replace(/<\/script/gi, '<\\/script') + '\n</script>';
      if (!defer) return (indent || '') + script + end;
      deferred.push(script);
      return '';
    })
    .replace('</body>', () => deferred.map(script => script + '\n').join('') + '</body>');
  if (/<script[^>]*\bsrc=|<link rel="stylesheet"|@font-face|data:font\//i.test(html)) {
    throw Error('External resources remain in ' + 'index.html');
  }
  return html;
}


const html = bundle();
writeFileSync(new URL('prototype.html', root), html);
console.log('prototype.html', Buffer.byteLength(html), 'bytes');
