(() => {
  // Dialogs can return focus to the opener after a tap or mouse click.
  const markPointerFocus = () => document.body.setAttribute('data-pointer-focus', '');
  for (const type of ['pointerdown', 'touchstart', 'mousedown']) {
    document.addEventListener(type, markPointerFocus, {capture: true, passive: true});
  }
  document.addEventListener('keydown', () => document.body.removeAttribute('data-pointer-focus'), true);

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
  const scheduleTabs = [['cash', '積分桌'], ['events', '賽事'], ['history', '歷史']];
  const eventTabs = [
    ['overview', '資訊'],
    ['players', '玩家'],
    ['participation', '參賽設定'],
    ['standings', '獎項'],
    ['format', '盲注'],
  ];
  const eventById = new Map([...tournaments, ...cashTables].map((event) => [event.id, event]));
  const pastEventIds = new Set(pastEvents.map(({ id }) => id));
  const storageKey = 'river-room-prototype-red-room';
  const frame = document.querySelector('.app-frame');
  const brand = frame.querySelector('.brand');
  const headerTitle = frame.querySelector('.page-title');
  const main = document.getElementById('app-main');
  const entryBar = frame.querySelector('.event-entry-bar');
  const tabBar = frame.querySelector('.tab-bar');
  const views = [...main.querySelectorAll('.app-view')];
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
  const timezoneInputs = document.querySelectorAll('[data-timezone-setting]');
  const registrationDialog = document.getElementById('registration-dialog');
  const registrationContent = document.getElementById('registration-content');
  const profileDialog = document.getElementById('profile-dialog');
  const profileForm = document.getElementById('profile-form');
  const profileTrigger = document.querySelector('#profile [data-open-profile]');
  const profileAvatarPreview = document.getElementById('profile-avatar-preview');
  const profileError = document.getElementById('profile-error');
  const profileSave = frame.querySelector('.profile-save');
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
  const { avatars, avatarId, source: avatarSource } = window.RiverAvatars;
  const demoProfile = { firstName: givenName, lastName: lastNames.join(' '), displayName: playerName, country: 'HK', visibility: 'public', avatar: avatarId(playerId) };
  let profile = { ...demoProfile, ...loadState(profileStorageKey) };
  let profileAvatarDraft = '';
  let feedFilter = '';
  let useLocalTimezone = savedState.useLocalTimezone === true;
  let language = Object.hasOwn(languages, savedState.language) ? savedState.language : 'zh-Hant-TW';
  let activeView;
  let activeRoute;

  let feedTouchStart;
  let registrationTrigger;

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

  // Point values are stored as text in the demo, including blinds, ranges and guarantees.
  const pointValue = /^([\d,.]+(?: ?[\/–] ?[\d,.]+)?) pts( GTD)?$/;
  function translate(source, locale) {
    const points = pointValue.exec(source);
    if (points && locale !== 'en') {
      const prefix = points[2] ? translate('GTD', locale) + ' ' : '';
      return prefix + points[1] + ' ' + translate('積分', locale);
    }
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

  const numericDate = date => escapeHtml(date.replaceAll('-', '/'));

  function instantDate(instant, timeZone) {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone, year:'numeric', month:'2-digit', day:'2-digit',
    }).formatToParts(instant);
    const {year, month, day} = Object.fromEntries(parts.map(part => [part.type, part.value]));
    return `${year}/${month}/${day}`;
  }

  function clockTime(instant, timeZone) {
    return new Intl.DateTimeFormat(language, {
      hour:'2-digit', minute:'2-digit', hourCycle:'h23', timeZone,
    }).format(instant);
  }

  window.RiverTimestamp = function (instant) {
    const timeZone = useLocalTimezone ? undefined : 'Asia/Hong_Kong';
    return `${instantDate(instant, timeZone)} · ${clockTime(instant, timeZone)}`;
  };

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
    return instant ? clockTime(instant) : item.time ?? '';
  }

  function eventDate(item) {
    const instant = useLocalTimezone && eventStartInstant(item);
    return instant ? instantDate(instant) : numericDate(item.date);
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

  function detailValue(value) {
    const text = localized(value);
    return pointValue.test(value) ? '<span class="points-value rr-amount">' + text + '</span>' : text;
  }

  // Only mark amounts in escaped article and event copy, leaving dates and chip counts alone.
  function copyWithPoints(source) {
    return localized(source).replace(/\d[\d,]*(?:\s*[/–]\s*\d[\d,]*)?\s*(?:pts(?: GTD)?\b|points?\b|積分|积分)/gi,
      '<span class="inline-points">$&</span>');
  }

  function icon(name, className = 'icon') {
    return `<svg class="${className}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  }

  function eventFigure(item, past) {
    const source = item.source ?? {};
    if (item.kind === 'cash') return { label: '盲注', value: source.blinds };
    const guarantee = !past && (source.guarantee || (/\sGTD$/i.test(source.pool) && source.pool));
    return guarantee
      ? { label: '保證獎池', value: guarantee.replace(/\s+GTD$/i, '') }
      : { label: '獎池', value: source.pool };
  }

  function registrationState(item) {
    if (item.source?.status === 'Event cancelled') return 'cancelled';
    if (pastEventIds.has(item.id)) return 'ended';
    const [taken, capacity] = String(item.source?.players ?? '').split('/').map(Number);
    if ((capacity > 0 && taken >= capacity) || item.registrationStatus === 'full') return 'full';
    if (item.registrationStatus === 'closed') return 'closed';
    return item.preRegistration ? 'open' : 'unavailable';
  }

  function registrationOpen(item) {
    return !!item && registrationState(item) === 'open';
  }

  function registrationButton(event) {
    return `<button type="button" class="schedule-entry-reg dialog-button dialog-button--primary" data-register-event="${escapeHtml(event.id)}" aria-haspopup="dialog" aria-label="${localized('預先登記')} · ${sessionName(event)}">${localized('預先登記')}</button>`;
  }

  function sessionName(item) {
    return escapeHtml(t(item.title)
      .replace(/^(?:Cheung Sha Wan |長沙灣|长沙湾)/i, '')
      .replace(/\s*[（(](?:已取消|Cancelled)[）)]$/i, '').trim());
  }

  function availableSeats(item) {
    const [occupied, capacity] = String(item.source?.players ?? '').split('/').map(Number);
    if (!capacity) return item.source?.players || '';
    return occupied >= capacity ? t('滿桌') : t('剩 {n} 席', {n: capacity - occupied});
  }

  function registrationControl(item, state) {
    const registered = confirmedRegistrations.has(item.id) && !['cancelled', 'ended'].includes(state);
    const labels = {cancelled:'已取消', ended:'已結束', full:'已額滿', closed:'預約已截止', unavailable:'未開放預約'};
    const label = registered ? '已預先登記' : labels[state];
    return `<div class="entry-action">
      <span class="schedule-registration-status" role="status" tabindex="-1">${label ? localized(label) : ''}</span>
      ${label ? '' : registrationButton(item)}
    </div>`;
  }

  function eventCard(item, past = false) {
    const source = item.source ?? {};
    const cash = item.kind === 'cash';
    const cancelled = source.status === 'Event cancelled';
    const figure = eventFigure(item, past);
    const count = past && eventPanels.playerCounts(item)?.total;
    const state = registrationState(item);
    const open = state === 'open';
    const link = `#event/${escapeHtml(item.id)}${past && !cancelled ? '/standings' : ''}`;
    const glyph = cancelled ? 'close' : past ? 'trophy' : cash ? 'cash-table' : open ? 'clock' : 'hourglass';
    const badge = cash ? figure.value?.replace(' / ', '/') : source.buyin;
    let summary = figure.value ? `${localized(figure.label)} ${detailValue(figure.value)}` : '';
    if (cancelled) {
      summary = '';
    } else if (past) {
      const players = count ? localized('{n} 人參賽', {n: count}) : localized('活動已結束');
      summary = [players, summary].filter(Boolean).join(' · ');
    } else if (cash) {
      summary = source.buyin ? `${localized('入桌積分範圍')} ${detailValue(source.buyin)}` : '';
    }
    return `<article class="schedule-entry${past || cancelled ? ' history-entry' : ''}" data-registration-state="${state}">
      <a class="schedule-entry-main" data-route href="${link}">
        <span class="vellum-icon">${icon(glyph)}</span>
        <span class="schedule-description">
          <strong class="schedule-entry-title">${cash ? localized(source.note || item.title) : sessionName(item)}</strong>
          <time>${escapeHtml(eventTime(item))}</time>
          ${cash && state !== 'full' ? `<strong class="available-seats">${escapeHtml(availableSeats(item))}</strong>` : ''}
        </span>
        ${badge ? `<span class="schedule-badge"><span class="sr-only">${localized(cash ? figure.label : '參賽積分')} </span>${detailValue(badge)}</span>` : ''}
      </a>
      <div class="schedule-entry-footer">
        <span>${summary}</span>
        ${registrationControl(item, state)}
      </div>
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
    function text(value) {
      const caption = typeof value === 'object' && value
        ? value[language === 'zh-Hant-TW' ? 'zh-Hant' : language] || value['zh-Hant'] || value.en || ''
        : t(value || '');
      // Older IndexedDB covers may still carry these stock captions. Leave custom text untouched.
      if (/^HK\$10 \/ HK\$20$/.test(caption)) return t('10 / 20 pts');
      if (/^(Cheung Sha Wan Cash Tables|長沙灣現金桌|长沙湾现金桌)$/.test(caption)) return t('Cheung Sha Wan Points Tables');
      if (/^(長沙灣神秘賞金賽|长沙湾神秘赏金赛)$/.test(caption)) return t('Cheung Sha Wan Mystery Bounty');
      if (/^(週日神秘賞金賽|周日神秘赏金赛)$/.test(caption)) return caption.replace('賞金', '獎勵').replace('赏金', '奖励');
      return caption;
    }
    const captions = RiverSlides.items(club).some(slide =>
      text(slide.coverTitle) || text(slide.coverMeta) || (slide.featured && featured?.source?.guarantee));
    return RiverSlides.render(club, slide => {
      const guarantee = slide.featured && (!event || event.id === club.featuredEventId) ? featured?.source?.guarantee : '';
      const meta = text(slide.coverMeta);
      const title = text(slide.coverTitle) || (captions && !meta && !guarantee ? t(club.name) : '');
      const headline = escapeHtml(title);
      const caption = title || guarantee || meta;
      const builtIn = caption && slide.image && !slide.cover;
      if (builtIn) {
        const category = slide.href?.endsWith('/cash') ? '積分桌' : slide.href?.startsWith('#event/') ? '賽事' : '';
        return `<div class="${coverClass} vellum-card home-feature">
          <img class="feature-background" src="${slideImage(slide)}" alt="" draggable="false">
          <div class="feature-header">
            <span class="feature-brand">River Room</span>
            ${meta ? `<span class="feature-meta">${escapeHtml(meta)}</span>` : ''}
          </div>
          <div class="feature-details">
            <span class="feature-name">
              ${category ? `<small>${localized(category)}</small>` : ''}
              <strong>${headline}</strong>
            </span>
            ${guarantee ? `<span class="feature-prize">${detailValue(guarantee)}</span>` : ''}
          </div>
        </div>`;
      }
      return `<div class="${coverClass}${caption ? ' vellum-card' : ' rr-no-caption'}">
        <img class="club-cover-art" src="${slideImage(slide)}" width="1200" height="488" draggable="false" alt="${escapeHtml(text(slide.imageAlt) || title || t(club.name))}">
        ${caption ? `<span class="club-cover-copy">
          ${headline ? `<strong class="club-cover-title">${headline}</strong>` : ''}
          ${guarantee ? `<span class="club-cover-prize">${detailValue(guarantee)}</span>` : ''}
          ${meta ? `<span class="club-cover-meta">${escapeHtml(meta)}</span>` : ''}
        </span>` : ''}
      </div>`;
    }, {lang:language, name:t(club.name), scope:'club'});
  }

  const categoryNames = { Announcement: '公告', Cash: '積分桌', Tournaments: '賽事', Event: '活動' };
  const compactCategories = { Announcement: 'Club', Cash: 'Tables', Tournaments: 'Events', Event: 'Social' };
  let feedQuery = '';


  function clubNewsLink(article, home = false) {
    const thumbnail = !home && article.image?.replace('.webp', '-thumb.webp');
    const category = home ? '新聞' : categoryNames[article.category];
    return `<a class="club-news-link" href="#story/${escapeHtml(article.id)}" data-route>
      ${thumbnail ? `<img class="club-news-thumbnail" width="240" height="180" loading="lazy" src="${imageUrl(thumbnail)}" alt="">` : home ? icon('news', 'icon theme-icon') : ''}
      <span class="club-row-copy">
        <strong>${localized(article.title)}</strong>
        <small class="club-news-label">
          <span class="feed-category">${localized(category)}</span>
          <time datetime="${escapeHtml(article.date)}">${numericDate(article.date)}</time>
        </small>
      </span>
    </a>`;
  }

  const filterDialog = document.getElementById('filters');
  const pageBack = frame.querySelector('.page-back');
  const appliedFilters = new Map();
  const newsTabs = [['', '全部'], ...Object.entries(categoryNames)];

  const calendar = document.getElementById('news-calendar');
  const grid = calendar.querySelector('.calendar-grid');
  const latestNewsDate = news.map(article => article.date).sort().pop() || todayDate;
  let newsRange = null;
  let calendarRange, applyRange;
  let rangeStart = '';
  let month;

  function dateKey(date) {
    return date.toISOString().slice(0, 10);
  }

  function rangeLabel([start, end] = newsRange) {
    return start === end ? numericDate(start) : numericDate(start) + ' – ' + numericDate(end);
  }

  function drawCalendar(focusDate) {
    const first = dateKey(month);
    calendar.querySelector('.calendar-month').textContent = numericDate(first).slice(0, 7);
    calendar.querySelector('.calendar-hint').textContent = rangeStart
      ? t('{date} 起，請選擇結束日期', {date:numericDate(rangeStart)})
      : calendarRange ? rangeLabel(calendarRange) : t('請選擇開始日期');
    const cells = [];
    for (let day = 0; day < 7; day++) {
      const label = formatDate(dateKey(new Date(Date.UTC(2026, 0, 4 + day))), {weekday:'narrow'});
      cells.push(`<span aria-hidden="true">${escapeHtml(label)}</span>`);
    }
    const cursor = new Date(month);
    while (cursor.getUTCMonth() === month.getUTCMonth()) {
      const date = dateKey(cursor);
      const edge = rangeStart ? date === rangeStart : calendarRange?.includes(date);
      const inside = !rangeStart && calendarRange && date > calendarRange[0] && date < calendarRange[1];
      const label = formatDate(date, {dateStyle:'full'});
      cells.push(`<button type="button" data-day="${date}" class="${edge ? 'range-edge' : inside ? 'range-middle' : ''}"
        aria-label="${escapeHtml(label)}" aria-pressed="${Boolean(edge || inside)}" tabindex="${date === (focusDate || first) ? 0 : -1}">
        ${cursor.getUTCDate()}</button>`);
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    grid.innerHTML = cells.join('');
    grid.querySelector('button').style.gridColumnStart = month.getUTCDay() + 1;
    calendar.querySelector('[data-calendar-clear]').disabled = !calendarRange && !rangeStart;
    if (focusDate && calendar.open) grid.querySelector('[tabindex="0"]').focus();
  }

  function openCalendar() {
    openDateRange(newsRange, latestNewsDate, setNewsRange);
  }

  function openDateRange(range, initialDate, onSelect) {
    calendarRange = range;
    applyRange = onSelect;
    rangeStart = '';
    const date = range?.[0] || initialDate || todayDate;
    month = new Date(date + 'T00:00:00Z');
    month.setUTCDate(1);
    drawCalendar(date);
    calendar.showModal();
    grid.querySelector('[tabindex="0"]').focus();
  }

  function setNewsRange(range) {
    newsRange = range;
    renderFeedResults();
    main.scrollTop = 0;
    sizeClubContent();
    feedContent.querySelector('[data-tool="calendar"]').focus({preventScroll:true});
  }

  calendar.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) {
      const box = calendar.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) calendar.close();
      return;
    }
    const {day, month:offset} = button.dataset;
    if (day) {
      if (rangeStart) {
        calendar.close();
        applyRange([rangeStart, day].sort());
      }
      else { rangeStart = day; drawCalendar(day); }
    } else if (offset) {
      month.setUTCMonth(month.getUTCMonth() + Number(offset));
      drawCalendar();
    } else {
      calendar.close();
      if (button.hasAttribute('data-calendar-clear')) applyRange(null);
    }
  });
  grid.addEventListener('keydown', event => {
    const shift = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-7, ArrowDown:7}[event.key];
    if (!shift || !event.target.dataset.day) return;
    event.preventDefault();
    const next = new Date(event.target.dataset.day + 'T00:00:00Z');
    next.setUTCDate(next.getUTCDate() + shift);
    month = new Date(next);
    month.setUTCDate(1);
    drawCalendar(dateKey(next));
  });

  function filterCount(route) {
    return Object.values(appliedFilters.get(route) ?? {}).flat().length;
  }

  function updateFilterBadge(toolbar, route) {
    const count = filterCount(route);
    const badge = toolbar.querySelector('.filter-count');
    badge.textContent = count;
    badge.hidden = !count;
    badge.parentElement.setAttribute('aria-label', t('篩選') + (count ? ' (' + count + ')' : ''));
  }

  function setupSearchTools(toolbar, searchLabel, route, query) {
    const action = route === 'news'
      ? `<button type="button" class="tool-open" data-tool="calendar" aria-haspopup="dialog" aria-controls="news-calendar" aria-label="${localized('選擇日期區間')}">${icon('calendar')}</button>`
      : `<button type="button" class="tool-open" data-tool="filters" aria-haspopup="dialog" aria-controls="filters">
          ${icon('filter')}<span class="filter-count" aria-hidden="true"></span></button>`;
    toolbar.innerHTML = `<label class="schedule-search">
        ${icon('search')}<input type="search" placeholder="${localized(searchLabel)}" aria-label="${localized(searchLabel)}" autocomplete="off">
      </label>
      ${action}`;
    if (route !== 'news') updateFilterBadge(toolbar, route);
    const search = toolbar.querySelector('input');
    search.value = query;
    toolbar.querySelector('button').onclick = route === 'news' ? openCalendar : () => {
      openFilters(resolveRoute('#' + route), () => {
        updateFilterBadge(toolbar, route);
        search.dispatchEvent(new Event('input'));
      });
    };
    return search;
  }

  function filterValue(item, key) {
    const source = item.source ?? {};
    switch (key) {
      case 'date': return item.date;
      case 'size': return source.players?.split('/')[1]?.trim();
      case 'space': {
        const [taken, total] = (source.players ?? '').split('/').map(Number);
        return taken < total ? 'available' : 'full';
      }
      case 'status': return source.status === 'Event cancelled' ? 'cancelled' : 'ended';
      case 'registration': return registrationOpen(item) ? 'open' : '';
      default: return source[key];
    }
  }

  function matchesFilters(item, route) {
    const filters = appliedFilters.get(route);
    return !filters || Object.entries(filters).every(([key, values]) => values.includes(filterValue(item, key)));
  }

  filterDialog.querySelector('.modal-close').onclick = () => filterDialog.close();
  filterDialog.addEventListener('click', event => {
    if (event.target === filterDialog) filterDialog.close();
  });

  function openPlayerPage() {
    return frame.querySelector('.player-page[open]:not(.profile-dialog)') ?? frame.querySelector('.profile-dialog[open]');
  }

  function returnFromPage() {
    const page = openPlayerPage();
    if (page) {
      if (page.dispatchEvent(new Event('cancel', {cancelable:true}))) page.close();
      if (!page.open) updateHeader();
    }
  }
  pageBack.onclick = returnFromPage;

  function openFilters(source, refresh) {
    let panel = source.panel;
    const drafts = new Map();
    const route = () => 'club/' + source.club.id + '/' + panel;
    const form = filterDialog.querySelector('form');
    form.innerHTML = `
        <fieldset><legend>${localized('尋找類型')}</legend>
          <div class="schedule-tabs">${scheduleTabs.map(([key, label]) =>
            `<button type="button" data-panel="${key}">${language === 'en' && key === 'events' ? 'Events' : localized(label)}</button>`
          ).join('')}</div>
        </fieldset>
        <div class="filter-groups"></div>`;
    const groups = form.querySelector('.filter-groups');
    const buttons = [...form.querySelectorAll('[data-panel]')];
    function draw() {
      setPressed(buttons, buttons.find(button => button.dataset.panel === panel));
      const selected = drafts.get(route()) ?? appliedFilters.get(route()) ?? {};
      const items = {cash:cashTables, events, history:pastEvents}[panel].filter(item => item.clubId === source.club.id);
      const values = key => [...new Set(items.map(item => filterValue(item, key)).filter(Boolean))];
      function group(key, title, options, checks = false) {
        if (!options.length) return '';
        return `<fieldset><legend>${localized(title)}</legend>
          <div class="${checks ? 'filter-checks' : 'filter-pills'}">${options.map(([value, label]) =>
            `<label><input type="checkbox" name="${key}" value="${escapeHtml(value)}" ${selected[key]?.includes(value) ? 'checked' : ''}>
              <span>${escapeHtml(label)}</span></label>`).join('')}</div></fieldset>`;
      }
      const rows = [];
      if (panel === 'cash') {
        rows.push(group('note', '遊戲類型', values('note').map(v => [v, v === 'No-Limit Hold’em' ? 'NLH' : t(v)])));
        const size = group('size', '牌桌人數', values('size').map(v => [v, t('{n} 人桌', {n:v})]), true);
        const space = group('space', '可用座位', values('space').map(v => [v, t(v === 'available' ? '尚有空位' : '滿桌')]), true);
        rows.push(`<div class="filter-table-options">${size}${space}</div>`);
        rows.push(group('blinds', '盲注', values('blinds').map(v => [v, t(v).replaceAll(' / ', '/')])));
      } else {
        rows.push(group('buyin', '參賽積分', values('buyin').sort((a,b) => a.localeCompare(b, 'en', {numeric:true})).map(v => [v,t(v)])));
        rows.push(panel === 'history'
          ? group('status', '場次狀態', [['ended', t('已結束')], ['cancelled', t('已取消')]], true)
          : group('registration', '場次狀態', [['open', t('開放預先登記')]], true));
      }
      const dates = values('date').sort();
      if (panel === 'history') dates.reverse();
      rows.push(group('date', '日期', dates.map(v => [v, numericDate(v)]), true));
      groups.innerHTML = rows.join('');
    }
    function read() {
      const data = new FormData(form);
      return Object.fromEntries([...new Set(data.keys())].map(key => [key, data.getAll(key)]));
    }
    buttons.forEach(button => button.onclick = () => {
      drafts.set(route(), read());
      panel = button.dataset.panel;
      draw();
    });
    filterDialog.querySelector('[data-reset-filters]').onclick = () => {
      drafts.set(route(), {});
      draw();
    };
    form.onsubmit = event => {
      event.preventDefault();
      appliedFilters.set(route(), read());
      scrollPositions.delete(route());
      filterDialog.close();
      if (route() === activeRoute) refresh();
      else {
        history.replaceState(null, '', '#' + route());
        updateView();
      }
    };
    draw();
    filterDialog.showModal();
    form.scrollTop = 0;
  }

  function renderNewsFeed() {
    feedContent.innerHTML = `<div class="club-control-deck schedule-controls feed-tools">
      <div class="search-tools"></div>
      <div class="schedule-tabs feed-filters" role="group" aria-label="${localized('新聞分類')}">
        ${newsTabs.map(([key, label]) =>
          `<button type="button" data-feed-filter="${key}" aria-pressed="${feedFilter === key}" aria-controls="feed-results">${language === 'en' && key ? compactCategories[key] : localized(label)}</button>`
        ).join('')}
      </div>
    </div><div class="news-range" hidden></div><div id="feed-results"></div>`;
    const search = setupSearchTools(feedContent.querySelector('.search-tools'), '搜尋新聞', 'news', feedQuery);
    search.oninput = () => {
      feedQuery = search.value;
      renderFeedResults();
      main.scrollTop = 0;
    };
    renderFeedResults();
  }

  function renderFeedResults() {
    const results = document.getElementById('feed-results');
    const term = normalizeSearch(feedQuery);
    const range = feedContent.querySelector('.news-range');
    range.hidden = !newsRange;
    if (newsRange) {
      range.innerHTML = `<button type="button" aria-label="${localized('清除日期')} · ${escapeHtml(rangeLabel())}">${escapeHtml(rangeLabel())}${icon('close')}</button>`;
      range.querySelector('button').onclick = () => setNewsRange(null);
    }
    const articles = news.filter(article => (!newsRange || (article.date >= newsRange[0] && article.date <= newsRange[1])) && (!feedFilter || article.category === feedFilter) &&
      (!term || normalizeSearch([t(article.title), ...(article.body ?? []).map(line => t(line))].join(' ')).includes(term)))
      .sort((a, b) => b.date.localeCompare(a.date));
    results.innerHTML = articles.length
      ? `<div class="feed-news-list">${articles.map(article => clubNewsLink(article)).join('')}</div>`
      : `<div class="feed-empty"><p>${localized(term || newsRange ? '沒有符合條件的新聞' : '目前沒有新的推送')}</p>
        <button class="section-link" type="button" data-reset-feed>${localized('清除條件')}</button></div>`;
    results.querySelector('[data-reset-feed]')?.addEventListener('click', () => {
      feedFilter = feedQuery = '';
      newsRange = null;
      renderNewsFeed();
      feedContent.querySelector('input').focus();
    });
  }

  function setupSchedule(toolbar, list, items, panel) {
    const route = activeRoute;
    const past = panel === 'history';
    const cash = panel === 'cash';
    list.classList.toggle('schedule-rows--events', panel === 'events');
    const orderedItems = [...items].sort((a, b) =>
      (past ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)) || (a.time ?? '').localeCompare(b.time ?? ''));
    const dateLabel = (item) => formatDate(item.date, { month: language === 'en' ? 'short' : 'numeric', day: 'numeric' });
    const dayHeading = date => formatDate(date, {month:language === 'en' ? 'short' : 'numeric', day:'numeric', weekday:'short'});
    const searchLabel = cash ? '搜尋積分桌' : past ? '搜尋歷史賽事' : '搜尋賽事';
    const search = setupSearchTools(toolbar, searchLabel, route, scheduleQueries.get(route) ?? '');
    const searchText = new Map(orderedItems.map((item) => {
      const location = clubs.find(({ id }) => id === item.clubId)?.location ?? '';
      const translations = Object.keys(languages).flatMap((locale) => [translate(item.title, locale), translate(location, locale)]);
      const terms = [numericDate(item.date), dateLabel(item), dayHeading(item.date), `${Number(item.month)}/${Number(item.day)}`, ...translations];
      if (cash) {
        const { blinds = '', note = '' } = item.source ?? {};
        terms.push(blinds, t(blinds), blinds.replace(/\s/g, ''), ...Object.keys(languages).map((locale) => translate(note, locale)));
      }
      return [item.id, normalizeSearch(terms.join(' '))];
    }));
    const render = () => {
      const query = normalizeSearch(search.value);
      const todayLabel = t('今天');
      const matchesToday = normalizeSearch(todayLabel).includes(query);
      const dates = new Map();
      orderedItems.filter(item => matchesFilters(item, route) && (searchText.get(item.id).includes(query) || (matchesToday && item.date === todayDate))).forEach((item) => {
        if (!dates.has(item.date)) dates.set(item.date, []);
        dates.get(item.date).push(item);
      });

      list.innerHTML = dates.size ? [...dates].map(([date, dayItems]) => {
        const day = escapeHtml(date);
        const today = date === todayDate;
        return `<section class="schedule-day" id="schedule-day-${day}" data-schedule-day="${day}" aria-labelledby="schedule-title-${day}">
          <h3 class="schedule-day-title" id="schedule-title-${day}">
            <span class="schedule-day-date${today ? ' schedule-day-date--today' : ''}">
              ${icon('calendar')}
              <time datetime="${day}">${numericDate(date)}</time>
            </span>
          </h3>
          ${dayItems.map((entry) => eventCard(entry, past)).join('')}
        </section>`;
      }).join('') : `<p class="empty-state" role="status">${localized(cash ? '沒有符合條件的積分桌。' : '沒有符合條件的賽事。')}
        <button type="button" class="search-reset" data-clear-search>${localized('清除條件')}</button></p>`;
    };
    search.addEventListener('input', () => {
      scheduleQueries.set(route, search.value);
      render();
      sizeClubContent();
      main.scrollTop = 0;
    });
    list.onclick = event => {
      if (event.target.closest('[data-clear-search]')) {
        appliedFilters.delete(route);
        updateFilterBadge(toolbar, route);
        clearSearch(search);
      }
    };
    render();
  }

  function pinnedHeight(deck) {
    return deck && !deck.classList.contains('scroll-with-content') ? deck.offsetHeight : 0;
  }

  function visibleMainHeight() {
    return main.clientHeight - parseFloat(getComputedStyle(main).paddingBottom);
  }

  function sizeClubContent() {
    // A tall sticky toolbar can cover the list in landscape or at large text sizes.
    const deck = activeView?.querySelector('.club-control-deck');
    const available = visibleMainHeight();
    if (deck) deck.classList.toggle('scroll-with-content', deck.offsetHeight * 2 > available);
    if (activeView !== clubView) return;
    const deckHeight = pinnedHeight(deck);
    clubView.style.setProperty('--club-deck-height', `${deckHeight}px`);
    clubView.style.setProperty('--club-content-height', `${Math.max(0, available - deckHeight)}px`);
  }

  function renderHome(club, latestNews) {
    const today = events.filter(item => item.clubId === club.id && item.date === todayDate)
      .sort((a, b) => a.time.localeCompare(b.time));
    clubDetail.innerHTML = `<div class="home-club">
      <h1 id="club-title" class="home-title" tabindex="-1">${localized(club.name)}</h1>
      <div data-club-cover>${clubCover(club)}</div>
      <div class="home-highlights">
        <a class="home-venue" href="#club/${escapeHtml(club.id)}/info" data-route>
          <small>${icon('location')}${localized('場地')}</small>
          <strong>${localized(club.location)}</strong>
        </a>
        <section class="home-news" aria-label="${localized('新聞')}">
          ${latestNews ? clubNewsLink(latestNews, true) : `<p>${localized('目前沒有新的推送')}</p>`}
        </section>
      </div>
      <section class="home-events" aria-labelledby="today-title">
        <div class="home-section-heading">
          <h2 id="today-title">${localized('今天賽事')}</h2>
          <a class="section-text-link" data-route href="#events">${localized('全部賽事')}</a>
        </div>
        ${today.length ? today.map(item => eventCard(item)).join('') : `<p class="empty-state">${localized('今天沒有賽事')}</p>`}
      </section>
    </div>`;
  }

  function renderClub(club, panel) {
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
        <div class="search-tools" id="club-schedule"></div>
        <nav class="schedule-tabs" aria-label="${localized('賽程分類')}">
          ${scheduleTabs.map(([key,label]) => `<a data-route href="#club/${escapeHtml(club.id)}/${key}"
            ${key === panel ? 'aria-current="page"' : ''}>${language === 'en' && key === 'events' ? 'Events' : localized(label)}</a>`).join('')}
        </nav>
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
      ${article.date ? `<time class="club-article-meta" datetime="${escapeHtml(article.date)}">${numericDate(article.date)}</time>` : ''}
      ${article.image ? `<div class="news-poster news-poster--${escapeHtml(article.clubId)}">
        <img class="club-article-image" src="${imageUrl(article.image)}" alt="${localized(article.imageAlt)}" width="352" height="264" loading="lazy">
        ${article.poster ? `<div class="news-poster-copy" aria-hidden="true">
          <span>${localized(article.poster[0])}</span>
          <strong${pointValue.test(article.poster[1]) ? ' class="poster-points"' : ''}>${localized(article.poster[1])}</strong>
          <span>${localized(article.poster[2])}</span>
        </div>` : ''}
      </div>` : ''}
      <div class="club-article-copy">
        ${article.bodyHeading ? `<strong>${localized(article.bodyHeading)}</strong>` : ''}
        ${(article.body ?? []).map((paragraph) => `<p>${copyWithPoints(paragraph)}</p>`).join('')}
        ${article.details?.length ? eventFactList(article.details) : ''}
      </div>
      ${related.map(item => `<a class="story-session" data-route href="#event/${escapeHtml(item.id)}">
        <time>${escapeHtml(eventTime(item))}</time>${sessionName(item)}${icon('chevron')}
      </a>`).join('')}
      ${article.category === 'Cash' ? `<a class="story-session" data-route href="#club/${escapeHtml(article.clubId)}/cash">${localized('積分桌場次')}${icon('chevron')}</a>` : ''}
    </article>`;
  }

  function eventFactList(facts) {
    return `<dl>
      ${facts.map(([label, value]) => `<div class="event-detail-row"><dt>${localized(label)}</dt><dd>${detailValue(value)}</dd></div>`).join('')}
    </dl>`;
  }

  function buyinsFacts(className, facts) {
    return `<dl class="${className}">${facts.map(([label, value, symbol, note]) => `
      <div class="buyins-row">
        <dt class="buyins-label">${symbol ? icon(symbol) : ''}<span>${localized(label)}${note ? `<small>${localized(note)}</small>` : ''}</span></dt>
        <dd class="buyins-value">${detailValue(value)}</dd>
      </div>`).join('')}</dl>`;
  }

  function demoBuyins(item, past) {
    const source = item.source ?? {};
    const template = events.find((event) => event.clubId === item.clubId && event.buyins)?.buyins;
    const recordedCost = source.buyin?.match(/\d[\d,]*(?:\.\d+)?/);
    const cost = Number(recordedCost?.[0].replaceAll(',', '') ?? 150);
    const fee = Math.round(cost * 20) / 100;
    const total = past ? source.players?.split('/').at(-1)?.trim() : undefined;
    const { formatPoints } = eventPanels;
    return {
      reentries: template?.reentries ?? 1,
      chips: source.chips ?? template?.chips ?? '30K',
      cost: formatPoints(cost),
      prizePool: formatPoints(cost - fee),
      fee: formatPoints(fee),
      total,
      ...eventPanels.entryWindow(item),
    };
  }

  function renderBuyins(buyins) {
    return `<section class="buyins-card" aria-labelledby="event-buyins-title">
      <h2 class="sr-only" id="event-buyins-title">${localized('參賽設定')}</h2>
      ${buyinsFacts('buyins-meta', [
        ['起始籌碼', buyins.chips, 'buyin-chip'],
        ['重新入場上限', buyins.reentries, 'buyin-reentry'],
      ])}
      <section class="buyins-entry" aria-labelledby="event-buyins-entry">
        <h3 class="sr-only" id="event-buyins-entry">${localized(buyins.reentries ? '入場與重新入場' : '入場')}</h3>
        ${buyins.prizePool && buyins.fee ? `<details class="buyins-cost">
          <summary>
            <span class="buyins-label">${icon('buyin-chip')}${localized('參賽積分')}</span>
            <span class="buyins-value">${detailValue(buyins.cost)}${icon('chevron')}</span>
          </summary>
          ${buyinsFacts('buyins-breakdown', [
            ['計入獎池的積分', buyins.prizePool],
            ['服務積分', buyins.fee],
          ])}
        </details>` : buyinsFacts('buyins-stack', [['參賽積分', buyins.cost, 'buyin-chip']])}
        ${buyins.total != null ? buyinsFacts('buyins-count', [['總入場次數', buyins.total, 'buyin-chip']]) : ''}
      </section>
    </section>
    <section class="buyins-card">
        ${buyinsFacts('buyins-window', [
          ['開放時間', t('開賽前（{blinds}）', { blinds: buyins.openingBlinds })],
          ['截止時間', t(buyins.closingAfterBreak ? '第 {level} 級後休息（{blinds}）' : '第 {level} 級（{blinds}）', {
            level: buyins.closingLevel, blinds: buyins.closingBlinds,
          })],
        ])}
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
      rank: Number(row.dataset.rank),
      country: row.dataset.country,
    }));
    const countryOrder = new Intl.Collator(language);
    const compare = {
      rank: (a,b) => a.rank - b.rank,
      country: (a, b) => countryOrder.compare(a.country, b.country) || a.rank - b.rank,
    };

    function sortPlayers() {
      participantSorts.set(eventId, sort.value);
      list.append(...participants.sort(compare[sort.value]).map(({ row }) => row));
    }
    sort.value = participantSorts.get(eventId) ?? 'rank';
    const picker = sort.closest('.roster-picker');
    function updateSort() {
      picker.querySelector('[data-choice-label]').textContent = sort.selectedOptions[0].text;
      picker.querySelectorAll('.picker-options button').forEach(choice => {
        choice.setAttribute('aria-pressed', String(choice.value === sort.value));
      });
      sortPlayers();
    }
    bindPicker(picker, value => {
      sort.value = value;
      updateSort();
    });
    updateSort();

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
        <dd class="event-main-value">${detailValue(value)}</dd>
      </div>`).join('')}</dl>`;
  }

  function moreInfo(label, body) {
    const symbol = {'場地資訊':'location', '活動資訊':'news', '活動規則':'filter-book'}[label];
    return `<details class="event-main-section event-more"><summary>${symbol ? icon(symbol) : ''}${localized(label)}${icon('chevron')}</summary>${body}</details>`;
  }

  function eventCopy(label, paragraphs) {
    if (!paragraphs?.length) return '';
    const lines = Array.isArray(paragraphs) ? paragraphs : [paragraphs];
    return moreInfo(label, `<div class="event-main-copy">${lines.map(line => `<p>${copyWithPoints(line)}</p>`).join('')}</div>`);
  }

  function eventFeature(item, past, panel) {
    const { label, value } = eventFigure(item, past);
    const cancelled = item.source?.status === 'Event cancelled';
    const secondary = item.kind === 'cash' ? ['可用座位', availableSeats(item)] : ['參賽積分', item.source?.buyin];
    const trophy = item.kind !== 'cash';
    const amounts = panel === 'overview' && !cancelled
      ? [[label, value?.replace(/\s+GTD$/i, '')], secondary].filter(([, amount]) => amount) : [];
    return `<div class="detail-context">
        <div class="event-feature vellum-card tournament-hero">
          <img class="tournament-photo${trophy ? ' tournament-trophy' : ''}" src="${imageUrl(trophy ? 'studio-sunday-banner.webp' : 'news-report-blinds.webp')}" alt="">
          <div class="tournament-date-row">
            <time class="event-feature-date">${icon('calendar')}${eventDate(item)} · ${escapeHtml(eventTime(item))}</time>
            ${cancelled || past ? `<span class="tournament-ended">${localized(cancelled ? '活動已取消' : '已結束')}</span>` : ''}
          </div>
          <h1 class="event-detail-title" id="event-title" tabindex="-1">${sessionName(item)}</h1>
          ${amounts.length ? `<dl class="tournament-amounts">${amounts.map(([name, amount]) =>
            `<div><dt>${localized(name)}</dt><dd>${detailValue(amount)}</dd></div>`).join('')}</dl>` : ''}
        </div>
      </div>`;
  }

  function eventEntryBar(item) {
    const buyin = item.source?.buyin;
    return `
      ${buyin ? `<div class="event-entry-cost${item.kind === 'cash' ? ' points-range' : ''}"><small>${localized(item.kind === 'cash' ? '入桌積分範圍' : '參賽積分')}</small>
        <strong>${detailValue(buyin)}</strong></div>` : ''}
      <button type="button" class="dialog-button dialog-button--primary" data-pre-registration${confirmedRegistrations.has(item.id) ? ' hidden' : ''}>${localized('預先登記')}</button>
      <strong class="event-entry-confirmed" tabindex="-1" role="status">${localized('已預先登記')}</strong>`;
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
      ['遊戲類型', source.note],
      ...(!registration ? [['入桌積分範圍', source.buyin]] : [])
    ] : [
      ['起始籌碼', thousands ? (Number(thousands[1]) * 1000).toLocaleString(language) : chips],
      [level ? '盲注' : '級別', level?.[1] ?? source.level],
      ['每級時間', level && t('{minutes} 分鐘', { minutes: level[2] })],
      ['延遲入場截止', source.lateEntry],
    ];
    const totals = [['平均籌碼', source.averageStack], ['籌碼總量', source.totalChips]];
    const useTotals = past && !level && !source.level;
    const highlights = useTotals ? [stats[0], ...totals] : stats.slice(0, 3);
    const symbols = useTotals ? ['event-stack', 'buyin-chip', 'buyin-chip'] : ['event-stack', 'buyin-chip', 'clock'];
    const metrics = cash ? '' : highlights.map(([label, value], i) => value ?
      `<div><dt>${icon(symbols[i])}${localized(label)}</dt><dd>${detailValue(value)}</dd></div>` : '').join('');
    const facts = cash ? stats : [...stats.slice(3), ...(past && !useTotals ? totals : [])];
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
      ${cancelled ? '' :
       `<section class="event-main-section event-main-summary">
         ${metrics ? `<dl class="tournament-metrics">${metrics}</dl>` : ''}
         ${eventMainFacts(facts)}
         ${result}
         ${registration && cash ? `<p class="event-reservation-status">${localized('預先登記不保留座位，請到場後向櫃檯報到。')}</p>` : ''}
       </section>`}
      <div class="event-main-section event-resources">
      ${location}
      ${eventCopy('活動資訊', info)}
      ${eventCopy('活動規則', item.rules)}
      </div>
    </div>`;
  }

  function hasEventResults(item) {
    return Boolean(item && pastEventIds.has(item.id) && item.source?.status !== 'Event cancelled');
  }

  function renderEvent(item, club, panel) {
    const past = pastEventIds.has(item.id);
    const registration = ['overview', 'participation'].includes(panel) && registrationOpen(item);
    const showResults = hasEventResults(item);
    const path = `#event/${escapeHtml(item.id)}`;
    const myPlace = showResults ? awards.placeFor(item.id) : undefined;
    const myName = profile.visibility === 'private' ? null : profile.displayName || [profile.firstName, profile.lastName].filter(Boolean).join(' ');
    const panelOptions = { item, past: showResults, t, localized, icon, imageUrl, detailValue, language, myPlace, myName };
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
        ${hasTabs ? `<nav class="event-detail-tabs schedule-tabs" aria-label="${localized('賽事詳情導覽')}">
          ${eventTabs.filter(([id]) => showResults || id !== 'players').map(([id, label]) => `<a data-route href="${path}${id === 'overview' ? '' : '/'+id}"
            ${id === panel ? 'aria-current="page"' : ''}>${localized(label)}</a>`).join('')}
        </nav>` : ''}
      </div>
      ${eventFeature(item, past, panel)}
      <div class="event-detail-content">${content}</div>`;
    if (registration) {
      entryBar.innerHTML = eventEntryBar(item);
      entryBar.hidden = false;
    }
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
    for (const element of document.querySelectorAll('.app-header, .app-main, .tab-bar, .event-entry-bar')) {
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
    const available = visibleMainHeight() - tabs;
    const title = eventView.querySelector('#standings-title').getBoundingClientRect();
    const prize = row.getBoundingClientRect();
    // Keep the points heading below the sticky tabs when it fits with the player's rank.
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

  function updateHeader() {
    const page = openPlayerPage();
    let title = '';
    if (page) {
      title = document.getElementById(page.getAttribute('aria-labelledby')).textContent;
    } else if (activeRoute && activeRoute !== 'lobby') {
      const view = resolveRoute('#' + activeRoute);
      if (view.item) title = t(view.item.kind === 'cash' ? '積分桌詳情' : '賽事詳情');
      else if (view.article) title = t('新聞');
      else if (view.panel === 'info') title = t('俱樂部資訊');
      else if (view.club) title = language === 'en' ? 'Events' : t('賽事');
      else title = t({news: '新聞', records: '記錄', profile: '個人', settings: '設定', language: '語言'}[activeRoute]);
    }
    pageBack.hidden = !page;
    profileSave.hidden = page !== profileDialog;
    pageBack.disabled = !!page?.hasAttribute('data-back-disabled');
    headerBack.hidden = !!page || !headerBack.hasAttribute('href');
    tabBar.hidden = !pageBack.hidden || !headerBack.hidden;
    brand.hidden = Boolean(title);
    headerTitle.hidden = !title;
    headerTitle.textContent = title;
  }

  function updateView() {
    if (filterDialog.open) filterDialog.close();
    if (location.hash.startsWith('#filters/club/')) {
      const source = resolveRoute('#' + location.hash.slice('#filters/'.length));
      if (source?.club && scheduleTabs.some(([id]) => id === source.panel)) {
        history.replaceState(null, '', '#' + source.route);
        updateView();
        document.querySelector('#club-schedule [data-tool="filters"]')?.click();
        return;
      }
    }
    if (location.hash === '#filters/news') {
      history.replaceState(null, '', '#news');
      updateView();
      openCalendar();
      return;
    }
    if (calendar.open) calendar.close();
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
      clubDetail.innerHTML = clubArticle(next.article);
    }
    if (next.club) renderClub(next.club, next.panel);
    entryBar.hidden = true;
    entryBar.replaceChildren();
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
    if (parent) headerBack.href = `#${parent}`;
    else headerBack.removeAttribute('href');
    updateHeader();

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
      <div class="registration-summary modal-head vellum-card">
        <h2 class="modal-label" id="registration-title" tabindex="-1">${icon('spade', 'registration-spade')}${localized('預先登記')}</h2>
        <h3>${sessionName(item)}</h3>
        <p>${icon('calendar')}<span>${eventDate(item)} · ${escapeHtml(eventTime(item))}</span></p>
        <p>${icon('location')}<span>${localized(club.name)}</span></p>
      </div>
      <div class="registration-confirm">
        ${item.source?.buyin ? `<p class="registration-price"><span>${localized(item.kind === 'cash' ? '入桌積分範圍' : '參賽積分')}</span><strong>${detailValue(item.source.buyin)}</strong></p>` : ''}
        ${item.kind === 'cash' ? `<p class="registration-note">${localized('預先登記不保留座位，請到場後向櫃檯報到。')}</p>` : ''}
        <label class="registration-confirmation">
          <input type="checkbox" data-registration-check><span>${localized('我已確認場次與所需積分')}</span>
        </label>
        <div class="modal-actions">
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

  // Full-page tools share the header. Modal overlays stay outside the page router.
  window.RiverPlayerPages = {
    updateHeader,
    openDateRange,
    rangeLabel,
    show(page) {
      const previous = frame.querySelector('.player-page[open]:not(.profile-dialog)');
      if (previous && previous !== page) previous.close();
      frame.append(page);
      page.show();
      updateHeader();
    }
  };
  frame.addEventListener('close', event => {
    if (event.target.matches('.player-page')) updateHeader();
  }, true);

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || event.defaultPrevented || document.querySelector('dialog:modal')) return;
    if (!shortcutMenu.hidden) return closeShortcutMenu();
    if (!openPlayerPage()) return;
    event.preventDefault();
    returnFromPage();
  });

  function animatePress(element) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Scale independently of the spade's rotation.
    element.getAnimations().find(animation => animation.id === 'player-press')?.cancel();
    element.animate([
      { scale: '1', easing: 'ease-out' },
      { scale: '.94', offset: .35, easing: 'ease-in-out' },
      { scale: '1' }
    ], { id: 'player-press', duration: 220 });
  }

  const pressTargets = [
    'button:enabled', 'summary', 'a[data-route]:not([data-nav], [data-slide-link])',
    '.dialog-button[href]', '.rr-inbox-session', '.language-option', '.settings-item--timezone'
  ].join(', ');

  document.addEventListener('click', (event) => {
    const control = event.target.closest(pressTargets);
    if (control && !control.matches('.shortcut-backdrop')) {
      const target = control.matches('.profile-links .settings-item, .profile-choice')
        ? control.querySelector('.profile-pill, .reference-switch, .profile-chevron') ?? control.querySelector('.icon') : control.querySelector('.aw-rank') ?? control;
      if (target) animatePress(target);
    }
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
        if (link.hasAttribute('data-nav')) animatePress(link.querySelector('.tab-icon'));
        if (link.closest('.home-section-heading')) {
          scheduleQueries.delete(next.route);
          appliedFilters.delete(next.route);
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
        entryBar.querySelector('[data-pre-registration]').hidden = true;
        registrationTrigger = entryBar.querySelector('.event-entry-confirmed');
      }
      registrationDialog.close();
      return;
    }

  });

  function syncTimeZone() {
    timezoneInputs.forEach(input => { input.checked = useLocalTimezone; });
  }
  timezoneInputs.forEach(input => input.addEventListener('change', () => {
    useLocalTimezone = input.checked;
    syncTimeZone();
    saveState();
  }));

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
    const email = document.getElementById('profile-email');
    if (ledgerPlayer?.email || playerId !== recordedPlayerId) email.textContent = ledgerPlayer?.email || '';
    const countries = profileForm.elements.namedItem('country').options;
    const country = [...countries].find(option => option.value === profile.country);
    document.getElementById('player-country').textContent = country?.textContent ?? '';

    document.getElementById('player-avatar').src = avatarSource(playerId, profile.avatar);
  }

  function showProfileError(message) {
    profileError.hidden = !message;
    profileError.textContent = message ? t(message) : '';
  }

  function setProfileAvatar(avatar) {
    profileAvatarDraft = avatarId(playerId, avatar);
    profileAvatarPreview.src = avatarSource(playerId, profileAvatarDraft);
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
  function previewProfileName() {
    const field = name => profileForm.elements.namedItem(name).value.trim();
    const name = field('displayName') || [field('firstName'), field('lastName')].filter(Boolean).join(' ') || playerId;
    document.getElementById('profile-preview-name').textContent = name;
  }
  profileForm.addEventListener('input', previewProfileName);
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
    document.getElementById('profile-preview-id').textContent = playerId;
    syncPickers();
    previewProfileName();
    firstName.removeAttribute('aria-invalid');
    syncProfileHelp();
    setProfileAvatar(profile.avatar);
    showProfileError('');
    profileSave.disabled = false;
    window.RiverPlayerPages.show(profileDialog);
    profileDialog.scrollTop = 0;
    document.getElementById('profile-title').focus({ preventScroll: true });
  });

  const avatarPicker = document.getElementById('avatar-picker');
  const avatarButton = profileForm.querySelector('.profile-avatar-control');
  avatarButton.addEventListener('click', () => {
    avatarPicker.querySelector('.avatar-grid').innerHTML = [...avatars].map(([id, avatar]) =>
      `<button type="button" data-avatar="${id}" aria-label="${localized(avatar.name)}"><img src="${avatar.src}" alt=""></button>`
    ).join('');
    for (const button of avatarPicker.querySelectorAll('[data-avatar]')) {
      button.setAttribute('aria-pressed', String(button.dataset.avatar === profileAvatarDraft));
    }
    avatarPicker.showModal();
    avatarPicker.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
  });
  avatarPicker.addEventListener('click', event => {
    const choice = event.target.closest('[data-avatar]');
    if (choice) setProfileAvatar(choice.dataset.avatar);
    if (choice || event.target.closest('.modal-close') || event.target === avatarPicker) avatarPicker.close();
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


  profileDialog.addEventListener('close', () => {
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
  frame.addEventListener('scroll', ({target}) => {
    if (target.matches('.app-main, .wallet-body, .rr-inbox-content, .profile-dialog')) {
      target.classList.toggle('is-scrolled', target.scrollTop > 0);
    }
  }, {capture: true, passive: true});
  new ResizeObserver(() => {
    sizeClubContent();
  }).observe(main);
  new ResizeObserver(() => {
    main.style.setProperty('--entry-height', entryBar.offsetHeight + 'px');
  }).observe(entryBar);
  window.addEventListener('popstate', updateView);
  window.addEventListener('hashchange', updateView);

  // The player header stays mounted across all routes.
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
      copy.firstElementChild.textContent = t('可用積分');
      copy.lastElementChild.textContent = Number.isFinite(balance) ? balance.toLocaleString(language) : '—';
      copy.lastElementChild.id = 'player-chip-balance';
    }
  });

  const awards = window.createPlayerAwards({
    tournaments: pastEvents.filter(hasEventResults), eventPanels,
    localized, escapeHtml, icon, numericDate, sessionName, bindPicker,
  });

  const pickers = [...document.querySelectorAll('.profile-picker')];
  let activePicker = null;

  function syncPickers() {
    for (const picker of pickers) {
      const field = picker.querySelector('select');
      const menu = picker.querySelector('.picker-options');
      const choices = field ? [...field.options].map(o => [o.value, o.text]) : Object.entries(languages);
      if (field) picker.querySelector('[data-choice-label]').textContent = field.selectedOptions[0].text;
      menu.setAttribute('aria-label', picker.querySelector('[data-i18n]').textContent);
      menu.innerHTML = choices.map(([value, label]) =>
        `<button type="button" value="${escapeHtml(value)}" lang="${field ? language : value}"
          aria-pressed="${value === (field ? field.value : language)}">${escapeHtml(label)}${icon('check')}</button>`
      ).join('');
    }
  }

  function closePicker(restore = false) {
    if (!activePicker) return;
    const trigger = activePicker.querySelector('button');
    activePicker.querySelector('.picker-options').hidden = true;
    activePicker = null;
    trigger.setAttribute('aria-expanded', 'false');
    if (restore) trigger.focus({preventScroll:true});
  }

  for (const picker of pickers) {
    const field = picker.querySelector('select');
    bindPicker(picker, value => {
      if (!field) return changeLanguage(value);
      field.value = value;
      field.dispatchEvent(new Event('change', {bubbles:true}));
      syncPickers();
    });
  }

  function bindPicker(picker, choose) {
    const trigger = picker.querySelector('button');
    const menu = picker.querySelector('.picker-options');
    function openPicker() {
      closePicker();
      activePicker = picker;
      trigger.setAttribute('aria-expanded', 'true');
      menu.hidden = false;
      const scroller = picker.closest('.player-page') || main;
      const bounds = scroller.getBoundingClientRect();
      const bottom = scroller === main && !tabBar.hidden ? tabBar.getBoundingClientRect().top : bounds.bottom;
      const deck = picker.closest('#event')?.querySelector('.event-detail-deck');
      const top = deck && getComputedStyle(deck).position === 'sticky' ? deck.getBoundingClientRect().bottom : bounds.top;
      const room = bottom - top - trigger.offsetHeight - 20;
      menu.style.maxHeight = Math.max(56, room) + 'px';
      const overflow = menu.getBoundingClientRect().bottom + 8 - bottom;
      if (overflow > 0) scroller.scrollTop += overflow;
      const selected = menu.querySelector('[aria-pressed="true"]');
      if (selected) {
        menu.scrollTop = selected.offsetTop - (menu.clientHeight - selected.offsetHeight) / 2;
        selected.focus({preventScroll:true});
      }
    }
    trigger.addEventListener('click', () => activePicker === picker ? closePicker() : openPicker());
    menu.addEventListener('click', event => {
      const choice = event.target.closest('button');
      if (!choice) return;
      closePicker(true);
      choose(choice.value);
    });
    const onKey = event => {
      if (event.key === 'Escape' && activePicker) {
        event.preventDefault();
        closePicker(true);
      } else if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
        event.preventDefault();
        if (!activePicker) return openPicker();
        const buttons = [...menu.querySelectorAll('button')];
        const next = buttons.indexOf(event.target) + (event.key === 'ArrowDown' ? 1 : -1);
        buttons[(next + buttons.length) % buttons.length].focus();
      }
    };
    trigger.addEventListener('keydown', onKey);
    menu.addEventListener('keydown', onKey);
  }
  function dismissPicker(event) {
    if (activePicker && !activePicker.contains(event.target)) closePicker();
  }
  document.addEventListener('pointerdown', dismissPicker);
  document.addEventListener('focusin', dismissPicker);
  window.addEventListener('hashchange', () => closePicker());
  profileDialog.addEventListener('close', () => closePicker());

  function renderLanguage() {
    document.documentElement.lang = language;
    document.title = t(pageTitle);
    staticText.forEach(([element, source]) => {
      element.textContent = language === 'en' && element.dataset.i18nEn ? element.dataset.i18nEn : t(source);
    });
    staticAttrs.forEach(([element, name, source]) => { element.setAttribute(name, t(source)); });
    languageChoices.forEach((choice) => { choice.checked = choice.value === language; });
    syncPickers();
    languageChoicesText.forEach(label => {
      label.textContent = languages[language];
      label.lang = language;
    });
    document.querySelectorAll('rr-chip-balance').forEach(balance => balance.render());
    renderNewsFeed();
    renderPlayerProfile();
    awards.render();
    updateHeader();
  }

  function changeLanguage(value) {
    language = value;
    saveState();
    renderLanguage();
  }
  languageChoices.forEach(choice => choice.addEventListener('change', () => changeLanguage(choice.value)));

  syncTimeZone();
  renderLanguage();
  updateView();
  RiverSlides.watch(clubs, () => {
    const current = resolveRoute(location.hash);
    const slot = activeView.querySelector('[data-club-cover]');
    const club = current?.club;
    if (slot && club) slot.innerHTML = clubCover(club);
  });
})();
