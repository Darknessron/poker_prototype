// Each transfer is one entry shared by the two members in this session.
const initialChips = 10000
const chipTransfers = [
  {from:me,to:4,amount:500,at:atHK(3,'19:22')},
  {from:0,to:me,amount:1200,at:atHK(5,'15:48')},
  {from:me,to:5,amount:2000,at:atHK(8,'20:35')},
  {from:6,to:me,amount:1000,at:atHK(10,'18:10')},
  {from:me,to:2,amount:1500,at:atHK(14,'14:05')},
  {from:4,to:me,amount:2500,at:atHK(15,'18:32')},
  {from:me,to:3,amount:1000,at:atHK(16,'11:26')},
  {from:1,to:me,amount:1800,at:atHK(16,'16:08')}
]
const playerNumber = id => id===me ? memberId : 'RR-'+(1002+id-(id>me?1:0))
const walletTitle = view => view==='history'
  ? t('交易紀錄','交易记录','Transactions') : t('我的籌碼','我的筹码','My chips')
const transferLabel = () => t('轉移籌碼','转移筹码','Transfer chips')
const openingLabel = () => t('初始籌碼','初始筹码','Starting chips')
const availableLabel = () => t('可用餘額','可用余额','Available balance')
const afterLabel = () => t('轉移後餘額','转移后余额','Balance after transfer')
const recipientLabel = () => t('收款人','收款人','Recipient')
const signedChips = n => (n<0?'−':'+')+num(Math.abs(n))

function chipActivity(id){
  const entries=[{amount:initialChips,at:atHK(1,'10:00')}]
  for(const {event,amount} of awardsFor(id)){
    entries.push({event,amount,at:event.updated})
  }
  for(const {from,to,amount,at} of chipTransfers){
    if(from===id)entries.push({other:to,amount:-amount,at})
    if(to===id)entries.push({other:from,amount,at})
  }
  // Awards and player transfers interleave, so calculate each receipt in time order.
  entries.sort((a,b)=>a.at-b.at)
  let balance=0
  return entries.map((entry,index)=>{
    const before=balance
    balance+=entry.amount
    return {...entry,index,before,after:balance}
  })
}
const chipBalance = id => chipActivity(id).at(-1).after

function walletLink(){
  return nav('wallet',`<span class="row">${icon('chip')}${walletTitle()}</span>
    <span class="row"><strong>${num(chipBalance(me))}</strong>${icon('right')}</span>`,'rrw-link spread')
}
function entryTitle(entry){
  if(entry.event)return titleOf(entry.event)
  if(entry.other==null)return openingLabel()
  const direction=entry.amount<0?t('轉出','转出','To'):t('轉入','转入','From')
  return direction+' '+people[entry.other]
}
function entryTime(entry){
  return dayText(entry.at)+'　'+hm(entry.at)
}
function entryList(entries){
  if(!entries.length)return `<p class="panel rrw-empty muted">${t('尚無轉出紀錄','暂无转出记录','No outgoing transfers yet.')}</p>`
  return `<div class="panel linked rrw-list">${entries.map(entry=>{
    const glyph=entry.event?'trophy':entry.other==null?'chip':entry.amount<0?'sent':'received'
    return btn('wallet:entry-'+entry.index,`<i class="tile">${icon(glyph)}</i>
      <span><b>${entryTitle(entry)}</b><small>${entryTime(entry)}</small></span>
      <span class="row"><strong>${signedChips(entry.amount)}</strong>${icon('right')}</span>`,'rrw-entry')
  }).join('')}</div>`
}
function walletPage(view){
  if(!state.logged)return loginPrompt()
  const entries=chipActivity(me).reverse()
  if(view==='history'){
    const options=[['all',t('全部','全部','All')],['in',t('增加','增加','In')],['out',t('減少','减少','Out')]]
    const scope=state.walletFilter
    const rows=entries.filter(e=>scope==='all'||(scope==='in'?e.amount>0:e.amount<0))
    return `<div class="stack rrw">${segments(options,scope,'walletFilter')}${entryList(rows)}</div>`
  }
  const balance=entries[0].after, awards=awardTotal(entries.filter(e=>e.event))
  return `<div class="stack rrw">
    <div class="rrm-card rrw-balance">
      ${memberPattern()}
      <div class="rrw-identity spread"><b>${people[me]}</b><span class="rrm-id">${memberId}</span></div>
      <div>
        <div class="row rrw-label">${icon('chip')}${availableLabel()}</div>
        <div class="row baseline rrw-figure"><strong>${num(balance)}</strong>${t('籌碼','筹码','chips')}</div>
      </div>
      <div class="spread rrw-awards">
        <span>${t('累計獲獎積分','累计获奖积分','Total award points')}</span>
        <strong>${num(awards)}</strong>
      </div>
    </div>
    <button class="primary wide" data-do="wallet:send" aria-haspopup="dialog" ${balance?'':'disabled'}>${icon('transfer')}${transferLabel()}</button>
    ${balance?'':`<p class="note muted">${t('目前沒有可轉移的籌碼。','目前没有可转移的筹码。','You have no chips to transfer.')}</p>`}
    <section>
      <div class="spread rrw-heading">
        <h2>${t('近期紀錄','近期记录','Recent activity')}</h2>
        ${nav('wallet/history',t('查看全部','查看全部','View all')+icon('right'),'row',t('查看全部交易紀錄','查看全部交易记录','View all transactions'))}
      </div>
      ${entryList(entries.slice(0,5))}
    </section>
  </div>`
}
function showEntry(index){
  const entry=chipActivity(me)[index]
  if(!entry)return
  const counterparty=entry.amount<0?recipientLabel():t('轉出人','转出人','Sender')
  const category=entry.event?t('賽事獲獎','赛事获奖','Tournament award'):entry.other==null?openingLabel()
    :entry.amount<0?t('轉出籌碼','转出筹码','Chips sent'):t('收到籌碼','收到筹码','Chips received')
  walletSheet(t('交易明細','交易明细','Transaction details'),`
    <div class="rrw-receipt"><b>${category}</b><strong>${signedChips(entry.amount)}</strong></div>
    <div class="ticket">
      ${entry.event?field(t('賽事','赛事','Tournament'),titleOf(entry.event)):''}
      ${entry.other!=null?field(counterparty,identity(entry.other)):''}
      ${field(t('時間','时间','Date and time'),entryTime(entry)+'<small>'+zoneName()+'</small>')}
      ${field(t('交易前餘額','交易前余额','Previous balance'),num(entry.before))}
      ${field(t('交易後餘額','交易后余额','New balance'),num(entry.after))}
      ${field(t('交易編號','交易编号','Transaction ID'),memberId+'-'+String(index+1).padStart(4,'0'))}
    </div>
    ${entry.event?nav('event/'+entry.event.id,t('查看賽果','查看赛果','View results'),'secondary wide'):''}
  `)
}

