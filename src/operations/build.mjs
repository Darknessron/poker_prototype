// Bundle the original operations entry point. Retain the loaded source files byte for byte.
import {readFileSync,writeFileSync} from 'node:fs'
import {dirname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {clubChanges,homepage} from './club.mjs'
import {publicationChanges} from './publication.mjs'
import {cashChanges} from './cash.mjs'
import {todayChanges} from './today.mjs'
import {scheduleChanges} from './schedule.mjs'
import {chipFilters} from './chip-filters.mjs'
process.chdir(dirname(fileURLToPath(import.meta.url)))
const read = path => readFileSync(path,'utf8')
const sha = path => createHash('sha256').update(readFileSync(path)).digest('hex')
const paths = JSON.parse(read('sources.json'))
for(const [file,digest] of Object.entries(paths)){
  if(sha('source/'+file)!==digest) throw Error('Source changed: '+file)
}
const files = Object.keys(paths).filter(file=>file.startsWith('assets/'))
const dataURL = (file,mime='webp') => 'data:image/'+mime+';base64,'+readFileSync(file).toString('base64')
const media = Object.fromEntries(files.map(name=>[name.slice(7),dataURL('source/'+name)]))
for(const banner of homepage.items){
  const file='design/home/'+banner.file
  if(sha(file)!==banner.sha256)throw Error('Homepage asset mismatch '+file)
  media[banner.file]=dataURL(file)
}
const rule = (text,needle,swap,count=1) => {
  const parts=text.split(needle)
  if(parts.length!==count+1)throw Error('Template changed: '+needle)
  return parts.join(swap)
}
function presentation(js){
  // Embed the same artwork as the tab icon so the standalone HTML works offline.
  const brand = dataURL('../player/src/assets/favicon.svg','svg+xml')
  js=rule(js,"icon('brand','brand-mark')",`'<img class="brand-mark" src="${brand}" alt="">'`)
  // Put both lines inside the existing click target so the date does not add another row of padding.
  js=rule(js,"cellTitle(id,date+' '+time,'order-details',detail),",
    `'<button type="button" class="cell-title order-identity" data-do="order-details" data-id="'+e(id)+'"><span>'+e(id)+'</span><small class="cell-sub">'+e(date+' '+time)+'</small></button>',`)
  // Same two state values and the original status controls, each in its own column.
  js=rule(js,`return '<div class="session-state">'+status+'<span class="cell-sub">'+e(s(item.publication))+'</span></div>';`,
    'return [status,badge(item.publication)];')
  js=rule(js,'sessionState(item, history ?', '...sessionState(item, history ?')
  js=rule(js,'sessionState(item,badge(item.status))','...sessionState(item,badge(item.status))')
  for(const key of ['tournament-table','cash-table']){
    js=rule(js,`s('state'),s('action')],rows,'${key}'`,`s('ops'),s('publication'),s('action')],rows,'${key}'`)
  }
  return js
}
function script(name){
  let source=read(resolve('source/operations',name))
  if(name==='chip-ledger-ui.js'){
    source=rule(source,"pending && selected !== 'orders' ?", "pending ?")
    source=rule(source,`'<span class="ledger-unpaid-pill">'+e(app.t(`,`'<span class="ledger-unpaid-pill"><span class="pending-label">'+e(app.t(`)
    source=rule(source,`pending+' unpaid overall'))+'</span>'`,`pending+' unpaid overall'))+'</span><span class="pending-count" aria-hidden="true">'+pending+'</span></span>'`)
  }
  for (const apply of [clubChanges,cashChanges,todayChanges,publicationChanges])source=apply(name,source)
  if(name==='seed.js'){
    source=rule(source,"const asset = (name) => '../assets/' + name;",
      'const bundledMedia = '+JSON.stringify(media)+';\n  const asset = (name) => bundledMedia[name];')
  }
  if(name==='app.js')source=scheduleChanges(presentation(source),rule)
  source=chipFilters(name,source,rule)
  new Function(source)
  return '<script>\n'+source.replace(/<\/script/gi,'<\\/script')+'\n</script>'
}
const override=(read('design/vellum.css')+'\n'+read('design/venue.css')+'\n'+read('design/content.css')).replace('empty-schedule.svg',dataURL('design/empty-schedule.svg','svg+xml'))
const html=read('source/operations/index.html')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,file)=>'<style>\n'+read(resolve('source/operations',file))
    .replace(/\.\.\/assets\/([\w-]+\.webp)/g,(_,name)=>media[name])+'\n</style>')
  .replace('</head>',()=>'<style>\n'+override+'\n</style>\n</head>')
  .replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>script(file))
if(/<script[^>]*\bsrc=|<link rel="stylesheet"|\.\.\/assets\//i.test(html))throw Error('Unresolved resource')
writeFileSync('River Room Operations.html',html)
console.log('Bundled',Object.keys(paths).length,'legacy dependencies and',homepage.items.length,'homepage banners')
