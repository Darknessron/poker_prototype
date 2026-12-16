// Add local examples to the same collections used by the existing dashboard, forms,
// date filters and schedules. Keep the imported reference files unchanged.
function ensureTodayExamples(data) {
  const day = RiverTiming.today()
  if (data.exampleScheduleDay === day) return
  const club = data.clubs[0]
  if (!club) return
  const templates = RiverData.seed()
  const slots = [
    ['cash', 'afternoon-cash', 'cash-northbank-sunday', '午後現金桌', '午后现金桌', 'Afternoon Cash Table'],
    ['tournaments', 'deep', 'hk-studio-saturday-deep-stack', '午後深籌碼賽', '午后深筹码赛', 'Afternoon Deep Stack'],
    ['cash', 'evening-cash', 'cash-northbank-friday', '晚場現金桌', '晚场现金桌', 'Evening Cash Table'],
    ['tournaments', 'turbo', 'hk-studio-saturday-evening-turbo', '晚場加速賽', '晚场加速赛', 'Evening Turbo']
  ]
  const used = new Set([...data.players,...data.contents,...(data.orders||[])].map(row=>row.eventId))
  used.add(club.featuredEventId)
  for (const slide of club.slides || []) used.add(slide.href?.replace(/^#event\//,''))
  for (const [group, key, template, zh, cn, en] of slots) {
    const base = templates[group].find(row=>row.id===template)
    const make = date => ({
      ...base, id:'rr-demo-'+date+'-'+key, date,
      title:{'zh-Hant':zh,'zh-Hans':cn,en},
      clubId:club.id, venue:{...club.name}, address:{...club.address},
      ...(group==='cash'
        ? {preRegistration:false, status:key==='afternoon-cash'?'open':'scheduled'}
        : {endDate:date, preRegistration:true, buyins:{...base.buyins,reentries:1}})
    })
    const rows = data[group]
    const example = make(day)
    if (rows.some(row=>row.id===example.id)) continue
    // Rotate only an untouched, unreferenced demo. Keep edited sessions and
    // all prior player, notification, cover and order references on their date.
    const prior = data.exampleScheduleDay && make(data.exampleScheduleDay)
    const index = prior && !used.has(prior.id)
      ? rows.findIndex(row=>row.id===prior.id && JSON.stringify(row)===JSON.stringify(prior)) : -1
    if (index>=0) rows[index]=example
    else rows.push(example)
  }
  // Editing, rescheduling or removing a session must not recreate it today.
  data.exampleScheduleDay=day
}

export function todayChanges(name,js){
  if(name!=='app.js')return js
  const prepare='RiverChipData.prepare(data);'
  const redraw='  function redraw(focusFilter, selection) {'
  if(js.split(prepare).length!==3||!js.includes(redraw))throw Error('Daily schedule integration points changed')
  return js.replace('  async function readStore() {',()=>ensureTodayExamples.toString()+'\n\n  async function readStore() {')
    .replaceAll(prepare,'ensureTodayExamples(data);\n    '+prepare)
    .replace(redraw,redraw+'\n    if (state.role) ensureTodayExamples(master);')
}