function walletSheet(title,body){
  sheet(title,`<div class="rrw stack">${body}</div>`)
  // The dialog stays open between steps, so native autofocus only runs once.
  $('#sheetTitle').focus({preventScroll:true})
}
function identity(id){
  return `${people[id]}<small>${playerNumber(id)}</small>`
}
function recipientChoices(query){
  const normalize=value=>value.normalize('NFKC').toLowerCase().replace(/[\s-]/g,'')
  const term=normalize(query)
  const self=term===normalize(people[me])||term===normalize(memberId)||term===memberId.slice(3)
  const recent=chipTransfers.slice().reverse().map(tx=>tx.from===me?tx.to:tx.from)
  const recipients=[...new Set([...recent,...people.keys()])].filter(id=>id!==me&&
    (normalize(people[id]).includes(term)||normalize(playerNumber(id)).includes(term)))
  if(self||!recipients.length){
    return `<p class="rrw-empty muted" role="status">${self
      ?t('不能轉給自己，請選擇其他玩家。','不能转给自己，请选择其他玩家。','Choose a player other than yourself.')
      :t('找不到玩家，請核對姓名或會員編號。','找不到玩家，请核对姓名或会员编号。','No player found. Check the name or member ID.')}</p>`
  }
  return recipients.map(id=>btn('wallet:pick-'+id,`
    <i class="rrw-avatar" aria-hidden="true">${people[id].split(' ').map(word=>word[0]).join('')}</i>
    <span>${identity(id)}</span>${icon('right')}`,'rrm-row')).join('')
}
function chooseRecipient(){
  walletSheet(transferLabel(),`
    <label class="rrw-search">${icon('search')}
      <span class="sr-only">${t('搜尋收款人姓名或會員編號','搜索收款人姓名或会员编号','Find a recipient by name or member ID')}</span>
      <input id="wallet-search" type="search" autocomplete="off" placeholder="${t('姓名或編號','姓名或编号','Name or ID')}">
    </label>
    <div><h3>${recipientLabel()}</h3><div id="wallet-players">${recipientChoices('')}</div></div>
  `)
  $('#wallet-search').addEventListener('input',e=>{
    const list=$('#wallet-players')
    list.innerHTML=recipientChoices(e.target.value)
    list.scrollTop=0
  })
}
function enterAmount(to,value=''){
  if(to===me||!people[to])return
  const balance=chipBalance(me)
  walletSheet(transferLabel(),`
    <div class="spread rrw-to">
      <div><small>${recipientLabel()}</small><b>${identity(to)}</b></div>
      ${btn('wallet:send',t('更換','更换','Change'),'rrw-change')}
    </div>
    <form class="stack" novalidate>
      <div>
        <div class="spread rrw-labels">
          <label for="wallet-amount">${t('轉移數量','转移数量','Amount')}</label>
          <span class="muted note">${availableLabel()} ${num(balance)}</span>
        </div>
        <input id="wallet-amount" type="text" inputmode="numeric" required autocomplete="off" placeholder="0" value="${value}" aria-describedby="wallet-error">
      </div>
      <div class="rrw-quick">${[500,1000,2000].map(n=>`<button type="button" data-do="wallet:quick-${n}" ${n>balance?'disabled':''}>${num(n)}</button>`).join('')}</div>
      <div class="rrw-projection">
        <p id="wallet-error" class="note" role="alert"></p>
        <div class="field"><span>${afterLabel()}</span><strong id="wallet-after" role="status"></strong></div>
      </div>
      <button class="primary wide" type="submit">${t('下一步','下一步','Next')}</button>
    </form>
  `)
  const input=$('#wallet-amount'), submit=modal.querySelector('[type=submit]')
  function validate(){
    const raw=input.value.normalize('NFKC').trim()
    const amount=/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(raw)?Number(raw.replaceAll(',','')):0
    let error=''
    if(amount<1)error=t('請輸入大於 0 的整數。','请输入大于 0 的整数。','Enter a whole number greater than zero.')
    else if(amount>balance)error=t('餘額不足，最多可轉移 ','余额不足，最多可转移 ','Insufficient balance. Maximum ')+num(balance)
    $('#wallet-error').textContent=raw?error:''
    input.setAttribute('aria-invalid',String(Boolean(raw&&error)))
    $('#wallet-after').textContent=error?'—':num(balance-amount)
    submit.disabled=Boolean(error)
    for(const button of modal.querySelectorAll('.rrw-quick button')){
      button.setAttribute('aria-pressed',String(!error&&button.dataset.do==='wallet:quick-'+amount))
    }
    return error?0:amount
  }
  validate()
  input.addEventListener('input',validate)
  input.form.addEventListener('submit',event=>{
    event.preventDefault()
    const amount=validate()
    if(amount)reviewTransfer(to,amount,balance)
  })
}
function reviewTransfer(to,amount,balance){
  const after=balance-amount
  walletSheet(t('確認轉移','确认转移','Review transfer'),`
    <div class="ticket">
      ${field(recipientLabel(),identity(to))}
      ${field(t('轉移數量','转移数量','Amount'),num(amount))}
      ${field(availableLabel(),num(balance))}
      ${field(afterLabel(),num(after))}
    </div>
    <p id="wallet-warning" class="note muted">${t('請核對收款人和會員編號，轉移後無法撤回。','请核对收款人和会员编号，转移后无法撤回。','Check the name and member ID. This transfer cannot be undone.')}</p>
    <div class="rrw-actions">
      ${btn('wallet:edit',t('修改','修改','Edit'),'secondary')}
      <button class="primary" data-do="wallet:confirm" aria-describedby="wallet-warning">${t('確認轉移','确认转移','Confirm transfer')}</button>
    </div>
  `)
  modal.querySelector('[data-do="wallet:edit"]').addEventListener('click',()=>enterAmount(to,amount))
  modal.querySelector('[data-do="wallet:confirm"]').addEventListener('click',event=>{
    if(!state.logged||!modal.open||!event.currentTarget.isConnected)return
    if(chipBalance(me)!==balance)return enterAmount(to,amount)
    event.currentTarget.disabled=true
    chipTransfers.push({from:me,to,amount,at:now()})
    render(0)
    walletSheet(t('轉移成功','转移成功','Transfer complete'),`
      <div class="complete stack"><i>${icon('check')}</i><h3>${t('已轉出 ','已转出 ','Sent ')}${num(amount)}${t(' 籌碼',' 筹码',' chips')}</h3></div>
      <div class="ticket">${field(recipientLabel(),identity(to))}${field(afterLabel(),num(after))}</div>
      ${btn('wallet:done',t('完成','完成','Done'),'primary wide')}
    `)
  },{once:true})
}
function walletAction(key,el){
  if(!state.logged||!el.isConnected)return
  const [action,value]=key.split('-')
  if(action==='done')return closeSheet()
  if(action==='entry')return showEntry(+value)
  if(action==='send')return chooseRecipient()
  if(action==='pick')return enterAmount(+value)
  if(action==='quick'){
    const input=$('#wallet-amount')
    input.value=num(+value)
    input.dispatchEvent(new Event('input'))
  }
}
