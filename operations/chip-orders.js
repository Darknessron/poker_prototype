(() => {
  'use strict';

  const actions = {unpaid:'createOrder',paid:'payOrder',fulfilled:'issueChips',cancelled:'cancelOrder'};
  const icons = {unpaid:'receipt',paid:'wallet',fulfilled:'chips',cancelled:'cancel'};
  const canManage = app => app.canAccess('orders');
  const number = value => Number(value).toLocaleString('en-US');
  const money = order => RiverMoney.format(order.amount,order.currency);
  const eligible = (app,item) => item.buyins
    ? item.publication === 'published' && !app.isHistory(item) && ['scheduled','live'].includes(app.eventStatus(item))
    : item.publication === 'published' && ['scheduled','open'].includes(item.status);
  const session = (app,id) => [...app.data.tournaments,...app.data.cash].find(item => item.id === id && eligible(app,item));
  const timestamp = iso => {
    const {date,time} = RiverTiming.venueFields(Date.parse(iso));
    return date+' '+time;
  };
  const processing = new Set();
  const account = id => RiverLedger.players.find(player=>player.id===id);
  function players(app) {
    const directory = new Map(RiverLedger.players.map(player=>[player.id,{...player,clubId:RiverData.clubId}]));
    for (const player of app.data.players) {
      if (player.clubId === RiverData.clubId) directory.set(player.id,{...directory.get(player.id),...player});
    }
    return [...directory.values()];
  }

  function actionButton(app,id,status,style,label = app.status(actions[status])) {
    return `<button type="button" class="btn ${style}" data-do="order-action" data-id="${app.esc(id)}" data-status="${status}">
      ${app.icon(icons[status])}${app.esc(label)}</button>`;
  }

  function cancelAction(app,order) {
    return order.status === 'unpaid' && canManage(app) ? actionButton(app,order.id,'cancelled','order-cancel') : '';
  }

  function nextAction(app,order,inDrawer = false) {
    if (!canManage(app) || order.status !== 'unpaid') return '';
    const label = account(order.playerId) ? app.status('payOrder') : app.t('綁定玩家','绑定玩家','Link player');
    return actionButton(app,order.id,'paid',inDrawer ? 'primary' : 'order-next',label);
  }

  function logChange(app,order,status = order.status) {
    app.log(actions[status],order.clubId,[order.id,order.playerName,money(order)].join(' · '));
  }

  function ledgerError(app,code) {
    const {t} = app;
    return {
      funds:t('館內庫存不足，請確認庫存後再試。','馆内库存不足，请确认库存后重试。','Club inventory is insufficient. Check inventory before trying again.'),
      offline:t('目前無法讀寫本機籌碼紀錄。','目前无法读写本地筹码记录。','Local chip records are unavailable.'),
      invalid:t('請確認玩家帳戶、訂單及籌碼數量。','请确认玩家账户、订单及筹码数量。','Check the player account, order, and chip amount.'),
      stale:t('訂單或庫存已更新，請重新開啟並核對。','订单或库存已更新，请重新打开并核对。','The order or inventory has changed. Reopen it to review.'),
      duplicate:t('這筆訂單已發放籌碼。','这笔订单已发放筹码。','Chips have already been issued for this order.'),
    }[code] || t('未能更新籌碼帳本，請稍後再試。','未能更新筹码账本，请稍后重试。','Could not update the chip ledger. Try again later.');
  }

  function bindRecipient(app,order) {
    const {t,esc:e} = app;
    const drawer = app.drawer({
      title:t('綁定玩家帳戶','绑定玩家账户','Link a player account'),
      subtitle:order.id+' · '+order.playerName,
      body:`<section class="order-detail ledger-recipient">
        <p>${e(t('請選擇實際領取籌碼的玩家帳戶。','请选择实际领取筹码的玩家账户。','Select the player account receiving the chips.'))}</p>
        <label class="field"><span>${e(t('搜尋玩家','搜索玩家','Search players'))}</span>
          <input type="search" data-order-bind-search placeholder="${e(t('玩家編號、暱稱或電子郵件','玩家编号、昵称或电子邮件','Player ID, nickname or email'))}" autocomplete="off"></label>
        <div class="ledger-recipients" data-order-bind-list></div>
      </section>`,
      footer:`<button type="button" class="btn ghost" data-order-bind-back>${e(t('返回訂單','返回订单','Back to order'))}</button>`,
    });
    const search = drawer.querySelector('[data-order-bind-search]');
    const results = drawer.querySelector('[data-order-bind-list]');
    const normalize = value => String(value ?? '').normalize('NFKC').toLowerCase().replace(/[\s-]+/g,'');
    function render() {
      const term = normalize(search.value);
      const accounts = RiverLedger.players.filter(player =>
        [player.id,player.name,player.email].some(value=>normalize(value).includes(term))).slice(0,6);
      results.innerHTML = accounts.length ? accounts.map(player=>`<button type="button" class="ledger-recipient-option"
        data-order-bind-player="${e(player.id)}"><strong>${e(player.name)}</strong>
        <small>${e([player.id,player.email].filter(Boolean).join(' · '))}</small>${app.icon('chevron')}</button>`).join('') :
        '<p role="status">'+e(t('找不到符合的玩家帳戶。','找不到符合的玩家账户。','No matching player accounts.'))+'</p>'+
        (search.value ? '<button type="button" class="btn ghost" data-clear-bind-search>'+e(t('清除搜尋','清除搜索','Clear search'))+'</button>' : '');
    }
    search.addEventListener('input',render);
    results.addEventListener('click',event=>{
      if (event.target.closest('[data-clear-bind-search]')) {
        search.value = '';
        render();
        search.focus();
        return;
      }
      const choice = event.target.closest('[data-order-bind-player]');
      if (choice) advance(app,order.id,'paid',choice.dataset.orderBindPlayer);
    });
    drawer.querySelector('[data-order-bind-back]').addEventListener('click',()=>details(app,order.id));
    render();
    search.focus();
  }

  function advance(app,id,status,selectedId) {
    const {t,status:s} = app;
    const order = app.data.orders.find(row => row.id === id);
    if (order?.status !== 'unpaid' || !canManage(app) || processing.has(id) || !['paid','cancelled'].includes(status)) return;
    const payment = status === 'paid';
    const recipient = payment ? account(selectedId || order.playerId) : null;
    const duplicate = () => RiverLedger.records.some(record=>record.orderId === (order.ledgerOrderId || id) && record.type === 'buy');
    if (duplicate()) return app.toast(ledgerError(app,'duplicate'));
    if (payment && !recipient) return bindRecipient(app,order);
    const amount = money(order), chips = number(order.chips);
    const who = recipient ? recipient.name+' · '+recipient.id : [order.playerName,order.playerId].filter(Boolean).join(' · ');
    const before = RiverLedger.stock;
    const quantity = Number(order.chips);
    const actor = app.actor;
    const actorName = app.l(actor.actorName) || app.operator(actor.actor);
    const sourcePanel = document.querySelector('#drawer .order-detail');
    const copy = {
      paid: [
        t('確認收款與發放','确认收款与发放','Confirm payment and chip issuance'),
        t('請核對領取人，確認後將立即發放籌碼並完成訂單。','请核对领取人，确认后将立即发放筹码并完成订单。','Verify the recipient. Confirming issues the chips immediately and completes the order.'),
        t(`已收款並發放 ${chips} 籌碼，訂單已完成。`,`已收款并发放 ${chips} 筹码，订单已完成。`,`Payment confirmed and ${chips} chips issued. Order complete.`)
      ],
      cancelled: [
        t('取消這筆訂單？','取消这笔订单？','Cancel this order?'),
        t('取消後將保留訂單紀錄，無法再收款。','取消后将保留订单记录，无法再收款。','This order will stay in the records and can no longer be paid.'),
        t('訂單已取消。','订单已取消。','Order cancelled.')
      ]
    }[status];
    const action = payment ? t('確認收款並發放','确认收款并发放','Confirm and issue chips') : s(actions[status]);
    function guard() {
      if (!canManage(app) || app.actor.actorId !== actor.actorId || !app.data.orders.includes(order) || order.status !== 'unpaid') return 'stale';
      if (!RiverLedger.available) return 'offline';
      if (duplicate()) return 'duplicate';
      if (payment && (!account(recipient.id) || !Number.isSafeInteger(quantity) || quantity <= 0)) return 'invalid';
      if (payment && RiverLedger.stock < quantity) return 'funds';
      if (payment && RiverLedger.stock !== before) return 'stale';
      return '';
    }
    const dialog = app.confirm({title:copy[0],text:copy[1],action,danger:status === 'cancelled'},async () => {
      const error = guard();
      if (error) return app.toast(ledgerError(app,error));
      if (processing.has(id)) return;
      processing.add(id);
      const busy = [...document.querySelectorAll('[data-do="order-action"]')]
        .filter(button => button.dataset.id === id && !button.disabled)
        .map(button => ({button,label:[...button.childNodes]}));
      try {
        for (const {button} of busy) {
          button.disabled = true;
          if (button.dataset.status === status) {
            button.setAttribute('aria-busy','true');
            button.textContent = t('處理中…','处理中…','Processing…');
          }
        }
        let receipt;
        if (payment) {
          receipt = await RiverLedger.issue(order,actorName,recipient.id);
        } else {
          receipt = await RiverLedger.cancel(order,actorName);
        }
        if (!app.data?.orders.includes(order) || app.actor.actorId !== actor.actorId) {
          void RiverLedger.refresh();
          return;
        }
        if (payment) {
          order.playerId = recipient.id;
          order.playerName = recipient.name;
        }
        if (RiverChipData.advance(order,status,actor,receipt?.at)) {
          if (payment) logChange(app,order,'paid');
          logChange(app,order);
          await app.save();
        }
        if (sourcePanel?.isConnected) app.closeDrawer();
        app.toast(id+' · '+copy[2]);
        if (!document.querySelector('dialog[open]')) {
          const links = [...document.querySelectorAll('.order-table .cell-title[data-do="order-details"]')];
          const focus = links.find(link => link.dataset.id === id) || links[0] || document.querySelector('.order-tabs [aria-pressed="true"]');
          focus?.focus();
        }
      } catch(error) {
        app.toast(ledgerError(app,error?.message));
        void RiverLedger.refresh();
      } finally {
        processing.delete(id);
        for (const {button,label} of busy) {
          button.removeAttribute('aria-busy');
          button.replaceChildren(...label);
          button.disabled = false;
        }
      }
    });
    const error = guard();
    const actionsRow = dialog.querySelector('.confirm-actions');
    const fields = [
      [s('orderNumber'),id],
      [t('領取人','领取人','Recipient'),who],
      [s('eventName'),app.l(order.eventTitle) || s('counter')],
      [s('orderAmount'),amount],
      [s('chipCount'),t(`${chips} 籌碼`,`${chips} 筹码`,`${chips} chips`)]
    ];
    dialog.querySelector('#confirm-title').insertAdjacentHTML('afterend',
      `<dl class="order-facts order-confirm-facts">${fields.map(([label,value]) =>
        `<div><dt>${app.esc(label)}</dt><dd>${app.esc(value)}</dd></div>`).join('')}</dl>`);
    if (payment && !error) actionsRow.insertAdjacentHTML('beforebegin',RiverLedgerUI.balanceChange(app,RiverLedgerUI.stockLabel(app),before,before-quantity));
    if (error) {
      dialog.querySelector('[data-yes]').disabled = true;
      actionsRow.insertAdjacentHTML('beforebegin',`<p class="ledger-confirm-error" role="alert">${app.esc(ledgerError(app,error))}</p>`);
    }
  }

  function details(app,id) {
    if (!canManage(app)) return;
    const {t,l,esc:e,status:s,icon} = app;
    const order = app.data.orders.find(row => row.id === id);
    if (!order) return;
    const {playerName,playerId,eventTitle,note,history,status} = order;
    const facts = [
      [s('eventName'),l(eventTitle) || s('counter')]
    ];
    const ledgerEntry = RiverLedgerUI.canView(app) ? RiverLedger.records.find(item=>
      item.orderId===(order.ledgerOrderId || id) && item.type==='buy') : null;
    const body = `<div class="order-detail">
      <section class="order-ticket">
        <div class="order-holder"><span class="vellum-icon">${icon('chips')}</span>
          <div><h3>${e(playerName)}</h3><span>${e(playerId || t('現場玩家','现场玩家','Walk-in'))}</span></div>${app.badge(status)}</div>
        <div class="order-values"><div>${s('chipCount')}<strong class="num">${number(order.chips)}</strong></div>
          <div>${s('orderAmount')}<strong>${app.money(money(order))}</strong></div></div>
      </section>
      <dl class="order-facts">${facts.map(([label,value]) => `<div><dt>${e(label)}</dt><dd>${e(value)}</dd></div>`).join('')}
        ${ledgerEntry ? `<div><dt>${e(t('關聯轉移','关联转移','Related transfer'))}</dt>
          <dd><button type="button" class="text-button" data-order-transfer data-do="ledger-details" data-id="${e(ledgerEntry.id)}">${e(ledgerEntry.id)}${icon('chevron')}</button></dd></div>` : ''}
        <div><dt>${t('備註','备注','Notes')}</dt><dd>${RiverRichText.render(order,'note',note) || e(note || '—')}</dd></div>
      </dl>
      ${status==='unpaid' && !account(playerId) ? `<p class="editor-help">${e(t('發放前請先綁定領取籌碼的玩家帳戶。','发放前请先绑定领取筹码的玩家账户。','Link the receiving player account before issuing chips.'))}</p>` : ''}
      <h3>${t('處理紀錄','处理记录','Order history')}</h3>
      <ol class="order-history">${history.map(entry => `<li>
        <span>${icon(icons[entry.status])}</span><div><strong>${s(actions[entry.status])}</strong>
        <p>${entry.actor === 'system' ? t('系統自動完成','系统自动完成','Completed automatically') : e(app.operator(entry.actor,entry.actorName))+' · '+s(entry.actor)}</p></div><time datetime="${e(entry.at)}">${timestamp(entry.at)}</time>
      </li>`).join('')}</ol></div>`;
    const cancel = cancelAction(app,order);
    const drawer = app.drawer({
      title:s('orderDetails'),subtitle:id+' · '+timestamp(order.at),body,
      footer:cancel+`<button type="button" class="btn ghost" data-dismiss>${t('關閉','关闭','Close')}</button>`+nextAction(app,order,true)
    });
    drawer.querySelector('[data-dismiss]').addEventListener('click',app.closeDrawer);
    drawer.querySelector('[data-order-transfer]')?.addEventListener('click',()=>RiverLedgerUI.details(app,ledgerEntry.id));
    drawer.querySelectorAll('[data-do="order-action"]').forEach(button => {
      button.addEventListener('click',() => advance(app,id,button.dataset.status));
    });
  }

  function open(app,type,id) {
    if (!canManage(app) || !app.data.clubs.length) return;
    const {t,l,esc:e,status:s,icon,data} = app;
    const player = type === 'player' ? data.players.find(item => item.id === id) : null;
    const initial = session(app,player?.eventId || id);
    const clubId = RiverData.clubId;
    const required = '<span class="required-mark" aria-hidden="true">*</span>';
    const labels = {
      eventId:s('eventName'),playerId:s('player'),
      playerName:t('玩家暱稱','玩家昵称','Player nickname'),currency:t('幣別','币种','Currency'),
      amount:s('orderAmount'),chips:s('chipCount'),
      note:t('備註','备注','Notes')
    };
    const option = (value,text,selected) => `<option value="${e(value)}"${value === selected ? ' selected' : ''}>${e(text)}</option>`;
    const errorTag = name => `<small class="field-error editor-error" id="order-error-${name}" aria-live="polite" hidden></small>`;
    const field = (name,wide = false) => {
      const attrs = `id="order-${name}" name="${name}" aria-describedby="order-error-${name}${name === 'amount' ? ' order-range' : name === 'currency' ? ' order-currency-help' : ''}"`;
      const select = ['eventId','currency'].includes(name);
      const mandatory = name !== 'eventId';
      const input = select ? `<select ${attrs}${mandatory ? ' required' : ''}></select>` :
        `<input ${attrs} type="text" inputmode="numeric" pattern="[0-9]+" ${name === 'amount' ? 'data-money' : ''} required>`;
      return `<div class="field editor-field${wide ? ' form-wide' : ''}" data-field="${name}">
        <label for="order-${name}">${e(labels[name])}${mandatory ? required : ''}</label>${input}
        ${name === 'amount' ? '<small class="editor-help" id="order-range" hidden></small>' : ''}
        ${name === 'currency' ? '<small class="editor-help" id="order-currency-help" hidden>'+e(t('依場次設定','依场次设置','Set by session'))+'</small>' : ''}${errorTag(name)}</div>`;
    };
    const playerPicker = `<div class="field editor-field form-wide order-player" data-field="playerId">
      <input type="hidden" name="playerId" id="order-playerId">
      <div class="order-player-heading">
        <label for="order-player-search" data-player-label>${e(labels.playerId)}${required}</label>
        <button type="button" class="btn ghost" data-order-player-browse aria-controls="order-player-results" aria-expanded="false"></button>
        <button type="button" class="btn ghost" data-order-player-change hidden></button>
      </div>
      <div class="order-player-lookup">
        <div class="order-player-input">
          ${icon('search')}
          <input type="search" id="order-player-search" enterkeyhint="search" maxlength="80" spellcheck="false"
            placeholder="${t('搜尋暱稱或玩家編號','搜索昵称或玩家编号','Search by nickname or player ID')}"
            aria-required="true" aria-controls="order-player-results" aria-describedby="order-error-playerId">
          <button type="button" class="icon-btn" data-order-player-clear hidden
            aria-label="${t('清除搜尋','清除搜索','Clear search')}">${icon('x')}</button>
        </div>
        <button type="button" class="btn ghost" data-order-player-walkin>${icon('plus')}${t('現場玩家','现场玩家','Walk-in')}</button>
      </div>
      ${errorTag('playerId')}
      <div class="order-player-selected" id="order-player-chosen" data-order-player-selected hidden></div>
      <div data-order-alias hidden>
        <input id="order-playerName" name="playerName" maxlength="48" required disabled aria-describedby="order-error-playerName"
          placeholder="${t('輸入現場玩家暱稱','输入现场玩家昵称','Enter the walk-in player’s nickname')}">
        ${errorTag('playerName')}
      </div>
      <div id="order-player-results" hidden>
        <div class="order-player-pages">
          <span role="status" aria-live="polite" aria-atomic="true"></span>
          <button type="button" class="icon-btn" data-order-player-prev aria-label="${t('上一頁','上一页','Previous page')}">${icon('chevron')}</button>
          <button type="button" class="icon-btn" data-order-player-next aria-label="${t('下一頁','下一页','Next page')}">${icon('chevron')}</button>
        </div>
        <div data-order-player-list></div>
        <p data-order-player-empty hidden>${t('找不到玩家。請改用其他暱稱或玩家編號搜尋。','找不到玩家。请改用其他昵称或玩家编号搜索。','No matching players. Try another nickname or player ID.')}</p>
      </div>
    </div>`;
    const body = `<form id="order-form" class="editor-form" novalidate autocomplete="off">
      <div class="editor-errors" tabindex="-1" role="alert" hidden></div>
      <section class="editor-section">
        <h3>${icon('user')}${t('購買資料','购买信息','Purchase details')}</h3>
        <div class="form-grid order-purchase">${field('eventId',true)}${playerPicker}</div>
      </section>
      <section class="editor-section">
        <h3>${icon('chips')}${t('金額與籌碼','金额与筹码','Amount and chips')}</h3>
        <div class="order-amounts">${field('currency')}${field('amount')}${field('chips')}</div>
        <details class="editor-disclosure order-notes">
          <summary>${t('補充備註','补充备注','Additional notes')}${icon('down')}</summary>
          ${RiverRichText.field(app,'note',labels.note,'',{prefix:'order-', limit:RiverChipData.noteLimit,
            placeholder:t('可填寫桌次、座位或交接事項','可填写桌次、座位或交接事项','Optional table, seat or handover notes')})}
        </details>
      </section>
    </form>`;
    const drawer = app.drawer({
      title:t('新增籌碼訂單','新增筹码订单','New chip order'),body,
      footer:`<div class="order-total">${t('應收金額','应收金额','Amount due')}<output class="rr-amount" form="order-form" for="order-amount order-currency"></output><small data-order-summary></small></div>
        <button type="button" class="btn ghost" data-dismiss>${t('返回','返回','Back')}</button>
        <button class="btn primary" form="order-form" type="submit">${icon('receipt')}${s('createOrder')}</button>`
    });
    drawer.querySelector('[data-dismiss]').addEventListener('click',app.closeDrawer);
    const form = drawer.querySelector('#order-form');
    RiverRichText.bind(form,null,app);
    const noteEditor = form.querySelector('[data-rich-editor]');
    const {eventId,playerId,playerName,currency,amount,chips,note} = form.elements;
    const search = form.querySelector('#order-player-search');
    const range = form.querySelector('#order-range');
    const summary = form.querySelector('.editor-errors');
    const total = drawer.querySelector('.order-total output');
    let terms, matchChips = false;
    function updateSummary() {
      const walkIn = playerId.value === 'walk-in';
      const name = walkIn ? [playerName.value.trim(),t('現場玩家，未綁定','现场玩家，未绑定','Walk-in, unlinked')].filter(Boolean).join(' · ')
        : [account(playerId.value)?.name,playerId.value].filter(Boolean).join(' · ');
      const count = /^\d+$/.test(chips.value) && Number.isSafeInteger(+chips.value) ? `${number(chips.value)} ${t('籌碼','筹码','chips')}` : '';
      drawer.querySelector('[data-order-summary]').textContent = [name,count].filter(Boolean).join(' · ');
    }
    function updateTotal() {
      const valid = /^[0-9]+$/.test(amount.value) && Number.isSafeInteger(+amount.value) && +amount.value > 0;
      total.textContent = valid ? RiverMoney.format(amount.value,currency.value) : '—';
      updateSummary();
    }
    function setError(name,message = '') {
      const error = form.querySelector('#order-error-'+name);
      error.textContent = message;
      error.hidden = !message;
      const controls = name === 'playerId' ? [search] : form.querySelectorAll(`[name="${name}"]`);
      controls.forEach(input => input.setAttribute('aria-invalid',String(Boolean(message))));
      return !message;
    }
    function validate(name) {
      const control = form.elements[name];
      if (name === 'note') return noteEditor.getAttribute('aria-invalid') !== 'true';
      if (name === 'playerId') {
        if (playerId.value === 'walk-in' || players(app).some(item => item.id === playerId.value)) return setError(name);
        return setError(name,t('請選取一位玩家，或選擇「現場玩家」。','请选择一位玩家，或选择「现场玩家」。','Select a player or choose Walk-in.'));
      }
      if (control.disabled) return setError(name);
      if (control.validity.customError) return setError(name,control.validationMessage);
      const value = control.value.trim();
      if (!value && control.required) {
        const prompt = control.matches('select') ? t('請選擇','请选择','Select ') : t('請輸入','请输入','Enter ');
        return setError(name,t(prompt+labels[name]+'。',prompt+labels[name]+'。',labels[name]+' is required.'));
      }
      if (control === amount || control === chips) {
        if (!/^[0-9]+$/.test(value) || +value <= 0 || !Number.isSafeInteger(+value)) {
          return setError(name,t('請輸入大於 0 的有效整數。','请输入大于 0 的有效整数。','Enter a positive whole number.'));
        }
        if (control === amount && ((terms.min && +value < +terms.min) || (terms.max && +value > +terms.max))) {
          return setError(name,t('金額超出買入範圍。','金额超出买入范围。','Amount outside the buy-in range.'));
        }
      }
      return setError(name);
    }
    function bindPlayerPicker() {
      const picker = form.querySelector('.order-player');
      const get = selector => picker.querySelector(selector);
      const label = get('[data-player-label]');
      const lookup = get('.order-player-lookup');
      const browse = get('[data-order-player-browse]');
      const change = get('[data-order-player-change]');
      const clear = get('[data-order-player-clear]');
      const chosen = get('[data-order-player-selected]');
      const results = get('#order-player-results');
      const list = get('[data-order-player-list]');
      const count = get('[role=status]');
      const prev = get('[data-order-player-prev]');
      const next = get('[data-order-player-next]');
      const pageSize = 4;
      const normalize = value => String(value).normalize('NFKC').toLowerCase().replace(/[\s.\-]+/g,'');
      let roster = [], matches = [], offset = 0;

      function identity(item) {
        const seat = item.table && item.seat
          ? t(`第 ${item.table} 桌 · ${item.seat} 號`,`第 ${item.table} 桌 · ${item.seat} 号`,`Table ${item.table} · Seat ${item.seat}`)
          : item.status ? s(item.status) : '';
        return `<span class="order-player-identity"><strong>${e(item.name)}</strong><span>${e(item.id)}</span></span><span class="order-player-seat">${e(seat)}</span>`;
      }
      function renderPage(start) {
        offset = start;
        const end = Math.min(offset + pageSize, matches.length);
        const total = matches.length;
        const range = total > pageSize ? `${number(offset+1)}–${number(end)} / ` : '';
        count.textContent = range + number(total) + t(' 位玩家',' 位玩家',total === 1 ? ' player' : ' players');
        prev.hidden = next.hidden = total <= pageSize;
        prev.disabled = !offset;
        next.disabled = end >= total;
        get('[data-order-player-empty]').hidden = total > 0;
        list.innerHTML = matches.slice(offset,end).map(({item}) =>
          `<button type="button" data-order-player-option="${e(item.id)}">${identity(item)}${icon('chevron')}</button>`
        ).join('');
      }
      function displayResults(show) {
        results.hidden = !show;
        browse.setAttribute('aria-expanded',String(show));
        browse.textContent = show ? t('收合名單','收起名单','Hide list') :
          t('瀏覽名單','浏览名单','Browse players')+' ('+number(roster.length)+')';
        clear.hidden = !search.value;
        if (!show) {
          matches = [];
          list.replaceChildren();
          count.textContent = '';
          return;
        }
        const query = normalize(search.value);
        matches = query ? roster.filter(row => row.id.includes(query) || row.alias.includes(query) || row.email.includes(query)) : roster;
        if (query) {
          // Put a complete number first, even if it also occurs in longer IDs.
          const exact = matches.findIndex(row => row.id === query || row.id === 'rr'+query);
          if (exact > 0) matches.unshift(...matches.splice(exact,1));
        }
        renderPage(0);
      }
      function choose(id = '', focus = true) {
        const player = roster.find(row => row.item.id === id)?.item;
        const walkIn = id === 'walk-in' || !roster.length;
        playerId.value = walkIn ? 'walk-in' : player?.id || '';
        playerName.value = '';
        playerName.disabled = get('[data-order-alias]').hidden = !walkIn;
        chosen.hidden = !player;
        chosen.innerHTML = player ? icon('userCheck')+identity(player) : '';
        search.value = '';
        lookup.hidden = browse.hidden = search.disabled = Boolean(playerId.value);
        change.hidden = !playerId.value || !roster.length;
        change.textContent = walkIn ? t('搜尋玩家','搜索玩家','Find player') : t('更換玩家','更换玩家','Change player');
        if (player) {
          label.removeAttribute('for');
          change.setAttribute('aria-describedby',chosen.id);
        } else {
          label.htmlFor = walkIn ? playerName.id : search.id;
          change.removeAttribute('aria-describedby');
        }
        label.innerHTML = e(walkIn ? t('現場玩家暱稱','现场玩家昵称','Walk-in nickname') : labels.playerId)+required;
        displayResults(false);
        summary.hidden = true;
        setError('playerId');
        setError('playerName');
        updateSummary();
        if (focus) (walkIn ? playerName : player ? change : search).focus();
      }
      function focusOption(index) {
        if (index < 0) return search.focus();
        if (index >= matches.length) return;
        const start = Math.floor(index / pageSize) * pageSize;
        if (start !== offset) renderPage(start);
        list.children[index - start].focus();
      }
      browse.addEventListener('click',() => {
        displayResults(results.hidden);
        search.focus();
      });
      clear.addEventListener('click',() => {
        search.value = '';
        displayResults(false);
        search.focus();
      });
      change.addEventListener('click',() => choose());
      get('[data-order-player-walkin]').addEventListener('click',() => choose('walk-in'));
      prev.addEventListener('click',() => focusOption(offset - pageSize));
      next.addEventListener('click',() => focusOption(offset + pageSize));
      list.addEventListener('click',event => {
        const option = event.target.closest('[data-order-player-option]');
        if (option) choose(option.dataset.orderPlayerOption);
      });
      search.addEventListener('input',() => {
        setError('playerId');
        displayResults(Boolean(search.value.trim()));
      });
      picker.addEventListener('keydown',event => {
        if (event.isComposing) return;
        const option = event.target.closest('[data-order-player-option]');
        if (event.key === 'Escape' && !results.hidden) {
          event.preventDefault();
          displayResults(false);
          search.focus();
        } else if (event.target === search && ['ArrowDown','Enter'].includes(event.key)) {
          event.preventDefault();
          if (results.hidden) displayResults(true);
          if (event.key === 'Enter' && matches.length === 1 && normalize(search.value)) choose(matches[0].item.id);
          else focusOption(offset);
        } else if (option && ['ArrowDown','ArrowUp'].includes(event.key)) {
          event.preventDefault();
          focusOption(offset + [...list.children].indexOf(option) + (event.key === 'ArrowDown' ? 1 : -1));
        }
      });
      return preferred => {
        roster = players(app).map(item => ({item,id:normalize(item.id),alias:normalize(item.name),email:normalize(item.email)}));
        choose(preferred,false);
      };
    }
    const syncPlayer = bindPlayerPicker();
    function syncTerms() {
      const event = session(app,eventId.value);
      terms = RiverChipData.terms(event);
      const codes = event ? [terms.currency] : RiverMoney.codes;
      currency.innerHTML = codes.map(code => option(code,code,terms.currency)).join('');
      currency.disabled = Boolean(event);
      form.querySelector('#order-currency-help').hidden = !event;
      amount.value = terms.amount;
      chips.value = terms.chips;
      amount.setCustomValidity('');
      chips.setCustomValidity('');
      matchChips = Boolean(event && !event.buyins);
      range.hidden = !(terms.min || terms.max);
      range.textContent = range.hidden ? '' : t('買入範圍 ','买入范围 ','Buy-in ')+
        [terms.min,terms.max].filter(Boolean).map(value => RiverMoney.format(value,currency.value)).join(' – ');
      ['amount','chips'].forEach(name => setError(name));
      updateTotal();
    }
    function setupSessions(preferredSession,preferredPlayer) {
      const group = (events,label) => {
        const choices = events.filter(item => item.clubId === clubId && eligible(app,item))
          .sort((a,b) => (a.date+a.time).localeCompare(b.date+b.time));
        return choices.length ? `<optgroup label="${e(label)}">`+choices.map(item =>
          option(item.id,`${item.date} ${item.time} · ${l(item.title)}`,preferredSession)).join('')+'</optgroup>' : '';
      };
      eventId.innerHTML = option('',s('counter'),preferredSession)+group(data.tournaments,s('tournamentsCategory'))+group(data.cash,s('cashCategory'));
      syncPlayer(preferredPlayer);
      syncTerms();
    }
    setupSessions(initial?.id,player?.id);

    form.addEventListener('change',({target}) => {
      summary.hidden = true;
      if (target === eventId) syncTerms();
      if (target.matches('select')) validate(target.name);
      if (target === currency) updateTotal();
    });
    const digitsOnly = t('僅可輸入數字 0–9。','仅可输入数字 0–9。','Use digits 0–9 only.');
    form.addEventListener('beforeinput',event => {
      const {target,data} = event;
      if ((target === amount || target === chips) && data && /\D/.test(data)) {
        event.preventDefault();
        // A rejected paste must not submit the old, pre-filled purchase by mistake.
        if (target.selectionStart === 0 && target.selectionEnd === target.value.length) target.value = '';
        target.setCustomValidity(digitsOnly);
        if (target === amount) total.textContent = '—';
        setError(target.name,digitsOnly);
      }
    });
    form.addEventListener('input',({target}) => {
      summary.hidden = true;
      if (target === amount || target === chips) {
        if (target === chips) matchChips = false;
        const invalid = /\D/.test(target.value);
        target.setCustomValidity(invalid ? digitsOnly : '');
        if (invalid) target.value = '';
        if (target === amount) {
          if (matchChips) { chips.value = amount.value; chips.setCustomValidity(''); setError('chips'); }
          updateTotal();
        }
        if (invalid) return setError(target.name,digitsOnly);
      }
      if (target === playerName || target === chips) updateSummary();
      if (target.name && target.getAttribute('aria-invalid') === 'true') validate(target.name);
    });
    form.addEventListener('focusout',({target}) => {
      if (target.matches('input[name]')) validate(target.name);
    });
    form.addEventListener('submit',event => {
      event.preventDefault();
      if (!drawer.open || !canManage(app)) return;
      const invalid = Object.keys(labels).filter(name => !validate(name));
      if (invalid.length) {
        if (invalid.includes('note')) form.querySelector('.order-notes').open = true;
        summary.innerHTML = `<strong>${t('請修正以下欄位','请修正以下字段','Check the following fields')}</strong>`+
          invalid.map(name => `<button type="button" data-focus="${name}">${e(labels[name])}</button>`).join('');
        summary.querySelectorAll('button').forEach(button => button.addEventListener('click',() =>
          (button.dataset.focus === 'playerId' ? search : button.dataset.focus === 'note' ? noteEditor : form.elements[button.dataset.focus])?.focus()));
        summary.hidden = false;
        summary.focus();
        return;
      }
      const record = app.createOrder({
        clubId,eventId:eventId.value,playerId:playerName.disabled ? playerId.value : '',
        playerName:playerName.value.trim(),currency:currency.value,amount:String(+amount.value),
        chips:String(+chips.value),note:note.value.trim()
      });
      if (!record) {
        summary.textContent = t('無法建立訂單，請重新確認場次、玩家與金額。','无法创建订单，请重新确认场次、玩家与金额。','Check the session, player and amount.');
        summary.hidden = false;
        summary.focus();
        return;
      }
      RiverRichText.collect(form,record);
      logChange(app,record);
      app.save({type:'order',created:true,record});
      app.closeDrawer();
      document.querySelector('#main .cell-title[data-do="order-details"]')?.focus();
      app.toast(t('已建立訂單 ','已创建订单 ','Order created ')+record.id);
    });
  }

  window.RiverChipOrders = {canManage,session,cancelAction,nextAction,details,advance,open};
})();
