import { readFileSync, writeFileSync } from 'node:fs'
import './src/build_preview.mjs'

// Rebuild from the handoff and keep the output path used by the site build.
let html = readFileSync(new URL('src/prototype.html', import.meta.url), 'utf8')
if (process.env.NETLIFY === 'true') {
  // Leave the bottom controls clear of Netlify's floating badge on phones.
  html = html.replace('</head>', `<style>
    @media (max-width: 979px), (max-height: 599px), (pointer: coarse) {
      body:has(> #nl-badge-frame) .app-frame {
        max-height: calc(100dvh - var(--inset) - 68px);
      }
    }
  </style>
</head>`)
}
writeFileSync(new URL('River Room.html', import.meta.url), html)
