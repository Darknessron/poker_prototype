(() => {
  'use strict';

  const actions = {unpaid:'createOrder',paid:'payOrder',fulfilled:'issueChips',cancelled:'cancelOrder'};
  const icons = {unpaid:'receipt',paid:'wallet',fulfilled:'chips',cancelled:'cancel'};
  const canManage = app => app.canAccess('orders');
  const number = value => Number(value).toLocaleString('en-US');
  const money = order => RiverMoney.format(order.amount,order.currency);
  const methodLabel = (app,keys) => keys.map(key => RiverChipData.methods[key] ? app.t(...RiverChipData.methods[key]) : key)
    .join(app.lang === 'en' ? ', ' : '、') || app.t('未指定','未指定','Unspecified');
  const eligible = (app,item) => item.buyins
    ? item.publication === 'published' && !app.isHistory(item) && ['scheduled','live'].includes(app.eventStatus(item))
    : item.publication === 'published' && ['scheduled','open'].includes(item.status);
  const session = (app,id) => [...app.data.tournaments,...app.data.cash].find(item => item.id === id && eligible(app,item));
  const timestamp = iso => {
    const {date,time} = RiverTiming.venueFields(Date.parse(iso));
    return date+' '+time;
  };

  function actionButton(app,id,status,style) {
    return `<button type="button" class="btn ${style}" data-do="order-action" data-id="${app.esc(id)}" data-status="${status}">
      ${app.icon(icons[status])}${app.esc(app.status(actions[status]))}</button>`;
  }

  function cancelAction(app,order) {
    return order.status === 'unpaid' && canManage(app) ? actionButton(app,order.id,'cancelled','order-cancel') : '';
  }

  function nextAction(app,order,inDrawer = false) {
    if (!canManage(app)) return '';
    const status = {unpaid:'paid',paid:'fulfilled'}[order.status];
    return status ? actionButton(app,order.id,status,inDrawer ? 'primary' : 'order-next') : '';
  }

  function logChange(app,order) {
    app.log(actions[order.status],order.clubId,[order.id,order.playerName,money(order)].join(' · '));
  }

  function advance(app,id,status) {
    const {t,status:s} = app;
    const order = app.data.orders.find(row => row.id === id);
    if (!order || !canManage(app) || !['paid','fulfilled','cancelled'].includes(status)) return;
    const amount = money(order), chips = number(order.chips);
    const who = order.playerName+(order.playerId ? ' · '+order.playerId : '');
    const methods = methodLabel(app,order.paymentMethods);
    const needsMethod = status === 'paid' && !order.paymentMethods.length;
    const copy = {
      paid: [
        t(`確認已收取 ${amount}？`,`确认已收取 ${amount}？`,`Confirm receipt of ${amount}?`),
        needsMethod ? t('請選擇實際付款方式。','请选择实际付款方式。','Select how payment was received.') :
          t(`付款方式為${methods}。確認後即可發放 ${chips} 籌碼。`,`付款方式为${methods}。确认后即可发放 ${chips} 筹码。`,`Payment by ${methods}. Once confirmed, ${chips} chips can be issued.`),
        t('已收款，等待發放籌碼。','已收款，等待发放筹码。','Payment recorded. Chips are ready to issue.')
      ],
      fulfilled: [
        t(`確認發放 ${chips} 籌碼？`,`确认发放 ${chips} 筹码？`,`Issue ${chips} chips?`),
        t(`已收款 ${amount}。請核對領取人，完成後無法重複發放。`,`已收款 ${amount}。请核对领取人，完成后无法重复发放。`,`${amount} received. Verify the recipient. Chips can only be issued once.`),
        t('已發放籌碼，訂單完成。','已发放筹码，订单完成。','Chips issued. Order completed.')
      ],
      cancelled: [
        t('取消這筆訂單？','取消这笔订单？','Cancel this order?'),
        t(`取消後將保留 ${amount} 的訂單紀錄，無法再收款。`,`取消后将保留 ${amount} 的订单记录，无法再收款。`,`This ${amount} order will stay in the records and can no longer be paid.`),
        t('訂單已取消。','订单已取消。','Order cancelled.')
      ]
    }[status];
    const selected = () => [...dialog.querySelectorAll('[name="paymentMethods"]:checked')].map(box => box.value);
    const dialog = app.confirm({title:copy[0],text:`${id} · ${who}\n${copy[1]}`,action:s(actions[status]),danger:status === 'cancelled'},() => {
      if (needsMethod && !selected().length) return;
      if (!canManage(app) || !app.data.orders.includes(order) || !RiverChipData.advance(order,status,app.actor)) return;
      if (needsMethod) order.paymentMethods = selected();
      logChange(app,order);
      app.save();
      app.closeDrawer();
      const row = [...document.querySelectorAll('#main .cell-title[data-do="order-details"]')].find(button => button.dataset.id === id);
      (row || document.querySelector('.order-tabs .active'))?.focus({preventScroll:true});
      app.toast(id+' · '+copy[2]);
    });
    if (needsMethod) {
      const options = RiverChipData.terms(session(app,order.eventId)).methods;
      const choices = document.createElement('div');
      choices.className = 'payment-options';
      choices.innerHTML = options.map(key => `<label class="editor-toggle"><input type="checkbox" name="paymentMethods" value="${app.esc(key)}">${app.esc(methodLabel(app,[key]))}</label>`).join('');
      dialog.querySelector('.confirm-actions').before(choices);
      const confirm = dialog.querySelector('[data-yes]');
      confirm.disabled = true;
      choices.addEventListener('change',() => { confirm.disabled = !selected().length; });
    }
  }

  function details(app,id) {
    if (!canManage(app)) return;
    const {t,l,esc:e,status:s,icon} = app;
    const order = app.data.orders.find(row => row.id === id);
    if (!order) return;
    const {playerName,playerId,clubName,eventTitle,note,history,status,paymentMethods} = order;
    const facts = [
      [s('club'),l(clubName)],
      [s('eventName'),l(eventTitle) || s('counter')],
      [s('paymentMethods'),methodLabel(app,paymentMethods)],
      [t('備註','备注','Notes'),note || '—']
    ];
    const body = `<div class="order-detail">
      <section class="order-ticket">
        <div class="order-holder"><span class="order-symbol">${icon('chips')}</span>
          <div><h3>${e(playerName)}</h3><span>${e(playerId || t('現場玩家','现场玩家','Walk-in'))}</span></div>${app.badge(status)}</div>
        <div class="order-values"><div>${s('chipCount')}<strong class="num">${number(order.chips)}</strong></div>
          <div>${s('orderAmount')}<strong>${app.money(money(order))}</strong></div></div>
      </section>
      <dl class="order-facts">${facts.map(([label,value]) => `<div><dt>${e(label)}</dt><dd>${e(value)}</dd></div>`).join('')}</dl>
      <h3>${t('處理紀錄','处理记录','Order history')}</h3>
      <ol class="order-history">${history.map(entry => `<li>
        <span>${icon(icons[entry.status])}</span><div><strong>${s(actions[entry.status])}</strong>
        <p>${e(app.operator(entry.actor,entry.actorName))} · ${s(entry.actor)}</p></div><time datetime="${e(entry.at)}">${timestamp(entry.at)}</time>
      </li>`).join('')}</ol></div>`;
    const cancel = cancelAction(app,order);
    const drawer = app.drawer({
      title:s('orderDetails'),subtitle:id+' · '+timestamp(order.at),body,
      footer:cancel+`<button type="button" class="btn ghost" data-dismiss>${t('關閉','关闭','Close')}</button>`+nextAction(app,order,true)
    });
    drawer.querySelector('[data-dismiss]').addEventListener('click',app.closeDrawer);
    drawer.querySelectorAll('[data-do="order-action"]').forEach(button => {
      button.addEventListener('click',() => advance(app,id,button.dataset.status));
    });
  }

  function open(app,type,id) {
    if (!canManage(app) || !app.data.clubs.length) return;
    const {t,l,esc:e,status:s,icon,data} = app;
    const player = type === 'player' ? data.players.find(item => item.id === id) : null;
    const initial = session(app,player?.eventId || id);
    const initialClub = initial?.clubId || player?.clubId || app.clubFilter || data.clubs[0].id;
    const required = '<span class="required-mark" aria-hidden="true">*</span>';
    const labels = {
      clubId:s('club'),eventId:s('eventName'),playerId:s('player'),
      playerName:t('玩家假名','玩家化名','Player alias'),currency:t('幣別','币种','Currency'),
      amount:s('orderAmount'),chips:s('chipCount'),paymentMethods:s('paymentMethods'),
      note:t('備註','备注','Notes')
    };
    const option = (value,text,selected) => `<option value="${e(value)}"${value === selected ? ' selected' : ''}>${e(text)}</option>`;
    const errorTag = name => `<small class="field-error editor-error" id="order-error-${name}" aria-live="polite" hidden></small>`;
    const field = (name,wide = false) => {
      const attrs = `id="order-${name}" name="${name}" aria-describedby="order-error-${name}${name === 'amount' ? ' order-range' : ''}"`;
      const select = ['clubId','eventId','playerId','currency'].includes(name);
      const mandatory = !['note','eventId'].includes(name);
      const input = select ? `<select ${attrs}${mandatory ? ' required' : ''}></select>` :
        name === 'note' ? `<textarea ${attrs} rows="2" maxlength="300" placeholder="${t('可填寫桌次、座位或交接事項','可填写桌次、座位或交接事项','Optional table, seat or handover notes')}"></textarea>` :
        name === 'playerName' ? `<input ${attrs} maxlength="48" required>` :
        `<input ${attrs} type="text" inputmode="numeric" pattern="[0-9]+" ${name === 'amount' ? 'data-money' : ''} placeholder="0" required>`;
      return `<div class="field editor-field${wide ? ' form-wide' : ''}" data-field="${name}">
        <label for="order-${name}">${e(labels[name])}${mandatory ? required : ''}</label>${input}
        ${name === 'amount' ? '<small class="editor-help" id="order-range" hidden></small>' : ''}${errorTag(name)}</div>`;
    };
    const body = `<form id="order-form" class="editor-form" novalidate autocomplete="off">
      <div class="editor-errors" tabindex="-1" role="alert" hidden></div>
      <section class="editor-section">
        <h3>${icon('user')}${t('購買資料','购买信息','Purchase details')}</h3>
        <div class="form-grid">${field('clubId')}${field('playerId')}${field('playerName',true)}${field('eventId',true)}</div>
      </section>
      <section class="editor-section">
        <h3>${icon('chips')}${t('籌碼與付款','筹码与付款','Chips and payment')}</h3>
        <div class="order-amounts">${field('currency')}${field('amount')}${field('chips')}</div>
        <fieldset class="editor-field payment-group" data-field="paymentMethods">
          <legend>${labels.paymentMethods}${required}</legend>
          <div class="payment-options"></div>${errorTag('paymentMethods')}
        </fieldset>
        ${field('note')}
      </section>
    </form>`;
    const drawer = app.drawer({
      title:t('新增籌碼訂單','新增筹码订单','New chip order'),body,
      footer:`<div class="order-total">${t('應收金額','应收金额','Amount due')}<output form="order-form" for="order-amount order-currency"></output></div>
        <button type="button" class="btn ghost" data-dismiss>${t('返回','返回','Back')}</button>
        <button class="btn primary" form="order-form" type="submit">${icon('receipt')}${s('createOrder')}</button>`
    });
    drawer.querySelector('[data-dismiss]').addEventListener('click',app.closeDrawer);
    const form = drawer.querySelector('#order-form');
    const {clubId,eventId,playerId,playerName,currency,amount,chips,note} = form.elements;
    const range = form.querySelector('#order-range');
    const summary = form.querySelector('.editor-errors');
    const total = drawer.querySelector('.order-total output');
    const selected = () => [...form.querySelectorAll('[name="paymentMethods"]:checked')].map(input => input.value);
    let terms, matchChips = false;
    function updateTotal() {
      const valid = /^[0-9]+$/.test(amount.value) && Number.isSafeInteger(+amount.value) && +amount.value > 0;
      total.textContent = valid ? RiverMoney.format(amount.value,currency.value) : '—';
    }
    function setError(name,message = '') {
      const error = form.querySelector('#order-error-'+name);
      error.textContent = message;
      error.hidden = !message;
      form.querySelectorAll(`[name="${name}"]`).forEach(input => input.setAttribute('aria-invalid',String(Boolean(message))));
      return !message;
    }
    function validate(name) {
      const control = form.elements[name];
      if (name === 'paymentMethods') {
        return setError(name,selected().length ? '' : t('請至少選擇一種付款方式。','请至少选择一种付款方式。','Select at least one payment method.'));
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
    function syncPlayer() {
      const walkIn = playerId.value === 'walk-in';
      playerName.closest('[data-field]').hidden = playerName.disabled = !walkIn;
      setError('playerName');
    }
    function syncTerms() {
      const event = session(app,eventId.value);
      terms = RiverChipData.terms(event);
      const codes = event ? [terms.currency] : RiverMoney.codes;
      currency.innerHTML = codes.map(code => option(code,code,terms.currency)).join('');
      currency.disabled = Boolean(event);
      amount.value = terms.amount;
      chips.value = terms.chips;
      amount.setCustomValidity('');
      chips.setCustomValidity('');
      matchChips = Boolean(event && !event.buyins);
      range.hidden = !(terms.min || terms.max);
      range.textContent = range.hidden ? '' : t('買入範圍 ','买入范围 ','Buy-in ')+
        [terms.min,terms.max].filter(Boolean).map(value => RiverMoney.format(value,currency.value)).join(' – ');
      form.querySelector('.payment-options').innerHTML = terms.methods.map((key,index) =>
        `<label class="editor-toggle"><input type="checkbox" name="paymentMethods" aria-describedby="order-error-paymentMethods" value="${e(key)}"${!index ? ' checked' : ''}>${e(methodLabel(app,[key]))}</label>`
      ).join('');
      ['amount','chips','paymentMethods'].forEach(name => setError(name));
      if (!terms.methods.length) setError('paymentMethods',t('請先設定這場賽事的付款方式。','请先设置这场赛事的付款方式。','Configure payment methods for this tournament first.'));
      updateTotal();
    }
    function syncClub(preferredSession,preferredPlayer) {
      const group = (events,label) => {
        const choices = events.filter(item => item.clubId === clubId.value && eligible(app,item))
          .sort((a,b) => (a.date+a.time).localeCompare(b.date+b.time));
        return choices.length ? `<optgroup label="${e(label)}">`+choices.map(item =>
          option(item.id,`${item.date} ${item.time} · ${l(item.title)}`,preferredSession)).join('')+'</optgroup>' : '';
      };
      eventId.innerHTML = option('',s('counter'),preferredSession)+group(data.tournaments,s('tournamentsCategory'))+group(data.cash,s('cashCategory'));
      const players = data.players.filter(item => item.clubId === clubId.value);
      playerId.innerHTML = (players.length ? option('',t('選擇玩家','选择玩家','Select player')) : '')+
        players.map(item => option(item.id,item.name+' · '+item.id,preferredPlayer)).join('')+
        option('walk-in',t('現場玩家（輸入假名）','现场玩家（输入化名）','Walk-in (enter alias)'));
      playerName.value = '';
      setError('playerId');
      syncPlayer();
      syncTerms();
    }
    clubId.innerHTML = data.clubs.map(club => option(club.id,l(club.name),initialClub)).join('');
    syncClub(initial?.id,player?.id);

    form.addEventListener('change',({target}) => {
      summary.hidden = true;
      if (target === clubId) syncClub();
      if (target === eventId) syncTerms();
      if (target === playerId) syncPlayer();
      if (target.matches('select,[type=checkbox]')) validate(target.name);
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
      if (target.getAttribute('aria-invalid') === 'true') validate(target.name);
    });
    form.addEventListener('focusout',({target}) => {
      if (target.matches('input:not([type=checkbox])')) validate(target.name);
    });
    form.addEventListener('submit',event => {
      event.preventDefault();
      if (!drawer.open || !canManage(app)) return;
      const invalid = Object.keys(labels).filter(name => !validate(name));
      if (invalid.length) {
        summary.innerHTML = `<strong>${t('請修正以下欄位','请修正以下字段','Check the following fields')}</strong>`+
          invalid.map(name => `<button type="button" data-focus="${name}">${e(labels[name])}</button>`).join('');
        summary.querySelectorAll('button').forEach(button => button.addEventListener('click',() =>
          form.querySelector(`[name="${button.dataset.focus}"]`)?.focus()));
        summary.hidden = false;
        summary.focus();
        return;
      }
      const record = app.createOrder({
        clubId:clubId.value,eventId:eventId.value,playerId:playerName.disabled ? playerId.value : '',
        playerName:playerName.value.trim(),currency:currency.value,amount:String(+amount.value),
        chips:String(+chips.value),paymentMethods:selected(),note:note.value.trim()
      });
      if (!record) {
        summary.textContent = t('無法建立訂單，請重新確認場次、玩家與付款方式。','无法创建订单，请重新确认场次、玩家与付款方式。','Check the session, player and payment methods.');
        summary.hidden = false;
        summary.focus();
        return;
      }
      logChange(app,record);
      app.save({type:'order',created:true,record});
      app.closeDrawer();
      document.querySelector('#main .cell-title[data-do="order-details"]')?.focus();
      app.toast(t('已建立訂單 ','已创建订单 ','Order created ')+record.id);
    });
  }

  window.RiverChipOrders = {canManage,methodLabel,session,cancelAction,nextAction,details,advance,open};
})();
