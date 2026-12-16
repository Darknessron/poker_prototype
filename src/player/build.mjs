import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read=name=>fs.readFileSync('src/'+name,'utf8')
const images=Object.fromEntries(fs.readdirSync('src/assets').filter(n=>/\.(svg|webp)$/.test(n)).map(n=>[n,'data:image/'+(n.endsWith('svg')?'svg+xml':'webp')+';base64,'+fs.readFileSync('src/assets/'+n).toString('base64')]))
const html=read('index.html')
 .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,name)=>'<style>\n'+read(name)+'\n</style>')
 .replace(/<script src="([^"]+)"><\/script>/g,(_,name)=>'<script>\n'+read(name)+'\n</script>')
 .replaceAll('assets/spade.svg',images['spade.svg'])
 .replace('url(assets/studio-cash-banner.webp)','url('+images['studio-cash-banner.webp']+')')
 .replace("const asset=name=>'assets/'+name+'.webp'",()=> 'const pictures='+JSON.stringify(images)+';\nconst asset=name=>pictures[name+".webp"]')
if(html.includes('assets/'))throw new Error('Unbundled media')
fs.writeFileSync('River Room.html',html)
console.log('River Room.html', (Buffer.byteLength(html)/1024).toFixed(0), 'KiB')
