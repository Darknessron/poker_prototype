import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync } from 'node:fs'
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
  copyFileSync(new URL(file, source), entry)
}

for (const file of ['riverroom.apk', '_headers']) {
  copyFileSync(new URL(`downloads/${file}`, root), new URL(`dist/${file}`, root))
}
