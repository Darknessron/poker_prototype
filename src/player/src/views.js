const $=s=>document.querySelector(s)
const main=$('#main'), modal=$('#modal')
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const asset=name=>'assets/'+name+'.webp'
const btn=(action,body,cls='',label='')=>`<button type="button" data-do="${esc(action)}" class="${cls}"${label?' aria-label="'+esc(label)+'"':''}>${body}</button>`
const nav=(route,body,cls='',label='')=>btn('go:'+route,body,cls,label)
const linkOut=(url,body,cls='')=>`<a href="${esc(url)}" class="${cls}" target="_blank" rel="noopener noreferrer">${body}${icon('external')}</a>`
const segments=(items,selected,key)=>`<div class="segments">${items.map(([v,l])=>`<button data-do="${key}:${v}" aria-pressed="${v===selected}">${l}</button>`).join('')}</div>`
const field=(l,v)=>`<div class="field"><span>${l}</span><b>${v}</b></div>`
const metric=(l,v)=>`<div class="metric"><span>${l}</span><strong>${v}</strong></div>`
const sectionHead=(title,action='')=>`<div class="spread section-head"><h2>${title}</h2>${action}</div>`
const menuLink=(to,glyph,label)=>nav(to,icon(glyph)+'<span>'+label+'</span>'+icon('right'),'menu-link')
const simpleDate=ms=>md(ms)+' '+wd(ms)
const none=(title,body='',action='go:events',label=t('查看賽事','查看赛事','Find events'),glyph='search')=>`<div class="empty panel"><i class="tile">${icon(glyph)}</i><h3>${title}</h3>${body?'<p class="muted note">'+body+'</p>':''}${btn(action,label,'secondary')}</div>`
const phase=e=>liveInfo(e).phase
const isLive=e=>['live','break'].includes(e.phase)
const unavailable=e=>['cancel','delayed'].includes(e.phase)
const saved=e=>state.logged&&state.saved.has(e.id)
const joined=e=>state.logged&&state.joined.has(e.id)
const titleOf=e=>tr(e.name)
const labelAll=()=>t('全部','全部','All')
const feeLabel=()=>t('買入','买入','Buy-in')
const poolLabel=()=>t('積分獎池','积分奖池','Prize pool')
const tier=n=>en()?'Level '+n:'第 '+n+t(' 級',' 级','')
const reason=e=>e.phase==='cancel'?t('場館設備檢修，本場賽事取消。','场馆设备检修，本场赛事取消。','Cancelled for equipment maintenance.'):t('賽程調整，新開賽時間將另行公布。','赛程调整，新开赛时间将另行公布。','Postponed due to a schedule change. A new time will be announced.')
const starts=e=>en()?hm(e.start)+' · Last entry '+hm(e.cut):hm(e.start)+t(' 開賽',' 开赛','')+' · '+hm(e.cut)+t(' 截止入場',' 截止入场','')
const updated=e=>`<p class="note muted updated">${t('更新於','更新于','Updated')} ${md(isLive(e)?stamp():e.updated)} <span ${isLive(e)?"data-stamp":""}>${hm(isLive(e)?stamp():e.updated)}</span> · ${zoneName()}</p>`
const saveBtn=e=>btn('save:'+e.id,icon('bookmark',saved(e)),'round save'+(saved(e)?' on':''),saved(e)?t('取消收藏','取消收藏','Remove bookmark'):t('收藏賽事','收藏赛事','Save event'))
function eventAction(e,detail=false){
  const view=unavailable(e)?t('查看詳情','查看详情','Details'):e.phase==='end'?t('查看賽果','查看赛果','Results'):t('即時賽況','即时赛况','Live clock')
  if(e.phase!=='soon')return nav('event/'+e.id,view,isLive(e)?'primary':'secondary')
  if(full(e)&&!joined(e))return detail?'<button class="secondary" disabled>'+t('已額滿','已满额','Full')+'</button>':nav('event/'+e.id,t('查看詳情','查看详情','Details'),'secondary')
  return btn('join:'+e.id,joined(e)?icon('check')+t('已登記','已登记','Registered'):t('預先登記','预先登记','Pre-register'),joined(e)?'secondary registered':'primary')
}
function badge(e,registered=false){
  const p=phase(e)
  return `<span class="badge ${registered?'live':p}">${registered?icon('check'):p==='live'?'<i></i>':icon(({break:'pause',cancel:'close',end:'check',paused:'pause'})[p]||'clock')}${registered?t('已登記','已登记','Registered'):tr(labels[p])}</span>`
}
const lineup=[['mystery','mystery'],['pressure','studio-stack-banner'],['friday','studio-cash-banner']]
function banner(){
  const [id,img]=lineup[state.slide],e=byID(id)
  return `<div class="hero ink" aria-label="${t('精選賽事','精选赛事','Featured tournaments')}">
    <img src="${asset(img)}" alt="" draggable="false">
    ${nav('event/'+id,`<span class="row note">${icon('calendar')}${dayText(e.start)}　${wd(e.start)}　${hm(e.start)}</span><strong>${titleOf(e)}</strong>
      <span class="hero-prize">${poolLabel()} <b>${pts(e.pool)}</b></span>`,'hero-body')}
    <div class="hero-control">${lineup.map((p,i)=>btn('slide:'+i,'<i></i>',i===state.slide?'current':'',titleOf(byID(p[0])))).join('')}
    ${btn('auto',icon(state.auto?'pause':'play',!state.auto),'round',state.auto?t('暫停輪播','暂停轮播','Pause'):t('播放輪播','播放轮播','Play'))}</div>
  </div>`
}
function homePage(){
  const today=events.filter(e=>ymd(e.start)===ymd(snapshot)&&e.phase!=='end')
  return `<div id="featured">${banner()}</div>
    ${nav('club',icon('pin')+'<span>'+tr(club.name)+'</span>'+icon('right'),'venue')}
    ${sectionHead(t('今日賽事','今日赛事','Today')+'<small>'+simpleDate(snapshot)+'</small>',btn('all',t('全部賽事','全部赛事','All events')+icon('right'),'more'))}
    <div class="stack">${today.map(e=>eventCard(e,false)).join('')||none(t('今天沒有賽事','今天没有赛事','No events today'))}</div>
    <p class="muted note updated">${zoneName()}</p>
    ${sectionHead(t('最新消息','最新消息','Latest news'),nav('news',t('更多新聞','更多新闻','All news')+icon('right'),'more'))}
    <div class="panel linked">${articles.slice(0,3).map(a=>nav('article/'+a.id,`<img src="${asset(a.image+'-thumb')}" alt=""><span>${tr(a.title)}<small>${dayText(atHK(a.day,'14:00'))}</small></span>`,'news-mini')).join('')}</div>`
}
function dateLabel(value){
  if(!value)return t('選擇日期','选择日期','Select date')
  const [year,month,day]=value.split('-')
  return en()?new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(value)):[year,month,day].join(' / ')
}
const dateInput=(value,key)=>`<label class="date-input note"><span>${t('日期','日期','Date')}</span>
  <span class="date-picker">${icon('calendar')}<span class="date-value">${dateLabel(value)}</span>
  <input type="date" id="${key}" value="${value}" aria-label="${t('日期','日期','Date')}"></span></label>`
