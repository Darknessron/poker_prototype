// Optional export only. Both index.html pages run directly in a browser.
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('./', import.meta.url);
const read = file => readFileSync(file, 'utf8');
const image = name => 'data:image/webp;base64,' +
  readFileSync(new URL('assets/' + name, root)).toString('base64');

function playerScript(source) {
  const content = read(new URL('recorded-content.js', root));
  const names = new Set();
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

function operationsSeed(source) {
  const names = new Set(Array.from(source.matchAll(/asset\('([\w-]+\.webp)'\)/g), match => match[1]));
  const lookup = [...names].map(name => `"${name}": "${image(name)}"`).join(', ');
  const line = "const asset = (name) => '../assets/' + name;";
  if (!names.size || !source.includes(line)) throw Error('Missing operations image lookup');
  return source.replace(line, `const mediaFiles = {${lookup}};\n  const asset = (name) => mediaFiles[name];`);
}

function bundle(folder) {
  const base = new URL(folder, root);
  const deferred = [];
  const html = read(new URL('index.html', base))
    .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, file) => {
      const css = read(new URL(file, base)).replace(/\.\.\/assets\/([\w-]+\.webp)/g, (_, name) => image(name));
      return '<style>\n' + css + (folder ? '\n' : '') + '</style>';
    })
    .replace(/(  )?<script( defer)? src="([^"]+)"><\/script>(\n?)/g, (_, indent, defer, file, end) => {
      let source = read(new URL(file, base));
      if (folder === '' && file === 'app.js') source = playerScript(source);
      if (folder && file === 'seed.js') source = operationsSeed(source);
      const script = '<script>\n' + source.replace(/<\/script/gi, '<\\/script') + '\n</script>';
      if (!defer) return (indent || '') + script + end;
      deferred.push(script);
      return '';
    })
    .replace('</body>', () => deferred.map(script => script + '\n').join('') + '</body>');
  if (/<script[^>]*\bsrc=|<link rel="stylesheet"|@font-face|data:font\//i.test(html)) {
    throw Error('External resources remain in ' + folder + 'index.html');
  }
  return html;
}

const pages = ['', 'operations/'].map(folder => [folder + 'prototype.html', bundle(folder)]);
for (const [name, html] of pages) {
  writeFileSync(new URL(name, root), html);
  console.log(name, Buffer.byteLength(html), 'bytes');
}
