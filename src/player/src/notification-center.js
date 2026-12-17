(() => {
  'use strict';

  const {notices, events, pastEvents, cashTables} = window.RIVER_RECORDED;
  const profileButton = document.querySelector('[data-inbox-launch-profile]');
  if (document.getElementById('notification-center')) return;

  const route = '#notifications';
  const stateKey = 'riverInboxReturn';
  const labels = {
    title:['通知中心','通知中心','Notifications'],
    details:['通知詳情','通知详情','Notification details'],
    filters:['篩選通知','筛选通知','Filter notifications'],
    all:['全部','全部','All'],
    unread:['未讀','未读','Unread'],
    readAll:['全部標為已讀','全部标为已读','Mark all as read'],
    allRead:['已全部讀取','已全部读取','All read'],
    noMessages:['目前沒有通知','目前没有通知','No notifications'],
    noUnread:['目前沒有未讀通知','目前没有未读通知','No unread notifications'],
    announcement:['公告','公告','Announcements'],
    tournaments:['賽事','赛事','Tournaments'],
    cash:['積分桌','积分桌','Points tables'],
    event:['活動','活动','Events'],
    session:['查看場次','查看场次','View session'],
  };

  const bellIcon = '<path d="M18 8a6 6 0 1 0-12 0c0 6-3 6-3 8h18c0-2-3-2-3-8Zm-8 12a2 2 0 0 0 4 0"/>';
  const rightIcon = '<path d="m9 18 6-6-6-6"/>';
  const icon = (path) => `<svg class="icon rr-inbox-icon" viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
  const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (char) =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

  const sessions = [...events, ...pastEvents, ...cashTables];
  const messages = notices.map(notice => ({
    ...notice,
    read: false,
    eventTitle: sessions.find(session => session.id === notice.eventId)?.title,
  })).sort((a, b) => Date.parse(b.sentAt) - Date.parse(a.sentAt));

  function markRead(items) {
    for (const item of items) item.read = true;
    render();
  }
  let filter = 'all';
  let detail = null;
  let opener = null;
  let returnRoute = '#lobby';
  let listScroll = {page:0, list:0};
  let renderedList = '';

  const dialog = document.createElement('dialog');
  dialog.id = 'notification-center';
  dialog.className = 'rr-inbox player-page';
  dialog.setAttribute('aria-labelledby', 'notification-center-title');
  dialog.innerHTML = `<header class="rr-inbox-header">
      <h2 class="sr-only" id="notification-center-title" tabindex="-1"></h2>
      <div class="rr-inbox-controls" data-inbox-controls>
        <div class="schedule-tabs rr-inbox-filters" role="group" data-inbox-filters>
          <button type="button" data-inbox-filter="all" aria-controls="rr-inbox-list" aria-pressed="true"></button>
          <button type="button" data-inbox-filter="unread" aria-controls="rr-inbox-list" aria-pressed="false"></button>
        </div>
        <button type="button" class="rr-inbox-read-all header-primary" data-inbox-read-all>
          ${icon('<path d="m2 12 5 5L17 7m-6 8 2 2L23 7"/>')}<span></span>
        </button>
      </div>
    </header>
    <p class="sr-only" role="status" data-inbox-status></p>
    <div id="rr-inbox-list" class="rr-inbox-content" data-inbox-content></div>`;

  const heading = dialog.querySelector('#notification-center-title');
  const controls = dialog.querySelector('[data-inbox-controls]');
  const filterGroup = dialog.querySelector('[data-inbox-filters]');
  const filterButtons = [...filterGroup.querySelectorAll('[data-inbox-filter]')];
  const markAll = dialog.querySelector('[data-inbox-read-all]');
  document.querySelector('.app-header-inner').append(markAll);
  const content = dialog.querySelector('[data-inbox-content]');
  const status = dialog.querySelector('[data-inbox-status]');

  // On short landscape screens the dialog scrolls as one page.
  function restorePosition({page = 0, list = 0} = {}) {
    dialog.scrollTop = page;
    content.scrollTop = list;
  }

  function language() {
    const value = document.documentElement.lang.toLowerCase();
    if (value.startsWith('en')) return 'en';
    if (/^zh-(?:hans|cn|sg)/.test(value)) return 'zh-Hans';
    return 'zh-Hant';
  }

  function text(key) {
    const values = labels[key];
    if (!values) return '';
    const lang = language();
    return values[lang === 'en' ? 2 : lang === 'zh-Hans' ? 1 : 0];
  }

  function localize(value) {
    return window.RIVER_RECORDED_TRANSLATIONS[document.documentElement.lang]?.[value] ?? value ?? '';
  }

  function formatTime(value) {
    const instant = new Date(value);
    if (!value || Number.isNaN(instant.valueOf())) return '';
    return window.RiverTimestamp(instant);
  }

  function markDescription(count) {
    const lang = language();
    if (!count) return text('title');
    if (lang === 'en') return `Notifications, ${count} unread`;
    return lang === 'zh-Hans' ? `通知中心，${count} 条未读` : `通知中心，${count} 則未讀`;
  }

  function amountLabel(count) {
    return count > 99 ? '99+' : String(count);
  }

  function numberOfUnread() {
    return messages.reduce((count, message) => count + Number(!message.read), 0);
  }

  function renderBell(launch, count) {
    const badge = launch.querySelector('[data-inbox-badge]');
    launch.setAttribute('aria-label', markDescription(count));
    launch.setAttribute('aria-expanded', String(dialog.open));
    launch.title = text('title');
    badge.hidden = count === 0;
  }

  function renderLaunchers() {
    const count = numberOfUnread();
    document.querySelectorAll('[data-inbox-launch]').forEach(button => renderBell(button, count));
    profileButton?.setAttribute('aria-label', markDescription(count));
  }

  function timeMarkup(message) {
    const formatted = formatTime(message.sentAt);
    return formatted ? `<time class="rr-num" datetime="${escape(message.sentAt)}">${escape(formatted)}</time>` : '';
  }

  function categoryMarkup(message) {
    const category = text(message.category);
    return category ? `<span class="rr-inbox-category">${escape(category)}</span>` : '';
  }

  function detailsMarkup(message) {
    const session = localize(message.eventTitle);

    return `<article class="rr-inbox-detail" data-inbox-detail="${escape(message.id)}">
      <div class="rr-inbox-message-meta">${categoryMarkup(message)}${timeMarkup(message)}</div>
      <h3>${escape(localize(message.title))}</h3>

      <div class="rr-inbox-copy">${escape(localize(message.body))}</div>
      ${session ? `<a class="rr-inbox-session" data-notification-event href="#event/${escape(message.eventId)}">
        <span>${escape(text('session'))}</span>
        <strong>${escape(session)}</strong>${icon(rightIcon)}
      </a>` : ''}
    </article>`;
  }

  function listMarkup(messages) {
    if (!messages.length) {
      const title = text(filter === 'unread' ? 'noUnread' : 'noMessages');
      return `<div class="rr-inbox-empty" data-inbox-empty>${icon(bellIcon)}<p role="status">${escape(title)}</p></div>`;
    }
    return `<ul class="rr-inbox-list">${messages.map((message) => {
      const messageTitle = localize(message.title);
      const symbol = {announcement:'news', tournaments:'trophy', cash:'cash-table', event:'calendar'}[message.category] || 'bell';

      return `<li><button type="button" class="rr-inbox-message" data-inbox-message="${escape(message.id)}" data-read="${Boolean(message.read)}">
        <span class="rr-inbox-symbol">${icon(`<use href="#i-${symbol}"/>`)}</span>
        <strong class="rr-inbox-message-title">${escape(messageTitle)}</strong>
        ${message.read ? '' : `<span class="rr-inbox-unread"><span class="sr-only">${escape(text('unread'))}</span></span>`}
        <span class="rr-inbox-message-meta">${categoryMarkup(message)}${timeMarkup(message)}</span>
      </button></li>`;
    }).join('')}</ul>`;
  }

  function focusMessage(id) {
    return [...content.querySelectorAll('[data-inbox-message]')]
      .find((button) => button.dataset.inboxMessage === id);
  }

  function render() {
    renderLaunchers();
    if (!dialog.open) return;

    const unread = numberOfUnread();
    heading.textContent = text(detail ? 'details' : 'title');
    if (dialog.open) window.RiverPlayerPages.updateHeader();
    controls.hidden = Boolean(detail);
    filterGroup.setAttribute('aria-label', text('filters'));
    markAll.title = text(unread ? 'readAll' : messages.length ? 'allRead' : 'noMessages');
    markAll.querySelector('span').textContent = markAll.title;
    markAll.disabled = !unread;
    for (const button of filterButtons) {
      button.textContent = text(button.dataset.inboxFilter);
      button.setAttribute('aria-pressed', String(button.dataset.inboxFilter === filter));
    }
    const visible = filter === 'unread' ? messages.filter((message) => !message.read) : messages;
    const next = detail ? detailsMarkup(detail) : listMarkup(visible);
    if (next !== renderedList) {
      const active = document.activeElement?.closest('[data-inbox-message]')?.dataset.inboxMessage;
      const scroll = content.scrollTop;
      content.innerHTML = next;
      renderedList = next;
      content.scrollTop = scroll;
      if (active) (focusMessage(active) || filterButtons.find((button) => button.dataset.inboxFilter === filter))
        ?.focus({preventScroll:true});
    }
  }

  function openMessage(id) {
    const message = messages.find((item) => String(item.id) === id);
    if (!message) return;
    listScroll = {page:dialog.scrollTop, list:content.scrollTop};
    detail = message;
    if (message.read) render();
    else markRead([message]);
    restorePosition();
    heading.focus({preventScroll:true});
  }

  function backToMessages() {
    const previousId = String(detail.id);
    if (history.state?.inboxDetail) history.replaceState({...history.state, inboxDetail:null}, '');
    detail = null;
    render();
    restorePosition(listScroll);
    (focusMessage(previousId) || filterButtons.find((button) => button.dataset.inboxFilter === filter))
      ?.focus({preventScroll:true});
  }

  function validReturn(value) {
    return value && value !== route && value.startsWith('#') ? value : '#lobby';
  }

  function show() {
    if (dialog.open) return;
    const selected = history.state?.inboxDetail;
    detail = messages.find(item => item.id === selected?.id) || null;
    filter = detail && selected?.filter === 'unread' ? 'unread' : 'all';
    listScroll = detail ? selected.scroll : {page:0, list:0};
    status.textContent = '';
    window.RiverPlayerPages.show(dialog);
    render();
    restorePosition(detail ? selected.position : undefined);
    heading.focus({preventScroll:true});
  }

  function launchFrom(button) {
    opener = button;
    returnRoute = validReturn(location.hash);
    if (location.hash !== route) {
      if (!location.hash) history.replaceState(history.state, '', returnRoute);
      history.pushState({[stateKey]:returnRoute}, '', route);
    }
    show();
  }

  function cancel() {
    if (detail) {
      backToMessages();
      return;
    }
    if (dialog.open) dialog.close();
    if (location.hash !== route) return;
    if (history.state?.[stateKey]) history.back();
    else location.replace(returnRoute);
  }

  function syncRoute(event) {
    if (location.hash !== route) {
      if (dialog.open) dialog.close();
      return;
    }
    returnRoute = validReturn(history.state?.[stateKey] || (event?.oldURL ? new URL(event.oldURL).hash : ''));
    show();
  }

  customElements.define('rr-inbox-trigger', class extends HTMLElement {
    connectedCallback() {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'rr-inbox-launch';
      button.setAttribute('data-inbox-launch', '');
      button.setAttribute('aria-controls', 'notification-center');
      button.innerHTML = `${icon('<use href="#i-bell"/>')}<span class="rr-inbox-badge" data-inbox-badge aria-hidden="true" hidden></span>`;
      button.setAttribute('aria-haspopup', 'dialog');
      button.addEventListener('click', () => dialog.open ? cancel() : launchFrom(button));
      this.replaceChildren(button);
      renderBell(button, numberOfUnread());
    }
  });
  profileButton?.addEventListener('click', () => launchFrom(profileButton));
  markAll.addEventListener('click', () => {
    markRead(messages);
    status.textContent = text('allRead');
    filterButtons.find(button => button.dataset.inboxFilter === filter)?.focus();
  });
  filterGroup.addEventListener('click', (event) => {
    const button = event.target.closest('[data-inbox-filter]');
    if (!button) return;
    filter = button.dataset.inboxFilter;
    restorePosition();
    render();
  });
  content.addEventListener('click', (event) => {
    if (event.target.closest('[data-notification-event]') && detail) {
      const position = {page:dialog.scrollTop, list:content.scrollTop};
      history.replaceState({...history.state, inboxDetail:{id:detail.id, filter, scroll:listScroll, position}}, '');
      return;
    }
    const message = event.target.closest('[data-inbox-message]');
    if (message) openMessage(message.dataset.inboxMessage);
  });
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    cancel();
  });
  dialog.addEventListener('close', () => {
    renderLaunchers();
    if (!document.querySelector('.player-page[open]') && document.activeElement === document.body &&
        opener?.isConnected && opener.getClientRects().length) opener.focus({preventScroll:true});
    opener = null;
  });

  window.addEventListener('hashchange', syncRoute);
  new MutationObserver(render).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});

  render();
  syncRoute();
})();
