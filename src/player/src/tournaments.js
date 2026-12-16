// One registration count drives the list, detail and confirmation flows.
const booked=e=>e.reserved==null?null:e.reserved+Number(state.joined.has(e.id))
const full=e=>e.capacity!=null&&booked(e)>=e.capacity
const totalCost=()=>t('總買入','总买入','Total buy-in')
function regState(e){
  if(joined(e))return badge(e,true)
  if(full(e))return `<span class="badge cancel">${t('已額滿','已满额','Full')}</span>`
  if(e.start-now()<=90*60000)return `<span class="badge live"><i></i>${t('即將開始','即将开始','Starting soon')}</span>`
  return `<span class="badge">${t('登記中','登记中','Registering')}</span>`
}
function capacityRow(e,detail=false){
  if(e.phase!=='soon')return ''
  const title=t('報名進度','报名进度','Registration')
  const count=booked(e),total=e.capacity
  const known=Number.isInteger(count)&&count>=0
  const hasRatio=known&&Number.isInteger(total)&&total>0&&count<=total
  const figures=hasRatio?num(count)+'/'+num(total):num(known?count:null)
  const caption=t('已登記人數','已登记人数','Registrations')+' '+figures
  return `<div class="spread participation">${detail?'<h3>'+title+'</h3>':regState(e)}
    ${detail&&joined(e)?badge(e,true):''}<span class="capacity">${caption}</span></div>
    ${hasRatio?`<progress class="fill-level" aria-label="${title}" aria-valuetext="${caption}" max="${total}" value="${count}">${figures}</progress>`:''}`
}
function listingStatus(e){
  if(e.phase==='soon')return capacityRow(e)
  if(isLive(e)){
    const info=liveInfo(e)
    return `<div class="row participation live-status">${badge(e)}
      <span>${tier(info.level)}</span><b data-count="${e.id}">${duration(info.seconds)}</b></div>
      <div class="spread live-counts note muted">
        <span>${t('剩餘選手 '+num(e.left)+' 人','剩余选手 '+num(e.left)+' 人',num(e.left)+' players left')}</span>
        <span>${t('參賽 '+num(e.entries)+' 人次','参赛 '+num(e.entries)+' 人次',num(e.entries)+' entries')}</span>
      </div>`
  }
  if(unavailable(e))return `<div class="row participation reason">${badge(e)} <span>${reason(e)}</span></div>`
  return `<div class="spread participation">${badge(e)}<span>${e.entries} ${t('人次參賽','人次参赛','entries')}</span></div>`
}
function eventCard(e,showDate=true){
  const format=({pressure:t('均分獎池','均分奖池','Equal split'),mystery:t('神秘賞金','神秘赏金','Bounty'),classic:t('淘汰賽','淘汰赛','Freezeout'),deep:t('深籌碼','深筹码','Deep stack'),friday:t('超快速','超快速','Turbo')})[e.key]||'NLH'
  const schedule=showDate?(ymd(e.start)===ymd(now())?t('今天','今天','Today'):md(e.start))+' '+hm(e.start):starts(e)
  return `<article class="panel fixture" data-event="${e.id}">
    <div class="fixture-head"><i class="tile">${icon(e.key==='pressure'?'star':e.glyph)}</i>
      <div class="fixture-title"><h3>${nav('event/'+e.id,titleOf(e),'stretch')}</h3>
       <p>${showDate?format+' · ':''}${schedule}</p></div>
      <span class="price"><span class="sr-only">${feeLabel()} </span>${cash(e.fee)}</span>
    </div>
    ${listingStatus(e)}
    <div class="fixture-end"><div class="pool"><strong>${pts(e.pool)}</strong><span>${poolLabel()}</span></div>
    ${saveBtn(e)}${eventAction(e)}</div>
  </article>`
}
const filterTitle=cashTab=>cashTab?t('篩選現金桌','筛选现金桌','Filter cash tables'):t('篩選賽事','筛选赛事','Filter events')
function eventFilter(cashTab){
  const count=cashTab?cashSelections().length:state[filterKey()].length
  return btn('filter',icon('funnel')+(count?'<i>'+count+'</i>':''),'round filter',filterTitle(cashTab))
}
function dateStrip(times,selected){
  const days=Array.from(new Set(times.map(ymd)))
  if(selected&&!days.includes(selected))days.unshift(selected)
  return `<div class="datebar"><div class="days">${['',...days].map(day=>{
    const x=Date.parse(day+'T12:00:00Z')
    return btn('day:'+day,day?`<span>${day===ymd(snapshot)?t('今天','今天','Today'):wd(x)}</span><b>${md(x)}</b>`:labelAll(),'date-pill'+(selected===day?' chosen':''))
  }).join('')}</div></div>`
}
function matchList(){
  const isPast=archive(),allEvents=isPast?past:events.filter(e=>e.phase!=='end')
  const selected=state[dateKey()],f=state[filterKey()],limit=state[limitKey()]
  const phases=f.filter(k=>k in labels),fees=f.filter(k=>k.startsWith('fee'))
  const view=allEvents.filter(e=>(!selected||ymd(e.start)===selected)&&(!phases.length||phases.includes(phase(e)))&&
    (!fees.length||fees.includes(e.fee<=300?'fee1':e.fee<=500?'fee2':'fee3')))
  const filtered=!!(selected||f.length)
  const reset=t('清除篩選','清除筛选','Clear filters')
  const count=`<span>${view.length} ${t('場賽事','场赛事',view.length===1?'event':'events')} · ${zoneName()}</span>`
  const group=rows=>rows.map(e=>eventCard(e)).join('')
  // Upcoming entries remain chronological. The two live clocks are always accessible.
  const scheduled=view.filter(e=>e.phase==='soon'),running=view.filter(isLive),changed=view.filter(unavailable)
  const regular=!isPast&&!filtered
  const paginate=regular?scheduled:view
  const more=paginate.length>limit?btn('more',t('載入更多','加载更多','Load more'),'secondary wide'):''
  const liveGroup=regular&&running.length?sectionHead(t('即時賽況','即时赛况','Live now'))+group(running):''
  const changes=regular&&changed.length?sectionHead(t('賽程異動','赛程变更','Schedule changes'))+group(changed):''
  return `${filtered?`<div class="spread note muted list-summary">${count}${btn('reset',reset)}</div>`:''}
    <div class="stack fixtures">${group(paginate.slice(0,limit))}${more}${liveGroup}${changes}
    ${!view.length?none(t('查無符合條件的賽事','查无符合条件的赛事','No matching events'),t('請調整日期或篩選條件。','请调整日期或筛选条件。','Try another date or filter.'),'reset',reset):''}</div>
    ${!filtered?'<div class="updated note muted">'+count+'</div>':''}`
}
function eventsPage(id){
  const active=id==='cash'?'cash':state.eventsTab
  const options=[['tour',t('錦標賽','锦标赛','Tournaments')],['cash',cashName()],['past',t('歷史賽果','历史赛果','Results')]]
  const selected=state[dateKey()]
  const label=state.showDates?t('收起日期','收起日期','Hide dates'):t('選擇日期','选择日期','Select date')
  const calendar=`<button class="round calendar${state.showDates||selected?' active':''}" data-do="dates" aria-label="${label}" aria-expanded="${state.showDates}">${icon('calendar')}</button>`
  let dates=''
  if(state.showDates){
    const times=active==='cash'?cashTables.map(table=>table.opened):
      (active==='past'?past:events.filter(e=>e.phase!=='end')).map(e=>e.start)
    dates=dateStrip(times,selected)
  }
  return `<div class="event-tabs">${segments(options,active,'eventsTab')}${calendar}</div>${dates}`+
    (active==='cash'?cashList():'<div id="schedule">'+matchList()+'</div>')
}

