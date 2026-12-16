// Member preferences and the identity used in this session.
const memberId = 'RR-1001'
const memberSpade = 'M20 6.7C17.7 11.5 7 16.1 7 22.4c0 6.1 7.9 8 11.6 3.5-.3 3.1-1.5 5.4-4 7.1h10.8c-2.5-1.7-3.7-4-4-7.1C25.1 30.4 33 28.5 33 22.4 33 16.1 22.3 11.5 20 6.7Z'
const memberLabels = {
  lang:['語言','语言','Language'],
  zone:['時區','时区','Time zone'],
  alerts:['通知設定','通知设置','Notifications'],
  privacy:['私隱設定','隐私设置','Privacy'],
  logout:['登出','退出登录','Sign out'],
  login:['會員登入','会员登录','Member sign-in']
}
const memberSwitches = {
  events:['賽事異動','赛事变更','Tournament changes'],
  news:['新聞及公告','新闻和公告','News and announcements'],
  results:['賽果公布','赛果公布','Tournament results'],
  visible:['公開暱稱','公开昵称','Show my nickname publicly']
}
function memberPattern() {
  const contours = Array.from({length:12},(_,i)=>
    `<path d="${memberSpade}" transform="translate(20 20) scale(${.58+i*.075}) translate(-20 -20)" vector-effect="non-scaling-stroke"/>`
  ).join('')
  return `<svg class="rrm-pattern" aria-hidden="true" viewBox="0 0 40 40">${contours}</svg>`
}
function memberCard() {
  return `<div class="rrm-card">
    ${memberPattern()}
    <div class="rrm-heading">
      <div class="rrm-brand"><svg aria-hidden="true" viewBox="0 0 40 40"><path d="${memberSpade}"/></svg>River Room</div>
      ${state.logged?`<span class="rrm-id">${memberId}</span>`:''}
    </div>
    ${state.logged?`<h2>${people[me]}</h2>${walletLink()}${memberLinks()}`:
    `<button class="primary" data-do="member:login" aria-haspopup="dialog">${tr(memberLabels.login)}</button>`}
  </div>`
}
function memberLinks() {
  const options=[
    ['mine',awardsFor(me).length,t('獲獎記錄','获奖记录','Results')],
    ['joined',state.joined.size,t('已登記','已登记','Registered')],
    ['saved',state.saved.size,t('我的收藏','我的收藏','Saved')]
  ]
  return `<div class="rrm-stats">${options.map(([tab,count,label])=>
    `<button data-do="member:${tab}"><strong>${num(count)}</strong><span>${label}</span></button>`
  ).join('')}</div>`
}
function memberRow(key,glyph,value='') {
  return `<button data-do="member:${key}" class="rrm-row" aria-haspopup="dialog">
    ${icon(glyph)}
    <span class="rrm-setting"><span>${tr(memberLabels[key])}</span>
    ${value?`<span class="rrm-value">${value}</span>`:''}</span>${icon('right')}
  </button>`
}
function profilePage() {
  const help = [['rules','news'],['faq','help'],['about','info'],['privacy','lock'],['terms','cards']]
  return `<div class="rrm-profile">
    ${memberCard()}
    <section class="rrm-menu panel">
        <h2>${t('偏好設定','偏好设置','Preferences')}</h2>
        ${memberRow('lang','globe',languages[state.lang])}
        ${memberRow('zone','clock',zoneName())}
        ${state.logged?memberRow('alerts','bell')+memberRow('privacy','lock'):''}
    </section>
    <section class="rrm-menu panel">
        <h2>${t('資訊與支援','信息与支持','Information and support')}</h2>
        ${nav('club',icon('pin')+'<span>'+tr(club.name)+'</span>'+icon('right'),'rrm-row')}
        ${help.map(([page,glyph])=>nav('read/'+page,icon(glyph)+'<span>'+tr(reading[page].title)+'</span>'+icon('right'),'rrm-row')).join('')}
    </section>
    ${state.logged?`<button class="rrm-signout" data-do="member:logout" aria-haspopup="dialog">${icon('logout')}${tr(memberLabels.logout)}</button>`:''}
  </div>`
}
function memberOptions(key) {
  const list=key==='lang'?languages:zones.map(z=>tr(z)+' · UTC'+(z[3]>=0?'+':'')+z[3])
  sheet(tr(memberLabels[key]),`<div class="rrm-options">${list.map((name,i)=>`
    <button data-do="member:${key}-${i}" class="rrm-row" aria-pressed="${state[key]===i}">
      <span${key==='lang'?' lang="'+['zh-Hant','zh-Hans','en'][i]+'"':''}>${name}</span>
      ${state[key]===i?`<i class="rrm-check">${icon('check')}</i>`:''}
    </button>`).join('')}</div>`)
}
function memberSwitch(key) {
  const enabled=key==='visible'?state.visible:state.notify[key]
  return `<button data-do="member:toggle-${key}" class="rrm-row" role="switch" aria-checked="${enabled}">
    <span>${tr(memberSwitches[key])}</span><span class="rrm-track" aria-hidden="true"></span>
  </button>`
}
function loginSheet() {
  sheet(tr(memberLabels.login),`<div class="stack">
    <p class="note muted">${t('使用此裝置已儲存的會員身分登入。','使用此设备已保存的会员身份登录。','Sign in with the member profile saved on this device.')}</p>
    <button class="rrm-row rrm-identity" data-do="member:signin">
      <i class="tile">${icon('user')}</i><span><strong>${people[me]}</strong><br><span class="note muted">${memberId}</span></span>
      <span class="rrm-enter">${t('登入','登录','Sign in')}</span>
    </button>
  </div>`)
}
function memberAction(key) {
  const [kind,value]=key.split('-')
  if(kind==='lang'||kind==='zone'){
    if(value===undefined)return memberOptions(kind)
    const next=Number(value)
    if(!(kind==='lang'?languages:zones)[next])return
    if(kind==='zone'&&state.zone!==next)state.day=state.pastDay=state.cashDay=state.searchDate=''
    state[kind]=next
    closeSheet()
    render()
    return
  }
  if(key==='dismiss')return closeSheet()
  if(key==='signin'){
    state.logged=true
    closeSheet()
    render()
    return toast(t('已登入','已登录','Signed in'))
  }
  if(key==='login'||!state.logged)return loginSheet()
  if(['mine','joined','saved'].includes(key)){
    state.recordsTab=key
    return go('records')
  }
  if(key==='logout'){
    return sheet(t('確定登出？','确认退出登录？','Sign out?'),`<div class="stack">
      <p>${t('登出後，請重新登入以查看你的登記及獲獎記錄。','退出后，请重新登录以查看你的登记及获奖记录。','Sign in again to view your registrations and results.')}</p>
      <button class="danger wide" data-do="member:confirm">${t('確認登出','确认退出','Sign out')}</button>
      <button class="secondary wide" data-do="member:dismiss">${t('取消','取消','Cancel')}</button>
    </div>`)
  }
  if(key==='confirm'){
    state.logged=false
    closeSheet()
    render()
    const signIn=document.querySelector('[data-do="member:login"]')
    signIn?.scrollIntoView({block:'center'})
    signIn?.focus({preventScroll:true})
    return toast(t('已登出','已退出登录','Signed out'))
  }
  if(key==='alerts'){
    return sheet(tr(memberLabels.alerts),`<div class="rrm-options">${['events','news','results'].map(memberSwitch).join('')}</div>`)
  }
  if(key==='privacy'){
    return sheet(tr(memberLabels.privacy),`<div class="rrm-options">${memberSwitch('visible')}</div>
      <p class="note muted">${t('關閉後，公開排名和賽果只會顯示「匿名選手」。','关闭后，公开排名和赛果只会显示“匿名选手”。','When this is off, your name appears as “Anonymous” in public standings and results.')}</p>`)
  }
  if(kind==='toggle'&&Object.hasOwn(memberSwitches,value)){
    const settings=value==='visible'?state:state.notify
    settings[value]=!settings[value]
    document.querySelector(`[data-do="member:${key}"]`)?.setAttribute('aria-checked',String(settings[value]))
    render()
  }
}
