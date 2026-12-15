(() => {
  'use strict';

  const ledger = window.RiverLedger;
  if (!ledger || document.getElementById('player-wallet')) return;

  const route = '#wallet';
  const routeKey = 'riverWalletReturn';
  const me = ledger.me;
  const words = {
    home:['我的籌碼','我的筹码','My chips'],
    recipient:['選擇收款人','选择收款人','Choose recipient'],
    amount:['轉移籌碼','转移筹码','Transfer chips'],
    review:['確認轉移','确认转移','Review transfer'],
    done:['已轉移籌碼','已转移筹码','Chips transferred'],
    history:['交易紀錄','交易记录','Transactions'],
    receipt:['交易詳情','交易详情','Transaction details'],
    back:['返回','返回','Back'],
    balance:['可用餘額','可用余额','Available balance'],
    transferTo:['轉移給','转移给','Transfer to'],
    new:['轉移籌碼','转移筹码','Transfer chips'],
    recent:['近期紀錄','近期记录','Recent activity'],
    checkHistory:['查看交易紀錄','查看交易记录','Check transactions'],
    clear:['清除篩選','清除筛选','Clear filter'],
    clearSearch:['清除搜尋','清除搜索','Clear search'],
    search:['收款玩家','收款玩家','Recipient'],
    searchHint:['輸入暱稱或玩家編號','输入昵称或玩家编号','Enter a nickname or player number'],
    verifyIdentity:['同名玩家請核對編號。','同名玩家请核对编号。','Check the ID for matching names.'],
    noPlayers:['找不到符合條件的玩家。','找不到符合条件的玩家。','No matching players.'],
    noSelf:['無法轉給自己，請選擇其他玩家。','无法转给自己，请选择其他玩家。','You can’t transfer chips to yourself. Choose another player.'],
    searchStart:['輸入暱稱或玩家編號即可搜尋。','输入昵称或玩家编号即可搜索。','Enter a nickname or player number to search.'],
    recentRecipients:['最近轉移對象','最近转移对象','Recent recipients'],
    results:['搜尋結果','搜索结果','Search results'],
    change:['更換','更换','Change'],
    quantity:['轉出數量','转出数量','Amount to send'],
    remaining:['轉移後餘額','转移后余额','Balance after transfer'],
    current:['目前餘額','当前余额','Current balance'],
    next:['核對轉移資料','核对转移资料','Review transfer'],
    irreversible:['請核對收款人編號，轉移後無法撤回。','请核对收款人编号，转移后无法撤回。','Check the recipient ID. Transfers cannot be reversed.'],
    send:['確認轉移','确认转移','Confirm transfer'],
    sending:['正在轉移…','正在转移…','Transferring…'],
    amend:['返回修改','返回修改','Back to edit'],
    finish:['回到我的籌碼','回到我的筹码','Back to my chips'],
    backHistory:['返回交易紀錄','返回交易记录','Back to transactions'],
    all:['全部','全部','All'],
    in:['增加','增加','Credits'],
    out:['減少','减少','Debits'],
    empty:['尚無籌碼紀錄','尚无筹码记录','No chip transactions yet'],
    emptyIn:['尚無增加紀錄','尚无增加记录','No credits yet'],
    emptyOut:['尚無減少紀錄','尚无减少记录','No debits yet'],
    source:['來自','来自','From'],
    receiver:['收款人','收款人','Recipient'],
    transactionId:['交易編號','交易编号','Transaction number'],
    order:['訂單編號','订单编号','Order number'],
    time:['時間','时间','Time'],
    before:['異動前餘額','变动前余额','Balance before'],
    after:['異動後餘額','变动后余额','Balance after'],
    issue:['期初入帳','期初入账','Opening credit'],
    system:['系統','系统','System'],
    buy:['購買籌碼','购买筹码','Chip purchase'],
    club:['香港德州撲克體驗館','香港德州扑克体验馆','Hong Kong Poker Studio'],
    chips:['籌碼','筹码','chips'],
    loading:['正在讀取籌碼資料…','正在读取筹码数据…','Loading chip details…'],
    integer:['請輸入大於 0 的整數。','请输入大于 0 的整数。','Enter a positive whole number.'],
    funds:['餘額不足，請減少轉出數量。','余额不足，请减少转出数量。','Enter an amount within your available balance.'],
    pending:['轉移結果待確認，請查看交易紀錄，暫勿重送。','转移结果待确认，请查看交易记录，暂勿重送。','Transfer unconfirmed. Check your transactions before sending again.'],
    reconcile:['重新核對紀錄','重新核对记录','Refresh transactions'],
    retry:['重新核對這筆轉移','重新核对这笔转移','Review this transfer again'],
    endCheck:['結束核對','结束核对','End review'],
    endRisk:['結束核對不會取消原轉移。這筆交易仍可能入帳，再次轉移可能重複扣款。','结束核对不会取消原转移。这笔交易仍可能入账，再次转移可能重复扣款。','Ending this review does not cancel the transfer. It may still go through. Sending again could debit your chips twice.'],
    confirmEnd:['確認結束核對，不重送','确认结束核对，不重发','End review without resending'],
    keepChecking:['繼續核對','继续核对','Keep reviewing'],
    missing:['尚未查到這筆轉移。請先核對紀錄及餘額。','尚未查到这笔转移。请先核对记录及余额。','Transfer not found yet. Check your transactions and balance.'],
    disabledQuick:['超過可用餘額的選項已停用。','超过可用余额的选项已停用。','Amounts above your balance are unavailable.'],
    offline:['目前無法轉移籌碼。請檢查瀏覽器儲存權限。','目前无法转移筹码。请检查浏览器存储权限。','Chip transfers are unavailable. Check browser storage permissions.'],
    invalid:['轉移資料無效。請核對收款人及數量。','转移资料无效。请核对收款人及数量。','Check the recipient and amount, then try again.'],
    stale:['籌碼資料已更新。請返回核對後再試。','筹码数据已更新。请返回核对后重试。','The chip details changed. Review them and try again.'],
  };

  const icons = {
    back:'<use href="#i-back"/>',
    next:'<use href="#i-chevron"/>',
    search:'<use href="#i-search"/>',
    check:'<use href="#i-check"/>',
    transfer:'<path d="M4 8h16l-4-4m4 12H4l4 4"/>',
  };
  const icon = (key) => `<svg class="icon wallet-icon" viewBox="0 0 24 24" aria-hidden="true">${icons[key]}</svg>`;
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

  let step = 'home';
  let entryStep = 'home';
  let scope = 'all';
  let query = '';
  let selected = '';
  let quantity = '';
  let confirmation = null;
  let receipt = null;
  let receiptFrom = 'history';
  let recordPosition = 0;
  let recipientPosition = 0;
  let error = '';
  let sending = false;
  let ready = false;
  let opener = null;
  let returnRoute = '#lobby';
  // A timeout may follow a committed transfer. Keep the original request ID for reconciliation.
  const pendingKey = 'river-wallet-pending-' + me;
  let pending = null;
  let verifiedMissing = false;
  let confirmedAfterCheck = false;
  let checking = false;
  try {
    const saved = JSON.parse(sessionStorage.getItem(pendingKey));
    if (saved?.requestId && Number.isSafeInteger(saved.amount) && saved.amount > 0 && saved.to !== me &&
        ledger.players.some(person => person.id === saved.to)) pending = saved;
  } catch { /* Standalone previews can restrict storage. */ }

  function rememberPending(request) {
    pending = request;
    verifiedMissing = false;
    confirmedAfterCheck = false;
    try {
      if (request) sessionStorage.setItem(pendingKey, JSON.stringify(request));
      else sessionStorage.removeItem(pendingKey);
    } catch { /* Keep the lock in this view if storage is unavailable. */ }
  }

  function canResolvePending() {
    return pending && verifiedMissing && ledger.available && ledger.epoch === pending.epoch && !checking && !sending;
  }

  const dialog = document.createElement('dialog');
  dialog.id = 'player-wallet';
  dialog.className = 'player-page player-wallet';
  dialog.setAttribute('aria-labelledby', 'player-wallet-title');
  dialog.innerHTML = `<header class="wallet-header">
    <button type="button" class="wallet-back" data-wallet-action="back">${icon('back')}<span></span></button>
    <h2 id="player-wallet-title" class="sr-only" tabindex="-1"></h2>
    <div class="wallet-filters" role="group" aria-labelledby="player-wallet-title" hidden>
      ${['all','in','out'].map(key => `<button type="button" data-wallet-filter="${key}"></button>`).join('')}
    </div>
  </header><div class="wallet-body"></div>`;
  const body = dialog.querySelector('.wallet-body');
  const filters = dialog.querySelector('.wallet-filters');
  const heading = dialog.querySelector('#player-wallet-title');
  const back = dialog.querySelector('[data-wallet-action="back"]');

  function language() {
    const lang = document.documentElement.lang.toLowerCase();
    return lang.startsWith('en') ? 2 : /^zh-(?:hans|cn|sg)/.test(lang) ? 1 : 0;
  }

  function text(key) { return words[key]?.[language()] || ''; }
  function phrase(tc, sc, en) { return [tc, sc, en][language()]; }
  function localize(value) {
    if (typeof value !== 'object' || value === null) return String(value ?? '');
    return value[['zh-Hant','zh-Hans','en'][language()]] || value['zh-Hant'] || value.en || value['zh-Hans'] || '';
  }

  function format(number) {
    if (number === '' || number == null || !Number.isFinite(Number(number))) return '—';
    return new Intl.NumberFormat(document.documentElement.lang || 'zh-Hant-TW').format(Number(number));
  }

  function localTime(value) {
    const date = new Date(value);
    if (!value || Number.isNaN(date.valueOf())) return '—';
    const local = document.querySelector('[data-timezone-setting]')?.checked;
    return new Intl.DateTimeFormat(document.documentElement.lang || 'zh-Hant-TW', {
      dateStyle:'medium', timeStyle:'short', timeZone:local ? undefined : 'Asia/Hong_Kong',
    }).format(date);
  }

  const player = (id) => ledger.players.find((entry) => String(entry.id) === String(id));
  function name(id) {
    if (String(id) === String(me)) {
      const nickname = document.querySelector('#player-display-name')?.textContent.trim();
      if (nickname) return nickname;
    }
    return localize(player(id)?.name) || text(id === 'system' ? 'system' : 'club');
  }

  function account(id) {
    const item = player(id);
    return item ? `${name(item.id)} · ${item.id}` : name(id);
  }

  function balance() { return ledger.balance(me); }
  function amount() {
    const value = quantity.normalize('NFKC').trim();
    if (!/^\d+$/.test(value) && !/^\d{1,3}(?:,\d{3})+$/.test(value)) return NaN;
    return Number(value.replaceAll(',', ''));
  }
  function invalidAmount() {
    const value = amount();
    if (!Number.isSafeInteger(value) || value <= 0) return 'integer';
    return value > balance() ? 'funds' : '';
  }

  function button(key, title, style = '', attributes = '') {
    return `<button type="button" class="wallet-button ${style}" data-wallet-action="${key}" ${attributes}>${esc(title)}</button>`;
  }

  function chipText(value) {
    const formatted = format(value);
    return formatted === '—' ? formatted : `${formatted} ${text('chips')}`;
  }

  function amountText(value, sign = '') {
    return `<strong class="wallet-number rr-amount"${sign ? ' data-flow' : ''}>${sign}${esc(chipText(value))}</strong>`;
  }

  function avatar(id) {
    const initials = name(id).split(/\s+/).map((part) => Array.from(part)[0]).slice(0, 2).join('').toUpperCase();
    return `<span class="wallet-avatar" aria-hidden="true">${esc(initials)}</span>`;
  }

  function recipientName(id) {
    return `<span class="wallet-recipient"><strong>${esc(name(id))}</strong><b class="rr-num">${esc(id)}</b></span>`;
  }

  function facts(rows) {
    return `<dl class="wallet-facts">${rows.filter(([, value]) => value !== '' && value != null)
      .map(([key, value]) => {
        const isBalance = ['before','after','current','remaining'].includes(key);
        return `<div><dt>${esc(text(key))}</dt><dd class="${isBalance ? 'rr-amount' : 'rr-num'}">${esc(isBalance ? chipText(value) : value)}</dd></div>`;
      }).join('')}</dl>`;
  }

  function records() {
    return ledger.records.filter((entry) => entry.from === me || entry.to === me)
      .sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  }

  function recordTitle(item) {
    if (item.type !== 'send') return text(item.type === 'buy' ? 'buy' : 'issue');
    return item.to === me
      ? phrase(`收到 ${name(item.from)} 的籌碼`, `收到 ${name(item.from)} 的筹码`, `Received from ${name(item.from)}`)
      : phrase(`轉給 ${name(item.to)}`, `转给 ${name(item.to)}`, `Sent to ${name(item.to)}`);
  }

  function historyMarkup(all = false) {
    const activeScope = all ? scope : 'all';
    const rows = records().filter((item) => activeScope === 'all' || (activeScope === 'in' ? item.to === me : item.from === me));
    if (!rows.length) return `<p class="wallet-empty" data-wallet-empty role="status">${text(activeScope === 'in' ? 'emptyIn' : activeScope === 'out' ? 'emptyOut' : 'empty')}</p>
      ${activeScope !== 'all' ? button('clear', text('clear')) : ''}`;
    return `<ul class="wallet-list">${rows.slice(0, all ? rows.length : 3).map((entry) => {
      const incoming = entry.to === me;
      return `<li><button type="button" class="wallet-list-row" data-wallet-record data-id="${esc(entry.id)}">
        <span class="wallet-record-main"><strong>${esc(recordTitle(entry))}</strong>
          <small>${esc(localTime(entry.at))}</small></span>
        <strong class="wallet-record-number rr-amount" data-flow>${incoming ? '+' : '−'}${esc(format(entry.amount))}<span class="sr-only"> ${text('chips')}</span></strong>
        ${icon('next')}</button></li>`;
    }).join('')}</ul>`;
  }

  function homeMarkup() {
    return `<div class="wallet-card vellum-card">
      <span class="wallet-badge">${text('balance')}</span>
      <div class="wallet-figure"><strong class="wallet-number rr-amount">${esc(format(balance()))}</strong> <small>${text('chips')}</small></div>
    </div>
    <p class="wallet-hint" data-wallet-status role="status" hidden></p>
    <button type="button" class="wallet-button wallet-primary wallet-wide" data-wallet-action="transfer">${icon('transfer')}${text('new')}</button>
    <section class="wallet-recent">
      <div class="wallet-between">
        <h3>${text('recent')}</h3>
        <button type="button" class="wallet-history-link" data-wallet-action="history">${text('history')}${icon('next')}</button>
      </div>
      <div data-wallet-records>${historyMarkup()}</div>
    </section>`;
  }

  const normalize = (value) => String(value ?? '').normalize('NFKC').trim().toLocaleLowerCase();

  function resultMarkup() {
    const term = normalize(query);
    const searchedId = term.replace(/^#/, '');
    const ownId = normalize(me).replace(/^#/, '');
    const exactSelf = searchedId && [ownId, ownId.replace(/^rr-/, '')].includes(searchedId);
    const seen = new Set();
    const recent = records().filter((entry) => entry.type === 'send').map((entry) => entry.to === me ? entry.from : entry.to);
    const results = term
      ? ledger.players.filter((entry) => normalize(localize(entry.name)).includes(term) ||
          (searchedId && normalize(entry.id).includes(searchedId)))
      : recent.flatMap((id) => {
        if (seen.has(id)) return [];
        seen.add(id);
        return player(id) ? [player(id)] : [];
      });
    const choices = exactSelf ? [] : results.filter((entry) => entry.id !== me);
    const emptyReason = exactSelf || (term && results.some((entry) => entry.id === me)) ? 'noSelf'
      : term ? 'noPlayers' : 'searchStart';
    return `<h3 class="wallet-result-heading">${text(term ? 'results' : 'recentRecipients')}</h3>${choices.length
      ? `<ul class="wallet-list">${choices.map((entry) => `<li><button type="button" class="wallet-list-row wallet-person" data-wallet-recipient data-id="${esc(entry.id)}">
        ${avatar(entry.id)}
        <span>${recipientName(entry.id)}<span class="wallet-person-email">${esc(entry.email)}</span></span>
        ${icon('next')}</button></li>`).join('')}</ul>`
      : `<p class="wallet-empty" role="status">${text(emptyReason)}</p>${query ? button('clearSearch', text('clearSearch')) : ''}`}`;
  }

  function pickMarkup() {
    return `<label class="wallet-label" for="wallet-recipient-search">${text('search')}</label>
      <div class="wallet-search">${icon('search')}
        <input id="wallet-recipient-search" type="search" autocomplete="off" data-wallet-search value="${esc(query)}"
          aria-describedby="wallet-verify" placeholder="${esc(text('searchHint'))}">
      </div><p id="wallet-verify" class="wallet-hint">${text('verifyIdentity')}</p><div data-wallet-results>${resultMarkup()}</div>`;
  }

  function amountMarkup() {
    return `<div class="wallet-identity wallet-between">
        <div><span class="wallet-label">${text('receiver')}</span>${recipientName(selected)}</div>
        ${button('recipient', text('change'), 'wallet-change')}
      </div>
      <form class="wallet-amount-form" data-wallet-amount-form novalidate>
        <div class="wallet-between"><label class="wallet-label" for="wallet-transfer-amount">${text('quantity')}</label>
          <span class="wallet-hint" data-wallet-available></span></div>
        <input type="text" inputmode="numeric" autocomplete="off" placeholder="0" id="wallet-transfer-amount"
          data-wallet-amount class="rr-num" value="${esc(quantity)}" required aria-describedby="wallet-error">
        <p class="wallet-error" id="wallet-error" data-wallet-error role="status" hidden></p>
        <div class="wallet-quick">${[500, 1000, 2000].map((n) => button('quick', format(n), 'rr-num', `data-value="${n}" aria-label="${esc(chipText(n))}"`)).join('')}</div>
        <p class="wallet-hint" data-wallet-quick-hint hidden>${text('disabledQuick')}</p>
        <div class="wallet-between wallet-projection"><span>${text('remaining')}</span><strong data-wallet-after class="rr-amount" role="status"></strong></div>
        ${button('review', text('next'), 'wallet-primary wallet-wide')}
      </form>`;
  }

  function reviewMarkup() {
    return `<div class="wallet-review">
      <div class="wallet-review-recipient vellum-card">
        <span>${text('transferTo')}</span>
        ${recipientName(confirmation.to)}
        ${amountText(confirmation.amount, '−')}
      </div>
      <div data-wallet-review-facts></div>
      <p class="wallet-hint" id="transfer-warning">${text('irreversible')}</p>
      <p class="wallet-error" data-wallet-error role="alert" hidden></p>
      <p class="wallet-hint" data-wallet-status role="status" hidden></p>
      <div class="wallet-review-actions">
        ${button('amount', text('amend'))}
        ${button('confirm', text('send'), 'wallet-primary', 'aria-describedby="transfer-warning"')}
        ${button('history', text('checkHistory'), '', 'hidden')}
      </div>
    </div>`;
  }

  function historyPage() {
    return `<div data-wallet-pending hidden>
      <p class="wallet-hint" role="status" data-wallet-status></p>
      ${button('reconcile', text('reconcile'))}
      ${button('retry', text('retry'), '', 'hidden')}
      ${button('endCheck', text('endCheck'), '', 'hidden aria-controls="wallet-end-check"')}
      <div hidden id="wallet-end-check" class="wallet-identity">
        <p class="wallet-error" tabindex="-1" id="wallet-end-risk">${text('endRisk')}</p>
        ${button('keepChecking', text('keepChecking'), 'wallet-wide')}
        ${button('confirmEnd', text('confirmEnd'), 'wallet-wide', 'aria-describedby="wallet-end-risk"')}
      </div>
    </div><div data-wallet-records>${historyMarkup(true)}</div>`;
  }

  function receiptMarkup() {
    const incoming = receipt.to === me;
    const other = incoming ? receipt.from : receipt.to;
    if (step === 'done') {
      return `<div class="wallet-hero" role="status">
        <div class="wallet-success">${icon('check')}${text('done')}</div>
        ${amountText(receipt.amount, '−')}
        ${recipientName(other)}
      </div>
      ${button('finish', text('finish'), 'wallet-primary wallet-wide')}`;
    }
    return `<div class="wallet-hero">
      <strong>${esc(recordTitle(receipt))}</strong>
      ${amountText(receipt.amount, incoming ? '+' : '−')}
    </div>
    ${facts([
      [incoming ? 'source' : 'receiver', account(other)], ['time', localTime(receipt.at)],
      ['transactionId', receipt.id], ['order', receipt.orderId],
      ['before', incoming ? receipt.toBefore : receipt.fromBefore],
      ['after', incoming ? receipt.toAfter : receipt.fromAfter],
    ])}
    ${button('back', text(receiptFrom === 'history' ? 'backHistory' : 'finish'), 'wallet-primary wallet-wide')}`;
  }

  function updateAmount() {
    const control = body.querySelector('[data-wallet-amount]');
    if (!control) return;
    const failed = invalidAmount();
    const textError = quantity ? text(failed) : '';
    const status = body.querySelector('[data-wallet-error]');
    status.textContent = textError;
    status.hidden = !textError;
    status.className = quantity ? 'wallet-error' : 'wallet-hint';
    control.setAttribute('aria-invalid', String(Boolean(quantity && failed)));
    body.querySelector('[data-wallet-available]').textContent = `${text('balance')} ${chipText(balance())}`;
    body.querySelector('[data-wallet-after]').textContent = failed ? '—' : chipText(balance() - amount());
    body.querySelector('[data-wallet-action="review"]').disabled = Boolean(failed);
    for (const quick of body.querySelectorAll('[data-wallet-action="quick"]')) quick.disabled = Number(quick.dataset.value) > balance();
    body.querySelector('[data-wallet-quick-hint]').hidden = !body.querySelector('.wallet-quick button:disabled');
  }

  function updateReview() {
    const panel = body.querySelector('[data-wallet-review-facts]');
    if (!panel || !confirmation) return;
    panel.innerHTML = facts([
      ['current', balance()],
      ['remaining', balance() < confirmation.amount ? '—' : balance() - confirmation.amount],
    ]);
    const status = body.querySelector('[data-wallet-error]');
    const locked = Boolean(pending && !verifiedMissing);
    const issue = sending || locked ? '' : error || (confirmation.epoch !== ledger.epoch ? 'stale' : ledger.available === false ? 'offline' :
      balance() < confirmation.amount ? 'funds' : '');
    status.textContent = text(issue);
    status.hidden = !issue;
    const send = body.querySelector('[data-wallet-action="confirm"]');
    send.textContent = text(sending ? 'sending' : 'send');
    send.setAttribute('aria-busy', String(sending));
    send.disabled = sending || locked || Boolean(issue);
    back.disabled = sending;
    const amend = body.querySelector('[data-wallet-action="amount"]');
    amend.disabled = sending;
    amend.hidden = Boolean(pending && !sending);
    body.querySelector('[data-wallet-action="history"]').hidden = !pending || sending;
    updateStatus();
  }

  function updateStatus() {
    const status = body.querySelector('[data-wallet-status]');
    if (!status) return;
    const state = sending ? 'sending' : checking ? 'loading' : pending ? verifiedMissing ? 'missing' : 'pending'
      : ledger.available === false ? 'offline' : confirmedAfterCheck ? 'done' : '';
    const label = text(state);
    if (status.textContent !== label) status.textContent = label;
    status.dataset.state = state;
    status.hidden = !state || (state === 'offline' && step === 'review');
    const start = body.querySelector('[data-wallet-action="transfer"]');
    if (start) start.disabled = Boolean(state && state !== 'done');
    const notice = body.querySelector('[data-wallet-pending]');
    if (!notice) return;
    notice.hidden = !state;
    const check = notice.querySelector('[data-wallet-action="reconcile"]');
    check.disabled = checking || sending;
    const endCheck = notice.querySelector('#wallet-end-check');
    const canResolve = canResolvePending();
    if (!canResolve) endCheck.hidden = true;
    check.hidden = state === 'done' || !endCheck.hidden;
    notice.querySelector('[data-wallet-action="retry"]').hidden = !canResolve || !endCheck.hidden;
    notice.querySelector('[data-wallet-action="endCheck"]').hidden = !canResolve || !endCheck.hidden;
  }

  function render(focus = false) {
    if (!dialog.open) return;
    heading.textContent = text(step);
    back.querySelector('span').textContent = text('back');
    back.disabled = false;
    filters.hidden = step !== 'history';
    if (!filters.hidden) {
      for (const button of filters.children) {
        button.setAttribute('aria-pressed', String(button.dataset.walletFilter === scope));
        button.textContent = text(button.dataset.walletFilter);
      }
    }
    body.dataset.walletStep = step;
    const views = {home:homeMarkup, recipient:pickMarkup, amount:amountMarkup, review:reviewMarkup, done:receiptMarkup, history:historyPage, receipt:receiptMarkup};
    body.innerHTML = ready ? views[step]() : `<p class="wallet-empty" role="status">${text('loading')}</p>`;
    updateAmount();
    updateReview();
    updateStatus();
    if (focus) (body.querySelector('[data-wallet-search], [data-wallet-amount]') || heading).focus();
  }

  function showStep(next) {
    step = next;
    body.scrollTop = 0;
    render(true);
  }

  function updateLedger() {
    document.querySelectorAll('rr-chip-balance').forEach((widget) => widget.render?.());
    if (pending && !sending && ledger.available && ready) {
      const match = ledger.epoch === pending.epoch && records().find(row => row.requestId === pending.requestId &&
        row.from === me && row.to === pending.to && row.amount === pending.amount);
      if (match || ledger.epoch !== pending.epoch) {
        rememberPending(null);
        if (match) {
          confirmedAfterCheck = true;
          confirmation = null;
          if (dialog.open && step === 'review') {
            receipt = match;
            showStep('done');
          }
        } else if (step === 'review') {
          error = 'stale';
        }
      }
    }
    if (!dialog.open || !ready) return;
    updateStatus();
    if (step === 'amount') updateAmount();
    if (step === 'review') updateReview();
    if (step === 'recipient') {
      const selectedId = document.activeElement?.dataset.id;
      const list = body.querySelector('[data-wallet-results]');
      list.innerHTML = resultMarkup();
      if (selectedId) [...list.querySelectorAll('[data-wallet-recipient]')].find(el => el.dataset.id === selectedId)?.focus({preventScroll:true});
    }
    if (step === 'home') body.querySelector('.wallet-card .wallet-number').textContent = format(balance());
    if (step === 'home' || step === 'history') {
      const list = body.querySelector('[data-wallet-records]');
      const next = historyMarkup(step === 'history');
      if (list.innerHTML !== next) {
        const id = document.activeElement?.dataset.walletRecord === '' ? document.activeElement.dataset.id : '';
        list.innerHTML = next;
        [...list.querySelectorAll('[data-wallet-record]')].find((node) => node.dataset.id === id)?.focus({preventScroll:true});
      }
    }
  }

  function review() {
    if (pending || invalidAmount() || !player(selected) || selected === me) return;
    const value = amount();
    if (!confirmation || confirmation.epoch !== ledger.epoch || confirmation.to !== selected || confirmation.amount !== value) {
      confirmation = {to:selected, amount:value, requestId:ledger.key(), epoch:ledger.epoch};
    }
    error = '';
    showStep('review');
  }

  async function submitTransfer() {
    if (!confirmation || sending) return;
    if (confirmation.epoch !== ledger.epoch) {
      error = 'stale';
      updateLedger();
      return;
    }
    if (ledger.available === false || error || balance() < confirmation.amount ||
        (pending && (!canResolvePending() || pending.requestId !== confirmation.requestId))) return;
    sending = true;
    rememberPending(confirmation);
    error = '';
    updateReview();
    try {
      const {to, amount:value, requestId} = confirmation;
      const result = await ledger.transfer(to, value, requestId);
      if (!result || result.requestId !== requestId || result.from !== me || result.to !== to || result.amount !== value) {
        throw new Error('unconfirmed');
      }
      receipt = result;
      rememberPending(null);
      confirmation = null;
      quantity = '';
      showStep('done');
    } catch (failure) {
      if (['funds','invalid','stale'].includes(failure?.message)) {
        rememberPending(null);
        error = failure.message;
      }
    } finally {
      sending = false;
      updateLedger();
    }
  }

  async function checkHistory() {
    if (checking || sending) return;
    checking = true;
    updateStatus();
    try {
      await ledger.refresh();
      updateLedger();
      // Only an explicit fresh read can offer another review, using the exact same idempotency key.
      verifiedMissing = Boolean(pending && ledger.available && pending.epoch === ledger.epoch);
    } catch {
      verifiedMissing = false;
    } finally {
      checking = false;
      updateStatus();
    }
  }

  function show() {
    if (dialog.open) return;
    entryStep = history.state?.walletHistory ? 'history' : 'home';
    step = entryStep;
    scope = 'all';
    query = '';
    selected = '';
    quantity = '';
    if (!sending) confirmation = null;
    receipt = null;
    error = '';
    body.scrollTop = 0;
    window.RiverPlayerPages.show(dialog);
    render(true);
    Promise.resolve(ledger.refresh()).catch(() => {});
  }

  function safeReturn(value) {
    return value && value !== route && value.startsWith('#') ? value : '#lobby';
  }

  function openFrom(button) {
    opener = button;
    returnRoute = safeReturn(location.hash);
    if (location.hash !== route) {
      if (!location.hash) history.replaceState(history.state, '', returnRoute);
      history.pushState({[routeKey]:returnRoute, walletHistory:button.hasAttribute('data-wallet-history')}, '', route);
    }
    show();
  }

  function syncRoute(event) {
    if (location.hash !== route) {
      if (dialog.open) dialog.close();
      return;
    }
    returnRoute = safeReturn(history.state?.[routeKey] || (event?.oldURL ? new URL(event.oldURL).hash : ''));
    show();
  }

  function goBack() {
    if (sending) return;
    if (step === 'home' || (step === 'history' && entryStep === 'history')) {
      dialog.close();
      if (location.hash === route) {
        if (history.state?.[routeKey]) history.back();
        else location.replace(returnRoute);
      }
      return;
    }
    const last = step;
    showStep(({recipient:'home',amount:'recipient',review:pending ? 'history' : 'amount',receipt:receiptFrom})[last] || 'home');
    if (last === 'receipt' || last === 'amount') {
      const id = last === 'receipt' ? receipt.id : selected;
      body.scrollTop = last === 'receipt' ? recordPosition : recipientPosition;
      [...body.querySelectorAll('[data-id]')].find(el => el.dataset.id === id)?.focus({preventScroll:true});
    }
  }

  document.addEventListener('click', (event) => {
    const launch = event.target.closest('[data-wallet-launch]');
    if (!launch) return;
    if (dialog.open) goBack();
    else openFrom(launch);
  });
  dialog.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button || button.disabled || sending) return;
    if (button.hasAttribute('data-wallet-recipient')) {
      const id = button.dataset.id;
      if (id !== me && player(id)) {
        recipientPosition = body.scrollTop;
        if (selected !== id) { quantity = ''; confirmation = null; }
        selected = id;
        showStep('amount');
      }
    } else if (button.hasAttribute('data-wallet-record')) {
      receipt = records().find((entry) => entry.id === button.dataset.id);
      if (receipt) { recordPosition = body.scrollTop; receiptFrom = step; showStep('receipt'); }
    } else if (button.hasAttribute('data-wallet-filter')) {
      scope = button.dataset.walletFilter;
      body.querySelector('[data-wallet-records]').innerHTML = historyMarkup(true);
      body.scrollTop = 0;
      for (const option of filters.children) {
        option.setAttribute('aria-pressed', String(option === button));
      }
    } else {
      const action = button.dataset.walletAction;
      if (action === 'back') goBack();
      if (action === 'transfer') {
        confirmedAfterCheck = false;
        selected = ''; quantity = ''; query = ''; confirmation = null;
        showStep('recipient');
      }
      if (action === 'history') { scope = 'all'; showStep('history'); }
      if (action === 'clear') {
        const all = filters.querySelector('[data-wallet-filter="all"]');
        all.click();
        all.focus();
      }
      if (action === 'clearSearch') { query = ''; showStep('recipient'); }
      if (action === 'reconcile') checkHistory();
      if ((action === 'endCheck' || action === 'keepChecking') && canResolvePending()) {
        const showRisk = action === 'endCheck';
        body.querySelector('#wallet-end-check').hidden = !showRisk;
        updateStatus();
        body.querySelector(showRisk ? '#wallet-end-risk' : '[data-wallet-action="endCheck"]').focus();
      }
      if (action === 'confirmEnd' && !body.querySelector('#wallet-end-check').hidden && canResolvePending()) {
        rememberPending(null);
        confirmation = null;
        quantity = '';
        error = '';
        showStep('home');
      }
      if (action === 'retry' && canResolvePending()) {
        confirmation = pending;
        selected = pending.to;
        quantity = String(pending.amount);
        error = '';
        showStep('review');
      }
      if (action === 'recipient') showStep('recipient');
      if (action === 'amount') showStep('amount');
      if (action === 'review') review();
      if (action === 'confirm') submitTransfer();
      if (action === 'finish') showStep('home');
      if (action === 'quick') {
        quantity = button.dataset.value;
        body.querySelector('[data-wallet-amount]').value = quantity;
        updateAmount();
      }
    }
  });
  dialog.addEventListener('input', (event) => {
    if (event.target.matches('[data-wallet-search]')) {
      query = event.target.value;
      body.querySelector('[data-wallet-results]').innerHTML = resultMarkup();
    } else if (event.target.matches('[data-wallet-amount]')) {
      quantity = event.target.value;
      updateAmount();
    }
  });
  dialog.addEventListener('submit', (event) => {
    if (!event.target.matches('[data-wallet-amount-form]')) return;
    event.preventDefault();
    review();
  });
  dialog.addEventListener('cancel', (event) => { event.preventDefault(); goBack(); });
  dialog.addEventListener('close', () => {
    if (opener?.isConnected && opener.getClientRects().length && !document.querySelector('.player-page[open]')) opener.focus({preventScroll:true});
    opener = null;
  });

  ledger.subscribe(updateLedger);
  Promise.resolve(ledger.ready).catch(() => {}).then(() => {
    ready = true;
    render(dialog.open);
    updateLedger();
  });
  new MutationObserver(() => render()).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
  window.addEventListener('hashchange', syncRoute);
  syncRoute();
})();
