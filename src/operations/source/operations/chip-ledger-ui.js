(() => {
  'use strict';

  const formats = {
    issue: ['期初入帳', '期初入账', 'Opening balance'],
    buy: ['訂單發放', '订单发放', 'Order issuance'],
    send: ['玩家互轉', '玩家互转', 'Player transfer'],
  };
  const reserve = value => ['club','studio','c','bank','treasury','館內庫存','俱樂部'].includes(value);
  const system = value => !value || ['system','系統','系统','opening','s'].includes(value);
  const canView = app => app.canAccess('orders') && app.can('manage',RiverData.clubId);
  const amount = (app,value) => Number.isSafeInteger(value) ? value.toLocaleString(app.lang) : '—';
  const kind = (app,type) => formats[type] ? app.t(...formats[type]) : '—';
  const stockLabel = app => app.t('館內庫存','馆内库存','Club inventory');
  const stock = () => window.RiverLedger?.stock;
  const unit = app => app.t('積分','积分','points');

  // Signs refer to club inventory. A player-to-player transfer has no inventory delta.
  function movement(app,record,showUnit = false) {
    const sign = reserve(record.from) ? '−' : reserve(record.to) ? '+' : '';
    return `<strong class="ledger-amount rr-amount" data-flow>${sign}${app.esc(amount(app,record.amount))}${
      showUnit ? ' <small>'+app.esc(unit(app))+'</small>' : ''}</strong>`;
  }

  function party(app,id) {
    if (reserve(id)) return {name:stockLabel(app),id:''};
    if (system(id)) return {name:app.t('系統','系统','System'),id:''};
    const player = window.RiverLedger?.players.find(item=>item.id===id) || app.data.players.find(item=>item.id===id);
    return {name:app.l(player?.name) || id,id:player ? id : ''};
  }

  function date(value) {
    const at = Date.parse(value);
    return Number.isFinite(at) ? RiverTiming.venueFields(at) : {date:'',time:''};
  }

  function query(app,filters) {
    if (!canView(app)) return [];
    const term = filters.query.trim().toLocaleLowerCase();
    const compact = term.replace(/[-\s]/g,'');
    return (window.RiverLedger?.records || []).filter(record => {
      if (filters.category && filters.category !== record.type) return false;
      if (filters.date && date(record.at).date !== filters.date) return false;
      if (!term) return true;
      const from = party(app,record.from);
      const to = party(app,record.to);
      return [record.id,record.orderId,record.actor,record.from,record.to,from.name,to.name].some(value=>{
        const text = String(value ?? '').toLocaleLowerCase();
        return text.includes(term) || Boolean(compact && text.replace(/[-\s]/g,'').includes(compact));
      });
    }).sort((first,second)=>Date.parse(second.at)-Date.parse(first.at));
  }

  function hero(app) {
    return `<section class="ledger-stock vellum-card">
      <h2>${app.icon('chips')}${app.esc(stockLabel(app))}</h2>
      <div class="ledger-balance"><strong class="rr-amount" data-ledger-stock aria-live="polite">${app.esc(amount(app,stock()))}</strong>
        <span>${app.esc(unit(app))}</span></div>
    </section>`;
  }

  function updateStock(app,root) {
    const field = root.querySelector('[data-ledger-stock]');
    if (field) field.textContent = amount(app,stock());
  }

  function tabs(app,selected,pending) {
    const e = app.esc;
    const label = app.t('積分管理分頁','积分管理分页','Points management views');
    const badge = pending ? `<span class="ledger-unpaid-pill"><span class="pending-label">${e(
      app.t('全館待發放 '+pending,'全馆待发放 '+pending,pending+' pending overall')
    )}</span><span class="pending-count" aria-hidden="true">${pending}</span></span>` : '';
    return `<div class="tabs ledger-tabs" role="group" aria-label="${e(label)}">
      ${[['ledger',app.status('chipLedger')],['orders',app.status('orders')]].map(([key,name])=>
        `<button type="button" class="tab" data-do="tab" data-tab="${key}" aria-pressed="${key===selected}">${e(name)}${key==='orders' ? badge : ''}</button>`).join('')}
    </div>`;
  }

  function balanceChange(app,label,before,after) {
    const e = app.esc;
    return `<div class="ledger-change">
      <small>${e(label)} (${e(unit(app))})</small>
      <div><span><span class="sr-only">${e(app.t('異動前','变动前','Before'))} </span>
        <strong class="rr-num">${e(amount(app,before))}</strong></span><span aria-hidden="true">→</span>
        <span><span class="sr-only">${e(app.t('異動後','变动后','After'))} </span>
        <strong class="rr-amount">${e(amount(app,after))}</strong></span></div>
    </div>`;
  }

  function row(app,record) {
    const e = app.esc;
    const at = date(record.at);
    const from = party(app,record.from);
    const to = party(app,record.to);
    function identity(value){return `<span class="ledger-party"><strong>${e(value.name)}</strong>${value.id ? '<small>'+e(value.id)+'</small>' : ''}</span>`;}
    return [
      `<strong class="num">${e([at.date.slice(5).replace('-','/'),at.time].filter(Boolean).join(' '))}</strong><small class="cell-sub">${e(record.id)}</small>`,
      `<span class="ledger-kind">${e(kind(app,record.type))}</span>`,
      `<div class="ledger-flow">${identity(from)}<span aria-hidden="true">→</span>${identity(to)}</div>`,
      movement(app,record),
      `<button type="button" class="btn ghost ledger-open" data-do="ledger-details" data-id="${e(record.id)}"
        aria-label="${e(app.t('查看詳情','查看详情','Details')+' '+record.id)}">${e(app.t('查看詳情','查看详情','Details'))}${app.icon('chevron')}</button>`,
    ];
  }

  function details(app,id) {
    if (!canView(app)) return;
    const record = window.RiverLedger?.records.find(item=>String(item.id)===String(id));
    if (!record) return;
    const {t,esc:e} = app;
    const from = party(app,record.from);
    const to = party(app,record.to);
    const at = date(record.at);
    const asName = value => [value.name,value.id].filter(Boolean).join(' · ');
    const transfer = record.type === 'send';
    const side = (value,sign) => e(asName(value)) + (transfer ?
      `<strong class="ledger-side rr-amount" data-flow>${sign}${e(amount(app,record.amount))} ${e(unit(app))}</strong>` : '');
    const order = app.data.orders.find(item=>(item.ledgerOrderId || item.id)===record.orderId || item.id===record.orderId);
    const facts = [
      [t('紀錄編號','记录编号','Record ID'),e(record.id)],
      [t('時間','时间','Time'),e([at.date,at.time].filter(Boolean).join(' '))],
      [t('轉出方','转出方','From'),side(from,'−')],
      [t('接收方','接收方','To'),side(to,'+')],
      [t('經手人','经手人','Operator'),e(system(record.actor) ? t('系統','系统','System') : record.actor)],
    ];
    if (record.orderId) facts.push([t('關聯訂單','关联订单','Related order'),order
      ? `<button type="button" class="text-button" data-ledger-order data-do="order-details" data-id="${e(order.id)}">${e(order.id)}${app.icon('chevron')}</button>`
      : e(record.orderId)]);
    const inventory = reserve(record.from) ? balanceChange(app,stockLabel(app),record.fromBefore,record.fromAfter) :
      reserve(record.to) ? balanceChange(app,stockLabel(app),record.toBefore,record.toAfter) :
        `<p class="editor-help">${e(t('玩家間互轉不影響館內庫存。','玩家间互转不影响馆内库存。','Player transfers leave club inventory unchanged.'))}</p>`;
    const drawer = app.drawer({
      title:t('轉移詳情','转移详情','Transfer details'),
      subtitle:record.id,
      body:`<div class="order-detail ledger-detail">
        <div class="ledger-detail-head"><span class="ledger-kind">${e(kind(app,record.type))}</span>
          ${movement(app,record,true)}</div>
        <dl class="order-facts">${facts.map(([key,value])=>`<div><dt>${e(key)}</dt><dd>${value}</dd></div>`).join('')}</dl>
        ${inventory}</div>`,
      footer:`<button type="button" class="btn ghost" data-ledger-close>${e(t('關閉','关闭','Close'))}</button>`,
    });
    drawer.querySelector('[data-ledger-close]').addEventListener('click',app.closeDrawer);
    drawer.querySelector('[data-ledger-order]')?.addEventListener('click',()=>RiverChipOrders.details(app,order.id));
  }

  window.RiverLedgerUI = {canView,amount,kind,stockLabel,hero,updateStock,tabs,query,row,details,balanceChange};
})();
