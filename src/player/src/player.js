document.documentElement.dataset.platform=params.get('platform')==='android'||/Android/i.test(navigator.userAgent)?'android':'ios'
const route=()=>location.hash.slice(1)||'home'
const routeParts=()=>route().split('/')
const depth=()=>history.state?.depth||0

const localKeys=['showDates','openOnly','eventsTab','recordsTab','newsCat','query','searchCat','searchDate','day','pastDay','cashDay','filters','pastFilters','cashStakes','limit','pastLimit']
function remember(){
  const view=Object.fromEntries(localKeys.map(k=>[k,state[k]]))
  history.replaceState({depth:depth(),top:main.scrollTop,detail:state.detailTab,days:$('.days')?.scrollLeft||0,view,zone:state.zone},'')
}
history.scrollRestoration='manual'
function go(path,remembered=false){
  clearTimeout(toastTimer)
  $('#toast').classList.remove('show')
  closeSheet()
  if(path==='events'&&state.eventsTab==='cash')path='events/cash'
  if(route()===path){render(0);return}
  if(!remembered)remember()
  if(path==='wallet/history')state.walletFilter='all'
  history.pushState({depth:depth()+1,top:0},'','#'+path)
  state.detailTab=''
  render(0)
  if(path==='search')$('#q')?.focus({preventScroll:true})
  else main.focus({preventScroll:true})
}
function back(){
  if(modal.open)return closeSheet()
  if(['denied','empty','error','loading'].includes(state.demo))state.demo=''
  if(depth())history.back()
  else if(routeParts()[0]==='table')go('events/cash')
  else if(routeParts()[0]==='wallet'){
    history.replaceState(null,'',route()==='wallet/history'?'#wallet':'#profile')
    render(0)
    main.focus({preventScroll:true})
  }
  else go('home')
}
window.addEventListener('popstate',()=>{
  closeSheet()
  if(history.state?.view)Object.assign(state,history.state.view)
  if(history.state?.zone!==state.zone)state.day=state.pastDay=state.cashDay=state.searchDate=''
  state.detailTab=history.state?.detail||''
  render(history.state?.top||0,history.state?.days||0)
})
let lastFocus
function sheet(title,body){
  if(!modal.open)lastFocus=document.activeElement?.dataset.do
  modal.innerHTML=`<div class="sheet"><div class="spread sheet-head"><h2 id="sheetTitle" tabindex="-1" autofocus>${title}</h2>${btn('close',icon('close'),'round',t('關閉','关闭','Close'))}</div><div class="sheet-body">${body}</div></div>`
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
}
function closeSheet(){
  if(!modal.open)return
  modal.close()
  const ref=lastFocus
  requestAnimationFrame(()=>{if(ref&&!modal.open)document.querySelector('[data-do="'+CSS.escape(ref)+'"]')?.focus({preventScroll:true})})
}
let toastTimer
function toast(text){
  clearTimeout(toastTimer)
  const n=$('#toast')
  n.textContent=text
  n.classList.add('show')
  toastTimer=setTimeout(()=>n.classList.remove('show'),2300)
}
function header(page,id){
  const tab=tabs.find(x=>x[0]===page)
  const heading=({wallet:walletTitle(id),table:t('現金桌詳情','现金桌详情','Table details'),event:t('賽事詳情','赛事详情','Event details'),club:t('場館資訊','场馆信息','Venue'),search:t('搜尋','搜索','Search'),article:t('新聞詳情','新闻详情','Article'),read:reading[id]?.title?tr(reading[id].title):'',player:t('選手資料','选手资料','Player profile'),inbox:t('通知','通知','Notifications')})[page]
  const e=page==='event'&&!['loading','empty','error','denied'].includes(state.demo)?byID(id):null
  const title=e?titleOf(e):tab?tr(tab.slice(2)):typeof heading==='string'?heading:'River Room'
  const bell=nav('inbox',icon('bell')+(unread()?'<i>'+unread()+'</i>':''),'round bell',t('通知','通知','Notifications')+' '+unread())
  const tools=page==='events'?eventFilter(id==='cash'||state.eventsTab==='cash'):''
  const top=$('#top'), foot=$('#foot')
  $('#device').dataset.page=page
  top.innerHTML=tab?`<h1 class="${page==='home'?'brand':''}">${page==='home'?'<img src="assets/spade.svg" alt="">River Room':title}</h1><div class="actions">${tools}${bell}</div>`:
    btn('back',icon('back'),'round',t('返回','返回','Back'))+'<h1 class="subtitle">'+esc(title)+'</h1>'+(e?saveBtn(e):'')
  top.className=tab?'primary-top':'sub-top'
  document.title=title+' · River Room'
  foot.innerHTML=tab?`<nav aria-label="${t('主選單','主菜单','Main menu')}">${tabs.map(([path,glyph,...label])=>`<button data-do="go:${path}" ${path===page?'aria-current="page"':''}><span>${icon(glyph)}<span class="nav-label">${tr(label)}</span></span></button>`).join('')}</nav>`:
    e&&e.phase==='soon'?`<div class="dock">${metric(totalCost(),cash(e.fee))}${eventAction(e,true)}</div>`:''
  reserveDock()
}
function reserveDock(){
  const footer=$('#foot')
  const space=footer.childElementCount?footer.offsetHeight:0
  main.style.setProperty('--dock-size',space+'px')
}
new ResizeObserver(reserveDock).observe($('#foot'))
function bannerStatus(){
  const text=[offline()?t('目前離線','当前离线','Offline'):'',stale()?t('資料可能延遲','数据可能延迟','Updates delayed'):''].filter(Boolean).join(' · ')
  $('#notice').innerHTML=text?`<div class="spread note">${icon(offline()?'offline':'clock')}<span>${text} · ${t('更新於','更新于','Updated')} ${hm(stamp())}</span>${btn('retry',t('重試','重试','Retry'))}</div>`:''
}
function pageBody(page,id) {
  const views={
    home:homePage,events:()=>eventsPage(id),table:()=>cashTablePage(id),news:newsPage,records:recordsPage,profile:profilePage,
    club:clubPage,inbox:inboxPage,search:searchPage,player:()=>playerPage(Number(id)),wallet:()=>walletPage(id),
    read:()=>readPage(id),article:()=>articlePage(id),event:()=>byID(id)?eventPage(byID(id)):newsUnavailable()
  }
  const variants={
    error:t('未能載入資料','未能加载数据','Unable to load'),
    empty:t('暫無資料','暂无数据','No content available'),
    denied:t('你沒有權限查看此內容','你没有权限查看此内容','This content is private')
  }
  if(state.demo==='loading')return '<div class="loader" role="status">'+t('載入中…','加载中…','Loading…')+'</div>'
  if(Object.hasOwn(variants,state.demo))return none(variants[state.demo],'',state.demo==='error'?'retry':'leave',state.demo==='error'?t('重試','重试','Retry'):t('返回','返回','Back'),({error:'refresh',empty:'calendar',denied:'lock'})[state.demo])
  return Object.hasOwn(views,page)?views[page]():newsUnavailable()
}
let currentPhase=''
const phaseKey=()=>events.filter(isLive).map(e=>phase(e)+liveInfo(e).level).join()+stale()
function render(top=main.scrollTop,left=$('.days')?.scrollLeft||0){
  const [page,id]=routeParts()
  if(page==='events'&&id==='cash')state.eventsTab='cash'
  const focused=document.activeElement?.dataset.do
  document.documentElement.lang=['zh-Hant','zh-Hans','en'][state.lang]
  header(page,id)
  bannerStatus()
  main.innerHTML=pageBody(page,id)
  main.scrollTop=top
  if($('.days')){
    const d=$('.days'),el=$('.chosen')
    d.scrollLeft=left
    if(el&&(el.offsetLeft<d.scrollLeft||el.offsetLeft+el.offsetWidth>d.scrollLeft+d.clientWidth))d.scrollLeft=el.offsetLeft-12
  }
  if(focused&&!modal.open)$('#device [data-do="'+CSS.escape(focused)+'"]')?.focus({preventScroll:true})
  currentPhase=phaseKey()
  schedule()
}
let carousel
function schedule(){
  clearTimeout(carousel)
  if(route()==='home'&&state.auto&&$('#featured'))carousel=setTimeout(()=>{
    if(!document.hidden&&!modal.open&&!$('#featured')?.contains(document.activeElement)&&!main.scrollTop)slide(state.slide+1)
    else schedule()
  },9000)
}
function slide(index){
  state.slide=(index+lineup.length)%lineup.length
  const focus=document.activeElement?.dataset.do
  $('#featured').innerHTML=banner()
  if(focus)$('#featured [data-do="'+CSS.escape(focus)+'"]')?.focus({preventScroll:true})
  schedule()
}
function tick(){
  if(!offline()&&state.demo!=='stale'&&now()-syncAt>15000)syncAt=now()
  if(currentPhase!==phaseKey()&&!modal.open){
    if(route()==='events'&&$('#schedule')){bannerStatus();$('#schedule').innerHTML=matchList();currentPhase=phaseKey()}
    else if(['home','event','records','player'].includes(routeParts()[0]))render()
    else{bannerStatus();currentPhase=phaseKey();if($('#results'))$('#results').innerHTML=searchResults()}
  }
  const clock=main.querySelector('[data-start]')
  if(clock){
    const parts=countdown(byID(clock.dataset.start))
    clock.querySelectorAll('b').forEach((node,i)=>{if(node.textContent!==parts[i])node.textContent=parts[i]})
  }
  for(const el of document.querySelectorAll('[data-count]')) {
    const info=liveInfo(byID(el.dataset.count))
    el.textContent=duration(info.seconds)
    if($('[data-until]'))$('[data-until]').textContent=info.untilBreak
  }
  $('#localtime').textContent=new Date(now()+8*3600000).toISOString().slice(11,16)
  for(const el of document.querySelectorAll('[data-stamp]'))el.textContent=hm(stamp())
}
function openFilter(){
  const cashTab=state.eventsTab==='cash'
  const selected=cashTab?cashSelections():state[filterKey()]
  const choices=(options)=>`<div class="choices">${options.map(([value,label])=>`<label><input type="checkbox" value="${value}" ${selected.includes(value)?'checked':''}><span>${label}</span></label>`).join('')}</div>`
  const fields=cashTab?cashFilterFields(choices):`
    ${archive()?'':'<h3>'+t('賽事狀態','赛事状态','Status')+'</h3>'+choices(['soon','live','break','cancel','delayed'].map(k=>[k,tr(labels[k])]))}
    <h3>${feeLabel()}</h3>${choices([['fee1','≤ HK$300'],['fee2','HK$301–500'],['fee3','> HK$500']])}`
  sheet(filterTitle(cashTab),`<div class="stack">${fields}
    <div class="pair">${btn('clearConditions',t('清除篩選','清除筛选','Reset'),'secondary')}${btn('apply',t('套用篩選','应用筛选','Apply'),'primary')}</div></div>`)
}
function registration(e){
  if(!state.logged)return loginSheet()
  if(!e||e.phase!=='soon'||(full(e)&&!joined(e)))return
  const registered=joined(e)
  const details=`<div class="ticket"><h3>${titleOf(e)}</h3><p class="note muted">${tr(club.name)}</p>
    ${field(t('開賽','开赛','Start'),simpleDate(e.start)+'　'+hm(e.start))}
    ${field(t('截止入場','截止入场','Last entry'),hm(e.cut))}
    ${field(feeLabel(),cash(e.fee))}${field(t('會員編號','会员编号','Member ID'),memberId)}</div>`
  const confirm=t('確認預先登記','确认预先登记','Confirm registration')
  sheet(registered?t('已完成預先登記','已完成预先登记','Pre-registered'):confirm,`<div class="stack">${details}
  <p class="note muted">${zoneName()} · ${t('請在截止入場前到接待處報到，座位以現場安排為準。','请在截止入场前到接待处报到，座位以现场安排为准。','Check in at reception before registration closes. Seating is subject to availability.')}</p>
  ${registered?btn('withdraw:'+e.id,t('取消登記','取消登记','Cancel registration'),'secondary wide'):`<label class="ack"><input type="checkbox" id="ack">${t('我已核對場次、開賽時間及買入費用','我已核对场次、开赛时间及买入费用','I have checked the event, start time and buy-in.')}</label>
  <button class="primary wide" data-do="confirm:${e.id}" disabled>${confirm}</button>`}</div>`)
}
function setConditions(values){
  if(state.eventsTab==='cash'){
    state.openOnly=values.includes('openOnly')
    state.cashStakes=values.filter(v=>v.startsWith('stakes-'))
  }else{
    state[filterKey()]=values
    state[limitKey()]=5
  }
}
function resetFilters(){
  state.showDates=false
  state[dateKey()]=''
  setConditions([])
}
function handle(action,key,el){
  const e=byID(key)
  switch(action){
    case 'go':return go(key)
    case 'back':return back()
    case 'close':return closeSheet()
    case 'login':return loginSheet()
    case 'member':return memberAction(key)
    case 'wallet':return walletAction(key,el)
    case 'walletFilter':state.walletFilter=key;return render(0)
    case 'all':remember();state.eventsTab='tour';resetFilters();return go('events',true)
    case 'slide':return slide(+key)
    case 'auto':state.auto=!state.auto;return slide(state.slide)
    case 'dates':state.showDates=!state.showDates;return render(0,0)
    case 'filter':return openFilter()
    case 'reset':resetFilters();closeSheet();return render(0,0)
    case 'clearConditions':
    case 'apply':
      setConditions(action==='clearConditions'?[]:[...modal.querySelectorAll('input:checked')].map(n=>n.value))
      closeSheet();return render(0)
    case 'more':state[limitKey()]+=5;return render()
    case 'day':
      state[dateKey()]=key
      if(state.eventsTab!=='cash')state[limitKey()]=5
      return render(0)
    case 'cashRules':return showCashRules()
    case 'openOnly':state.openOnly=!state.openOnly;return render(0)
    case 'eventsTab':
      state.eventsTab=key
      history.replaceState(history.state,'',key==='cash'?'#events/cash':'#events')
      return render(0,0)
    case 'detailTab':{
      const action=el.dataset.do
      const closing=el.getAttribute('aria-expanded')==='true'
      const y=el.getBoundingClientRect().top
      state.detailTab=key==='info'?(closing?'compact':''):closing?'':key
      render()
      const anchor=main.querySelector('[data-do="'+action+'"]')
      if(anchor){
        const top=anchor.getBoundingClientRect().top
        const target=closing?y:main.getBoundingClientRect().top+12
        main.scrollTop+=top-target
      }
      return
    }
    case 'newsCat':case 'recordsTab':case 'searchCat':
      state[action]=key;return render(0,0)
    case 'save':
      if(!state.logged)return loginSheet()
      if(saved(e))state.saved.delete(key);else state.saved.add(key)
      render();return toast(saved(e)?t('已加入收藏','已加入收藏','Event saved'):t('已取消收藏','已取消收藏','Bookmark removed'))
    case 'join':return registration(e)
    case 'confirm':
      if(!$('#ack')?.checked||!state.logged||e.phase!=='soon'||joined(e)||full(e))return
      el.disabled=true;state.joined.add(key);render()
      return sheet(t('預先登記成功','预先登记成功','Registration confirmed'),`<div class="stack complete"><i>${icon('check')}</i><h3>${titleOf(e)}</h3><p>${simpleDate(e.start)}　${hm(e.start)} · ${tr(zones[state.zone])}</p><p class="muted note">${t('請於截止入場前出示已登記的賽事頁面。','请于截止入场前出示已登记的赛事页面。','Show your event page at reception before last entry.')}</p>${btn('myEvents',t('查看已登記賽事','查看已登记赛事','My registrations'),'primary wide')}${btn('close',t('完成','完成','Done'),'wide')}</div>`)
    case 'myEvents':state.recordsTab='joined';return go('records')
    case 'withdraw':
      return sheet(t('確認取消登記？','确认取消登记？','Cancel registration?'),`<div class="stack"><h3>${titleOf(e)}</h3><p>${simpleDate(e.start)}　${hm(e.start)}</p><div class="pair">${btn('close',t('保留登記','保留登记','Keep'),'secondary')}${btn('cancel:'+key,t('取消登記','取消登记','Cancel registration'),'danger')}</div></div>`)
    case 'cancel':state.joined.delete(key);closeSheet();render();return toast(t('登記已取消','登记已取消','Registration cancelled'))
    case 'clearSearch':state.query=state.searchDate='';state.searchCat='all';render(0);return $('#q').focus()
    case 'alert':state.read.add(alerts[key]);return go(alerts[key].route)
    case 'readAll':myAlerts().forEach(a=>state.read.add(a));return render()
    case 'leave':state.demo='';return back()
    case 'retry':state.demo='';if(!offline())syncAt=now();render();if(offline())toast(t('網絡仍未連接','网络仍未连接','Still offline'));return
  }
}
document.addEventListener('click',ev=>{
  if(ev.target===modal)return closeSheet()
  const el=ev.target.closest('[data-do]')
  if(!el||el.disabled)return
  const [action,key='']=el.dataset.do.split(':')
  handle(action,key,el)
})
modal.addEventListener('cancel',ev=>{ev.preventDefault();closeSheet()})
document.addEventListener('keydown',ev=>{
  if(ev.key==='Escape'&&!modal.open&&!tabs.some(tab=>tab[0]===route()))back()
})
document.addEventListener('input',ev=>{
  const el=ev.target
  if(el.type==='date'&&el.closest('.date-picker'))el.closest('.date-picker').querySelector('.date-value').textContent=dateLabel(el.value)
  if(el.id==='ack')modal.querySelector('[data-do^="confirm:"]').disabled=!el.checked
  if(el.id==='q'||el.id==='searchDate'){
    state[el.id==='q'?'query':'searchDate']=el.value
    $('#results').innerHTML=searchResults()
  }
})
let touch
main.addEventListener('touchstart',ev=>{touch=ev.target.closest('.hero')?ev.touches[0]:null},{passive:true})
main.addEventListener('touchend',ev=>{
  const point=ev.changedTouches[0]
  if(touch&&Math.abs(touch.clientX-point.clientX)>44&&Math.abs(touch.clientY-point.clientY)<36)slide(state.slide+(touch.clientX>point.clientX?1:-1))
  touch=null
},{passive:true})
window.addEventListener('offline',bannerStatus)
window.addEventListener('online',()=>{syncAt=now();render()})
render(0)
if(state.demo==='loading')setTimeout(()=>{state.demo='';render(0)},1600)
setInterval(tick,1000)