function countdown(e){
  const mins=Math.max(0,Math.ceil((e.start-now())/60000))
  return [Math.floor(mins/1440),Math.floor((mins%1440)/60),mins%60].map(n=>pad(n))
}
function summary(e){
  const units=[t('日','天','Days'),t('時','时','Hrs'),t('分','分','Min')]
  const timer=e.phase==='soon'?`<div class="countdown" data-start="${e.id}" aria-label="${t('開賽倒數','开赛倒数','Time to start')}">${countdown(e).map((n,i)=>`<div><b>${n}</b><span>${units[i]}</span></div>`).join('')}</div>`:''
  return `<section class="ink event-summary fund">
    <div class="spread"><span class="fund-caption">${poolLabel()}</span>${e.phase==='soon'?'':badge(e)}</div>
    <strong>${pts(e.pool)}</strong>${timer}
    ${timer?'':`<p class="note">${simpleDate(e.start)}　${hm(e.start)} · ${tr(zones[state.zone])}</p>`}
  </section>`
}
function detailHeading(key,title,summary,open){
  return `<button class="section-toggle" data-do="detailTab:${key}" aria-expanded="${open}" aria-controls="extra-${key}"><span>${title}</span><small>${summary}</small>${icon('down')}</button>`
}
function awardsPanel(e){
  const values=prizes(e),expanded=state.detailTab==='awards'
  const row=(n,i)=>`<div class="payout"><i class="place" data-rank="${i+1}">${i+1}</i><span class="rank-title">${en()?["1st","2nd","3rd","4th","5th","6th"][i]+" place":rankText(i+1)}</span><b>${pts(n)}</b></div>`
  return `<section class="panel payout-panel">
    ${detailHeading('awards',t('獎項分配','奖项分配','Payout structure'),t('前 6 名','前 6 名','Top 6'),expanded)}
    ${values.slice(0,5).map(row).join('')}
    <div id="extra-awards" ${expanded?'':'hidden'}>${row(values[5],5)}<p class="note muted">${prizeNote(e)}</p></div>
  </section>`
}
function tournamentData(e,info){
  const blinds=state.detailTab==='blinds'
  const expanded=state.detailTab!=='compact'
  return `<section class="panel event-info">
    ${detailHeading('info',t('賽事資訊','赛事信息','Tournament info'),'',expanded)}
    <div id="extra-info" ${expanded?'':'hidden'}>
    ${field(t('賽制','赛制','Format'),e.key==='classic'?t('無限注淘汰賽','无限注淘汰赛','NLH Freezeout'):t('無限注德州撲克','无限注德州扑克','No-Limit Hold’em'))}
    ${field(t('開賽時間','开赛时间','Starts'),dayText(e.start)+'　'+hm(e.start))}
    ${field(t('截止入場','截止入场','Last entry'),hm(e.cut))}
    ${field(feeLabel(),cash(e.fee))}
    ${field(t('起始籌碼','起始筹码','Starting stack'),num(e.chips))}
    ${field(t('起始盲注','起始盲注','Opening blinds'),blindText(e,1))}
    ${field(t('每級時間','每级时间','Level duration'),e.minutes+t(' 分鐘',' 分钟',' min'))}
    ${menuLink('club','pin',tr(club.name))}
    ${menuLink('read/rules','news',tr(reading.rules.title))}
    </div>
  </section>
  <section class="panel blinds-panel">
    ${detailHeading('blinds',t('盲注結構','盲注结构','Blind structure'),e.levels.length+t(' 級',' 级',' levels'),blinds)}
    <div id="extra-blinds" ${blinds?'':'hidden'}>${blinds?blindGrid(e,info):''}</div>
  </section>
  <p class="note muted event-note">${t('每四級休息 10 分鐘。預先登記的選手須於截止入場前到接待處報到。','每四级休息 10 分钟。预先登记的选手须于截止入场前到接待处报到。','There is a 10-minute break every four levels. Check in at reception before late registration closes.')}</p>`
}
function eventPage(e){
  const info=liveInfo(e),active=isLive(e)
  const lead=active?clockPanel(e,info):summary(e)
  const registration=capacityRow(e,true)
  const capacity=registration?`<section class="panel signup">${registration}</section>`:''
  const notice=unavailable(e)?`<div class="panel caution ${e.phase}">${reason(e)}${updated(e)}</div>`:''
  const ranking=active||e.phase==='end'?leaderboard(e):''
  const livePool=active?`<div class="panel pool-stat">${field(poolLabel(),pts(e.pool))}</div>`:''
  return `<div class="stack event-layout">${lead}${notice}${capacity}${ranking}${livePool}${awardsPanel(e)}${tournamentData(e,info)}${updated(e)}</div>`
}
function prizeNote(e){
  return e.key==='pressure'?t('進入獎勵圈的六名選手平分獎池。','进入奖励圈的六名选手平分奖池。','All six qualifying players share the pool equally.'):
    e.key==='mystery'?t('下列名次積分不包括神秘賞金。進入獎勵圈後，淘汰對手可抽取一份賞金。','下列名次积分不包括神秘赏金。进入奖励圈后，淘汰对手可抽取一份赏金。','These points exclude mystery bounties. Eliminate a player in the final six to draw a bounty.'):
    t('本場賽事的前六名選手可獲積分。','本场赛事的前六名选手可获积分。','The top six finishers earn points.')
}
function blindGrid(e,info){
  return `<div class="blinds"><div class="grid3 note muted"><span>${t('級別','级别','Level')}</span><span>${t('小盲 / 大盲','小盲 / 大盲','Blinds')}</span><span>${t('大盲前注','大盲前注','BB ante')}</span></div>
    ${e.levels.map((pair,i)=>`<div class="grid3 ${info.level===i+1?'active':''}"><span>${i+1}</span><b>${blindText(e,i+1)}</b><span>${i<2?'—':num(pair[1])}</span></div>`+((i+1)%4===0&&i<e.levels.length-1?'<div class="note breakline">'+t('休息 10 分鐘','休息 10 分钟','10-minute break')+'</div>':'')).join('')}</div>`
}
function clockPanel(e,info){
  return `<div class="panel clock">
    <div class="spread">${badge(e)}<b>${tier(info.level)}</b></div>
    <strong data-count="${e.id}">${duration(info.seconds)}</strong>
    <div class="spread note muted"><span>${info.phase==='break'?t('休息後進入下一級','休息后进入下一级','Next level after break'):info.phase==='paused'?t('時鐘暫停','时钟暂停','Clock paused'):t('距離休息','距离休息','Break in')+' <span data-until>'+info.untilBreak+'</span>'+t(' 分鐘',' 分钟',' min')}</span><span><span data-stamp>${hm(stamp())}</span> ${zoneName()}</span></div>
    <div class="live-grid">${metric(t('當前盲注','当前盲注','Blinds'),blindText(e,info.level))}${metric(t('下一級盲注','下一级盲注','Next blinds'),blindText(e,info.level+1))}</div>
    <div class="live-grid live-stats">
      ${metric(t('剩餘選手','剩余选手','Players left'),num(e.left))}
      ${metric(t('參賽人次','参赛人次','Entries'),num(e.entries))}
      ${metric(t('平均籌碼','平均筹码','Average stack'),num(e.left?Math.round(e.entries*e.chips/e.left):null))}
    </div>
    </div>`
}
