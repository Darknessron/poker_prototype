import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { posix } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = new URL('./', import.meta.url)
const targets = [
  ['player', 'River Room.html', 'dist/index.html'],
  ['operations', 'River Room Operations.html', 'dist/operations/index.html'],
]

for (const [name, file, output] of targets) {
  const source = new URL(`src/${name}/`, root)
  const entry = new URL(output, root)
  execFileSync(process.execPath, [fileURLToPath(new URL('build.mjs', source))], { stdio: 'inherit' })
  mkdirSync(new URL('.', entry), { recursive: true })
  // Keep the standalone player self-contained. Both site entries share the same public icons.
  const prefix = posix.relative(posix.dirname(output), 'dist') || '.'
  const html = readFileSync(new URL(file, source), 'utf8')
    .replace(/  <link rel="icon" href="data:image\/svg\+xml;[^>]+>\n/, '')
    .replace('</head>', `  <link rel="icon" href="${prefix}/favicon.ico" sizes="16x16 32x32 48x48">
  <link rel="icon" href="${prefix}/favicon.svg" type="image/svg+xml" sizes="any">
  <link rel="apple-touch-icon" href="${prefix}/apple-touch-icon.png" sizes="180x180">
</head>`)
  writeFileSync(entry, html)
}

for (const file of ['favicon.ico', 'favicon.svg', 'apple-touch-icon.png']) {
  copyFileSync(new URL(`src/player/src/assets/${file}`, root), new URL(`dist/${file}`, root))
}

for (const file of ['riverroom.apk', 'riverroom.mobileconfig', '_headers']) {
  copyFileSync(new URL(`downloads/${file}`, root), new URL(`dist/${file}`, root))
}