const archive=()=>state.eventsTab==='past'
const dateKey=()=>state.eventsTab==='cash'?'cashDay':archive()?'pastDay':'day'
const filterKey=()=>archive()?'pastFilters':'filters'
const limitKey=()=>archive()?'pastLimit':'limit'
function clubPage(){
  return `<div class="stack">
  <div class="venue-cover"><img src="${asset('news-table')}" alt="" class="club-photo"><div><h2>${tr(club.name)}</h2><span>${en()?"Cheung Sha Wan": "Hong Kong Poker Studio"}</span></div></div>
  <div class="panel club-summary"><h3 class="row">${icon("pin")}${t("地址與交通","地址与交通","Getting here")}</h3>
    <p class="separated venue-address">${tr(club.address).replace(' 號香港',' 號<br>香港').replace(' 号香港',' 号<br>香港')}</p><p class="note muted">${t('港鐵荔枝角站','港铁荔枝角站','Lai Chi Kok MTR station')}</p>
    ${field(t('每日開放','每日开放','Open daily'),club.hours+' HKT')}
  </div>
  <div class="panel"><h3>${t('場館設施','场馆设施','Facilities')}</h3>
    <p class="separated">${t('館內設有十張專業撲克桌及選手休息區。場內螢幕顯示賽事進度、盲注級別及籌碼分佈。','馆内设有十张专业扑克桌及选手休息区。场内屏幕显示赛事进度、盲注级别及筹码分布。','Ten poker tables and a player lounge are available. Venue screens show levels, chip distribution and live tournament updates.')}</p>
    ${linkOut('https://wa.me/85246440040','WhatsApp　'+club.tel,'menu-link')}${linkOut(club.url,t('場館網站','场馆网站','Venue website'),'menu-link')}</div>
    ${sectionHead(t('近期賽事','近期赛事','Upcoming events'),btn('all',labelAll()+icon('right'),'more'))}
    ${events.filter(e=>e.phase==='soon').slice(0,3).map(e=>eventCard(e)).join('')}</div>`
}
const blindText=(e,l)=>e.levels[l-1]?.map(num).join(' / ')||num(null)
const rankText=n=>en()?'#'+n:'第 '+n+' 名'
function leaderboard(e){
  const done=e.phase==='end'
  const pot=prizes(e)
  const total=e.entries*e.chips,unit=total/(e.left*(e.left+1)/2)
  let chips=total
  return `<div class="panel standings"><h3>${done?t('最終排名','最终排名','Final standings'):t('籌碼排名','筹码排名','Chip counts')}</h3>
    <div class="spread muted note separated"><span>${done?e.entries+t(' 人次參賽',' 人次参赛',' entries'):t('公開選手','公开选手','Players')}</span>${done?poolLabel():t('籌碼','筹码','Stack')}</div>
    ${e.order.map((id,i)=>{
      let amount=i===e.left-1?chips:Math.round(unit*(e.left-i)/100)*100
      chips-=amount
      let out=!done&&i>=e.left
      let row=`<i class="place" data-rank="${i+1}">${i+1}</i><span>${person(id)}</span><b>${done?pts(pot[i]):out?t('已淘汰','已淘汰','Out'):num(amount)}</b>`
      return id===me&&!state.visible?'<div class="ranked">'+row+'</div>':nav('player/'+id,row,'ranked'+(out?' muted':''))
    }).join('')}</div>`
}
function personalResults(id){
  const list=awardsFor(id)
  return `${list.length?`<div class="ink score"><div>${t('累計獲獎積分','累计获奖积分','Total points')}</div>
    <strong>${pts(awardTotal(list))}</strong>
    <div class="score-cells">${metric(t('獲獎場次','获奖场次','Scoring events'),list.length)}${metric(t('最佳名次','最佳名次','Best finish'),rankText(Math.min(...list.map(a=>a.place+1))))}</div></div>`:''}
    <div class="panel linked results-list">${list.map(({event:e,place:i,amount})=>{
      return nav('event/'+e.id,`<i class="place" data-rank="${i+1}" aria-hidden="true">${i+1}</i><div class="result-copy"><b>${titleOf(e)}</b><small>${simpleDate(e.start)} · ${hm(e.start)}<span class="sr-only"> ${rankText(i+1)}</span></small></div><strong>${pts(amount)}</strong>${icon('right')}`,'result')
    }).join('')||'<p class="muted">'+t('暫無獲獎記錄','暂无获奖记录','No recorded points')+'</p>'}</div>`
}
function recordsPage(){
  if(!state.logged)return loginPrompt()
  const mode=state.recordsTab,list=events.filter(mode==='joined'?joined:saved)
  return `<div class="stack">${segments([['mine',t('獲獎記錄','获奖记录','Awards')],['joined',t('已登記','已登记','Registered')],['saved',t('收藏','收藏','Saved')]],mode,'recordsTab')}
  ${mode==='mine'?personalResults(me):list.map(e=>eventCard(e)).join('')||none(mode==='joined'?t('暫無已登記賽事','暂无已登记赛事','No registrations'):t('暫無收藏賽事','暂无收藏赛事','No saved events'))}</div>`
}
function playerPage(id){
  if(!Number.isInteger(id)||!people[id]||id===me&&!state.visible)return none(t('選手資料未公開','选手资料未公开','Private profile'))
  return `<div class="stack"><div class="ink player"><i>${people[id].split(' ').map(s=>s[0]).join('')}</i><h2>${people[id]}</h2></div>
    ${events.filter(e=>isLive(e)&&e.order.includes(id)).map(e=>eventCard(e)).join('')}${personalResults(id)}</div>`
}
function loginPrompt(){
  return none(t('登入會員帳戶','登录会员账户','Member sign-in'),t('登入後即可查看個人記錄及通知。','登录后即可查看个人记录及通知。','Sign in to see your records and notifications.'),'login',t('登入','登录','Sign in'),'user')
}
const myAlerts=()=>state.logged?alerts.filter(a=>state.notify[a.kind]):[]
const unread=()=>myAlerts().filter(a=>!state.read.has(a)).length
function inboxPage(){
  if(!state.logged)return loginPrompt()
  const list=myAlerts(),count=unread()
  if(!list.length)return none(t('暫無通知','暂无通知','No notifications'),'','go:profile',t('個人設定','个人设置','Profile settings'),'bell')
  const rows=list.map(a=>{
    const read=state.read.has(a)
    const status=read?t('已讀','已读','Read'):t('未讀','未读','Unread')
    const timestamp=md(a.at)+'　'+hm(a.at)
    const message=tr(a.text)
    return btn('alert:'+alerts.indexOf(a),`<span class="unread${read?' read':''}" aria-hidden="true"></span>
      <span class="result-copy">${message}<small>${timestamp}</small></span>${icon('right')}`,'result',status+' · '+message+' · '+timestamp)
  }).join('')
  return `<div class="spread note inbox-summary">
    <span role="status">${count} ${t('則未讀','条未读','unread')}</span>
    <button type="button" data-do="readAll" ${count?'':'disabled'}>${t('全部標為已讀','全部标为已读','Mark all read')}</button>
  </div><div class="panel linked inbox-list">${rows}</div>`
}
function searchPage(){
  return `<div class="stack"><div class="query">${icon('search')}<input type="search" id="q" aria-label="${t('搜尋','搜索','Search')}" value="${esc(state.query)}" autocomplete="off" placeholder="${t('搜尋賽事、場館、選手或新聞','搜索赛事、场馆、选手或新闻','Events, venue, players or news')}"></div>
    ${segments([['all',labelAll()],['event',t('賽事','赛事','Events')],['club',t('場館','场馆','Club')],['player',t('選手','选手','Players')],['news',t('新聞','新闻','News')]],state.searchCat,'searchCat')}
    ${['all','event','news'].includes(state.searchCat)?'<div class="spread">'+dateInput(state.searchDate,'searchDate')+btn('clearSearch',t('清除','清除','Clear'),'note')+'</div>':''}
    <div id="results">${searchResults()}</div></div>`
}
function searchResults(){
  const q=state.query.trim().toLowerCase(),d=state.searchDate,cat=state.searchCat
  const match=values=>!q||values.join(' ').toLowerCase().includes(q)
  const show=(type,label,items)=>(cat==='all'||cat===type)&&items.length?'<h3>'+label+'</h3><div class="panel linked">'+items.join('')+'</div>':''
  const matches=events.filter(e=>match([...e.name,e.id,md(e.start),ymd(e.start),...labels[phase(e)]])&&(!d||ymd(e.start)===d))
  const playerMatches=people.flatMap((n,i)=>match([n])&&(i!==me||state.visible)&&(!d||cat==='player'||events.some(e=>ymd(e.start)===d&&e.order.includes(i)))?[menuLink('player/'+i,'user',n)]:[])
  const newsMatches=articles.filter(a=>match(a.title)&&(!d||d==='2026-12-'+a.day))
  const initial=cat==='all'&&!q&&!d
  const content=`
    ${show('event',initial?t('熱門賽事','热门赛事','Popular events'):t('賽事','赛事','Events'),(initial?matches.slice(0,3):matches).map(e=>nav('event/'+e.id,`<span class="result-copy">${titleOf(e)}<small>${simpleDate(e.start)}　${hm(e.start)}</small></span>${badge(e)}`,'result')))}
    ${show('event',cashName(),cashSearch(q,d))}
    ${show('club',t('場館','场馆','Venue'),match([...club.name,...club.address,'hkps 荔枝角'])&&(!d||cat==='club'||events.some(e=>ymd(e.start)===d))?[menuLink('club','pin',tr(club.name))]:[])}
    ${show('player',t('公開選手','公开选手','Players'),initial?playerMatches.slice(0,3):playerMatches)}
    ${show('news',t('新聞','新闻','News'),newsMatches.map(a=>menuLink('article/'+a.id,'news',tr(a.title))))}
    `
  return content.trim()?'<div class="stack">'+content+'</div>':none(t('找不到相符結果','找不到相符结果','No matches'),t('請更改關鍵字或清除篩選。','请更改关键词或清除筛选。','Try a different keyword or date.'),'clearSearch',t('清除篩選','清除筛选','Clear search'))
}
