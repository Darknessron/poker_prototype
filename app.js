(() => {
  const { clubs, cashTables, news, newsCategories, playerId: recordedPlayerId } = window.RIVER_RECORDED;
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
  const clubPanels = { news: '新聞', cash: '現金桌', events: '賽事', history: '歷史賽事', info: '俱樂部資訊' };
  const eventTabs = [
    ['overview', '主要資訊'],
    ['players', '玩家'],
    ['participation', '買入'],
    ['standings', '獎項'],
    ['format', '盲注結構'],
  ];
  const eventById = new Map([...tournaments, ...cashTables].map((event) => [event.id, event]));
  const pastEventIds = new Set(pastEvents.map(({ id }) => id));
  const storageKey = 'river-room-prototype-red-room';
  const main = document.getElementById('app-main');
  const views = [...main.querySelectorAll('[data-view]')];
  const clubView = document.getElementById('club');
  const eventView = document.getElementById('event');
  const clubDetail = document.getElementById('club-detail');
  const headerBack = document.querySelector('.header-back');
  const headerBrand = document.querySelector('.app-header .brand');
  const headerClubTitle = document.querySelector('.header-club-title');
  const shareButton = document.querySelector('.site-share');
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
  const dialog = document.getElementById('detail-dialog');
  const dialogContent = document.getElementById('dialog-content');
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
  const languageCurrent = document.querySelector('[data-language-current]');
  const pageTitle = document.title;
  const staticText = [...document.querySelectorAll('[data-i18n]')].map((element) => [element, element.textContent.trim()]);
  const staticAttrs = [...document.querySelectorAll('[data-i18n-attrs]')].flatMap((element) =>
    element.dataset.i18nAttrs.split(',').map((name) => [element, name.trim(), element.getAttribute(name.trim())]));
  const scrollPositions = new Map();
  const scheduleQueries = new Map();
  const eventParents = new Map();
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
  const [firstName, ...lastNames] = playerName.split(/\s+/);
  const demoProfile = { firstName, lastName: lastNames.join(' '), displayName: playerName, country: 'HK', visibility: 'public', avatar: '' };
  let profile = { ...demoProfile, ...loadState(profileStorageKey) };
  let profileAvatarDraft = '';
  let profileAvatarRequest = 0;
  let feedFilter = '';
  let useLocalTimezone = savedState.useLocalTimezone === true;
  let language = Object.hasOwn(languages, savedState.language) ? savedState.language : 'zh-Hant-TW';
  let activeView;
  let activeRoute;
  let detailTrigger;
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
    const display = t(value).replace(/\bGTD\b/g, t('GTD'));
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

  function finishedElapsed(status) {
    const elapsed = status?.match(/^Event finished (\d+) (day|week)s? ago$/i);
    return elapsed ? new Intl.RelativeTimeFormat(language).format(-Number(elapsed[1]), elapsed[2].toLowerCase()) : '';
  }

  function eventStatusClass(status) {
    if (status === 'Event cancelled') return 'event-status--cancelled';
    if (status?.startsWith('Event finished ')) return 'event-status--finished';
    return 'event-status--upcoming';
  }

  // A guarantee already has a dedicated field on the card. Preserve the full
  // title for search, registration, sharing and the event detail page.
  function cardTitle(item) {
    const suffix = item.source?.guarantee && ' · ' + item.source.guarantee;
    if (suffix && item.title.endsWith(suffix)) {
      const name = item.title.slice(0, -suffix.length);
      if (language === 'en' || t(name) !== name) return localized(name);
    }
    return localized(item.title);
  }

  // List and detail must agree about blinds, guaranteed prizes and historical pools.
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

  function eventCard(event, past = false) {
    const source = event.source ?? {};
    const cash = event.kind === 'cash';
    const { label: poolLabel, value: pool } = eventFigure(event, past);
    const elapsed = finishedElapsed(source.status);
    const status = elapsed ? `${t('活動已結束')} ${elapsed}` : t(source.status ?? '');
    const canRegister = registrationOpen(event);
    const registered = confirmedRegistrations.has(event.id);
    const price = source.buyin ? `<span class="schedule-buyin">${localized(cash ? '買入範圍' : 'Buy-in')} <strong>${moneyText(source.buyin)}</strong></span>` : '';
    const time = escapeHtml(eventTime(event));
    const info = [
      source.players && `${localized(cash ? '座位' : '玩家')} ${escapeHtml(source.players)}`,
      source.level && `${localized('級別')} ${localized(source.level)}`,
      source.note && localized(source.note),
      source.chips && escapeHtml(source.chips),
      source.bigBlinds && localized(source.bigBlinds),
    ].filter(Boolean);
    return `<article class="schedule-entry">
      <a class="schedule-entry-main" data-route href="#event/${escapeHtml(event.id)}">
        <span class="vellum-icon">${icon(cash ? 'buyin-chip' : 'trophy')}</span>
        <span class="schedule-description">
          <strong class="schedule-entry-title">${past ? localized(event.title) : cardTitle(event)}</strong>
          <small class="schedule-start"><time>${time}</time>${status ? ` · <span class="schedule-status ${eventStatusClass(source.status)}">${escapeHtml(status)}</span>` : ''}</small>
        </span>
        ${!canRegister || registered ? icon('chevron') : ''}
      </a>
      ${info.length ? `<div class="schedule-entry-facts">${info.map(value => `<span>${value}</span>`).join('')}</div>` : ''}
      ${source.lateEntry ? `<small class="schedule-entry-cutoff">${localized('延遲入場截止')} ${localized(source.lateEntry)}</small>` : ''}
      ${canRegister || price ? `<div class="schedule-entry-meta">
        ${canRegister ? `<span class="schedule-registration-status" role="status" tabindex="-1">${localized(registered ? '已預先登記' : '預先登記開放')}</span>` : ''}
        ${price}
      </div>` : ''}
      ${pool || (canRegister && !registered) ? `<div class="schedule-entry-footer">
        ${pool ? `<span class="schedule-entry-pool"><small>${localized(poolLabel)}</small>${moneyText(pool)}</span>` : ''}
        ${canRegister && !registered ? `<button type="button" class="schedule-entry-reg dialog-button dialog-button--primary" data-register-event="${escapeHtml(event.id)}" aria-haspopup="dialog" aria-label="${localized('預先登記')} · ${cardTitle(event)}">${localized('預先登記')}</button>` : ''}
      </div>` : ''}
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

  function clubCover(club, event) {
    const coverClass = 'club-cover club-cover--' + escapeHtml(club.id) + (event ? ' event-detail-cover' : '');
    const featured = eventById.get(club.featuredEventId);
    const text = value => typeof value === 'object' && value
      ? value[language === 'zh-Hant-TW' ? 'zh-Hant' : language] || value['zh-Hant'] || value.en || ''
      : t(value || '');
    const captions = RiverSlides.items(club).some(slide =>
      text(slide.coverTitle) || text(slide.coverMeta) || (slide.featured && (!event || event.id === club.featuredEventId) && featured?.source?.guarantee));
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
          ${builtIn ? `<span class="cover-id">RIVER ROOM ${meta ? `<span>${escapeHtml(meta)}</span>` : ''}</span>` : ''}
          ${headline ? `<strong class="club-cover-title">${headline}</strong>` : ''}
          ${guarantee ? `<span class="club-cover-prize">${moneyText(guarantee)}</span>` : ''}
          ${!builtIn && meta ? `<span class="club-cover-meta">${escapeHtml(meta)}</span>` : ''}
        </span>` : ''}
      </div>`;
    }, {lang:language, name:t(club.name), scope:event ? 'event' : 'club'});
  }

  function clubNewsLink(club, article, inFeed = false) {
    const thumbnail = article.image?.replace('.webp', '-thumb.webp');
    const category = localized(newsCategories[article.category]);
    const label = inFeed
      ? `<span class="feed-category">${category}</span> · ${formatDate(article.date, { month: 'short', day: 'numeric' })}`
      : article.category === 'Announcement' ? category : `${localized('新聞')} · ${category}`;
    return `<a class="club-news-link" href="#club/${escapeHtml(club.id)}/news" data-route data-featured-article="${escapeHtml(article.id)}">
      ${thumbnail ? `<img class="club-news-thumbnail" width="240" height="180" loading="lazy" src="${imageUrl(thumbnail)}" alt="${localized(article.imageAlt)}">` : icon('news', 'icon theme-icon')}
      <span class="club-row-copy">
        <small class="club-news-label">${label}</small>
        <strong>${localized(article.title)}</strong>
      </span>
      ${icon('chevron', 'icon club-row-chevron')}
    </a>`;
  }

  function renderNewsFeed() {
    feedContent.innerHTML = `<div class="club-tabs club-news-filters feed-filters" role="group" aria-label="${localized('推送分類')}">
      ${[['', '全部'], ...Object.entries(newsCategories)].map(([key, label]) =>
        `<button type="button" data-feed-filter="${key}" aria-pressed="${feedFilter === key}" aria-controls="feed-results">${localized(label)}</button>`
      ).join('')}
    </div><div id="feed-results"></div>`;
    renderFeedResults();
  }

  function renderFeedResults() {
    const results = document.getElementById('feed-results');
    const articles = news.filter(article => !feedFilter || article.category === feedFilter)
      .sort((a, b) => b.date.localeCompare(a.date));
    results.innerHTML = articles.length
      ? `<div class="feed-news-list">${articles.map(article => clubNewsLink(homeClub, article, true)).join('')}</div>`
      : `<div class="feed-empty"><p>${localized('目前沒有新的推送')}</p></div>`;
  }

  function setupSchedule(toolbar, list, items, panel, announcementLink) {
    const route = activeRoute;
    const past = panel === 'history';
    const cash = panel === 'cash';
    list.classList.toggle('schedule-rows--events', panel === 'events');
    const orderedItems = [...items].sort((a, b) =>
      (past ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)) || (a.time ?? '').localeCompare(b.time ?? ''));
    const deck = toolbar.closest('.club-control-deck');
    const dateLabel = (item) => formatDate(item.date, { month: language === 'en' ? 'short' : 'numeric', day: 'numeric' });
    const dayHeading = (date) => formatDate(date, { dateStyle: 'full' });
    const weekday = (item) => formatDate(item.date, { weekday: 'short' });
    const searchLabel = cash ? '搜尋現金桌' : past ? '搜尋歷史賽事' : '搜尋賽事';
    toolbar.innerHTML = `<label class="schedule-search">
      ${icon('search')}
      <span>${localized(searchLabel)}</span>
      <input type="search" autocomplete="off">
    </label>
    <div class="schedule-dates" role="group" aria-label="${localized(cash ? '跳至現金桌日期' : '跳至活動日期')}"></div>`;

    const search = toolbar.querySelector('input');
    search.value = scheduleQueries.get(route) ?? '';
    const rail = toolbar.querySelector('.schedule-dates');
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
      rail.hidden = !dates.size;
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
          <h3 class="schedule-day-title${today ? ' sr-only' : ''}" id="schedule-title-${day}">
            <span class="schedule-day-date${today ? ' schedule-day-date--today' : ''}">
              ${icon('calendar')}
              <time datetime="${day}">${today ? escapeHtml(todayLabel) : dayHeading(date)}</time>
            </span>
          </h3>
          ${dayItems.map((entry) => eventCard(entry, past)).join('')}
        </section>`;
      }).join('') : `<p class="empty-state" role="status">${localized(cash ? '沒有符合條件的現金桌。' : '沒有符合條件的賽事。')}
        ${query ? `<button type="button" class="search-reset" data-clear-search>${localized('清除搜尋')}</button>` : ''}</p>`;
      // Keep the next session in view before the related story.
      if (announcementLink && !query) {
        list.querySelector('.schedule-entry')?.insertAdjacentHTML('afterend', announcementLink);
      }
      groups = [...list.querySelectorAll('[data-schedule-day]')];
      if (!clubView.hidden) updateActiveDate();
    };

    rail.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-date]');
      if (!button) return;
      const date = button.dataset.date;
      const group = groups.find((item) => item.dataset.scheduleDay === date);
      const distance = group.getBoundingClientRect().top - main.getBoundingClientRect().top - pinnedHeight(deck);
      main.scrollTop += distance;
      dateJump = { date, scrollTop: main.scrollTop };
      updateActiveDate();
    });
    search.addEventListener('input', () => {
      scheduleQueries.set(route, search.value);
      const wasPinned = isClubHeaderPinned();
      render();
      sizeClubContent();
      if (wasPinned) pinClubHeader();
      syncClubScroll();
    });
    list.onclick = event => {
      if (event.target.closest('[data-clear-search]')) clearSearch(search);
    };
    updateSchedulePosition = updateActiveDate;
    render();
  }

  function isClubHeaderPinned() {
    return activeView === clubView
      && clubDetail.querySelector('.club-detail-heading').getBoundingClientRect().bottom
        <= main.getBoundingClientRect().top + 1;
  }

  function syncClubScroll() {
    if (activeView === clubView) updateSchedulePosition?.();
  }

  function pinClubHeader() {
    const headingBottom = clubDetail.querySelector('.club-detail-heading').getBoundingClientRect().bottom;
    main.scrollTop += headingBottom - main.getBoundingClientRect().top + 1;
  }

  function pinnedHeight(deck) {
    return deck && !deck.classList.contains('scroll-with-content') ? deck.offsetHeight : 0;
  }

  function sizeClubContent() {
    // A tall sticky toolbar can cover the list in landscape or at large text sizes.
    const deck = activeView?.querySelector('.club-control-deck');
    if (deck) deck.classList.toggle('scroll-with-content', deck.offsetHeight * 2 > main.clientHeight);
    if (activeView === eventView) {
      const tabsHeight = pinnedHeight(deck);
      eventView.style.setProperty('--event-content-height', `${Math.max(0, main.clientHeight - tabsHeight)}px`);
      return;
    }
    if (activeView !== clubView) return;
    const deckHeight = pinnedHeight(deck);
    clubView.style.setProperty('--club-deck-height', `${deckHeight}px`);
    clubView.style.setProperty('--club-content-height', `${Math.max(0, main.clientHeight - deckHeight)}px`);
  }

  function renderClub(club, panel) {
    const collection = { cash: cashTables, events, history: pastEvents }[panel];
    const clubNews = news.filter(({ clubId }) => clubId === club.id).sort((a, b) => b.date.localeCompare(a.date));
    const announcement = panel === 'cash'
      ? clubNews.find(({ category }) => category === 'Cash')
      : panel === 'events' && clubNews.find(({ id, category }) => category === 'Tournaments' && id === club.featuredNewsId);
    updateSchedulePosition = undefined;
    clubDetail.innerHTML = `
      ${activeRoute === 'lobby' || !collection ? `<div data-club-cover>${clubCover(club)}</div>` : ''}
      <div class="club-detail-heading">
        <h1 id="club-title" tabindex="-1">
          <button type="button" data-club-menu aria-haspopup="dialog" aria-controls="detail-dialog"
            aria-label="${localized(club.name)} · ${localized('俱樂部導覽')}">${localized(club.name)}${icon('chevron')}</button>
        </h1>
        <p class="club-location">${icon('location')}${localized(club.location)}</p>
      </div>
      ${collection ? '<div id="club-schedule" class="club-control-deck"></div>' : ''}
      ${panel === 'news' ? `<div class="club-control-deck">
        <div class="club-tabs club-news-filters" role="group" aria-label="${localized('俱樂部新聞分類')}">
          ${[['', '全部'], ...Object.entries(newsCategories)].map(([value, label], index) => `<button type="button"
            data-club-news-filter="${value}" aria-controls="club-panel"
            aria-pressed="${index === 0}">${localized(label)}</button>`).join('')}
        </div>
      </div>` : ''}
      <div class="club-content">
        <section class="schedule-summary">
          <div id="club-panel" class="${panel === 'news' ? 'club-articles' : 'schedule-rows'}"></div>
        </section>
      </div>`;
    const list = document.getElementById('club-panel');
    if (collection) {
      const clubEvents = collection.filter(({ clubId }) => clubId === club.id);
      setupSchedule(document.getElementById('club-schedule'), list, clubEvents, panel,
        announcement ? clubNewsLink(club, announcement) : '');
    } else if (panel === 'news') {
      setupClubNews(list, clubNews);
    } else if (panel === 'info') {
      list.innerHTML = `<p class="empty-state">${localized('目前沒有其他俱樂部資訊')}</p>`;
    }
  }

  function clubArticle(article) {
    return `<article class="club-article" tabindex="-1" id="story-${escapeHtml(article.id)}" data-category="${escapeHtml(article.category)}">
      <p class="club-article-meta">${localized(newsCategories[article.category])}</p>
      <h3>${localized(article.title)}</h3>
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
    </article>`;
  }

  function eventFactList(facts) {
    return `<dl>
      ${facts.map(([label, value]) => `<div class="event-detail-row"><dt>${localized(label)}</dt><dd>${moneyText(value)}</dd></div>`).join('')}
    </dl>`;
  }

  function eventFacts(title, facts) {
    return `<section class="event-detail-section"><h2>${localized(title)}</h2>${eventFactList(facts)}</section>`;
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

  function renderBuyins(buyins, expanded) {
    return `<section class="buyins-card" aria-labelledby="event-buyins-title">
      <h2 id="event-buyins-title">${localized('買入')}</h2>
      ${buyinsFacts('buyins-meta', [
        ['重新入場上限', buyins.reentries, 'buyin-reentry'],
      ])}
      <section class="buyins-entry" aria-labelledby="event-buyins-entry">
        <h3 id="event-buyins-entry">${localized(buyins.reentries ? '入場與重新入場' : '入場')}</h3>
        ${buyinsFacts('buyins-stack', [['籌碼', buyins.chips, 'buyin-chip']])}
        ${buyins.prizePool && buyins.fee ? `<details class="buyins-cost"${expanded ? ' open' : ''}>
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
    const deck = eventView.querySelector('.event-detail-deck');
    const content = eventView.querySelector('.event-detail-content');
    const buttons = [...content.querySelectorAll('[data-player-sort]')];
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
    const byChips = (a, b) => (a.chips !== null && b.chips !== null ? b.chips - a.chips : 0) || a.rank - b.rank;
    const compare = {
      chips: byChips,
      table: byTable,
      country: (a, b) => countryOrder.compare(a.country, b.country) || byTable(a, b),
    };

    function sortPlayers(order) {
      setPressed(buttons, buttons.find((button) => button.dataset.playerSort === order));
      list.append(...participants.sort(compare[order]).map(({ row }) => row));
    }

    buttons.forEach((button) => button.addEventListener('click', () => {
      const order = button.dataset.playerSort;
      participantSorts.set(eventId, order);
      sortPlayers(order);
      const concealed = deck.getBoundingClientRect().bottom - content.getBoundingClientRect().top;
      if (concealed > 0) main.scrollTop -= concealed;
    }));
    sortPlayers(participantSorts.get(eventId) ?? 'chips');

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

  function eventMainCopySection(section, label, paragraphs) {
    if (!paragraphs?.length) return '';
    const lines = Array.isArray(paragraphs) ? paragraphs : [paragraphs];
    return `<section class="event-main-section ${section}" aria-labelledby="${section}-title">
      <h2 class="event-main-heading" id="${section}-title">${localized(label)}</h2>
      <div class="event-main-copy">${lines.map((paragraph) => `<p>${localized(paragraph)}</p>`).join('')}</div>
    </section>`;
  }

  function eventFeature(item, past, organizer) {
    const source = item.source ?? {};
    const { label, value: figure } = eventFigure(item, past);
    const dateStyle = { month: 'numeric', day: 'numeric', weekday: 'short' };
    const instant = useLocalTimezone && eventStartInstant(item);
    const date = instant ? new Intl.DateTimeFormat(language, dateStyle).format(instant) : formatDate(item.date, dateStyle);
    return `<div class="detail-context">
      <div class="event-feature vellum-card">
        <div class="event-feature-meta">
          <span>${localized(figure ? label : '場次概覽')}</span>
          <span class="event-feature-date">${escapeHtml(date)}</span>
        </div>
        ${figure ? `<strong class="event-feature-figure">${moneyText(figure)}</strong>` : ''}
        <div class="event-feature-session">
          <h1 class="event-detail-title" id="event-title" aria-label="${localized(item.title)}" tabindex="-1">${cardTitle(item)}</h1>
          <strong>${escapeHtml(eventTime(item))}</strong>
        </div>
        ${organizer ? `<p class="club-location">${localized(organizer)}</p>` : ''}
        ${source.note ? `<p>${localized(source.note)}</p>` : ''}
      </div>
    </div>`;
  }

  function eventEntryBar(item) {
    const buyin = item.source?.buyin;
    return `<div class="event-entry-bar">
      ${buyin ? `<div class="event-entry-cost"><small>${localized(item.kind === 'cash' ? '買入範圍' : 'Buy-in')}</small>
        <strong>${moneyText(buyin)}</strong></div>` : ''}
      <button type="button" class="dialog-button dialog-button--primary" data-pre-registration${confirmedRegistrations.has(item.id) ? ' hidden' : ''}>${localized('預先登記')}</button>
      <strong class="event-entry-confirmed">${localized('已預先登記')}</strong>
    </div>`;
  }

  function eventMainStatus(item, past) {
    const source = item.source ?? {};
    if (past && source.status !== 'Event cancelled') {
      const relativeTime = finishedElapsed(source.status);
      return `<span class="event-status--finished">${localized('活動已結束')}${relativeTime ? ` ${escapeHtml(relativeTime)}` : ''}</span>`;
    }
    return source.status ? `<span class="${eventStatusClass(source.status)}">${localized(source.status)}</span>` : '';
  }

  function renderEventMain(item, path, past, club, registration) {
    const source = item.source ?? {};
    const cash = item.kind === 'cash';
    const instant = eventStartInstant(item);
    const start = instant ? new Intl.DateTimeFormat(language, {
      dateStyle: 'full',
      timeStyle: 'short',
      hourCycle: useLocalTimezone ? undefined : 'h23',
      timeZone: useLocalTimezone ? undefined : venueTimeZone,
    }).format(instant) : source.startLabel;
    const registered = confirmedRegistrations.has(item.id);
    const status = eventMainStatus(item, past);
    const level = source.level?.match(/^(.+?)\s*·\s*(\d+)\s*minutes?$/i);
    const chips = source.chips ?? item.buyins?.chips;
    const thousands = chips?.match(/^(\d+(?:\.\d+)?)K$/i);
    const counts = hasEventResults(item) ? eventPanels.playerCounts(item) : null;
    const players = counts
      ? `<a class="event-main-row event-main-players" href="${path}/players" data-route>
        <span class="event-main-label">${icon('event-enter')}<span>${localized('參賽玩家')}</span></span>
        <span class="event-main-value">${counts.active} / ${counts.total}${icon('chevron')}</span>
      </a>` : '';
    const stats = eventMainFacts([
      [cash ? '時間' : '開賽時間', start],
      ['延遲入場截止', source.lateEntry],
      ...(cash ? [
        ['盲注', source.blinds],
        ['買入範圍', source.buyin],
        ['座位', source.players],
      ] : [
        ['起始籌碼', thousands ? (Number(thousands[1]) * 1000).toLocaleString(language) : chips],
        [level ? '盲注' : '級別', level?.[1] ?? source.level],
        ['每級時間', level && t('{minutes} 分鐘', { minutes: level[2] })],
        ['獎池', source.pool],
        ['平均籌碼', source.averageStack],
        ['籌碼總量', source.totalChips],
      ]),
    ]);
    const [street = item.location, ...addressArea] = item.address ?? [];
    const area = addressArea.length ? addressArea : [source.city, source.country].filter(Boolean);

    return `<div class="event-main${cash ? ' event-main--cash' : ''}">
      <section class="event-main-section event-main-summary${registration ? ' event-reservation' : ''}" aria-labelledby="event-reservation-title">
        <div class="event-reservation-heading">
          <span class="vellum-icon">${icon(cash ? 'cash-table' : 'trophy')}</span>
          <div>
            <h2 id="event-reservation-title">${registration ? `<span>${localized(registered ? '已預先登記' : '預先登記開放')}</span>` : status || localized('場次概覽')}</h2>
            <p class="club-location">${localized(club.name)}${registration && status ? ` · ${status}` : ''}</p>
          </div>
        </div>
        ${players}${stats}
        ${registration ? `<p class="event-reservation-status" tabindex="-1" role="status">${localized(registered ? '已確認預先登記。' : cash ? '預先登記不保留座位，請到場後向櫃檯報到。' : '登記會連結帳號，並顯示你的頭像與暱稱。')}</p>` : ''}
      </section>
      ${source.prizeGuarantee ? `<section class="event-main-section" aria-labelledby="event-guarantees-title">
        <h2 class="event-main-heading" id="event-guarantees-title">${localized('保證資訊')}</h2>
        ${eventMainFacts([
          ['保證獎池', source.prizeGuarantee],
          ['保證差額', !past && source.overlay],
        ])}
      </section>` : ''}
      ${item.location ? `<section class="event-main-section" aria-labelledby="event-location-title">
        <h2 class="event-main-heading" id="event-location-title">${localized('活動地點')}</h2>
        ${eventMainFacts([['名稱', item.location]])}
        ${street ? `<div class="event-main-address">
          <p class="event-main-address-row">${icon('event-pin')}<span>${localized(street)}</span></p>
          ${area.length ? `<p class="event-main-address-row">${icon('event-globe')}<span>${area.map((line) => localized(line)).join('<br>')}</span></p>` : ''}
        </div>` : ''}
        <button type="button" class="event-main-row event-main-directions" data-event-directions>
          <span class="event-main-label">${icon('event-directions')}<span>${localized('路線')}</span></span>
          ${icon('chevron')}
        </button>
      </section>` : ''}
      ${eventMainCopySection('event-information', '活動資訊', source.information)}
      ${eventMainCopySection('event-rules', '活動規則', item.rules)}
    </div>`;
  }

  function hasEventResults(item) {
    return Boolean(item && pastEventIds.has(item.id) && item.source?.status !== 'Event cancelled');
  }

  function renderEvent(item, club, panel) {
    const past = pastEventIds.has(item.id);
    const registration = panel === 'overview' && registrationOpen(item);
    const showResults = hasEventResults(item);
    const path = `#event/${escapeHtml(item.id)}`;
    const myPlace = eventParents.get(item.id) === 'records' ? awards.placeFor(item.id) : undefined;
    const panelOptions = { item, past: showResults, t, localized, icon, themeIcon, moneyText, language, myPlace };
    let content;

    switch (panel) {
      case 'players':
      case 'standings':
      case 'format':
        content = eventPanels[panel](panelOptions);
        break;
      case 'participation':
        content = renderBuyins(item.buyins ?? demoBuyins(item, past), item.refKey === 'adriatic');
        break;
      default:
        content = renderEventMain(item, path, past, club, registration);
    }

    eventView.innerHTML = `${eventFeature(item, past, panel !== 'overview' && club.name)}
      ${item.kind === 'cash' ? '' : `<div class="club-control-deck event-detail-deck">
        <nav class="event-detail-tabs club-tabs${showResults ? '' : ' event-detail-tabs--upcoming'}" aria-label="${localized('賽事詳情導覽')}">
          ${eventTabs.filter(([id]) => showResults || id !== 'players').map(([id, label]) => `<a data-route href="${path}${id === 'overview' ? '' : `/${id}`}"
            ${id === panel ? 'aria-current="page"' : ''}>${localized(label)}</a>`).join('')}
        </nav>
        ${panel === 'players' ? eventPanels.playerSearch(panelOptions) : ''}
      </div>`}
      <div class="event-detail-content">
        ${content}
        <div data-club-cover>${clubCover(club, item)}</div>
      </div>
      ${registration ? eventEntryBar(item) : ''}`;
    if (panel === 'players') bindParticipantControls(item.id);
  }

  function setPressed(buttons, activeButton) {
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button === activeButton)));
  }

  function setupClubNews(list, articles) {
    list.innerHTML = articles.map(clubArticle).join('') +
      `<p class="empty-state" role="status"${articles.length ? ' hidden' : ''}>${localized(articles.length ? 'No news in this category yet.' : 'No news yet.')}</p>`;
    const cards = [...list.querySelectorAll('[data-category]')];
    const empty = list.querySelector('.empty-state');
    const buttons = [...document.querySelectorAll('[data-club-news-filter]')];
    buttons.forEach((button) => button.addEventListener('click', () => {
      setPressed(buttons, button);
      const category = button.dataset.clubNewsFilter;
      for (const card of cards) card.hidden = Boolean(category) && card.dataset.category !== category;
      empty.hidden = cards.some(card => !card.hidden);
      main.scrollTop = 0;
      syncClubScroll();
    }));
  }

  function resolveRoute(hash) {
    if (!hash || hash === '#lobby') {
      return { view: clubView, route: 'lobby', club: homeClub, panel: 'events' };
    }
    const route = hash === '#events' ? `club/${homeClub.id}/events`
      : hash === '#profile/awards' ? 'records' : hash.slice(1);
    const segments = route.split('/');
    const [viewName, clubId, requestedClubPanel = 'events'] = segments;
    if (viewName === 'club' && segments.length <= 3) {
      const panel = requestedClubPanel === 'practice' ? 'cash' : requestedClubPanel;
      const club = clubs.find(({ id }) => id === clubId);
      if (club && Object.hasOwn(clubPanels, panel)) {
        return { view: clubView, route: `club/${clubId}/${panel}`, club, panel };
      }
    }
    if (viewName === 'event' && segments.length <= 3) {
      const item = eventById.get(clubId);
      const requestedPanel = segments[2] ?? 'overview';
      const eventPanel = item?.kind === 'cash' || requestedPanel === 'program' || (requestedPanel === 'players' && !hasEventResults(item)) ? 'overview' : requestedPanel;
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
    if (route === 'settings' || route === 'language') return 'profile';
    if (!route.startsWith('club/')) return route;
    if (route.endsWith('/news')) return 'news';
    return route.endsWith('/info') ? 'lobby' : 'events';
  }

  function updateView() {
    // The notification dialog owns its history entry. Keep the underlying page and draft intact.
    if (activeView && ['#notifications', '#wallet'].includes(location.hash)) return;
    const next = resolveRoute(location.hash) ?? resolveRoute('#lobby');
    const contactClub = showClubShortcuts ? (next.club ?? next.organizer) : null;
    if (next.route === activeRoute) {
      syncServiceChat(contactClub);
      return;
    }
    const nextView = next.view;
    const moveFocus = Boolean(activeView);
    const cash = next.item?.kind === 'cash';
    const switchingEventTabs = next.item && !cash && activeRoute?.split('/')[1] === next.item.id && activeView === eventView;
    const eventTabsPinned = switchingEventTabs && eventView.querySelector('.detail-context').getBoundingClientRect().bottom
      <= main.getBoundingClientRect().top + 1;
    const previousScroll = main.scrollTop;
    if (activeRoute) scrollPositions.set(activeRoute, previousScroll);
    const fromAwards = next.item && activeRoute === 'records';
    if (next.item && (activeView === clubView || fromAwards)) {
      eventParents.set(next.item.id, activeRoute);
    }
    activeView = nextView;
    activeRoute = next.route;

    if (dialog.open) {
      detailTrigger = undefined;
      dialog.close();
    }
    if (registrationDialog.open) {
      registrationTrigger = undefined;
      registrationDialog.close();
    }
    if (profileDialog.open) profileDialog.close();

    if (next.route === 'news') renderNewsFeed();
    if (next.club) renderClub(next.club, next.panel);
    if (next.item) renderEvent(next.item, next.organizer, next.panel);
    views.forEach((view) => {
      view.hidden = view !== nextView;
    });
    headerBrand.hidden = nextView !== clubView;
    headerClubTitle.hidden = nextView === clubView;
    const pageTitles = { lobby: '首頁', news: '新聞推送', records: '記錄', profile: '個人資料', settings: '設定', language: '語言' };
    headerClubTitle.textContent = t(next.item ? (cash ? '現金桌詳情' : '賽事詳情') : next.club?.name ?? pageTitles[next.route] ?? '');
    shareButton.hidden = !next.item;
    renderShortcuts(contactClub);
    syncServiceChat(contactClub);

    const parent = next.item
      ? eventParents.get(next.item.id) ?? `club/${next.item.clubId}/${cash ? 'cash' : pastEventIds.has(next.item.id) ? 'history' : 'events'}`
      : { language: 'settings', settings: 'profile' }[next.route];
    headerBack.hidden = !parent;
    if (parent) {
      headerBack.href = `#${parent}`;
      headerBack.querySelector('span').textContent = t(pageTitles[parent] ?? clubPanels[parent.split('/')[2]]);
    }

    const navView = navigationTab(next.item ? parent : next.route);
    navLinks.forEach((link) => {
      if (link.hash === `#${navView}`) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    sizeClubContent();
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
    } else if (eventTabsPinned) {
      main.scrollTop += eventView.querySelector('.detail-context').getBoundingClientRect().bottom
        - main.getBoundingClientRect().top + 1;
    } else if (switchingEventTabs) {
      main.scrollTop = previousScroll;
    } else {
      main.scrollTop = scrollPositions.get(next.route) ?? 0;
    }
    syncClubScroll();
    if (moveFocus) {
      const heading = nextView.querySelector('h1');
      const focusTarget = prizeRow || (switchingEventTabs ? activeTab
        : main.scrollTop > 0 ? main : heading ?? main);
      focusTarget.focus({ preventScroll: true });
    }
  }

  function showClubMenu(trigger) {
    const { club, panel } = resolveRoute(location.hash) ?? resolveRoute('#lobby');
    detailTrigger = trigger;
    dialogContent.innerHTML = `
      <h2 class="dialog-heading" id="dialog-title" tabindex="-1">${localized(club.name)}</h2>
      ${[['cash', 'cash-table'], ['history', 'history'], ['info', 'location']].map(([key, glyph]) =>
        `<a class="club-menu-link" data-route href="#club/${escapeHtml(club.id)}/${key}"${key === panel ? ' aria-current="page"' : ''}>
          ${icon(glyph)}${localized(clubPanels[key])}${icon(key === panel ? 'check' : 'chevron')}
        </a>`).join('')}`;
    dialog.showModal();
    document.getElementById('dialog-title').focus({ preventScroll: true });
  }

  function shareEvent(trigger = shareButton) {
    const current = resolveRoute(location.hash);
    if (!current?.item) return;
    const url = new URL(location.href);
    url.hash = `event/${current.item.id}`;
    const actions = [['copy', '複製連結', 'copy-link'], ['share', '分享連結', 'share'], ['calendar', '加入行事曆', 'calendar']];
    const apps = [['Messenger', 'message'], ['Telegram', 'paper-plane'], ['Instagram', 'camera']];
    detailTrigger = trigger;
    dialog.classList.add('event-share-dialog');
    dialogContent.innerHTML = `
      <h2 class="sr-only" id="dialog-title" tabindex="-1">${localized('分享活動')}</h2>
      <div class="share-actions">
        ${actions.map(([action, label, symbol]) => `<button class="share-action" type="button" data-share-action="${action}"
          ${action === 'calendar' && !eventStartInstant(current.item) ? 'disabled' : ''}>${icon(symbol)}<span>${localized(label)}</span></button>`).join('')}
      </div>
      <div class="share-shortcuts">
        ${apps.map(([name, symbol]) => `<button class="share-shortcut" type="button" data-share-action="share">${icon(symbol)}<span>${name}</span></button>`).join('')}
      </div>
      <p class="share-feedback" role="status" hidden></p>
      <input class="share-link" type="url" aria-label="${localized('活動連結')}" value="${escapeHtml(url.href)}" readonly hidden>`;
    dialog.showModal();
    document.getElementById('dialog-title').focus({ preventScroll: true });
  }

  function shareFeedback(message) {
    const feedback = dialogContent.querySelector('.share-feedback');
    if (!feedback || !dialog.open) return;
    feedback.hidden = false;
    feedback.textContent = t(message);
  }

  function selectShareLink(input) {
    input.hidden = false;
    input.focus({ preventScroll: true });
    input.select();
  }

  function downloadEventCalendar(item) {
    const start = eventStartInstant(item);
    if (!start) return;
    const stamp = (date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    const calendarText = (value) => value.replaceAll('\\', '\\\\').replace(/\r\n|[\r\n]/g, '\\n')
      .replaceAll(',', '\\,').replaceAll(';', '\\;');
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//River Room//Event Calendar//EN',
      'BEGIN:VEVENT', `UID:${item.id}@river-room.local`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`,
      `SUMMARY:${calendarText(t(item.title))}`];
    if (item.location) lines.push(`LOCATION:${calendarText(t(item.location))}`);
    lines.push('END:VEVENT', 'END:VCALENDAR', '');
    const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' }));
    const file = document.createElement('a');
    file.href = url;
    file.download = `${item.id}.ics`;
    file.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    shareFeedback('行事曆檔案已下載。');
  }

  async function runShareAction(action, trigger) {
    const current = resolveRoute(location.hash);
    const input = dialogContent.querySelector('.share-link');
    if (!current?.item || !input) return;
    if (action === 'calendar') {
      downloadEventCalendar(current.item);
      return;
    }
    if (action === 'share' && navigator.share) {
      try {
        await navigator.share({ title: t(current.item.title), url: input.value });
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }
    if (action === 'copy' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(input.value);
        if (input.isConnected) shareFeedback('連結已複製。');
        return;
      } catch {
        // Allow manual selection if clipboard access is blocked.
      }
    }
    if (!input.isConnected || !dialog.open) return;
    selectShareLink(input);
    let copied = false;
    if (action === 'copy') {
      try {
        copied = document.execCommand?.('copy');
      } catch {
        // The link stays selected for manual copying.
      }
    }
    if (copied) {
      input.hidden = true;
      trigger.focus({ preventScroll: true });
      shareFeedback('連結已複製。');
    } else {
      shareFeedback('選取並複製此連結。');
    }
  }

  function showRegistration(item, club, trigger) {
    registrationTrigger = trigger;
    registrationDialog.dataset.eventId = item.id;
    const address = item.address ?? [item.location].filter(Boolean);
    registrationContent.innerHTML = `<div class="registration-panel">
      <h2 class="sr-only" id="registration-title" tabindex="-1">${localized('預先登記')}</h2>
      <div class="registration-summary">
        <h3>${localized(item.title)}</h3>
        <p>${escapeHtml(formatDate(item.date, { dateStyle: 'long' }))}　${escapeHtml(eventTime(item))}</p>
        ${item.source?.buyin ? `<p>${localized(item.kind === 'cash' ? '買入範圍' : 'Buy-in')}　${moneyText(item.source.buyin)}</p>` : ''}
      </div>
      <p>${localized('請確認你會前往 {club} 參加現場撲克活動。', { club: t(club.name) })}</p>
      ${address.length ? `<div class="registration-venue">
        <p>${address.map((line) => localized(line)).join('<br>')}</p>
        <button class="dialog-button dialog-button--primary" type="button" data-event-directions>${icon('event-directions')}${localized('在地圖開啟')}</button>
      </div>` : ''}
      <p>${localized(item.kind === 'cash' ? '預先登記不保留座位，請到場後向櫃檯報到。' : '請在現場確認你的座位。')}</p>
      <label class="registration-confirmation">
        <input type="checkbox" data-registration-check><span>${localized('勾選以確認場次與買入金額。')}</span>
      </label>
      <div class="registration-actions">
        <button class="section-link" type="button" data-close-registration>${localized('取消')}</button>
        <button class="dialog-button dialog-button--primary" type="button" data-confirm-registration disabled>${localized('確認預先登記')}</button>
      </div>
    </div>`;
    registrationDialog.showModal();
    document.getElementById('registration-title').focus({ preventScroll: true });
  }

  const directionsProviders = ['Apple Maps', 'Google Maps', 'Uber'];

  function showEventDirections(venue, trigger) {
    detailTrigger = trigger;
    dialog.classList.add('event-directions-dialog');
    dialogContent.innerHTML = `
      <h2 class="dialog-heading" id="dialog-title" tabindex="-1">${localized('前往 {venue} 的路線', { venue: t(venue) })}</h2>
      <p class="dialog-meta">${localized('要使用哪個應用程式？')}</p>
      <div class="directions-options" role="group" aria-label="${localized('路線')}">
        ${directionsProviders.map((provider) => `<button type="button" class="direction-option" disabled>${icon('location')}<span>${provider}</span></button>`).join('')}
      </div>
      <button class="section-link" type="button" data-close-dialog>${localized('取消')}</button>`;
    dialog.showModal();
    document.getElementById('dialog-title').focus({ preventScroll: true });
  }

  shareButton.addEventListener('click', () => shareEvent());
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

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !shortcutMenu.hidden) closeShortcutMenu();
  });

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-route], a[data-nav]');
    if (link && !event.defaultPrevented && !(event.button > 0)
      && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      const next = resolveRoute(link.hash);
      if (next) {
        event.preventDefault();
        if (next.route === activeRoute) {
          if (dialog.contains(link)) dialog.close();
          if (link.hasAttribute('data-nav') || link.hash === '#lobby') main.scrollTop = 0;
        } else {
          history.pushState(null, '', link.hash);
          updateView();
        }
        if (link.dataset.featuredArticle) {
          const article = document.getElementById(`story-${link.dataset.featuredArticle}`);
          if (article) {
            article.hidden = false;
            const offset = pinnedHeight(clubDetail.querySelector('.club-control-deck'));
            main.scrollTop += article.getBoundingClientRect().top - main.getBoundingClientRect().top - offset - 8;
            article.focus({ preventScroll: true });
          }
        }
        return;
      }
    }

    const trigger = event.target.closest('button');
    if (!trigger) return;

    if (trigger.hasAttribute('data-club-menu')) {
      showClubMenu(trigger);
      return;
    }

    if (trigger.hasAttribute('data-close-dialog')) {
      dialog.close();
      return;
    }

    if (trigger.hasAttribute('data-feed-filter')) {
      feedFilter = trigger.dataset.feedFilter;
      setPressed(feedContent.querySelectorAll('[data-feed-filter]'), trigger);
      main.scrollTop = 0;
      renderFeedResults();
      return;
    }

    if (trigger.hasAttribute('data-event-directions')) {
      const venue = eventById.get(registrationDialog.dataset.eventId)?.location ?? resolveRoute(location.hash)?.item?.location;
      if (venue) showEventDirections(venue, trigger);
      return;
    }

    if (trigger.dataset.shareAction) {
      runShareAction(trigger.dataset.shareAction, trigger);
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
        eventView.querySelector('#event-reservation-title span').textContent = t('已預先登記');
        eventView.querySelector('.event-reservation-status').textContent = t('已確認預先登記。');
        eventView.querySelector('[data-pre-registration]').hidden = true;
      }
      registrationDialog.close();
      return;
    }

  });

  timezoneInput.addEventListener('change', () => {
    useLocalTimezone = timezoneInput.checked;
    saveState();
  });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener('close', () => {
    dialog.classList.remove('event-directions-dialog', 'event-share-dialog');
    const focusTarget = detailTrigger?.isConnected ? detailTrigger : undefined;
    focusTarget?.focus({ preventScroll: true });
    detailTrigger = undefined;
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
    const target = registrationTrigger?.hidden ? eventView.querySelector('.event-reservation-status') : registrationTrigger;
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

  profileTrigger.addEventListener('click', () => {
    profileForm.reset();
    for (const name of profileFields) profileForm.elements.namedItem(name).value = profile[name];
    setProfileAvatar(profile.avatar);
    showProfileError('');
    profileSave.disabled = false;
    profileDialog.showModal();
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
      profileForm.elements.namedItem('firstName').value = '';
      profileForm.reportValidity();
      return;
    }
    if (storeProfile({ ...values, avatar: profileAvatarDraft })) profileDialog.close();
  });

  profileDialog.querySelector('[data-close-profile]').addEventListener('click', () => profileDialog.close());

  profileDialog.addEventListener('close', () => {
    profileAvatarRequest += 1;
    if (activeRoute === 'profile') profileTrigger.focus({ preventScroll: true });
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

  // Full-screen sheets replace the app header and use the same account balance.
  customElements.define('rr-chip-balance', class extends HTMLElement {
    connectedCallback() {
      this.render();
    }

    render() {
      const balance = window.RiverLedger?.balance(playerId);
      this.classList.toggle('is-long', balance >= 1000000);
      if (!this.firstElementChild) {
        this.innerHTML = `<button type="button" class="wallet-launch" data-wallet-launch aria-haspopup="dialog" aria-controls="player-wallet">
          ${icon('buyin-chip')}<span class="player-balance-copy"><span></span><strong class="rr-amount"></strong></span>
        </button>`;
      }
      const copy = this.querySelector('.player-balance-copy');
      copy.firstElementChild.textContent = t('籌碼餘額');
      copy.lastElementChild.textContent = Number.isFinite(balance) ? balance.toLocaleString(language) : '—';
      if (this.closest('.app-header')) copy.lastElementChild.id = 'player-chip-balance';
    }
  });

  const awards = window.createPlayerAwards({
    tournaments: pastEvents.filter(hasEventResults), eventPanels,
    t, localized, escapeHtml, icon, formatDate,
  });

  function renderLanguage() {
    document.documentElement.lang = language;
    document.title = t(pageTitle);
    staticText.forEach(([element, source]) => {
      element.textContent = language === 'en' && element.dataset.i18nEn ? element.dataset.i18nEn : t(source);
    });
    staticAttrs.forEach(([element, name, source]) => { element.setAttribute(name, t(source)); });
    languageChoices.forEach((choice) => { choice.checked = choice.value === language; });
    languageCurrent.textContent = languages[language];
    languageCurrent.lang = language;
    if (activeRoute === 'language') {
      headerBack.querySelector('span').textContent = t('設定');
      headerClubTitle.textContent = t('語言');
    }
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
    const club = current?.club || current?.organizer;
    if (slot && club) slot.innerHTML = clubCover(club, current.item);
  });
})();
