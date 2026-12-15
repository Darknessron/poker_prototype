(() => {
  const { clubs, cashTables, news, newsCategories } = window.RIVER_RECORDED;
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
  const clubTabs = [
    ['news', '新聞'],
    ['cash', '現金桌'],
    ['events', '賽事'],
    ['history', '歷史'],
    ['info', '俱樂部資訊'],
  ];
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
  const lobbyView = main.querySelector('[data-view="lobby"]');
  const clubView = document.getElementById('club');
  const eventView = document.getElementById('event');
  const clubList = document.getElementById('club-list');
  const clubDetail = document.getElementById('club-detail');
  const regionSelect = document.getElementById('region-select');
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
  const profileStorageKey = `${storageKey}-profile`;

  function loadState(key = storageKey) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? {};
    } catch {
      return {};
    }
  }

  const savedState = loadState();
  const confirmedRegistrations = new Set(Array.isArray(savedState.cashRegistrations) ? savedState.cashRegistrations : []);
  const demoProfile = { firstName: 'Jamie', lastName: 'Chan', displayName: 'Jamie Chan', country: 'HK', visibility: 'public', avatar: '' };
  const demoChipBalance = 12800;
  let profile = { ...demoProfile, ...loadState(profileStorageKey) };
  let profileAvatarDraft = '';
  let profileAvatarRequest = 0;
  // Keep the original tournament and cash subscriptions under their existing storage keys.
  const followedClubs = (ids) => new Set(Array.isArray(ids) ? ids : []);
  const feedPreferences = {
    Announcement: { title: '新聞偏好', following: followedClubs(savedState.newsFollows) },
    Cash: { title: '現金桌偏好', following: followedClubs(savedState.cashFollows) },
    Tournaments: { title: '賽事偏好', following: followedClubs(savedState.follows) },
    Event: { title: '活動偏好', following: followedClubs(savedState.eventFollows) },
  };
  let feedFilter = '';
  let useLocalTimezone = savedState.useLocalTimezone === true;
  let language = Object.hasOwn(languages, savedState.language) ? savedState.language : 'zh-Hant-TW';
  let activeView;
  let activeRoute;
  let detailTrigger;
  let feedFollowQuery = '';
  let feedTouchStart;
  let registrationTrigger;
  let updateSchedulePosition;

  function saveState() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        newsFollows: [...feedPreferences.Announcement.following],
        cashFollows: [...feedPreferences.Cash.following],
        follows: [...feedPreferences.Tournaments.following],
        eventFollows: [...feedPreferences.Event.following],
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
      .map((part, index) => index % 2 ? `<span class="money-value">${escapeHtml(part)}</span>` : escapeHtml(part))
      .join('');
  }

  function icon(name, className = 'icon') {
    return `<svg class="${className}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  }

  function themeIcon(name) {
    return `<span class="theme-icon theme-icon--${name}" aria-hidden="true"></span>`;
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

  function eventCard(event, past = false) {
    const source = event.source ?? {};
    const cash = event.kind === 'cash';
    const amount = cash ? source.blinds : past ? source.pool : source.guarantee ?? source.pool;
    const elapsed = finishedElapsed(source.status);
    const status = elapsed ? `${t('活動已結束')} ${elapsed}` : t(source.status ?? '');
    return `
      <a class="schedule-entry${past ? '' : ' schedule-entry--upcoming'}" data-route href="#event/${escapeHtml(event.id)}">
        <span class="schedule-entry-top">
          <span class="schedule-start">${icon('clock')}<strong>${escapeHtml(eventTime(event))}</strong></span>
          ${!cash && source.buyin ? `<span class="schedule-buyin"><small>${localized('Buy-in')}</small><strong>${moneyText(source.buyin)}</strong></span>` : ''}
          ${status ? `<small class="schedule-status ${eventStatusClass(source.status)}">${escapeHtml(status)}</small>` : ''}
        </span>
        <strong class="schedule-entry-title">${localized(event.title)}</strong>
        ${amount ? `<strong class="schedule-entry-pool">${cash ? `<small>${localized('盲注')}</small> ` : ''}${moneyText(amount)}</strong>` : ''}
        ${(source.players || source.level) ? `<span class="schedule-entry-facts">
          ${source.players ? `<span><small>${localized(cash ? '座位' : '玩家')}</small><strong>${escapeHtml(source.players)}</strong></span>` : ''}
          ${source.level ? `<span><small>${localized('級別')}</small><strong>${localized(source.level)}</strong></span>` : ''}
        </span>` : ''}
        ${source.note ? `<span class="schedule-entry-note">${localized(source.note)}</span>` : ''}
        ${((cash && source.buyin) || source.chips || source.bigBlinds) ? `<span class="schedule-entry-link">
          ${cash ? `<span>${localized('買入範圍')}</span>` : ''}
          ${cash && source.buyin ? `<strong>${moneyText(source.buyin)}</strong>` : ''}
          ${source.chips ? `<span>${escapeHtml(source.chips)}</span>` : ''}
          ${source.bigBlinds ? `<span>${localized(source.bigBlinds)}</span>` : ''}
        </span>` : ''}
        ${!past && event.preRegistration ? `<span class="schedule-entry-reg">${localized(cash && confirmedRegistrations.has(event.id) ? '已預先登記' : '預先登記開放')}</span>` : ''}
        ${source.lateEntry ? `<span class="schedule-entry-cutoff"><small>${localized('延遲入場截止')}</small><strong>${localized(source.lateEntry)}</strong></span>` : ''}
      </a>`;
  }

  function imageUrl(filename) {
    return `assets/${escapeHtml(filename)}`;
  }

  function slideImage(slide) {
    if (!slide) return '';
    if (slide?.image) return imageUrl(slide.image);
    return escapeHtml(slide?.cover || '');
  }

  function clubCover(club, event, scope = 'club') {
    const coverClass = 'club-cover club-cover--' + escapeHtml(club.id) + (event ? ' event-detail-cover' : '');
    const featured = eventById.get(club.featuredEventId);
    const district = t(club.location.split(',')[0]);
    const text = value => typeof value === 'object' && value
      ? value[language === 'zh-Hant-TW' ? 'zh-Hant' : language] || value['zh-Hant'] || value.en || ''
      : t(value || '');
    return RiverSlides.render(club, slide => {
      const guarantee = slide.featured && (!event || event.id === club.featuredEventId) ? featured?.source?.guarantee : '';
      const title = text(slide.coverTitle);
      const meta = text(slide.coverMeta);
      const headline = district && title.startsWith(district) && title !== district
        ? '<span>' + escapeHtml(district) + '</span>' + escapeHtml(title.slice(district.length).trim())
        : escapeHtml(title);
      const caption = title || guarantee || meta;
      return `<div class="${coverClass}${caption ? '' : ' rr-no-caption'}">
        <img class="club-cover-art" src="${slideImage(slide)}" width="1200" height="488" draggable="false" alt="${escapeHtml(text(slide.imageAlt) || title || t(club.name))}">
        ${caption ? `<span class="club-cover-copy">
          ${headline ? `<strong class="club-cover-title">${headline}</strong>` : ''}
          ${guarantee ? `<span class="club-cover-prize">${moneyText(guarantee)}</span>` : ''}
          ${meta ? `<span class="club-cover-meta">${escapeHtml(meta)}</span>` : ''}
        </span>` : ''}
      </div>`;
    }, {lang:language, name:t(club.name), scope:event ? 'event' : scope, player:true});
  }

  function clubNewsLink(club, article, inFeed = false) {
    const thumbnail = article.image?.replace('.webp', '-thumb.webp');
    const category = localized(newsCategories[article.category]);
    const label = inFeed
      ? `<span class="feed-category">${category}</span> · ${localized(club.name)}`
      : article.category === 'Announcement' ? category : `${localized('新聞')} · ${category}`;
    return `<a class="club-news-link" href="#club/${escapeHtml(club.id)}/news" data-route data-featured-article="${escapeHtml(article.id)}">
      ${thumbnail ? `<img class="club-news-thumbnail" width="240" height="180" loading="lazy" src="${imageUrl(thumbnail)}" alt="${localized(article.imageAlt)}">` : themeIcon('feed')}
      <span class="club-row-copy">
        <small class="club-news-label">${label}</small>
        <strong>${localized(article.title)}</strong>
      </span>
      ${icon('chevron', 'icon club-row-chevron')}
    </a>`;
  }

  function previewSchedule(item) {
    if (!item) return '';
    const date = item.date && item.date !== todayDate ? formatDate(item.date, { month: 'short', day: 'numeric' }) : '';
    return [date, eventTime(item)].filter(Boolean).join(' · ');
  }

  function nextCashTable(clubId) {
    return cashTables.filter((table) => table.clubId === clubId && table.date >= todayDate)
      .map((table) => ({ table, start: eventStartInstant(table) }))
      .filter(({ start }) => start)
      .sort((a, b) => a.start - b.start)[0]?.table;
  }

  function clubPreview(club) {
    const href = `#club/${club.id}/news`;
    const article = news.find(({ id }) => id === club.featuredNewsId);
    const event = events.find(({ id }) => id === club.featuredEventId);
    const cashTable = nextCashTable(club.id);
    const eventSchedule = previewSchedule(event);
    const cashSchedule = previewSchedule(cashTable);
    return `<article class="club-preview" aria-labelledby="${escapeHtml(club.id)}-preview-name">
      ${clubCover(club, null, 'lobby')}
      <a class="club-preview-link" href="${href}" data-route aria-labelledby="${club.id}-preview-name">
        <div class="club-preview-heading">
          <div>
            <h2 class="club-name" id="${club.id}-preview-name">${localized(club.name)}</h2>
            <p class="club-location">${icon('location')}${localized(club.location)}</p>
          </div>
          <span class="club-open" aria-hidden="true">${icon('chevron')}</span>
        </div>
      </a>
      <div class="club-preview-body">
        ${article ? clubNewsLink(club, article) : ''}
        <section class="club-quick-links" aria-label="${localized('賽事與現金桌')}">
            ${event ? `<a class="club-preview-event" href="#event/${escapeHtml(event.id)}" data-route>
              ${themeIcon('trophy')}
              <span class="club-row-copy">
                <small class="club-preview-category">${localized('賽事')}</small>
                <strong>${localized(event.title)}</strong>
                ${eventSchedule ? `<small class="club-preview-time">${escapeHtml(eventSchedule)}</small>` : ''}
                ${event.source?.guarantee ? `<small class="club-preview-guarantee">${moneyText(event.source.guarantee)}</small>` : ''}
              </span>
            </a>` : ''}
            <a class="club-preview-practice" href="#club/${club.id}/cash" data-route>
              ${themeIcon('spade')}
              <span class="club-row-copy">
                ${cashTable ? `<small class="club-preview-category">${localized('現金桌')}</small>
                  <strong>${localized(cashTable.title)}</strong>
                  ${cashSchedule ? `<small class="club-preview-time">${escapeHtml(cashSchedule)}</small>` : ''}` : `<strong>${localized('現金桌場次')}</strong>`}
              </span>
            </a>
        </section>
      </div>
    </article>`;
  }

  function renderClubList() {
    const region = regionSelect.value;
    clubList.innerHTML = clubs
      .filter((club) => !region || club.city === region)
      .map(clubPreview)
      .join('');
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
    const articles = news.filter(({ category, clubId }) =>
      (!feedFilter || category === feedFilter) && feedPreferences[category]?.following.has(clubId)
    ).sort((a, b) => b.date.localeCompare(a.date));
    if (articles.length) {
      results.innerHTML = `<div class="feed-news-list">${articles.map((article) => {
        const club = clubs.find(({ id }) => id === article.clubId);
        return clubNewsLink(club, article, true);
      }).join('')}</div>`;
      return;
    }

    const isFollowing = clubs.some(({ id }) => feedFilter ? feedPreferences[feedFilter].following.has(id) : followsClub(id));
    results.innerHTML = `<div class="feed-empty">
      ${isFollowing ? `<p>${localized('目前沒有新的推送')}</p>` : `
        <button type="button" class="feed-empty-action" data-open-feed-preferences="${feedFilter}" aria-haspopup="dialog">
          ${themeIcon('feed')}<strong>${feedFilter ? localized('追蹤{category}', { category: t(newsCategories[feedFilter]) }) : localized('開始追蹤俱樂部')}</strong>
        </button>
        ${feedFilter ? '' : `<p>${localized('選擇俱樂部，分別追蹤新聞、現金桌、賽事或活動。')}</p>`}`}
    </div>`;
  }

  function renderFeedClubs(kind, query) {
    const term = normalizeSearch(query);
    const selectedPreferences = Object.entries(feedPreferences).filter(([key]) => !kind || key === kind);
    const matches = clubs.filter((club) => !term || Object.keys(languages).some((locale) =>
      [club.name, club.location].some((value) => normalizeSearch(translate(value, locale)).includes(term))));
    dialogContent.querySelector('.feed-clubs').innerHTML = matches.length ? matches.map((club) => `
      <article class="feed-club">
        <div class="feed-club-heading"><h3>${localized(club.name)}</h3><p>${localized(club.location)}</p></div>
        <div class="feed-club-options">
          ${club.slides.length ? `<img src="${slideImage(club.slides[0])}" class="feed-club-art" alt="" width="1200" height="488" loading="lazy">` : '<span class="feed-club-art"></span>'}
          ${selectedPreferences.map(([key, preference]) => `<label class="feed-subscription">
            <span>${localized(newsCategories[key])}</span>
            <input type="checkbox" role="switch" data-feed-follow-kind="${key}" data-feed-follow-club="${escapeHtml(club.id)}"
              aria-label="${localized('{club}的{category}通知', { club: t(club.name), category: t(newsCategories[key]) })}"
              ${preference.following.has(club.id) ? 'checked' : ''}>
          </label>`).join('')}
        </div>
      </article>`).join('') : `<p class="empty-state" role="status">${localized('沒有符合條件的俱樂部。')}</p>`;
  }

  function renderFeedFollow(kind) {
    const title = feedPreferences[kind]?.title ?? '選擇要追蹤的俱樂部';
    const close = `<button type="button" class="feed-follow-control" data-close-dialog aria-label="${localized('關閉')}">${icon('close')}</button>`;
    dialogContent.innerHTML = `<div class="feed-follow-deck">
      <header class="feed-follow-header">
        ${kind ? `<button type="button" class="feed-follow-control" data-feed-follow-back aria-label="${localized('返回')}">${icon('back')}</button>` : close}
        <h2 id="dialog-title" tabindex="-1">${localized(title)}</h2>
        ${kind ? close : ''}
        <rr-chip-balance class="player-balance"></rr-chip-balance>
        <rr-inbox-trigger></rr-inbox-trigger>
      </header>
      ${kind ? '' : `<label class="feed-follow-search">
        ${icon('search')}<span class="sr-only">${localized('搜尋俱樂部名稱或地點')}</span>
        <input type="search" placeholder="${localized('搜尋俱樂部名稱或地點')}" autocomplete="off">
      </label>`}
    </div>
    ${kind ? '' : `<div class="feed-preference-options">
      ${Object.entries(feedPreferences).map(([key, preference]) => `<button type="button" data-feed-preference="${key}">
        <span>${localized(preference.title)}</span>${icon('chevron')}
      </button>`).join('')}
    </div>`}
    <div class="feed-clubs"></div>`;
    const search = dialogContent.querySelector('.feed-follow-search input');
    if (search) {
      search.value = feedFollowQuery;
      search.addEventListener('input', () => {
        feedFollowQuery = search.value;
        renderFeedClubs(kind, feedFollowQuery);
      });
    }
    renderFeedClubs(kind, kind ? '' : feedFollowQuery);
    dialog.scrollTop = 0;
    if (dialog.open) document.getElementById('dialog-title').focus({ preventScroll: true });
  }

  function showFeedFollow(trigger) {
    detailTrigger = trigger;
    feedFollowQuery = '';
    dialog.classList.add('feed-follow-dialog');
    renderFeedFollow(trigger.dataset.openFeedPreferences);
    dialog.showModal();
    document.getElementById('dialog-title').focus({ preventScroll: true });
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
    const dayHeading = (date) => formatDate(date, { dateStyle: 'full' });
    const weekday = (item) => formatDate(item.date, { weekday: 'short' });
    const searchLabel = cash ? '搜尋現金桌' : '搜尋活動';
    toolbar.innerHTML = `<label class="schedule-search">
      ${icon('search')}
      <span class="sr-only">${localized(searchLabel)}</span>
      <input type="search" placeholder="${localized(searchLabel)}" autocomplete="off">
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
      const threshold = main.getBoundingClientRect().top + deck.offsetHeight + 1;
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
          <strong>${dateLabel(item)} <span>${weekday(item)}</span></strong>
          ${amount ? `<small>${moneyText(amount)}</small>` : ''}
        </button>`;
      }).join('');
      rail.scrollLeft = 0;
      list.innerHTML = dates.size ? [...dates].map(([date, dayItems]) => {
        const day = escapeHtml(date);
        const today = date === todayDate;
        return `<section class="schedule-day" id="schedule-day-${day}" data-schedule-day="${day}" aria-labelledby="schedule-title-${day}">
          <h3 class="schedule-day-title" id="schedule-title-${day}">
            <span class="schedule-day-date${today ? ' schedule-day-date--today' : ''}">
              ${today ? '<span aria-hidden="true">★</span>' : icon('calendar')}
              <time datetime="${day}">${today ? escapeHtml(todayLabel) : dayHeading(date)}</time>
            </span>
          </h3>
          ${dayItems.map((entry) => eventCard(entry, past)).join('')}
        </section>`;
      }).join('') : `<p class="empty-state" role="status">${localized(cash ? '沒有符合條件的現金桌。' : '沒有符合條件的活動。')}</p>`;
      groups = [...list.querySelectorAll('[data-schedule-day]')];
      if (!clubView.hidden) updateActiveDate();
    };

    rail.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-date]');
      if (!button) return;
      const date = button.dataset.date;
      const group = groups.find((item) => item.dataset.scheduleDay === date);
      const distance = group.getBoundingClientRect().top - main.getBoundingClientRect().top - deck.offsetHeight;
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
    updateSchedulePosition = updateActiveDate;
    render();
  }

  function followsClub(clubId) {
    return Object.values(feedPreferences).some(({ following }) => following.has(clubId));
  }

  function followLabel(club) {
    return t(followsClub(club.id) ? '已追蹤' : '追蹤');
  }

  function followAriaLabel(club) {
    return t(followsClub(club.id) ? '已追蹤{club}' : '追蹤{club}', { club: t(club.name) });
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

  function sizeClubContent() {
    if (activeView === eventView) {
      const tabsHeight = eventView.querySelector('.event-detail-deck')?.offsetHeight ?? 0;
      eventView.style.setProperty('--event-content-height', `${Math.max(0, main.clientHeight - tabsHeight)}px`);
      return;
    }
    if (activeView !== clubView) return;
    const deckHeight = clubDetail.querySelector('.club-control-deck').offsetHeight;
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
      <div data-club-cover>${clubCover(club)}</div>
      <div class="club-detail-heading">
        <div>
          <h1 id="club-title" tabindex="-1">${localized(club.name)}</h1>
          <p class="club-location">${icon('location')}${localized(club.location)}</p>
        </div>
        <button class="club-follow" type="button" data-follow-club="${escapeHtml(club.id)}" aria-label="${escapeHtml(followAriaLabel(club))}"
          aria-pressed="${followsClub(club.id)}">${escapeHtml(followLabel(club))}</button>
      </div>
      <div class="club-control-deck">
        <nav class="club-tabs" aria-label="${localized('俱樂部導覽')}">
          ${clubTabs.map(([id, label]) => `<a href="#club/${club.id}/${id}" data-route
            ${id === panel ? 'aria-current="page"' : ''}>${localized(label)}</a>`).join('')}
        </nav>
        ${collection ? '<div id="club-schedule" class="schedule-toolbar"></div>' : ''}
        ${panel === 'news' ? `<div class="club-tabs club-news-filters" role="group" aria-label="${localized('俱樂部新聞分類')}">
          ${[['', '全部'], ...Object.entries(newsCategories)].map(([value, label], index) => `<button type="button"
            data-club-news-filter="${value}" aria-controls="club-panel"
            aria-pressed="${index === 0}">${localized(label)}</button>`).join('')}
        </div>` : ''}
      </div>
      <div class="club-content">
        ${announcement ? clubNewsLink(club, announcement) : ''}
        <section class="schedule-summary">
          <div id="club-panel" class="${panel === 'news' ? 'club-articles' : 'schedule-rows'}"></div>
        </section>
      </div>`;
    const list = document.getElementById('club-panel');
    if (collection) {
      const clubEvents = collection.filter(({ clubId }) => clubId === club.id);
      setupSchedule(document.getElementById('club-schedule'), list, clubEvents, panel);
    } else if (panel === 'news') {
      setupClubNews(list, clubNews);
    } else if (club.address?.length) {
      list.innerHTML = `<section class="recorded-address event-detail-section"><h2>${localized('地址')}</h2>
        ${club.address.map((line) => `<p>${localized(line)}</p>`).join('')}
        <button type="button" class="event-detail-drill" data-event-directions><strong>${localized('路線')}</strong>${icon('chevron')}</button>
      </section>`;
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
      paymentMethods: template?.paymentMethods ?? 'CASH, Transfer',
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
        ['付款方式', buyins.paymentMethods, 'buyin-payment'],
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

  function bindParticipantControls(eventId) {
    const search = eventView.querySelector('.participant-search input');
    if (!search) return;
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
    return `<dl class="event-main-stats">${rows.map(([label, value, symbol]) => `
      <div class="event-main-row">
        <dt class="event-main-label">${icon(symbol)}<span>${localized(label)}</span></dt>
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

  function eventMainStatus(item, past) {
    const source = item.source ?? {};
    if (past && source.status !== 'Event cancelled') {
      const relativeTime = finishedElapsed(source.status);
      return `<p class="event-status--finished">${localized('活動已結束')}${relativeTime ? ` <strong>${escapeHtml(relativeTime)}</strong>` : ''}</p>`;
    }

    const instant = (source.startLabel || item.kind === 'cash') && eventStartInstant(item);
    const start = instant ? new Intl.DateTimeFormat(language, {
      dateStyle: 'full',
      timeStyle: 'short',
      timeZone: useLocalTimezone ? undefined : venueTimeZone,
    }).format(instant) : t(source.startLabel ?? '');
    if (!start && !source.status) return '';
    return `<div>
      ${start ? `<p class="event-main-start">${escapeHtml(start)}</p>` : ''}
      ${source.status ? `<strong class="${eventStatusClass(source.status)}">${localized(source.status)}</strong>` : ''}
    </div>`;
  }

  function renderEventMain(item, path, past) {
    const source = item.source ?? {};
    const cash = item.kind === 'cash';
    const registered = confirmedRegistrations.has(item.id);
    const status = eventMainStatus(item, past);
    const counts = hasEventResults(item) ? eventPanels.playerCounts(item) : null;
    const players = counts
      ? `<a class="event-main-row event-main-players" href="${path}/players" data-route>
        <span class="event-main-label">${icon('event-enter')}<span>${localized('參賽玩家')}</span></span>
        <span class="event-main-value">${counts.active} / ${counts.total}${icon('chevron')}</span>
      </a>` : '';
    const stats = eventMainFacts(cash ? [
      ['盲注', source.blinds, 'buyin-chip'],
      ['買入範圍', source.buyin, 'buyin-payment'],
      ['座位', source.players, 'event-enter'],
    ] : [
      ['獎池', source.pool, 'buyin-payment'],
      ['平均籌碼', source.averageStack, 'event-stack'],
      ['籌碼總量', source.totalChips, 'buyin-chip'],
    ]);
    const [street = item.location, ...addressArea] = item.address ?? [];
    const area = addressArea.length ? addressArea : [source.city, source.country].filter(Boolean);

    return `<div class="event-main${cash ? ' event-main--cash' : ''}">
      ${!past && item.preRegistration ? `
        <section class="event-main-section event-reservation" aria-labelledby="event-reservation-title">
          <div class="event-main-heading event-reservation-heading">
            <h2 id="event-reservation-title">${icon('registration')}<span>${localized(cash && registered ? '已預先登記' : '預先登記開放')}</span></h2>
            <button type="button" class="site-share" data-event-share aria-label="${localized('分享活動')}">${icon('share')}</button>
          </div>
          <div class="event-main-copy event-reservation-copy">
            <p class="event-reservation-status" tabindex="-1" role="status">${localized(registered ? '已確認預先登記。' : cash ? '預先登記不保留座位，請到場後向櫃檯報到。' : '尚未登記此活動。')}</p>
            <button type="button" class="dialog-button dialog-button--primary" data-pre-registration${registered ? ' hidden' : ''}>${localized(cash ? '預先登記' : '連結帳號並預先登記，顯示你的頭像與暱稱')}</button>
          </div>
        </section>` : ''}
      ${status || source.lateEntry || players || stats ? `<section class="event-main-section event-main-summary">
        ${status ? `<div class="event-main-status">${icon('clock')}${status}</div>` : ''}
        ${source.lateEntry ? `<div class="event-main-late">${icon('hourglass')}<div>
          <small>${localized('延遲入場截止')}</small><strong>${localized(source.lateEntry)}</strong>
        </div></div>` : ''}
        ${players}${stats}
      </section>` : ''}
      ${source.prizeGuarantee ? `<section class="event-main-section" aria-labelledby="event-guarantees-title">
        <h2 class="event-main-heading" id="event-guarantees-title">${localized('保證資訊')}</h2>
        ${eventMainFacts([
          ['保證獎池', source.prizeGuarantee, 'buyin-payment'],
          ['保證差額', !past && source.overlay, 'buyin-payment'],
        ])}
      </section>` : ''}
      ${item.location ? `<section class="event-main-section" aria-labelledby="event-location-title">
        <h2 class="event-main-heading" id="event-location-title">${localized('活動地點')}</h2>
        ${eventMainFacts([['名稱', item.location, 'location']])}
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
    const showResults = hasEventResults(item);
    const path = `#event/${escapeHtml(item.id)}`;
    const myPlace = isProfileRoute(eventParents.get(item.id)) ? awards.placeFor(item.id) : undefined;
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
        content = renderEventMain(item, path, past);
    }

    eventView.innerHTML = `<div data-club-cover>${clubCover(club, item)}</div>
      <div class="detail-context">
        <p class="club-location">${localized(club.name)}</p>
        <h1 class="event-detail-title" id="event-title" tabindex="-1">${localized(item.title)}</h1>
        ${item.source?.note ? `<p>${localized(item.source.note)}</p>` : ''}
      </div>
      ${item.kind === 'cash' ? '' : `<div class="club-control-deck event-detail-deck">
        <nav class="event-detail-tabs club-tabs${showResults ? '' : ' event-detail-tabs--upcoming'}" aria-label="${localized('活動詳情導覽')}">
          ${eventTabs.filter(([id]) => showResults || id !== 'players').map(([id, label]) => `<a data-route href="${path}${id === 'overview' ? '' : `/${id}`}"
            ${id === panel ? 'aria-current="page"' : ''}>${localized(label)}</a>`).join('')}
        </nav>
        ${panel === 'players' ? eventPanels.playerSearch(panelOptions) : ''}
      </div>`}
      <div class="event-detail-content">${content}</div>`;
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
    const route = hash.slice(1);
    const segments = route.split('/');
    const [viewName, clubId, requestedClubPanel = 'events'] = segments;
    if (viewName === 'club' && segments.length <= 3) {
      const panel = requestedClubPanel === 'practice' ? 'cash' : requestedClubPanel;
      const club = clubs.find(({ id }) => id === clubId);
      if (club && clubTabs.some(([id]) => id === panel)) {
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
    const tabs = eventView.querySelector('.event-detail-deck').offsetHeight;
    const available = main.clientHeight - tabs;
    const title = eventView.querySelector('#standings-title').getBoundingClientRect();
    const prize = row.getBoundingClientRect();
    // Keep the payout heading below the sticky tabs when it fits with the player's rank.
    const target = prize.bottom - title.top + 16 <= available
      ? title.top - 8
      : prize.top - (available - prize.height) / 2;
    main.scrollTop += target - main.getBoundingClientRect().top - tabs;
  }

  function isProfileRoute(route) {
    return route === 'profile' || route === 'profile/awards';
  }

  function updateView() {
    // The notification dialog owns its history entry. Keep the underlying page and draft intact.
    if (location.hash === '#notifications' && activeView) return;
    const next = resolveRoute(location.hash) ?? { view: lobbyView, route: 'lobby' };
    const contactClub = showClubShortcuts ? (next.club ?? next.organizer) : null;
    if (next.route === activeRoute) {
      syncServiceChat(contactClub);
      return;
    }
    const nextView = next.view;
    const moveFocus = Boolean(activeView);
    const switchingClubTabs = next.club && activeRoute?.startsWith(`club/${next.club.id}/`);
    const keepClubHeaderPinned = switchingClubTabs && isClubHeaderPinned();
    const cash = next.item?.kind === 'cash';
    const switchingEventTabs = next.item && !cash && activeRoute?.split('/')[1] === next.item.id && activeView === eventView;
    const eventTabsPinned = switchingEventTabs && eventView.querySelector('.detail-context').getBoundingClientRect().bottom
      <= main.getBoundingClientRect().top + 1;
    const previousScroll = main.scrollTop;
    if (activeRoute) scrollPositions.set(activeRoute, previousScroll);
    const fromAwards = next.item && isProfileRoute(activeRoute);
    if (next.item && (activeView === clubView || activeView === lobbyView || fromAwards)) {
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

    if (next.route === 'lobby') renderClubList();
    if (next.route === 'news') renderNewsFeed();
    if (next.club) renderClub(next.club, next.panel);
    if (next.item) renderEvent(next.item, next.organizer, next.panel);
    views.forEach((view) => {
      view.hidden = view !== nextView;
    });
    headerBrand.hidden = nextView !== lobbyView;
    headerClubTitle.hidden = nextView === lobbyView;
    const pageTitles = { news: '新聞推送', profile: '個人資料', 'profile/awards': '錦標賽獲獎紀錄', settings: '設定', language: '語言' };
    headerClubTitle.textContent = t(next.item ? (cash ? '現金桌詳情' : '活動詳情') : next.club?.name ?? pageTitles[next.route] ?? '');
    shareButton.hidden = !next.item;
    renderShortcuts(contactClub);
    syncServiceChat(contactClub);

    const parent = cash ? `club/${next.item.clubId}/cash` : next.item
      ? eventParents.get(next.item.id) ?? `club/${next.item.clubId}/${pastEventIds.has(next.item.id) ? 'history' : 'events'}`
      : next.club ? 'lobby' : next.route === 'profile/awards' ? 'profile' : 'settings';
    headerBack.hidden = !next.club && !next.item && !['language', 'profile/awards'].includes(next.route);
    headerBack.href = `#${parent}`;
    const backLabels = { lobby: '探索', settings: '設定', news: '動態', profile: '個人資料', 'profile/awards': '錦標賽獲獎紀錄' };
    const backLabel = cash ? '現金桌' : backLabels[parent] ?? (parent.endsWith('/history') ? '歷史' : '活動');
    headerBack.querySelector('span').textContent = t(backLabel);

    const navView = isProfileRoute(next.route) || (next.item && isProfileRoute(parent))
      ? 'profile' : next.item ? 'lobby' : headerBack.hidden ? next.route : parent;
    navLinks.forEach((link) => {
      if (link.hash === `#${navView}`) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    sizeClubContent();
    const prizeRow = fromAwards && eventView.querySelector('.aw-mine');
    if (prizeRow) {
      scrollToAward(prizeRow);
    } else if (keepClubHeaderPinned) {
      pinClubHeader();
    } else if (eventTabsPinned) {
      main.scrollTop += eventView.querySelector('.detail-context').getBoundingClientRect().bottom
        - main.getBoundingClientRect().top + 1;
    } else if (switchingEventTabs) {
      main.scrollTop = previousScroll;
    } else {
      main.scrollTop = switchingClubTabs ? previousScroll : scrollPositions.get(next.route) ?? 0;
    }
    syncClubScroll();
    if (moveFocus) {
      const heading = nextView.querySelector('h1');
      const focusTarget = prizeRow || (switchingClubTabs
        ? clubDetail.querySelector('.club-tabs [aria-current="page"]')
        : switchingEventTabs ? eventView.querySelector('.event-detail-tabs [aria-current="page"]')
        : main.scrollTop > 0 ? main : heading ?? main);
      focusTarget.focus({ preventScroll: true });
    }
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
        // Fall back to selection for previews served on the local network.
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
    const address = item.address ?? [item.location].filter(Boolean);
    registrationContent.innerHTML = `<div class="registration-panel">
      <h2 class="sr-only" id="registration-title" tabindex="-1">${localized('預先登記')}</h2>
      <span class="registration-mark">${icon('playing-cards')}</span>
      <p>${localized(item.kind === 'cash' ? '請確認你會前往 {club} 參加「{session}」。' : '請確認你會前往 {club} 參加現場撲克活動。', { club: t(club.name), session: t(item.title) })}</p>
      ${address.length ? `<div class="registration-venue">
        <p>${address.map((line) => localized(line)).join('<br>')}</p>
        <button class="dialog-button dialog-button--primary" type="button" data-event-directions>${icon('event-directions')}${localized('在地圖開啟')}</button>
      </div>` : ''}
      <p>${localized(item.kind === 'cash' ? '預先登記不保留座位，請到場後向櫃檯報到。' : '請在現場確認你的座位。')}</p>
      <label class="registration-confirmation">
        <input type="checkbox" data-registration-check><span>${localized('我已了解，並要繼續預先登記。')}</span>
      </label>
      <div class="registration-actions">
        <button class="section-link" type="button" data-close-registration>${localized('取消')}</button>
        <button class="dialog-button dialog-button--primary" type="button" data-confirm-registration disabled>${localized('繼續')}</button>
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
          if (link.hasAttribute('data-nav')) main.scrollTop = 0;
        } else {
          history.pushState(null, '', link.hash);
          updateView();
        }
        if (link.dataset.featuredArticle) {
          const article = document.getElementById(`story-${link.dataset.featuredArticle}`);
          if (article) {
            article.hidden = false;
            const offset = clubDetail.querySelector('.club-control-deck').offsetHeight;
            main.scrollTop += article.getBoundingClientRect().top - main.getBoundingClientRect().top - offset - 8;
            article.focus({ preventScroll: true });
          }
        }
        return;
      }
    }

    const trigger = event.target.closest('button');
    if (!trigger) return;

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

    if (trigger.hasAttribute('data-open-feed-preferences')) {
      showFeedFollow(trigger);
      return;
    }

    if (trigger.hasAttribute('data-feed-follow-back') || trigger.dataset.feedPreference) {
      renderFeedFollow(trigger.dataset.feedPreference);
      return;
    }

    if (trigger.hasAttribute('data-event-directions')) {
      const current = resolveRoute(location.hash);
      const venue = current?.item?.location ?? current?.club?.address?.[0];
      if (venue) showEventDirections(venue, trigger);
      return;
    }

    if (trigger.hasAttribute('data-event-share')) {
      shareEvent(trigger);
      return;
    }

    if (trigger.dataset.shareAction) {
      runShareAction(trigger.dataset.shareAction, trigger);
      return;
    }

    if (trigger.hasAttribute('data-pre-registration')) {
      const current = resolveRoute(location.hash);
      if (current?.item?.preRegistration) showRegistration(current.item, current.organizer, trigger);
      return;
    }

    if (trigger.hasAttribute('data-close-registration')) {
      registrationDialog.close();
      return;
    }

    if (trigger.hasAttribute('data-confirm-registration')) {
      const current = resolveRoute(location.hash);
      if (!current?.item?.preRegistration || !registrationContent.querySelector('[data-registration-check]')?.checked) return;
      confirmedRegistrations.add(current.item.id);
      if (current.item.kind === 'cash') {
        saveState();
        eventView.querySelector('#event-reservation-title span').textContent = t('已預先登記');
      }
      eventView.querySelector('.event-reservation-status').textContent = t('已確認預先登記。');
      eventView.querySelector('[data-pre-registration]').hidden = true;
      registrationDialog.close();
      return;
    }

    if (trigger.dataset.followClub) {
      const club = clubs.find(({ id }) => id === trigger.dataset.followClub);
      if (!club) return;
      const subscribe = !followsClub(club.id);
      for (const { following } of Object.values(feedPreferences)) {
        if (subscribe) following.add(club.id);
        else following.delete(club.id);
      }
      saveState();
      trigger.setAttribute('aria-pressed', String(subscribe));
      trigger.setAttribute('aria-label', followAriaLabel(club));
      trigger.textContent = followLabel(club);
      return;
    }

  });

  dialogContent.addEventListener('change', (event) => {
    const { feedFollowKind, feedFollowClub } = event.target.dataset;
    if (!feedFollowClub || !feedPreferences[feedFollowKind]) return;
    const { following } = feedPreferences[feedFollowKind];
    if (event.target.checked) following.add(feedFollowClub);
    else following.delete(feedFollowClub);
    saveState();
  });

  timezoneInput.addEventListener('change', () => {
    useLocalTimezone = timezoneInput.checked;
    saveState();
    renderClubList();
  });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener('close', () => {
    const closingFeedSettings = dialog.classList.contains('feed-follow-dialog');
    dialog.classList.remove('event-directions-dialog', 'event-share-dialog', 'feed-follow-dialog');
    if (closingFeedSettings && activeRoute === 'news') renderNewsFeed();
    const focusTarget = detailTrigger?.isConnected ? detailTrigger
      : closingFeedSettings && activeRoute === 'news'
        ? feedContent.querySelector('.feed-empty-action, [data-feed-filter][aria-pressed="true"]') : undefined;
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
    const target = registrationTrigger?.hidden ? eventView.querySelector('.event-reservation-status') : registrationTrigger;
    target?.focus({ preventScroll: true });
    registrationTrigger = undefined;
  });

  function renderPlayerProfile() {
    const fullName = [profile.firstName, profile.lastName].filter(Boolean).join(' ');
    const displayName = profile.displayName || fullName;
    document.getElementById('player-display-name').textContent = displayName;
    document.getElementById('player-full-name').textContent = fullName;
    document.getElementById('player-email').textContent = profileForm.querySelector('[type="email"]').value;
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
      context.fillStyle = '#17243a';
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
      this.classList.toggle('is-long', demoChipBalance >= 1000000);
      this.innerHTML = `${themeIcon('points')}<span class="player-balance-copy">
        <span>${localized('籌碼餘額')}</span>
        <strong>${demoChipBalance.toLocaleString(language)}</strong>
      </span>`;
      if (this.closest('.app-header')) this.querySelector('strong').id = 'player-chip-balance';
    }
  });

  const awards = window.createPlayerAwards({
    tournaments: pastEvents.filter(hasEventResults), clubs, eventPanels,
    t, localized, escapeHtml, icon, formatDate,
  });

  function renderLanguage() {
    document.documentElement.lang = language;
    document.title = t(pageTitle);
    staticText.forEach(([element, source]) => { element.textContent = t(source); });
    staticAttrs.forEach(([element, name, source]) => { element.setAttribute(name, t(source)); });
    languageChoices.forEach((choice) => { choice.checked = choice.value === language; });
    languageCurrent.textContent = languages[language];
    languageCurrent.lang = language;
    if (activeRoute === 'language') {
      headerBack.querySelector('span').textContent = t('設定');
      headerClubTitle.textContent = t('語言');
    }
    document.querySelectorAll('rr-chip-balance').forEach(balance => balance.render());
    for (const option of regionSelect.options) {
      const count = clubs.filter(({ city }) => city === option.value).length;
      option.textContent = `${t(option.value)} (${count})`;
    }

    renderClubList();
    renderNewsFeed();
    renderPlayerProfile();
    awards.render();
  }

  languageChoices.forEach((choice) => choice.addEventListener('change', () => {
    language = choice.value;
    saveState();
    renderLanguage();
  }));

  regionSelect.replaceChildren(...[...new Set(clubs.map(({ city }) => city))].map((city) => new Option(city, city)));
  timezoneInput.checked = useLocalTimezone;
  regionSelect.addEventListener('change', renderClubList);
  renderLanguage();
  updateView();
  RiverSlides.watch(clubs, () => {
    renderClubList();
    const current = resolveRoute(location.hash);
    const slot = activeView.querySelector('[data-club-cover]');
    const club = current?.club || current?.organizer;
    if (slot && club) slot.innerHTML = clubCover(club, current.item);
  });
})();
