// HKT snapshot for the player preview. All instants are UTC milliseconds.
const atHK = (day, hm='00:00') => Date.parse('2026-12-'+String(day).padStart(2,'0')+'T'+hm+':00+08:00')
const started = Date.now(), snapshot = atHK(16,'17:42')
const now = () => snapshot + Date.now() - started
const club = {
  id:'hkps', name:['香港德州撲克體驗館','香港德州扑克体验馆','Hong Kong Poker Studio'],
  address:['香港九龍長沙灣青山道 489–491 號香港工業中心','香港九龙长沙湾青山道 489–491 号香港工业中心','Hong Kong Industrial Centre, 489–491 Castle Peak Road, Cheung Sha Wan, Kowloon'],
  hours:'09:00 – 22:00', tel:'+852 4644 0040', url:'https://www.hkpokers.com/',
  map:'https://www.google.com/maps/search/?api=1&query=Hong+Kong+Industrial+Centre+489+Castle+Peak+Road+Hong+Kong'
}
const series = {
  deep:['深籌碼挑戰賽','深筹码挑战赛','Deep Stack Challenge','stack',400,18000,40000,20],
  speed:['午後快速賽','午后快速赛','Afternoon Turbo','bolt',200,9000,20000,15],
  pressure:['週三高壓賽','周三高压赛','Wednesday High Pressure','target',800,32400,30000,20],
  friday:['週五閃電賽','周五闪电赛','Friday Turbo','bolt',300,18000,20000,15],
  mystery:['週日神秘賞金賽','周日神秘赏金赛','Sunday Mystery Bounty','target',600,36000,20000,30],
  classic:['經典淘汰賽','经典淘汰赛','Classic Freezeout','cards',350,15000,25000,20],
  rookie:['週末新手賽','周末新手赛','Weekend Starter','cards',100,4500,15000,15],
  cup:['十二月獎盃賽','十二月奖杯赛','December Cup','trophy',500,30000,30000,30],
  heads:['週二對抗賽','周二对抗赛','Tuesday Showdown','cards',200,9000,20000,18]
}
const people = ['Adrian Lau','Tessa Ho','Calvin Ng','Milo Yeung','Kate Chan','Kevin Lee','Iris Tang','Marco Lui','Sophia Leung','Hugo Lam','Janice Lo','Lucas Yip','Ethan Wong','Carmen Chow','Owen Choi','Jason Au','Jamie Chan']
const me = people.length-1
people.push('Kerry Fong','Leonard Yu','Audrey Cheung','Alex Li','Yuki Ho','Sandy Chow','Harris Wang','Chloe Cheng','Billy Yau','Margaret Hu','Jaden Lam','Isabella Ling')
const blindPairs = [[100,200],[100,300],[200,400],[300,600],[400,800],[500,1000],[600,1200],[800,1600],[1000,2000],[1500,3000],[2000,4000],[2500,5000],[3000,6000],[4000,8000],[5000,10000],[6000,12000],[8000,16000],[10000,20000],[15000,30000],[20000,40000],[30000,60000],[40000,80000],[50000,100000],[60000,120000]]
// Pre-registration snapshot by event ID. Counts exclude the local member.
const capacityById={
  // Demo registration snapshots at close, independent of entries and players left.
  deep:[52,72], speed:[28,48],
  pressure:[42,64], classic:[34,48], friday:[56,72], saturday:[33,64],
  rookie:[18,36], mystery:[88,120], monday:[12,36], tuesday:[35,54],
  high:[29,64], cup:[57,96]
}
function makeEvent(id,key,day,time,late,phase='soon',entries=null,left=null,order=[]) {
  const spec=series[key], start=atHK(day,time)
  const levels=key==='mystery'?[[50,100],...blindPairs]:blindPairs
  const [reserved,capacity]=capacityById[id]||[null,null]
  return {id,clubId:club.id,key,reserved,capacity, name:spec.slice(0,3),glyph:spec[3],fee:spec[4],pool:spec[5],chips:spec[6],
    minutes:spec[7],start,cut:atHK(day,late),phase,entries,left,order,levels,
    updated:phase==='end'?atHK(day,'21:55'):atHK(16,'11:30'),
    source:'https://www.oncepoker.com/zh/calendar'}
}
const events = [
  makeEvent('deep','deep',16,'14:15','16:00','live',60,12,[4,1,2,7,0,13,9,10,14,12,5,6,11,8,15]),
  makeEvent('speed','speed',16,'16:40','17:30','break',36,9,[17,18,19,20,21,22,23,24,25,26,27,28]),
  makeEvent('pressure','pressure',16,'19:00','21:00'),
  makeEvent('classic','classic',17,'15:00','17:00'),
  makeEvent('late','speed',17,'18:30','20:00','cancel'),
  makeEvent('friday','friday',18,'19:00','21:30'),
  makeEvent('saturday','deep',19,'13:00','16:00'),
  makeEvent('rescheduled','classic',19,'17:00','19:00','delayed'),
  makeEvent('rookie','rookie',20,'10:30','11:45'),
  makeEvent('mystery','mystery',20,'14:00','18:00'),
  makeEvent('monday','classic',21,'14:15','16:30'),
  makeEvent('tuesday','heads',22,'19:00','21:00'),
  makeEvent('high','pressure',23,'19:00','21:00'),
  makeEvent('cup','cup',27,'14:00','19:00'),
  makeEvent('r15','heads',15,'19:00','21:00','end',52,1,[2,me,7,1,11,6]),
  makeEvent('r13','cup',13,'14:00','19:00','end',73,1,[7,4,6,3,me,1]),
  makeEvent('r12','deep',12,'14:15','16:00','end',60,1,[8,15,10,13,5,14]),
  makeEvent('r11','friday',11,'19:00','21:30','end',68,1,[me,0,12,10,6,8]),
  makeEvent('r09','pressure',9,'19:00','21:00','end',54,1,[10,3,0,1,15,9]),
  makeEvent('r06','mystery',6,'14:00','18:00','end',88,1,[12,6,me,8,7,0]),
  makeEvent('r04','friday',4,'19:00','21:30','end',62,1,[11,9,1,6,8,13])
]
const byID = id => events.find(e=>e.id===id)
const past = events.filter(e=>e.phase==='end')
const prizes = e => (e.key==='pressure'?Array(6).fill(1/6):[.4,.22,.15,.1,.08,.05]).map(v=>Math.round(e.pool*v))
const awardsFor = id => past.filter(e=>e.order.includes(id)).map(event=>{
  const place=event.order.indexOf(id)
  return {event,place,amount:prizes(event)[place]}
})
const awardTotal = awards => awards.reduce((sum,award)=>sum+award.amount,0)
const labels = {
  soon:['即將開始','即将开始','Upcoming'],live:['進行中','进行中','Live'],break:['休息中','休息中','Break'],
  paused:['已暫停','已暂停','Paused'],end:['已結束','已结束','Finished'],cancel:['已取消','已取消','Cancelled'],delayed:['已延期','已延期','Postponed']
}
const tabs = [['home','home','首頁','首页','Home'],['news','news','新聞','新闻','News'],['events','trophy','賽事','赛事','Events'],['records','record','記錄','记录','Records'],['profile','user','個人','个人','Profile']]
const alerts = [
  {route:'article/pressure-points',kind:'news',at:atHK(16,'16:30'),text:['週三高壓賽今晚 19:00 開賽','周三高压赛今晚 19:00 开赛','Wednesday High Pressure starts at 19:00 HKT']},
  {route:'event/mystery',kind:'events',at:atHK(16,'11:30'),text:['週日神秘賞金賽已開放預先登記','周日神秘赏金赛已开放预先登记','Pre-registration is open for Sunday Mystery Bounty']},
  {route:'event/r15',kind:'results',at:atHK(15,'21:55'),text:['週二對抗賽的賽果已公布','周二对抗赛的赛果已公布','Tuesday Showdown results are in']}
]
const zones=[['香港','香港','Hong Kong',8],['東京','东京','Tokyo',9],['倫敦','伦敦','London',0],['紐約','纽约','New York',-5]]
const languages=['繁體中文','简体中文','English']
const params=new URLSearchParams(location.search)
const state={
  lang:Math.max(0,['zh-Hant','zh-Hans','en'].indexOf(params.get('lang'))),zone:0,
  slide:0,auto:!matchMedia('(prefers-reduced-motion: reduce)').matches,
  newsCat:'all',eventsTab:'tour',openOnly:false,recordsTab:'mine',detailTab:'',searchCat:'all',query:'',searchDate:'',
  showDates:false,day:'',pastDay:'',cashDay:'',filters:[],pastFilters:[],cashStakes:[],limit:5,pastLimit:5,
  logged:true,visible:true,walletFilter:'all',notify:{events:true,news:true,results:true},
  read:new Set(),saved:new Set(['friday']),joined:new Set(),demo:params.get('state')||''
}
// A shared clock drives every occurrence of a live event. Pausing and stale feeds hold the same sample.
let syncAt=snapshot
function liveInfo(e) {
  if(!['break','live'].includes(e.phase))return {phase:e.phase}
  const paused=state.demo==='paused'
  const sample=paused?snapshot:stale()?stamp():now()
  let cursor=e.start, nextBreak=0
  for(let i=1;i<=e.levels.length;i++){
    const end=cursor+e.minutes*60000
    if(sample<end || i===e.levels.length){
      nextBreak=end+(4-i%4)%4*e.minutes*60000
      return {phase:paused?'paused':'live',level:i,seconds:Math.max(0,Math.ceil((end-sample)/1000)),untilBreak:Math.ceil((nextBreak-sample)/60000)}
    }
    cursor=end
    if(i%4===0){
      cursor+=600000
      if(sample<cursor)return {phase:paused?'paused':'break',level:i,seconds:Math.ceil((cursor-sample)/1000)}
    }
  }
}
const stale=()=>state.demo==='stale'||now()-syncAt>60000
const offline=()=>state.demo==='offline'||!navigator.onLine
const stamp=()=>state.demo==='stale'?syncAt-120000:syncAt
const tr=a=>a[state.lang], t=(...a)=>tr(a), en=()=>state.lang===2
const cash=v=>v==null?t('未提供','未提供','Unavailable'):'HK$'+num(v)
const num=v=>v==null?t('未提供','未提供','Unavailable'):v.toLocaleString('en-US')
const pts=v=>num(v)+t(' 分',' 分',' pts')
const pad=n=>String(n).padStart(2,'0')
const duration=s=>pad(Math.floor(s/60))+':'+pad(s%60)
const localDate=ms=>new Date(ms+zones[state.zone][3]*3600000)
const ymd=ms=>localDate(ms).toISOString().slice(0,10)
const hm=ms=>localDate(ms).toISOString().slice(11,16)
const md=ms=>ymd(ms).slice(5).replace('-','/')
const wd=ms=>{let i=localDate(ms).getUTCDay();return en()?['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][i]:t('週','周','')+'日一二三四五六'[i]}
const shortMonth=new Intl.DateTimeFormat('en-GB',{month:'short',timeZone:'UTC'})
function dayText(ms){
  const date=localDate(ms),day=date.getUTCDate()
  return en()?day+' '+shortMonth.format(date):(date.getUTCMonth()+1)+' 月 '+day+' 日'
}
const zoneName=()=>tr(zones[state.zone])+' · UTC'+(zones[state.zone][3]>=0?'+':'')+zones[state.zone][3]
const person=id=>id===me&&!state.visible?t('匿名選手','匿名选手','Anonymous'):people[id]
