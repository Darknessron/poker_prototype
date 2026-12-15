(() => {
  const { clubs, cashTables, news, playerId: recordedPlayerId } = window.RIVER_RECORDED;
  const playerId = window.RiverLedger?.me || recordedPlayerId;
  const [homeClub] = clubs;
  // The prototype schedule uses the venue's calendar date, independent of the device clock.
  const todayDate = '2026-12-11';
  const tournaments = [...window.RIVER_RECORDED.events, ...window.RIVER_RECORDED.pastEvents];
  const events = tournaments.filter(event => event.date >= todayDate);
  const pastEvents = tournaments.filter(event => event.date < todayDate);
  const uiTranslations = window.RIVER_UI_TRANSLATIONS;
  const contentTranslations = window.RIVER_RECORDED_TRANSLATIONS;
  const eventPanels = window.RIVER_EVENT_PANELS;
  const languages = { 'zh-Hant-TW': '繁體中文', 'zh-Hans': '简体中文', en: 'English' };
  const venueTimeZone = 'Asia/Hong_Kong';
  const showClubShortcuts = false;
  const clubPanels = ['cash', 'events', 'history', 'info'];
  const articleParents = new Map();
  const scheduleTabs = [['cash', '現金桌'], ['events', '賽事'], ['history', '歷史']];
  const eventTabs = [
    ['overview', '資訊'],
    ['players', '玩家'],
    ['participation', '買入'],
    ['standings', '獎項'],
    ['format', '盲注'],
  ];
  const eventById = new Map([...tournaments, ...cashTables].map((event) => [event.id, event]));
  const pastEventIds = new Set(pastEvents.map(({ id }) => id));
  const storageKey = 'river-room-prototype-red-room';
  const frame = document.querySelector('.app-frame');
  const main = document.getElementById('app-main');
  const views = [...main.querySelectorAll('[data-view]')];
  const clubView = document.getElementById('club');
  const eventView = document.getElementById('event');
  const clubDetail = document.getElementById('club-detail');
  const headerBack = document.querySelector('.header-back');
  const shortcuts = document.querySelector('.club-shortcuts');
  const shortcutBackdrop = document.querySelector('.shortcut-backdrop');
  const shortcutMenu = shortcuts.querySelector('.shortcut-menu');
  const shortcutToggle = shortcuts.querySelector('.shortcut-toggle');
  const shortcutPhone = shortcutMenu.querySelector('.shortcut-phone');
  const serviceButtons = [...shortcutMenu.querySelectorAll('[data-service]')];
  const chat = document.getElementById('service-chat');
  const chatLog = chat.querySelector('.chat-log');
  const chatEmpty = chat.querySelector('.chat-empty');
  const chatForm = chat.querySelector('.chat-form');
  const chatInput = chatForm.querySelector('input');
  const chatSend = chatForm.querySelector('button');
  const conversations = new Map();
  const navLinks = [...document.querySelectorAll('[data-nav]')];
  const feedContent = document.getElementById('feed-content');
  const feedRefresh = document.querySelector('#news .feed-refresh');
  const timezoneInput = document.querySelector('[data-timezone-setting]');
  const registrationDialog = document.getElementById('registration-dialog');
  const registrationContent = document.getElementById('registration-content');
  const profileDialog = document.getElementById('profile-dialog');
  const profileForm = document.getElementById('profile-form');
  const profileTrigger = document.querySelector('#profile [data-open-profile]');
  const profileAvatarFile = document.getElementById('profile-avatar-file');
  const profileAvatarPreview = document.getElementById('profile-avatar-preview');
  const profileAvatarPlaceholder = document.getElementById('profile-avatar-placeholder');
  const profileError = document.getElementById('profile-error');
  const profileSave = profileForm.querySelector('.profile-save');
  const profileFields = ['firstName', 'lastName', 'displayName', 'country', 'visibility'];
  const languageChoices = [...document.querySelectorAll('input[name="app-language"]')];
  const languageChoicesText = document.querySelectorAll('[data-language-current]');
  let languageParent = 'settings';
  const pageTitle = document.title;
  const staticText = [...document.querySelectorAll('[data-i18n]')].map((element) => [element, element.textContent.trim()]);
  const staticAttrs = [...document.querySelectorAll('[data-i18n-attrs]')].flatMap((element) =>
    element.dataset.i18nAttrs.split(',').map((name) => [element, name.trim(), element.getAttribute(name.trim())]));
  const scrollPositions = new Map();
  const scheduleQueries = new Map();
  const eventParents = new Map();
  let notificationEvent = null;
  const participantSorts = new Map();
  const profileStorageKey = `${storageKey}-profile${playerId === recordedPlayerId ? '' : `-${playerId}`}`;

  function loadState(key = storageKey) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? {};
    } catch {
      return {};
    }
  }

  const savedState = loadState();
  const registeredIds = Array.isArray(savedState.cashRegistrations) ? savedState.cashRegistrations : [];
  const confirmedRegistrations = new Set(cashTables.map(item => item.id).filter(id => registeredIds.includes(id)));
  const ledgerPlayer = window.RiverLedger?.players.find((entry) => entry.id === playerId);
  const playerName = playerId === recordedPlayerId ? 'Jamie Chan' : ledgerPlayer?.name || playerId;
  const [givenName, ...lastNames] = playerName.split(/\s+/);
  const demoProfile = { firstName: givenName, lastName: lastNames.join(' '), displayName: playerName, country: 'HK', visibility: 'public', avatar: '' };
  let profile = { ...demoProfile, ...loadState(profileStorageKey) };
  let profileAvatarDraft = '';
  let profileAvatarRequest = 0;
  let feedFilter = '';
  let useLocalTimezone = savedState.useLocalTimezone === true;
  let language = Object.hasOwn(languages, savedState.language) ? savedState.language : 'zh-Hant-TW';
  let activeView;
  let activeRoute;

  let feedTouchStart;
  let registrationTrigger;
  let updateSchedulePosition;

  function saveState() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        useLocalTimezone,
        cashRegistrations: cashTables.filter(item => confirmedRegistrations.has(item.id)).map(item => item.id),
        language,
      }));
    } catch {
      // Preferences stay usable for the current visit.
    }
  }

  function translate(source, locale) {
    return uiTranslations[locale]?.[source] ?? contentTranslations[locale]?.[source] ?? String(source);
  }

  function t(source, values) {
    const message = translate(source, language);
    return values ? message.replace(/\{(\w+)\}/g, (placeholder, name) => values[name] ?? placeholder) : message;
  }

  function localized(source, values) {
    return escapeHtml(t(source, values));
  }

  function normalizeSearch(value) {
    return value.normalize('NFKD').replace(/\p{Diacritic}/gu, '').trim().toLocaleLowerCase(language);
  }

  function formatDate(date, options) {
    const day = new Date(`${date.replaceAll('.', '-')}T00:00:00Z`);
    return new Intl.DateTimeFormat(language, { ...options, timeZone: 'UTC' }).format(day);
  }

  function eventStartInstant(item) {
    const start = item.time?.match(/^\d{1,2}:\d{2}/)?.[0];
    if (!start) return null;
    const instant = new Date(`${item.date}T${start.padStart(5, '0')}:00+08:00`);
    return Number.isNaN(instant.valueOf()) ? null : instant;
  }

  function eventTime(item) {
    const instant = useLocalTimezone && eventStartInstant(item);
    return instant ? new Intl.DateTimeFormat(language, { timeStyle: 'short' }).format(instant) : item.time ?? '';
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    })[character]);
  }

  function moneyText(value) {
    const display = t(value).replace(/([\d,.]+)(K)?\s*HKD\b/gi, (_, digits, unit) => {
      const amount = Number(digits.replaceAll(',', '')) * (unit ? 1000 : 1);
      return 'HK$' + amount.toLocaleString('en-HK');
    }).replace(/\bGTD\b/g, t('GTD'));
    return display.split(/((?:HK|A)?\$\s*\d[\d,.]*[KMB]?|\d[\d,.]*[KMB]?\s+(?:HKD|AUD)\b)/gi)
      .map((part, index) => index % 2 ? `<span class="money-value rr-amount">${escapeHtml(part)}</span>` : escapeHtml(part))
      .join('');
  }

  function icon(name, className = 'icon') {
    return `<svg class="${className}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  }

  function themeIcon(name) {
    return icon(name, `icon theme-icon theme-icon--${name}`);
  }

  function eventFigure(item, past) {
    const source = item.source ?? {};
    if (item.kind === 'cash') return { label: '盲注', value: source.blinds };
    const guarantee = !past && (source.guarantee || (/\sGTD$/i.test(source.pool) && source.pool));
    return guarantee
      ? { label: '保證獎池', value: guarantee.replace(/\s+GTD$/i, '') }
      : { label: '獎池', value: source.pool };
  }

  function registrationOpen(item) {
    return item?.preRegistration && !pastEventIds.has(item.id) && item.source?.status !== 'Event cancelled';
  }

  function registrationButton(event) {
    return `<button type="button" class="schedule-entry-reg dialog-button dialog-button--primary" data-register-event="${escapeHtml(event.id)}" aria-haspopup="dialog" aria-label="${localized('預先登記')} · ${sessionName(event)}">${localized('預先登記')}</button>`;
  }

  function sessionName(item) {
    return escapeHtml(t(item.title)
      .replace(/^(?:Cheung Sha Wan |長沙灣|长沙湾)/i, '')
      .replace(/\s*(?:[·|｜]\s*|[（(])(?:保證獎池 |保证奖池 )?HK\$[\d,.]+(?: GTD)?[）)]?$/i, '')
      .replace(/\s*[（(](?:已取消|Cancelled)[）)]$/i, '').trim());
  }

  function availableSeats(item) {
    const [occupied, capacity] = String(item.source?.players ?? '').split('/').map(Number);
    if (!capacity) return item.source?.players || '';
    return occupied >= capacity ? t('滿桌') : t('剩 {n} 席', {n: capacity - occupied});
  }

  function registrationControl(item) {
    if (!registrationOpen(item)) return '';
    const registered = confirmedRegistrations.has(item.id);
    return `<div class="entry-action">
      <span class="schedule-registration-status" role="status" tabindex="-1">${registered ? localized('已預先登記') : ''}</span>
      ${registered ? '' : registrationButton(item)}
    </div>`;
  }

  function eventCard(item, past = false) {
    const source = item.source ?? {};
    const cash = item.kind === 'cash';
    const cancelled = source.status === 'Event cancelled';
    const figure = eventFigure(item, past);
    const count = past && eventPanels.playerCounts(item)?.total;
    const buyin = source.buyin ? `<span>${localized(cash ? '買入範圍' : 'Buy-in')} ${moneyText(source.buyin)}</span>` : '';
    const when = `<time>${escapeHtml(eventTime(item))}</time>`;
    const link = `#event/${escapeHtml(item.id)}`;
    if (past || cancelled) {
      return `<article class="schedule-entry history-entry">
        <a class="schedule-entry-main" data-route href="${link}${cancelled ? '' : '/standings'}">
          <span class="schedule-description">
            <strong class="schedule-entry-title">${sessionName(item)}</strong>
            ${cancelled ? '' : `<small>${count ? localized('{n} 人參賽', {n: count}) : localized('活動已結束')} · ${moneyText(figure.value || '—')}</small>`}
          </span>
          ${cancelled ? `<small class="event-status--cancelled">${localized('已取消')}</small>` : icon('chevron')}
        </a>
      </article>`;
    }
    return `<article class="schedule-entry">
      <a class="schedule-entry-main" data-route href="${link}">
        <span class="schedule-description">
          <span class="entry-heading">
            ${cash ? `<strong class="schedule-entry-title">${moneyText(figure.value)}</strong>${when}` :
              `${when}<strong class="schedule-entry-title">${sessionName(item)}</strong>`}
          </span>
          ${cash ? `<span>${localized(source.note || item.title)} · <strong class="available-seats">${escapeHtml(availableSeats(item))}</strong></span>` :
            figure.value ? `<span class="schedule-entry-pool">${localized(figure.label)} ${moneyText(figure.value)}</span>` : ''}
        </span>
        ${registrationOpen(item) ? '' : icon('chevron')}
      </a>
      <div class="schedule-entry-footer">${buyin}${registrationControl(item)}</div>
    </article>`;
  }

  function imageUrl(filename) {
    return `assets/${escapeHtml(filename)}`;
  }

  function slideImage(slide) {
    if (!slide) return '';
    if (slide?.image) return imageUrl(slide.image);
    return escapeHtml(slide?.cover || '');
  }

  function clubCover(club) {
    const coverClass = 'club-cover club-cover--' + escapeHtml(club.id);
    const featured = eventById.get(club.featuredEventId);
    const text = value => typeof value === 'object' && value
      ? value[language === 'zh-Hant-TW' ? 'zh-Hant' : language] || value['zh-Hant'] || value.en || ''
      : t(value || '');
    const captions = RiverSlides.items(club).some(slide =>
      text(slide.coverTitle) || text(slide.coverMeta) || (slide.featured && featured?.source?.guarantee));
    return RiverSlides.render(club, slide => {
      const guarantee = slide.featured && (!event || event.id === club.featuredEventId) ? featured?.source?.guarantee : '';
      const meta = text(slide.coverMeta);
      const title = text(slide.coverTitle) || (captions && !meta && !guarantee ? t(club.name) : '');
      const headline = escapeHtml(title);
      const caption = title || guarantee || meta;
      const builtIn = caption && slide.image && !slide.cover;
      return `<div class="${coverClass}${caption ? ' vellum-card' : ' rr-no-caption'}${builtIn ? ' club-cover--branded' : ''}">
        <img class="club-cover-art" src="${slideImage(slide)}" width="1200" height="488" draggable="false" alt="${escapeHtml(text(slide.imageAlt) || title || t(club.name))}">
        ${caption ? `<span class="club-cover-copy">
          ${builtIn ? `<span class="cover-id">${meta ? `<span>${escapeHtml(meta)}</span>` : ''}</span>` : ''}
          ${headline ? `<strong class="club-cover-title">${headline}</strong>` : ''}
          ${guarantee ? `<span class="club-cover-prize">${moneyText(guarantee)}</span>` : ''}
          ${!builtIn && meta ? `<span class="club-cover-meta">${escapeHtml(meta)}</span>` : ''}
        </span>` : ''}
      </div>`;
    }, {lang:language, name:t(club.name), scope:'club'});
  }

  const categoryNames = { Announcement: '公告', Cash: '現金桌', Tournaments: '賽事', Event: '活動' };
  const compactCategories = { Announcement: 'Club', Cash: 'Cash', Tournaments: 'Events', Event: 'Social' };
  let feedQuery = '';

  function clubNewsLink(article, home = false) {
    const thumbnail = article.image?.replace('.webp', '-thumb.webp');
    const category = home ? '新聞' : categoryNames[article.category];
    return `<a class="club-news-link" href="#story/${escapeHtml(article.id)}" data-route>
      ${thumbnail ? `<img class="club-news-thumbnail" width="240" height="180" loading="lazy" src="${imageUrl(thumbnail)}" alt="">` : home ? icon('news', 'icon theme-icon') : ''}
      <span class="club-row-copy">
        <strong>${localized(article.title)}</strong>
        <small class="club-news-label">${home || !feedFilter || feedQuery ? `<span class="feed-category">${localized(category)}</span> · ` : ''}${formatDate(article.date, {month:'short',day:'numeric'})}</small>
      </span>
      ${icon('chevron', 'icon club-row-chevron')}
    </a>`;
  }

  function renderNewsFeed() {
    feedContent.innerHTML = `<div class="feed-tools">
      <div class="club-tabs club-news-filters feed-filters" role="group" aria-label="${localized('新聞分類')}">
        ${[['', '全部'], ...Object.entries(categoryNames)].map(([key, label]) =>
          `<button type="button" data-feed-filter="${key}" aria-pressed="${feedFilter === key}" aria-controls="feed-results">${language === 'en' && key ? compactCategories[key] : localized(label)}</button>`
        ).join('')}
      </div>
      <button class="tool-open" type="button" data-feed-search aria-label="${localized('搜尋新聞')}">${icon('search')}</button>
      <label class="schedule-search" hidden>
        ${icon('search')}<input type="search" aria-label="${localized('搜尋新聞')}" placeholder="${localized('搜尋新聞')}">
      </label>
      <button type="button" class="tool-close" aria-label="${localized('關閉')}" hidden>${icon('close')}</button>
    </div><div id="feed-results"></div>`;
    const filter = feedContent.querySelector('.feed-filters');
    const open = feedContent.querySelector('[data-feed-search]');
    const close = feedContent.querySelector('.tool-close');
    const input = feedContent.querySelector('input');
    function toggleSearch(show, focus = true) {
      open.hidden = filter.hidden = show;
      close.hidden = input.closest('label').hidden = !show;
      if (!show) feedQuery = '';
      input.value = feedQuery;
      renderFeedResults();
      if (focus) (show ? input : open).focus({preventScroll:true});
    }
    input.oninput = () => { feedQuery = input.value; renderFeedResults(); main.scrollTop = 0; };
    open.onclick = () => toggleSearch(true);
    close.onclick = () => toggleSearch(false);
    toggleSearch(Boolean(feedQuery), false);
  }

  function renderFeedResults() {
    const results = document.getElementById('feed-results');
    const term = normalizeSearch(feedQuery);
    const articles = news.filter(article => term
      ? normalizeSearch([t(article.title), ...(article.body ?? []).map(line => t(line))].join(' ')).includes(term)
      : !feedFilter || article.category === feedFilter)
      .sort((a, b) => b.date.localeCompare(a.date));
    results.innerHTML = articles.length
      ? `<div class="feed-news-list">${articles.map(article => clubNewsLink(article)).join('')}</div>`
      : `<div class="feed-empty"><p>${localized(term ? '沒有符合條件的新聞' : '目前沒有新的推送')}</p>
        <button class="section-link" type="button" data-reset-feed>${localized('清除搜尋')}</button></div>`;
    results.querySelector('[data-reset-feed]')?.addEventListener('click', () => {
      feedFilter = feedQuery = '';
      renderNewsFeed();
      feedContent.querySelector('[data-feed-search]').focus();
    });
  }

  function setupSchedule(toolbar, list, items, panel) {
    const route = activeRoute;
    const past = panel === 'history';
    const cash = panel === 'cash';
    list.classList.toggle('schedule-rows--events', panel === 'events');
    const orderedItems = [...items].sort((a, b) =>
      (past ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)) || (a.time ?? '').localeCompare(b.time ?? ''));
    const deck = toolbar.closest('.club-control-deck');
    const dateLabel = (item) => formatDate(item.date, { month: language === 'en' ? 'short' : 'numeric', day: 'numeric' });
    const dayHeading = date => formatDate(date, {month:language === 'en' ? 'short' : 'numeric', day:'numeric', weekday:'short'});
    const weekday = (item) => formatDate(item.date, { weekday: 'short' });
    const searchLabel = cash ? '搜尋現金桌' : past ? '搜尋歷史賽事' : '搜尋賽事';
    const dateHint = localized(cash ? '跳至現金桌日期' : '跳至活動日期');
    toolbar.innerHTML = `<button type="button" class="tool-open" data-tool="search" aria-label="${localized(searchLabel)}">${icon('search')}</button>
      <button type="button" class="tool-open" data-tool="dates" aria-label="${dateHint}">${icon('calendar')}</button>
      <label class="schedule-search" hidden>
        ${icon('search')}<input type="search" placeholder="${localized(searchLabel)}" aria-label="${localized(searchLabel)}" autocomplete="off">
      </label>
      <div class="schedule-dates" role="group" aria-label="${dateHint}" hidden></div>
      <button type="button" class="tool-close" aria-label="${localized('關閉')}" hidden>${icon('close')}</button>`;
    const search = toolbar.querySelector('input');
    search.value = scheduleQueries.get(route) ?? '';
    const rail = toolbar.querySelector('.schedule-dates');
    const tabs = deck.querySelector('.schedule-tabs');
    const close = toolbar.querySelector('.tool-close');
    const actions = [...toolbar.querySelectorAll('[data-tool]')];
    let mode = '';
    function selectTool(value, focus = true) {
      const previous = mode;
      mode = value;
      tabs.hidden = Boolean(mode);
      actions.forEach(button => button.hidden = Boolean(mode));
      search.closest('label').hidden = mode !== 'search';
      rail.hidden = mode !== 'dates';
      close.hidden = !mode;
      if (!focus) return;
      if (mode === 'search') search.focus({preventScroll:true});
      else if (mode === 'dates') {
        const active = rail.querySelector('[aria-pressed="true"]') ?? rail.firstElementChild;
        active?.focus({preventScroll:true});
        if (active) rail.scrollLeft += active.getBoundingClientRect().left - rail.getBoundingClientRect().left - (rail.clientWidth - active.offsetWidth) / 2;
      } else {
        if (search.value) {
          search.value = '';
          search.dispatchEvent(new Event('input'));
        }
        actions.find(button => button.dataset.tool === previous)?.focus({preventScroll:true});
      }
    }
    actions.forEach(button => button.addEventListener('click', () => selectTool(button.dataset.tool)));
    close.addEventListener('click', () => selectTool(''));
    selectTool(search.value ? 'search' : '', false);
    const searchText = new Map(orderedItems.map((item) => {
      const location = clubs.find(({ id }) => id === item.clubId)?.location ?? '';
      const translations = Object.keys(languages).flatMap((locale) => [translate(item.title, locale), translate(location, locale)]);
      const terms = [dateLabel(item), dayHeading(item.date), `${Number(item.month)}/${Number(item.day)}`, ...translations];
      if (cash) {
        const { blinds = '', note = '' } = item.source ?? {};
        terms.push(blinds, blinds.replace(/(?:HK|A)?\$|\s/g, ''), ...Object.keys(languages).map((locale) => translate(note, locale)));
      }
      return [item.id, normalizeSearch(terms.join(' '))];
    }));
    let groups = [];
    let selectedDate;
    let dateJump;

    function updateActiveDate() {
      if (!groups.length) return;
      const threshold = main.getBoundingClientRect().top + pinnedHeight(deck) + 1;
      let current = groups[0];
      for (const group of groups) {
        if (group.getBoundingClientRect().top > threshold) break;
        current = group;
      }

      if (dateJump && Math.abs(main.scrollTop - dateJump.scrollTop) > 1) dateJump = undefined;
      const date = dateJump?.date ?? current.dataset.scheduleDay;
      if (date === selectedDate) return;
      selectedDate = date;

      const buttons = [...rail.querySelectorAll('[data-date]')];
      const selected = buttons.find((button) => button.dataset.date === date);
      setPressed(buttons, selected);
      const bounds = rail.getBoundingClientRect();
      const buttonBounds = selected.getBoundingClientRect();
      if (buttonBounds.left < bounds.left) rail.scrollLeft += buttonBounds.left - bounds.left;
      else if (buttonBounds.right > bounds.right) rail.scrollLeft += buttonBounds.right - bounds.right;
    }

    const render = () => {
      const query = normalizeSearch(search.value);
      const todayLabel = t('今天');
      const matchesToday = normalizeSearch(todayLabel).includes(query);
      const dates = new Map();
      orderedItems.filter((item) => searchText.get(item.id).includes(query) || (matchesToday && item.date === todayDate)).forEach((item) => {
        if (!dates.has(item.date)) dates.set(item.date, []);
        dates.get(item.date).push(item);
      });

      dateJump = undefined;
      selectedDate = undefined;
      toolbar.querySelector('[data-tool=dates]').disabled = !dates.size;
      rail.innerHTML = [...dates].map(([date, [item]]) => {
        const amount = cash ? item.source?.blinds : past ? item.source?.pool : item.source?.guarantee;
        return `<button type="button" class="schedule-date" data-date="${escapeHtml(date)}" aria-controls="schedule-day-${escapeHtml(date)}" aria-pressed="false">
          <strong>${dateLabel(item)} <span>${date === todayDate ? escapeHtml(todayLabel) : weekday(item)}</span></strong>
          ${amount ? `<small class="sr-only">${moneyText(amount)}</small>` : ''}
        </button>`;
      }).join('');
      rail.scrollLeft = 0;
      list.innerHTML = dates.size ? [...dates].map(([date, dayItems]) => {
        const day = escapeHtml(date);
        const today = date === todayDate;
        return `<section class="schedule-day" id="schedule-day-${day}" data-schedule-day="${day}" aria-labelledby="schedule-title-${day}">
          <h3 class="schedule-day-title" id="schedule-title-${day}">
            <span class="schedule-day-date${today ? ' schedule-day-date--today' : ''}">
              ${icon('calendar')}
              <time datetime="${day}">${today ? `${escapeHtml(todayLabel)} · ${dateLabel(dayItems[0])}` : dayHeading(date)}</time>
            </span>
          </h3>
          ${dayItems.map((entry) => eventCard(entry, past)).join('')}
        </section>`;
      }).join('') : `<p class="empty-state" role="status">${localized(cash ? '沒有符合條件的現金桌。' : '沒有符合條件的賽事。')}
        ${query ? `<button type="button" class="search-reset" data-clear-search>${localized('清除搜尋')}</button>` : ''}</p>`;
      groups = [...list.querySelectorAll('[data-schedule-day]')];
      if (!clubView.hidden) updateActiveDate();
    };

    rail.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-date]');
      if (!button) return;
      const date = button.dataset.date;
      const group = groups.find((item) => item.dataset.scheduleDay === date);
      selectTool('');
      const distance = group.getBoundingClientRect().top - main.getBoundingClientRect().top - pinnedHeight(deck);
      main.scrollTop += distance;
      dateJump = { date, scrollTop: main.scrollTop };
      updateActiveDate();
    });
    search.addEventListener('input', () => {
      scheduleQueries.set(route, search.value);
      render();
      sizeClubContent();
      main.scrollTop = 0;
      syncClubScroll();
    });
    list.onclick = event => {
      if (event.target.closest('[data-clear-search]')) clearSearch(search);
    };
    updateSchedulePosition = updateActiveDate;
    render();
  }

  function syncClubScroll() {
    if (activeView === clubView) updateSchedulePosition?.();
  }

  function pinnedHeight(deck) {
    return deck && !deck.classList.contains('scroll-with-content') ? deck.offsetHeight : 0;
  }

  function sizeClubContent() {
    // A tall sticky toolbar can cover the list in landscape or at large text sizes.
    const deck = activeView?.querySelector('.club-control-deck');
    if (deck) deck.classList.toggle('scroll-with-content', deck.offsetHeight * 2 > main.clientHeight);
    if (activeView !== clubView) return;
    const deckHeight = pinnedHeight(deck);
    clubView.style.setProperty('--club-deck-height', `${deckHeight}px`);
    clubView.style.setProperty('--club-content-height', `${Math.max(0, main.clientHeight - deckHeight)}px`);
  }

  function homeEvent(item) {
    const price = item.source?.buyin;
    return `<article class="schedule-entry">
      <a class="schedule-entry-main" data-route href="#event/${escapeHtml(item.id)}">
        <span class="schedule-description">
          <span class="home-event-meta">
            <time>${escapeHtml(eventTime(item))}</time>
            ${price ? `<span>${localized('Buy-in')} ${moneyText(price)}</span>` : ''}
          </span>
          <strong class="schedule-entry-title">${sessionName(item)}</strong>
        </span>
        ${registrationOpen(item) ? '' : icon('chevron')}
      </a>
      ${registrationControl(item)}
    </article>`;
  }

  function renderHome(club, latestNews) {
    const today = events.filter(item => item.clubId === club.id && item.date === todayDate)
      .sort((a, b) => a.time.localeCompare(b.time));
    clubDetail.innerHTML = `<div class="home-club">
      <div data-club-cover>${clubCover(club)}</div>
      <div class="home-identity">
        <h1 id="club-title" tabindex="-1">${localized(club.name)}</h1>
        <a class="club-location" href="#club/${escapeHtml(club.id)}/info" data-route>${icon('location')}${localized(club.location)}${icon('chevron')}</a>
      </div>
      <section class="home-news" aria-label="${localized('新聞')}">
        ${latestNews ? clubNewsLink(latestNews, true) : `<p>${localized('目前沒有新的推送')}</p>`}
      </section>
      <section class="home-events" aria-labelledby="today-title">
        <div class="home-section-heading">
          <h2 id="today-title">${localized('今天賽事')}</h2>
          <a data-route href="#events">${localized('全部賽事')}${icon('chevron')}</a>
        </div>
        ${today.length ? today.map(homeEvent).join('') : `<p class="empty-state">${localized('今天沒有賽事')}</p>`}
      </section>
    </div>`;
  }

  function renderClub(club, panel) {
    updateSchedulePosition = undefined;
    if (activeRoute === 'lobby') {
      const latest = news.filter(article => article.clubId === club.id).sort((a,b) => b.date.localeCompare(a.date))[0];
      return renderHome(club, latest);
    }
    if (panel === 'info') {
      clubDetail.innerHTML = `<article class="club-info">
        <h1 id="club-title" tabindex="-1">${localized(club.name)}</h1>
        <p>${icon('location')}<span>${club.address.map(line => localized(line)).join('<br>')}</span></p>
        ${club.phone ? `<p>${icon('phone')}${escapeHtml(club.phone)}</p>` : ''}
        <a class="dialog-button dialog-button--primary" href="#events" data-route>${localized('全部賽事')}</a>
      </article>`;
      return;
    }
    const collection = {cash:cashTables, events, history:pastEvents}[panel];
    clubDetail.innerHTML = `<h1 class="sr-only" id="club-title" tabindex="-1">${localized(club.name)}</h1>
      <div class="club-control-deck schedule-controls">
        <nav class="schedule-tabs" aria-label="${localized('賽程分類')}">
          ${scheduleTabs.map(([key,label]) => `<a data-route href="#club/${escapeHtml(club.id)}/${key}"
            ${key === panel ? 'aria-current="page"' : ''}>${language === 'en' && key === 'events' ? 'Events' : localized(label)}</a>`).join('')}
        </nav>
        <div id="club-schedule"></div>
      </div>
      <div class="club-content">
        <div id="club-panel" class="schedule-rows"></div>
      </div>`;
    setupSchedule(document.getElementById('club-schedule'), document.getElementById('club-panel'),
      collection.filter(({clubId}) => clubId === club.id), panel);
  }

  const relatedEvents = {
    'studio-friday-bounty-preview': ['hk-studio-friday-bounty', 'hk-studio-friday-night-turbo'],
    'hk-studio-saturday-stack-preview': ['hk-studio-saturday-deep-stack'],
    'deep-freeze-update': ['deep-freeze-history'],
  };

  function clubArticle(article) {
    const related = (relatedEvents[article.id] ?? []).map(id => eventById.get(id)).filter(Boolean);
    return `<article class="club-article" tabindex="-1" id="story-${escapeHtml(article.id)}" data-category="${escapeHtml(article.category)}">
      <h1 id="club-title" tabindex="-1">${localized(article.title)}</h1>
      ${article.date ? `<time class="club-article-meta" datetime="${escapeHtml(article.date)}">${formatDate(article.date, { dateStyle: 'long' })}</time>` : ''}
      ${article.image ? `<div class="news-poster news-poster--${escapeHtml(article.clubId)}">
        <img class="club-article-image" src="${imageUrl(article.image)}" alt="${localized(article.imageAlt)}" width="960" height="640" loading="lazy">
        ${article.poster ? `<div class="news-poster-copy" aria-hidden="true">
          <span>${localized(article.poster[0])}</span>
          <strong>${localized(article.poster[1])}</strong>
          <span>${localized(article.poster[2])}</span>
        </div>` : ''}
      </div>` : ''}
      <div class="club-article-copy">
        ${article.bodyHeading ? `<strong>${localized(article.bodyHeading)}</strong>` : ''}
        ${(article.body ?? []).map((paragraph) => `<p>${localized(paragraph)}</p>`).join('')}
        ${article.details?.length ? eventFactList(article.details) : ''}
      </div>
      ${related.map(item => `<a class="story-session" data-route href="#event/${escapeHtml(item.id)}">
        <time>${escapeHtml(eventTime(item))}</time>${sessionName(item)}${icon('chevron')}
      </a>`).join('')}
      ${article.category === 'Cash' ? `<a class="story-session" data-route href="#club/${escapeHtml(article.clubId)}/cash">${localized('現金桌場次')}${icon('chevron')}</a>` : ''}
    </article>`;
  }

  function eventFactList(facts) {
    return `<dl>
      ${facts.map(([label, value]) => `<div class="event-detail-row"><dt>${localized(label)}</dt><dd>${moneyText(value)}</dd></div>`).join('')}
    </dl>`;
  }

  function buyinsFacts(className, facts) {
    return `<dl class="${className}">${facts.map(([label, value, symbol, note]) => `
      <div class="buyins-row">
        <dt class="buyins-label">${symbol ? icon(symbol) : ''}<span>${localized(label)}${note ? `<small>${localized(note)}</small>` : ''}</span></dt>
        <dd class="buyins-value">${moneyText(value)}</dd>
      </div>`).join('')}</dl>`;
  }

  function demoBuyins(item, past) {
    const source = item.source ?? {};
    const template = events.find((event) => event.clubId === item.clubId && event.buyins)?.buyins;
    const recordedCost = source.buyin?.match(/\d[\d,]*(?:\.\d+)?/);
    const cost = Number(recordedCost?.[0].replaceAll(',', '') ?? 150);
    const fee = Math.round(cost * 20) / 100;
    const total = past ? source.players?.split('/').at(-1)?.trim() : undefined;
    const numbers = new Intl.NumberFormat('en-HK');
    const amount = (value) => `${numbers.format(value)} HKD`;
    return {
      reentries: template?.reentries ?? 1,
      chips: source.chips ?? template?.chips ?? '30K',
      cost: amount(cost),
      prizePool: amount(cost - fee),
      fee: amount(fee),
      total,
      ...eventPanels.entryWindow(item),
    };
  }

  function renderBuyins(buyins) {
    return `<section class="buyins-card" aria-labelledby="event-buyins-title">
      <h2 class="sr-only" id="event-buyins-title">${localized('買入')}</h2>
      ${buyinsFacts('buyins-meta', [
        ['重新入場上限', buyins.reentries, 'buyin-reentry'],
      ])}
      <section class="buyins-entry" aria-labelledby="event-buyins-entry">
        <h3 class="sr-only" id="event-buyins-entry">${localized(buyins.reentries ? '入場與重新入場' : '入場')}</h3>
        ${buyinsFacts('buyins-stack', [['籌碼', buyins.chips, 'buyin-chip']])}
        ${buyins.prizePool && buyins.fee ? `<details class="buyins-cost">
          <summary>
            <span class="buyins-label">${icon('buyin-payment')}${localized('費用')}</span>
            <span class="buyins-value">${moneyText(buyins.cost)}${icon('chevron')}</span>
          </summary>
          ${buyinsFacts('buyins-breakdown', [
            ['計入獎池', buyins.prizePool],
            ['手續費', buyins.fee, null, '包含工作人員支出'],
          ])}
        </details>` : buyinsFacts('buyins-stack', [['費用', buyins.cost, 'buyin-payment']])}
        ${buyins.total != null ? buyinsFacts('buyins-count', [['總買入次數', buyins.total, 'buyin-payment']]) : ''}
        ${buyinsFacts('buyins-window', [
          ['開放時間', t('開賽前（{blinds}）', { blinds: buyins.openingBlinds })],
          ['截止時間', t(buyins.closingAfterBreak ? '第 {level} 級後休息（{blinds}）' : '第 {level} 級（{blinds}）', {
            level: buyins.closingLevel, blinds: buyins.closingBlinds,
          })],
        ])}
      </section>
    </section>`;
  }

  function clearSearch(input) {
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
  }

  function bindParticipantControls(eventId) {
    const search = eventView.querySelector('.participant-search input');
    if (!search) return;
    eventView.querySelector('[data-participant-clear]')?.addEventListener('click', () => clearSearch(search));
    const list = eventView.querySelector('.participant-list');
    const empty = eventView.querySelector('[data-participant-empty]');
    const sort = eventView.querySelector('[data-player-sort]');
    const normalize = (value) => value.normalize('NFKC').toLocaleLowerCase(language).replace(/\s+/g, '');
    const participants = [...list.querySelectorAll('[data-participant-row]')].map((row) => ({
      row,
      text: normalize(row.textContent),
      chips: row.dataset.chips ? Number(row.dataset.chips) : null,
      rank: Number(row.dataset.rank),
      table: row.dataset.table ? Number(row.dataset.table) : Infinity,
      seat: row.dataset.seat ? Number(row.dataset.seat) : Infinity,
      country: row.dataset.country,
    }));
    const countryOrder = new Intl.Collator(language);
    const byTable = (a, b) => a.table - b.table || a.seat - b.seat || a.rank - b.rank;
    const compare = {
      rank: (a,b) => a.rank - b.rank,
      table: byTable,
      country: (a, b) => countryOrder.compare(a.country, b.country) || byTable(a, b),
    };

    function sortPlayers() {
      participantSorts.set(eventId, sort.value);
      list.append(...participants.sort(compare[sort.value]).map(({ row }) => row));
    }
    sort.value = participantSorts.get(eventId) ?? 'rank';
    sort.addEventListener('change', sortPlayers);
    sortPlayers();

    search.addEventListener('input', () => {
      const query = normalize(search.value);
      let matches = 0;
      for (const { row, text } of participants) {
        row.hidden = !text.includes(query);
        if (!row.hidden) matches += 1;
      }
      empty.hidden = matches !== 0;
    });
  }

  function eventMainFacts(facts) {
    const rows = facts.filter(([, value]) => value);
    if (!rows.length) return '';
    return `<dl class="event-main-stats">${rows.map(([label, value]) => `
      <div class="event-main-row">
        <dt class="event-main-label">${localized(label)}</dt>
        <dd class="event-main-value">${moneyText(value)}</dd>
      </div>`).join('')}</dl>`;
  }

  function moreInfo(label, body) {
    return `<details class="event-main-section event-more"><summary>${localized(label)}${icon('chevron')}</summary>${body}</details>`;
  }

  function eventCopy(label, paragraphs) {
    if (!paragraphs?.length) return '';
    const lines = Array.isArray(paragraphs) ? paragraphs : [paragraphs];
    return moreInfo(label, `<div class="event-main-copy">${lines.map(line => `<p>${localized(line)}</p>`).join('')}</div>`);
  }

  function eventFeature(item, past, panel) {
    const { label, value } = eventFigure(item, past);
    const dateStyle = { month: 'numeric', day: 'numeric', weekday: 'short' };
    const instant = useLocalTimezone && eventStartInstant(item);
    const date = instant ? new Intl.DateTimeFormat(language, dateStyle).format(instant) : formatDate(item.date, dateStyle);
    const cancelled = item.source?.status === 'Event cancelled';
    const showAmount = panel === 'overview' && value && !cancelled;
    return `<div class="detail-context">
      <div class="event-feature ${panel === 'overview' ? 'vellum-card' : 'compact-feature'}">
        <h1 class="event-detail-title" id="event-title" tabindex="-1">${sessionName(item)}</h1>
        <time class="event-feature-date">${escapeHtml(date)} · ${escapeHtml(eventTime(item))}</time>
        ${showAmount ? `<div class="event-feature-figure">${moneyText(value)} <small>${localized(label)}</small></div>` : ''}
      </div>
    </div>`;
  }

  function eventEntryBar(item) {
    const buyin = item.source?.buyin;
    return `<div class="event-entry-bar">
      ${buyin ? `<div class="event-entry-cost"><small>${localized(item.kind === 'cash' ? '買入範圍' : 'Buy-in')}</small>
        <strong>${moneyText(buyin)}</strong></div>` : ''}
      <button type="button" class="dialog-button dialog-button--primary" data-pre-registration${confirmedRegistrations.has(item.id) ? ' hidden' : ''}>${localized('預先登記')}</button>
      <strong class="event-entry-confirmed" tabindex="-1" role="status">${localized('已預先登記')}</strong>
    </div>`;
  }

  function renderEventMain(item, path, past, club, registration) {
    const source = item.source ?? {};
    const cash = item.kind === 'cash';
    const cancelled = source.status === 'Event cancelled';
    const level = source.level?.match(/^(.+?)\s*·\s*(\d+)\s*minutes?$/i);
    const chips = source.chips ?? item.buyins?.chips;
    const thousands = chips?.match(/^(\d+(?:\.\d+)?)K$/i);
    const counts = hasEventResults(item) ? eventPanels.playerCounts(item) : null;
    const stats = cash ? [
      ['可用座位', availableSeats(item)],
      ['遊戲類型', source.note],
      ...(!registration ? [['買入範圍', source.buyin]] : [])
    ] : [
      ['起始籌碼', thousands ? (Number(thousands[1]) * 1000).toLocaleString(language) : chips],
      [level ? '盲注' : '級別', level?.[1] ?? source.level],
      ['每級時間', level && t('{minutes} 分鐘', { minutes: level[2] })],
      ['延遲入場截止', source.lateEntry],
      ...(!registration ? [['Buy-in', source.buyin]] : [])
    ];
    const location = moreInfo('場地資訊', `<div class="event-main-address">
      <p class="event-main-address-row">${icon('location')}${localized(item.location || club.name)}</p>
      <p>${(item.address || club.address || []).map(line => localized(line)).join('<br>')}</p>
      ${club.phone ? `<p>${localized(club.phone)}</p>` : ''}
    </div>`);
    const result = counts ? `<a class="event-main-row event-main-players" href="${path}/players" data-route>
      <span>${localized('{n} 人參賽', {n: counts.total})}</span>
      <span class="event-main-value">${localized('查看名次')}${icon('chevron')}</span>
    </a>` : '';
    const info = [source.note && !cash ? source.note : '', ...(source.information ?? [])].filter(Boolean);
    return `<div class="event-main">
      ${cancelled ? `<p class="event-main-section event-cancelled">${localized('活動已取消')}</p>` :
       `<section class="event-main-section event-main-summary">
         ${result}
         ${past ? moreInfo('賽事資訊', eventMainFacts([...stats, ['平均籌碼', source.averageStack], ['籌碼總量', source.totalChips]])) : eventMainFacts(stats)}
         ${registration && cash ? `<p class="event-reservation-status">${localized('預先登記不保留座位，請到場後向櫃檯報到。')}</p>` : ''}
       </section>`}
      ${location}
      ${eventCopy('活動資訊', info)}
      ${eventCopy('活動規則', item.rules)}
    </div>`;
  }

  function hasEventResults(item) {
    return Boolean(item && pastEventIds.has(item.id) && item.source?.status !== 'Event cancelled');
  }

  // Keep the current scroll offset valid when folding a section near the end.
  // Release the extra space as the reader scrolls back up.
  let eventScrollFloor = 0;
  function setEventScrollFloor(offset) {
    if (eventScrollFloor === offset) return;
    eventScrollFloor = offset;
    eventView.style.setProperty('--event-scroll-floor', `${offset}px`);
  }
  eventView.addEventListener('click', event => {
    const summary = event.target.closest('.event-more[open] > summary');
    if (summary) setEventScrollFloor(Math.max(0, main.scrollTop));
  });
  main.addEventListener('scroll', () => {
    if (activeView === eventView && main.scrollTop < eventScrollFloor) {
      setEventScrollFloor(Math.max(0, main.scrollTop));
    }
  }, { passive: true });

  function renderEvent(item, club, panel) {
    setEventScrollFloor(0);
    const past = pastEventIds.has(item.id);
    const registration = ['overview', 'participation'].includes(panel) && registrationOpen(item);
    const showResults = hasEventResults(item);
    const path = `#event/${escapeHtml(item.id)}`;
    const myPlace = showResults ? awards.placeFor(item.id) : undefined;
    const panelOptions = { item, past: showResults, t, localized, icon, themeIcon, moneyText, language, myPlace };
    let content;

    switch (panel) {
      case 'players':
      case 'standings':
      case 'format':
        content = eventPanels[panel](panelOptions);
        break;
      case 'participation':
        content = renderBuyins(item.buyins ?? demoBuyins(item, past));
        break;
      default:
        content = renderEventMain(item, path, past, club, registration);
    }

    const hasTabs = item.kind !== 'cash' && item.source?.status !== 'Event cancelled';
    eventView.innerHTML = `<div class="club-control-deck event-detail-deck">
        ${hasTabs ? `<nav class="event-detail-tabs club-tabs" aria-label="${localized('賽事詳情導覽')}">
          ${eventTabs.filter(([id]) => showResults || id !== 'players').map(([id, label]) => `<a data-route href="${path}${id === 'overview' ? '' : '/'+id}"
            ${id === panel ? 'aria-current="page"' : ''}>${localized(label)}</a>`).join('')}
        </nav>` : ''}
      </div>
      ${eventFeature(item, past, panel)}
      <div class="event-detail-content">${content}</div>
      ${registration ? eventEntryBar(item) : ''}`;
    if (panel === 'players') bindParticipantControls(item.id);
  }

  function setPressed(buttons, activeButton) {
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button === activeButton)));
  }

  function resolveRoute(hash) {
    if (!hash || hash === '#lobby') {
      return { view: clubView, route: 'lobby', club: homeClub, panel: 'events' };
    }
    const route = hash === '#events' ? `club/${homeClub.id}/events`
      : hash === '#profile/awards' ? 'records' : hash.slice(1);
    const segments = route.split('/');
    const [viewName, clubId, requestedClubPanel = 'events'] = segments;
    if (viewName === 'story' && segments.length === 2) {
      const article = news.find(item => item.id === clubId);
      if (article) return {view:clubView, route, article};
    }
    if (viewName === 'club' && segments.length <= 3) {
      const panel = requestedClubPanel === 'practice' ? 'cash' : requestedClubPanel;
      const club = clubs.find(({ id }) => id === clubId);
      if (club && panel === 'news') return {view:document.getElementById('news'), route:'news'};
      if (club && clubPanels.includes(panel)) {
        return { view: clubView, route: `club/${clubId}/${panel}`, club, panel };
      }
    }
    if (viewName === 'event' && segments.length <= 3) {
      const item = eventById.get(clubId);
      const requestedPanel = segments[2] ?? 'overview';
      const eventPanel = item?.source?.status === 'Event cancelled' || item?.kind === 'cash' || requestedPanel === 'program' || (requestedPanel === 'players' && !hasEventResults(item)) ? 'overview' : requestedPanel;
      if (item && eventTabs.some(([id]) => id === eventPanel)) {
        const organizer = clubs.find(({ id }) => id === item.clubId);
        const path = `event/${item.id}${eventPanel === 'overview' ? '' : `/${eventPanel}`}`;
        return { view: eventView, route: path, item, organizer, panel: eventPanel };
      }
    }
    const view = views.find((view) => view !== clubView && view !== eventView && view.dataset.view === route);
    return view ? { view, route } : null;
  }

  function setShortcutOpen(open) {
    shortcutMenu.hidden = !open;
    shortcutBackdrop.hidden = !open;
    shortcutToggle.setAttribute('aria-expanded', String(open));
    shortcutToggle.setAttribute('aria-label', t(open ? '關閉俱樂部客服選單' : '開啟俱樂部客服選單'));
    for (const element of document.querySelectorAll('.app-header, .app-main, .tab-bar')) {
      element.inert = open;
    }
    if (open && shortcutToggle.matches(':focus-visible')) serviceButtons[0].focus({ preventScroll: true });
  }

  function closeShortcutMenu() {
    setShortcutOpen(false);
    shortcutToggle.focus({ preventScroll: true });
  }

  function renderShortcuts(club) {
    setShortcutOpen(false);
    shortcuts.hidden = !club;
    if (!club) return;
    shortcutPhone.hidden = !club.phone;
    if (club.phone) {
      shortcutPhone.href = `tel:${club.phone.replaceAll(' ', '')}`;
      shortcutPhone.querySelector('span').textContent = club.phone;
    }
  }

  function appendChatMessage(message) {
    const bubble = document.createElement('p');
    bubble.className = 'chat-bubble';
    bubble.textContent = message;
    chatLog.append(bubble);
    chatEmpty.hidden = true;
  }

  // Keep the composer above the mobile keyboard when the layout viewport stays full height.
  function sizeChat() {
    if (!chat.open) return;
    const viewport = window.visualViewport;
    if (viewport) {
      chat.style.setProperty('--chat-height', `${viewport.height}px`);
      chat.style.setProperty('--chat-top', `${viewport.offsetTop}px`);
    }
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  function syncServiceChat(club) {
    const service = serviceButtons.find(button => button.dataset.service === history.state?.clubService);
    if (!club || !service) {
      if (chat.open) chat.close();
      return;
    }
    const key = `${storageKey}-chat-${club.id}-${service.dataset.service}`;
    if (chat.open && chat.dataset.thread === key) return;
    if (!conversations.has(key)) {
      const saved = loadState(key);
      conversations.set(key, Array.isArray(saved) ? saved.filter(message => typeof message === 'string') : []);
    }
    chat.dataset.thread = key;
    chat.querySelector('.chat-avatar').src = slideImage(club.slides[0]);
    chat.querySelector('#chat-club').textContent = t(club.name);
    chat.querySelector('#chat-service').textContent = service.textContent.trim();
    chatInput.value = '';
    chatSend.disabled = true;
    chatEmpty.hidden = false;
    chatLog.replaceChildren(chatEmpty);
    conversations.get(key).forEach(appendChatMessage);
    if (!chat.open) chat.showModal();
    sizeChat();
  }

  function scrollToAward(row) {
    const tabs = pinnedHeight(eventView.querySelector('.event-detail-deck'));
    const available = main.clientHeight - tabs;
    const title = eventView.querySelector('#standings-title').getBoundingClientRect();
    const prize = row.getBoundingClientRect();
    // Keep the payout heading below the sticky tabs when it fits with the player's rank.
    const target = prize.bottom - title.top + 16 <= available
      ? title.top - 8
      : prize.top - (available - prize.height) / 2;
    main.scrollTop += target - main.getBoundingClientRect().top - tabs;
  }

  function navigationTab(route) {
    if (route === 'notifications') return 'events';
    if (route.startsWith('story/')) return 'news';
    if (route === 'settings' || route === 'language') return 'profile';
    if (!route.startsWith('club/')) return route;
    return route.endsWith('/info') ? 'lobby' : 'events';
  }

  function updateView() {
    // Full-page tools manage their own history over the current view.
    if (activeView && ['#notifications', '#wallet'].includes(location.hash)) return;
    const next = resolveRoute(location.hash) ?? resolveRoute('#lobby');
    const contactClub = showClubShortcuts ? (next.club ?? next.organizer) : null;
    if (next.route === activeRoute && !notificationEvent) {
      syncServiceChat(contactClub);
      return;
    }
    const nextView = next.view;
    const moveFocus = Boolean(activeView);
    const switchingSchedules = next.club && activeView === clubView && clubDetail.querySelector('.schedule-tabs');
    const cash = next.item?.kind === 'cash';
    const switchingEventTabs = next.item && !cash && activeRoute?.split('/')[1] === next.item.id && activeView === eventView;
    if (activeRoute) scrollPositions.set(activeRoute, main.scrollTop);
    const fromAwards = next.item && activeRoute === 'records';
    if (next.item && notificationEvent === next.item.id) {
      eventParents.set(next.item.id, 'notifications');
    } else if (next.item && (activeView === clubView || fromAwards)) {
      eventParents.set(next.item.id, activeRoute);
    }
    notificationEvent = null;
    activeView = nextView;
    activeRoute = next.route;

    if (registrationDialog.open) {
      registrationTrigger = undefined;
      registrationDialog.close();
    }
    if (profileDialog.open) profileDialog.close();

    if (next.route === 'news') renderNewsFeed();
    if (next.article) {
      updateSchedulePosition = undefined;
      clubDetail.innerHTML = clubArticle(next.article);
    }
    if (next.club) renderClub(next.club, next.panel);
    if (next.item) renderEvent(next.item, next.organizer, next.panel);
    views.forEach((view) => {
      view.hidden = view !== nextView;
    });
    renderShortcuts(contactClub);
    syncServiceChat(contactClub);

    const parent = next.item
      ? eventParents.get(next.item.id) ?? `club/${next.item.clubId}/${cash ? 'cash' : pastEventIds.has(next.item.id) ? 'history' : 'events'}`
      : next.article ? articleParents.get(next.route) ?? 'news'
      : next.panel === 'info' ? 'lobby'
      : { language: languageParent, settings: 'profile' }[next.route];
    headerBack.hidden = !parent;
    if (parent) {
      headerBack.href = `#${parent}`;
      (nextView.querySelector('.event-detail-deck') ?? nextView).prepend(headerBack);
    }

    const navView = navigationTab(next.item ? parent : next.route);
    navLinks.forEach((link) => {
      if (link.hash === `#${navView}`) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    sizeClubContent();
    const scheduleTab = switchingSchedules && clubDetail.querySelector('.schedule-tabs:not([hidden]) [aria-current]');
    // Reveal the current tab without moving the list or losing its saved scroll position.
    const activeTab = nextView.querySelector('.event-detail-tabs [aria-current="page"]');
    if (activeTab) {
      const rail = activeTab.parentElement;
      const bounds = activeTab.getBoundingClientRect();
      const viewport = rail.getBoundingClientRect();
      if (bounds.left < viewport.left || bounds.right > viewport.right) {
        rail.scrollLeft += bounds.left - viewport.left - (rail.clientWidth - bounds.width) / 2;
      }
    }
    const prizeRow = fromAwards && eventView.querySelector('.aw-mine');
    if (prizeRow) {
      scrollToAward(prizeRow);
    } else if (scheduleTab || switchingEventTabs) {
      main.scrollTop = 0;
    } else {
      main.scrollTop = scrollPositions.get(next.route) ?? 0;
    }
    syncClubScroll();
    if (moveFocus) {
      const heading = nextView.querySelector('h1');
      const focusTarget = prizeRow || scheduleTab || (switchingEventTabs ? activeTab
        : main.scrollTop > 0 ? main : heading ?? main);
      focusTarget.focus({ preventScroll: true });
    }
  }

  function showRegistration(item, club, trigger) {
    registrationTrigger = trigger;
    registrationDialog.dataset.eventId = item.id;
    registrationContent.innerHTML = `<div class="registration-panel">
      <h2 class="sr-only" id="registration-title" tabindex="-1">${localized('預先登記')}</h2>
      <div class="registration-summary">
        <h3>${sessionName(item)}</h3>
        <p>${escapeHtml(formatDate(item.date, { dateStyle: 'medium' }))} · ${escapeHtml(eventTime(item))}</p>
        ${item.source?.buyin ? `<p>${localized(item.kind === 'cash' ? '買入範圍' : 'Buy-in')}　${moneyText(item.source.buyin)}</p>` : ''}
        <p class="registration-place">${localized(club.name)}</p>
      </div>
      <div class="registration-confirm">
        ${item.kind === 'cash' ? `<p>${localized('預先登記不保留座位，請到場後向櫃檯報到。')}</p>` : ''}
        <label class="registration-confirmation">
          <input type="checkbox" data-registration-check><span>${localized('我已確認場次與買入金額')}</span>
        </label>
        <div class="registration-actions">
          <button class="section-link" type="button" data-close-registration>${localized('取消')}</button>
          <button class="dialog-button dialog-button--primary" type="button" data-confirm-registration disabled>${localized('確認登記')}</button>
        </div>
      </div>
    </div>`;
    registrationDialog.showModal();
    document.getElementById('registration-title').focus({ preventScroll: true });
  }

  shortcutToggle.addEventListener('click', () => setShortcutOpen(shortcutMenu.hidden));
  shortcutBackdrop.addEventListener('click', closeShortcutMenu);
  shortcutMenu.addEventListener('click', (event) => {
    const choice = event.target.closest('button, a');
    if (!choice) return;
    closeShortcutMenu();
    if (choice.dataset.service) {
      // Back dismisses the conversation without changing the club tab, filters or scroll position.
      history.pushState({ clubService: choice.dataset.service }, '');
      updateView();
    }
  });

  chat.querySelector('.chat-back').addEventListener('click', () => history.back());
  chat.addEventListener('cancel', (event) => {
    event.preventDefault();
    history.back();
  });
  window.visualViewport?.addEventListener('resize', sizeChat);
  window.visualViewport?.addEventListener('scroll', sizeChat);
  chatInput.addEventListener('input', () => { chatSend.disabled = !chatInput.value.trim(); });
  chatForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const message = chatInput.value.trim();
    if (!message || !chat.open) return;
    const key = chat.dataset.thread;
    const messages = conversations.get(key);
    messages.push(message);
    try {
      localStorage.setItem(key, JSON.stringify(messages));
    } catch {
      // The prototype can still keep this conversation in memory for the current visit.
    }
    appendChatMessage(message);
    chatLog.scrollTop = chatLog.scrollHeight;
    chatInput.value = '';
    chatSend.disabled = true;
    chatInput.focus({ preventScroll: true });
  });

  // Full-page tools share the header. Only confirmations use modal dialogs.
  window.RiverPlayerPages = {
    show(page) {
      const previous = frame.querySelector('.player-page[open]:not(.profile-dialog)');
      if (previous && previous !== page) previous.close();
      frame.append(page);
      page.show();
    }
  };

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || event.defaultPrevented || document.querySelector('dialog:modal')) return;
    if (!shortcutMenu.hidden) return closeShortcutMenu();
    const page = frame.querySelector('.player-page[open]:not(.profile-dialog)') ?? frame.querySelector('.profile-dialog[open]');
    if (!page) {
      const close = activeView?.querySelector('.tool-close:not([hidden])');
      if (close) {
        event.preventDefault();
        close.click();
      }
      return;
    }
    event.preventDefault();
    if (page.dispatchEvent(new Event('cancel', {cancelable:true}))) page.close();
  });

  document.addEventListener('click', (event) => {
    const messageLink = event.target.closest('a[data-notification-event]');
    if (messageLink) {
      notificationEvent = messageLink.hash.split('/')[1];
      return;
    }
    const link = event.target.closest('a[data-route], a[data-nav]');
    if (link === headerBack && link.hash === '#notifications') {
      event.preventDefault();
      history.back();
      return;
    }
    if (link && !event.defaultPrevented && !(event.button > 0)
      && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      const next = resolveRoute(link.hash);
      if (next) {
        event.preventDefault();
        if (link.closest('.home-section-heading')) {
          scheduleQueries.delete(next.route);
          scrollPositions.delete(next.route);
        }
        if (next.article && link !== headerBack) articleParents.set(next.route, activeRoute);
        if (next.route === 'language') languageParent = activeRoute === 'settings' ? 'settings' : 'profile';
        if (link.hash === '#lobby') {
          for (const page of frame.querySelectorAll('.player-page[open]')) page.close();
          if (next.route === activeRoute && location.hash && location.hash !== link.hash) {
            history.pushState(null, '', link.hash);
          }
        }
        if (next.route === activeRoute) {
          if (link.hasAttribute('data-nav') || link.hash === '#lobby') main.scrollTop = 0;
        } else {
          const inMessage = next.item && activeView === eventView && eventParents.get(next.item.id) === 'notifications';
          if (inMessage) history.replaceState(null, '', link.hash);
          else history.pushState(null, '', link.hash);
          updateView();
        }
        return;
      }
    }

    const trigger = event.target.closest('button');
    if (!trigger) return;

    if (trigger.hasAttribute('data-feed-filter')) {
      feedFilter = trigger.dataset.feedFilter;
      setPressed(feedContent.querySelectorAll('[data-feed-filter]'), trigger);
      main.scrollTop = 0;
      renderFeedResults();
      return;
    }

    if (trigger.hasAttribute('data-register-event')) {
      const item = eventById.get(trigger.dataset.registerEvent);
      const club = resolveRoute(location.hash)?.club;
      if (club && item?.clubId === club.id && registrationOpen(item) && !confirmedRegistrations.has(item.id)) {
        showRegistration(item, club, trigger);
      }
      return;
    }

    if (trigger.hasAttribute('data-pre-registration')) {
      const current = resolveRoute(location.hash);
      if (registrationOpen(current?.item)) showRegistration(current.item, current.organizer, trigger);
      return;
    }

    if (trigger.hasAttribute('data-close-registration')) {
      registrationDialog.close();
      return;
    }

    if (trigger.hasAttribute('data-confirm-registration')) {
      const item = eventById.get(registrationDialog.dataset.eventId);
      if (!registrationOpen(item) || !registrationContent.querySelector('[data-registration-check]')?.checked) return;
      confirmedRegistrations.add(item.id);
      if (item.kind === 'cash') saveState();
      const entry = registrationTrigger?.closest('.schedule-entry');
      if (entry) {
        registrationTrigger.hidden = true;
        registrationTrigger = entry.querySelector('.schedule-registration-status');
        registrationTrigger.textContent = t('已預先登記');
      } else {
        eventView.querySelector('[data-pre-registration]').hidden = true;
        registrationTrigger = eventView.querySelector('.event-entry-confirmed');
      }
      registrationDialog.close();
      return;
    }

  });

  timezoneInput.addEventListener('change', () => {
    useLocalTimezone = timezoneInput.checked;
    saveState();
  });

  registrationDialog.addEventListener('change', (event) => {
    if (event.target.hasAttribute('data-registration-check')) {
      registrationContent.querySelector('[data-confirm-registration]').disabled = !event.target.checked;
    }
  });

  registrationDialog.addEventListener('click', (event) => {
    if (event.target === registrationDialog) registrationDialog.close();
  });

  registrationDialog.addEventListener('close', () => {
    delete registrationDialog.dataset.eventId;
    const target = registrationTrigger;
    target?.focus({ preventScroll: true });
    registrationTrigger = undefined;
  });

  function renderPlayerProfile() {
    const fullName = [profile.firstName, profile.lastName].filter(Boolean).join(' ');
    const displayName = profile.displayName || fullName;
    document.getElementById('player-display-name').textContent = displayName;
    document.getElementById('player-id').textContent = playerId;
    document.getElementById('player-full-name').textContent = fullName;
    const email = profileForm.querySelector('[type="email"]');
    if (ledgerPlayer?.email || playerId !== recordedPlayerId) email.value = ledgerPlayer?.email || '';
    document.getElementById('player-email').textContent = email.value;
    document.getElementById('player-phone').textContent = profileForm.querySelector('[type="tel"]').value;
    for (const field of ['country', 'visibility']) {
      const options = profileForm.elements.namedItem(field).options;
      const selected = [...options].find(option => option.value === profile[field]);
      document.getElementById(`player-${field}`).textContent = selected?.textContent ?? '';
      if (field === 'visibility') document.getElementById('visibility-summary').textContent =
        t('列表{state}', { state: selected?.textContent ?? '' });
    }

    const photo = document.getElementById('player-avatar');
    const initials = document.getElementById('player-initials');
    const src = profileAvatarSource(profile.avatar);
    initials.textContent = displayName.trim().split(/\s+/).slice(0, 2).map(word => [...word][0]).join('').toUpperCase();
    initials.hidden = Boolean(src);
    photo.hidden = !src;
    if (src) photo.src = src;
    else photo.removeAttribute('src');
  }

  function showProfileError(message) {
    profileError.hidden = !message;
    profileError.textContent = message ? t(message) : '';
  }

  function profileAvatarSource(avatar) {
    return typeof avatar === 'string' && avatar.startsWith('data:image/jpeg;base64,') ? avatar : '';
  }

  function setProfileAvatar(avatar) {
    const src = profileAvatarSource(avatar);
    profileAvatarDraft = src ? avatar : '';
    profileAvatarPreview.hidden = !profileAvatarDraft;
    profileAvatarPlaceholder.toggleAttribute('hidden', Boolean(profileAvatarDraft));
    if (src) profileAvatarPreview.src = src;
    else profileAvatarPreview.removeAttribute('src');
  }

  function storeProfile(nextProfile) {
    try {
      localStorage.setItem(profileStorageKey, JSON.stringify(nextProfile));
    } catch {
      showProfileError('無法儲存個人資料，請再試一次。');
      return false;
    }
    profile = nextProfile;
    renderPlayerProfile();
    return true;
  }

  const firstName = profileForm.elements.namedItem('firstName');
  function syncProfileHelp() {
    document.getElementById('profile-display-name-help').textContent =
      t(profileForm.elements.namedItem('visibility').value === 'private' ? '參賽名單將隱藏姓名與頭像。' : '可使用姓名或暱稱。');
  }
  profileForm.elements.namedItem('visibility').addEventListener('change', syncProfileHelp);
  firstName.addEventListener('input', () => {
    if (firstName.hasAttribute('aria-invalid')) {
      firstName.removeAttribute('aria-invalid');
      showProfileError('');
    }
  });
  profileTrigger.addEventListener('click', () => {
    profileForm.reset();
    for (const name of profileFields) profileForm.elements.namedItem(name).value = profile[name];
    firstName.removeAttribute('aria-invalid');
    profileForm.querySelector('details').open = false;
    syncProfileHelp();
    setProfileAvatar(profile.avatar);
    showProfileError('');
    profileSave.disabled = false;
    window.RiverPlayerPages.show(profileDialog);
    profileDialog.scrollTop = 0;
    document.getElementById('profile-title').focus({ preventScroll: true });
  });

  profileAvatarFile.addEventListener('change', async () => {
    const file = profileAvatarFile.files[0];
    if (!file) return;
    const request = ++profileAvatarRequest;
    const objectUrl = URL.createObjectURL(file);
    profileSave.disabled = true;
    showProfileError('');
    try {
      const image = new Image();
      image.src = objectUrl;
      await image.decode();
      if (request !== profileAvatarRequest || !profileDialog.open) return;
      const crop = Math.min(image.naturalWidth, image.naturalHeight);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = Math.min(crop, 256);
      const context = canvas.getContext('2d');
      context.fillStyle = getComputedStyle(document.body).backgroundColor;
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, (image.naturalWidth - crop) / 2, (image.naturalHeight - crop) / 2,
        crop, crop, 0, 0, canvas.width, canvas.height);
      setProfileAvatar(canvas.toDataURL('image/jpeg', .86));
    } catch {
      if (request === profileAvatarRequest && profileDialog.open) {
        showProfileError('無法讀取這張圖片，請改用 JPG、PNG 或 WebP。');
      }
    } finally {
      URL.revokeObjectURL(objectUrl);
      if (request === profileAvatarRequest) profileSave.disabled = false;
    }
  });

  profileForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (profileSave.disabled) return;
    const values = Object.fromEntries(profileFields.map((name) => [name, profileForm.elements.namedItem(name).value.trim()]));
    if (!values.firstName) {
      showProfileError('請輸入名字');
      firstName.setAttribute('aria-invalid', 'true');
      firstName.focus();
      return;
    }
    if (storeProfile({ ...values, avatar: profileAvatarDraft })) profileDialog.close();
  });

  profileDialog.querySelector('[data-close-profile]').addEventListener('click', () => profileDialog.close());

  profileDialog.addEventListener('close', () => {
    profileAvatarRequest += 1;
    if (activeRoute === 'profile' && !frame.querySelector('.player-page[open]')) profileTrigger.focus({ preventScroll: true });
  });

  function feedPullDistance(start, end) {
    const distance = end.clientY - start.clientY;
    return distance > 0 && Math.abs(end.clientX - start.clientX) <= distance / 2 ? distance : 0;
  }

  main.addEventListener('touchstart', (event) => {
    feedTouchStart = activeRoute === 'news' && main.scrollTop <= 0 && event.touches.length === 1 ? event.touches[0] : undefined;
  }, { passive: true });
  main.addEventListener('touchmove', (event) => {
    if (!feedTouchStart || activeRoute !== 'news' || !event.cancelable || main.scrollTop > 0) return;
    if (feedPullDistance(feedTouchStart, event.touches[0]) > 0) event.preventDefault();
  }, { passive: false });
  main.addEventListener('touchcancel', () => { feedTouchStart = undefined; }, { passive: true });
  main.addEventListener('touchend', (event) => {
    const start = feedTouchStart;
    feedTouchStart = undefined;
    if (!start || activeRoute !== 'news' || !feedRefresh.hidden) return;
    if (feedPullDistance(start, event.changedTouches[0]) < 56) return;
    feedRefresh.hidden = false;
    setTimeout(() => {
      feedRefresh.hidden = true;
      if (activeRoute === 'news') renderNewsFeed();
    }, 360);
  }, { passive: true });

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  main.addEventListener('scroll', syncClubScroll, { passive: true });
  new ResizeObserver(() => {
    sizeClubContent();
    syncClubScroll();
  }).observe(main);
  window.addEventListener('popstate', updateView);
  window.addEventListener('hashchange', updateView);

  // The player header stays mounted across all routes.
  customElements.define('rr-chip-balance', class extends HTMLElement {
    connectedCallback() {
      this.render();
    }

    render() {
      const balance = window.RiverLedger?.balance(playerId);
      if (this.classList.contains('profile-balance')) {
        this.textContent = Number.isFinite(balance) ? balance.toLocaleString(language) : '—';
        return;
      }
      this.classList.toggle('is-long', balance >= 1000000);
      if (!this.firstElementChild) {
        this.innerHTML = `<button type="button" class="wallet-launch" data-wallet-launch aria-haspopup="dialog" aria-controls="player-wallet">
          ${icon('buyin-chip')}<span class="player-balance-copy"><span></span><strong class="rr-amount"></strong></span>
        </button>`;
      }
      const copy = this.querySelector('.player-balance-copy');
      copy.firstElementChild.textContent = t('籌碼餘額');
      copy.lastElementChild.textContent = Number.isFinite(balance) ? balance.toLocaleString(language) : '—';
      copy.lastElementChild.id = 'player-chip-balance';
    }
  });

  const awards = window.createPlayerAwards({
    tournaments: pastEvents.filter(hasEventResults), eventPanels,
    localized, escapeHtml, icon, formatDate, sessionName,
  });

  function renderLanguage() {
    document.documentElement.lang = language;
    document.title = t(pageTitle);
    staticText.forEach(([element, source]) => {
      element.textContent = language === 'en' && element.dataset.i18nEn ? element.dataset.i18nEn : t(source);
    });
    staticAttrs.forEach(([element, name, source]) => { element.setAttribute(name, t(source)); });
    languageChoices.forEach((choice) => { choice.checked = choice.value === language; });
    languageChoicesText.forEach(label => {
      label.textContent = languages[language];
      label.lang = language;
    });
    document.querySelectorAll('rr-chip-balance').forEach(balance => balance.render());
    renderNewsFeed();
    renderPlayerProfile();
    awards.render();
  }

  languageChoices.forEach((choice) => choice.addEventListener('change', () => {
    language = choice.value;
    saveState();
    renderLanguage();
  }));

  timezoneInput.checked = useLocalTimezone;
  renderLanguage();
  updateView();
  RiverSlides.watch(clubs, () => {
    const current = resolveRoute(location.hash);
    const slot = activeView.querySelector('[data-club-cover]');
    const club = current?.club;
    if (slot && club) slot.innerHTML = clubCover(club);
  });
})();
