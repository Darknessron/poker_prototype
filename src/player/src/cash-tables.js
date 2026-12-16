// Illustrative single-room inventory. Never a tournament, a registration or a payment.
const cashTables = [
  {id:'05', small:5,  big:10, capacity:8, vacant:[3,7], waiting:0, opened:'14:00'},
  {id:'06', small:10, big:20, capacity:9, vacant:[],    waiting:3, opened:'15:30'},
  {id:'07', small:20, big:40, capacity:6, vacant:[5],   waiting:0, opened:'16:00'},
  {id:'08', small:25, big:50, capacity:8, vacant:[],    waiting:1, opened:'17:00'}
].map(table=>({...table,clubId:club.id,opened:atHK(16,table.opened),minBuy:50*table.big,maxBuy:100*table.big}))

const cashName=()=>t('現金桌','现金桌','Cash tables')
const cashGame=()=>t('無限注德州撲克','无限注德州扑克','No-Limit Hold’em')
const tableName=table=>t(table.id+' 號桌',table.id+' 号桌','Table '+table.id)
const stakes=table=>cash(table.small)+' / '+num(table.big)
const stakesKey=table=>'stakes-'+table.small+'-'+table.big
const openOnlyLabel=()=>t('只看有空位','只看有空位','Open seats only')
const cashSelections=()=>state.openOnly?['openOnly',...state.cashStakes]:state.cashStakes
function cashFilterFields(choices){
  const levels=new Map(cashTables.map(table=>[stakesKey(table),stakes(table)]))
  return `<h3>${t('空位','空位','Availability')}</h3>${choices([['openOnly',openOnlyLabel()]])}
    <h3>${blindLabel()}</h3>${choices([...levels])}`
}
const buyRange=table=>[table.minBuy,table.maxBuy].map(value=>'<span class="cash-amount">'+cash(value)+'</span>').join(' – ')
const rangeLabel=()=>t('買入範圍','买入范围','Buy-in range')
const blindLabel=()=>t('小盲 / 大盲','小盲 / 大盲','Blinds')
const seated=table=>table.capacity-table.vacant.length
const occupancy=table=>t('已入座 '+seated(table)+' / '+table.capacity+' 席','已入座 '+seated(table)+' / '+table.capacity+' 席',seated(table)+' of '+table.capacity+' seated')
const openSeats=n=>t(n+' 個空位',n+' 个空位',n+(n===1?' seat open':' seats open'))
const waiting=n=>t(n+' 人候位',n+' 人候位',n+' waiting')
const cashDisclaimer=()=>t('桌況僅作示意，並非場館開桌公告。','桌况仅作示意，并非场馆开桌公告。','Illustrative tables only. These are not venue listings.')
function tableBadge(table){
  const count=table.vacant.length
  return count?`<span class="badge live"><i></i>${openSeats(count)}</span>`:
    `<span class="badge break">${icon('clock')}${t('滿桌','满桌','Full')}</span>`
}
function cashUpdate(){
  return `<div class="note muted cash-update">${t('更新於','更新于','Updated')} <span data-stamp>${hm(stamp())}</span> · ${zoneName()}<br>${cashDisclaimer()}</div>`
}
function cashRulesButton(){
  return btn('cashRules',icon('info')+t('玩法說明','玩法说明','Game rules'),'row note cash-explain')
}
function showCashRules(){
  const notes=[
    [t('盲注','盲注','Blinds'),t('現金桌的小盲和大盲固定。錦標賽的盲注則隨級別上升。','现金桌的小盲和大盲固定。锦标赛的盲注则随级别上升。','Cash tables keep the same small and big blinds. Tournament blinds rise as levels advance.')],
    [t('買入與籌碼','买入与筹码','Buy-ins and chips'),t('現金桌可在買入範圍內自選金額，換取等值籌碼。錦標賽依賽制發放起始籌碼，不能按面值兌換。','现金桌可在买入范围内自选金额，换取等值筹码。锦标赛依赛制发放起始筹码，不能按面值兑换。','At a cash table, choose an amount within the buy-in range. Chips represent that amount. Tournament chips are issued according to the event rules and have no cash value.')],
    [t('入座與離桌','入座与离桌','Joining and leaving'),t('現金桌有空位時可按候位次序入座，完成當前一手牌後可離桌。錦標賽須於截止前登記，籌碼用盡後能否再入場依賽制而定。','现金桌有空位时可按候位顺序入座，完成当前一手牌后可离桌。锦标赛须于截止前登记，筹码用尽后能否再入场依赛制而定。','At a cash table, seats open as players leave. Players can leave between hands. Tournaments have a registration deadline and specific rules for re-entry after elimination.')],
    [t('賽果','赛果','Results'),t('現金桌以每手牌的結果計算籌碼變化，不設完賽排名。錦標賽按最終名次及賽制分配獎項。','现金桌以每手牌的结果计算筹码变化，不设完赛排名。锦标赛按最终名次及赛制分配奖项。','Cash games are settled hand by hand, with no final standings. Tournaments award prizes according to finishing position and the event rules.')]
  ]
  sheet(t('現金桌與錦標賽','现金桌与锦标赛','Cash games and tournaments'),
    `<div class="stack cash-notes">${notes.map(([heading,copy])=>`<section><h3>${heading}</h3><p>${copy}</p></section>`).join('')}${btn('close',t('知道了','知道了','Done'),'primary wide')}</div>`)
}
function cashCard(table){
  const wait=table.waiting?' · '+waiting(table.waiting):''
  const occupied=seated(table)/table.capacity
  return nav('table/'+table.id,`
    <span class="cash-top">
      <i class="tile">${icon('chip')}</i>
      <strong>${tableName(table)}</strong>
      <span class="cash-occupancy">${occupancy(table)}${wait}</span>
      ${tableBadge(table)}${icon('right')}
    </span>
    <span class="cash-progress" aria-hidden="true"><i style="width:${100*occupied}%"></i></span>
    <span class="cash-values">
      <span><strong>${stakes(table)}</strong><small>${blindLabel()}</small></span>
      <span><strong>${buyRange(table)}</strong><small>${rangeLabel()}</small></span>
    </span>`,'panel cash-card')
}
function cashList(){
  const visible=cashTables.filter(table=>
    (!state.cashDay||ymd(table.opened)===state.cashDay)&&
    (!state.openOnly||table.vacant.length)&&
    (!state.cashStakes.length||state.cashStakes.includes(stakesKey(table))))
  const free=visible.reduce((sum,table)=>sum+table.vacant.length,0)
  const count=visible.length+t(' 桌',' 桌',visible.length===1?' table':' tables')
  return `<section class="cash-list">
    <div class="spread"><h2>${cashGame()}</h2>${cashRulesButton()}</div>
    <div class="spread note cash-filter"><span class="muted" role="status">${count} · ${openSeats(free)}</span>
      <button class="row" role="switch" data-do="openOnly" aria-checked="${state.openOnly}">${openOnlyLabel()}<span class="rrm-track" aria-hidden="true"></span></button>
    </div>
    <div class="stack cash-cards">${visible.map(cashCard).join('')||none(t('查無符合條件的牌桌','查无符合条件的牌桌','No matching tables'),'','reset',t('查看全部牌桌','查看全部牌桌','Show all tables'))}</div>
    ${cashUpdate()}
  </section>`
}
function cashSeatMap(table){
  // Number clockwise. The textual legend underneath lists the same vacancies.
  const markers=Array.from({length:table.capacity},(_,i)=>{
    const angle=(i+(table.capacity%2?0:.5))*2*Math.PI/table.capacity
    const x=(50+44*Math.sin(angle)).toFixed(2)
    const y=(50-39*Math.cos(angle)).toFixed(2)
    return `<span class="${table.vacant.includes(i+1)?'vacant':'occupied'}" style="--x:${x}%;--y:${y}%">${i+1}</span>`
  })
  return `<div class="cash-seats" aria-hidden="true">
    <i class="cash-felt">${icon('chip')}</i>${markers.join('')}
  </div>`
}
function cashTablePage(id){
  const table=cashTables.find(row=>row.id===id)
  if(!table)return none(t('找不到此牌桌','找不到此牌桌','Table not found'),'','go:events/cash',cashName())
  const count=table.vacant.length
  const stats=[
    [seated(table)+' / '+table.capacity,t('已入座','已入座','Seated')],
    [count,t('空位','空位','Open')],
    [table.waiting,t('候位','候位','Waiting')]
  ]
  return `<div class="stack cash-detail">
    <section class="ink cash-summary">
      <div class="spread"><h2>${tableName(table)}</h2>${tableBadge(table)}</div>
      <p class="note">${cashGame()}</p>
      <div class="row baseline"><strong>${stakes(table)}</strong><span class="note">${blindLabel()}</span></div>
      <div class="cash-stats">${stats.map(([value,label])=>`<div><strong>${value}</strong><span>${label}</span></div>`).join('')}</div>
    </section>
    <section class="panel cash-seating">
      <div class="spread"><h3>${t('座位分佈','座位分布','Seat map')}</h3><span class="note muted">${waiting(table.waiting)}</span></div>
      ${cashSeatMap(table)}
      <p class="note cash-legend">${count?t('空位','空位',count===1?'Open seat':'Open seats')+'　'+table.vacant.map(n=>en()?n:n+t(' 號',' 号','')).join(en()?', ':'、'):t('目前滿桌','目前满桌','All seats taken')}</p>
    </section>
    <section class="panel cash-facts">
      ${field(rangeLabel(),buyRange(table))}
      ${field(t('買入大盲數','买入大盲数','Buy-in in big blinds'),table.minBuy/table.big+' – '+table.maxBuy/table.big+' BB')}
      ${field(t('盲注結構','盲注结构','Blind structure'),t('固定盲注','固定盲注','Fixed blinds'))}
      ${field(t('開桌時間','开桌时间','Opened'),hm(table.opened)+' · '+tr(zones[state.zone]))}
      ${cashRulesButton()}
    </section>
    ${cashUpdate()}
  </div>`
}
function cashSearch(q,day){
  if(!q||(day&&day!==ymd(stamp())))return []
  const needle=q.replace(/\s/g,'')
  return cashTables.filter(table=>{
    const words=['cash games','cash tables','現金桌','现金桌','無限注德州撲克','无限注德州扑克','no-limit hold’em','nlh','table '+table.id,table.id+' 號桌',table.id+' 号桌',stakes(table)]
    return words.some(word=>word.toLowerCase().replace(/\s/g,'').includes(needle))
  }).map(table=>nav('table/'+table.id,`<span class="result-copy">${tableName(table)}<small>${stakes(table)} · ${occupancy(table)}</small></span>${tableBadge(table)}`,'result cash-result'))
}
