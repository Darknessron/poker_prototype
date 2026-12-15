(() => {
  'use strict';

  const LANGUAGES = [['zh-Hant', '繁體中文'], ['zh-Hans', '简体中文'], ['en', 'English']];
  const COLLECTIONS = {club:'clubs', tournament:'tournaments', cash:'cash', content:'contents'};
  const CLUB_TABS = {news:'contents', cash:'cash', activities:'tournaments', history:'tournaments', info:'clubs'};
  const EVENT_TABS = ['main', 'players', 'buyins', 'prizes', 'blinds'];
  const SCHEDULE_TABS = ['cash', 'activities', 'history'];
  let previewLanguage = 'zh-Hant';

  const labels = {
    previewLanguage:['預覽語言','预览语言','Preview language'],
    private:['此內容尚未公開。','此内容尚未公开。','This content is not yet public.'],
    notification:['通知','通知','Notification'],
    news:['新聞','新闻','News'], activities:RiverData.newsCategories.tournaments,
    history:['歷史','历史','History'], info:['俱樂部資訊','俱乐部信息','Club Info'],
    navLabel:['俱樂部導覽','俱乐部导航','Club navigation'], detailNav:['活動詳情導覽','活动详情导航','Event details navigation'],
    main:['主要資訊','主要信息','Main'], players:['玩家','玩家','Players'], buyins:['買入','买入','Buyins'],
    prizes:['獎項','奖项','Prizes'], blinds:['盲注結構','盲注结构','Blind Structure'],
    ...RiverData.newsCategories, all:['全部','全部','All'],
    address:['地址','地址','Address'], phone:['電話','电话','Phone'],
    directions:['路線','路线','Directions'], copyAddress:['複製地址','复制地址','Copy address'],
    directionsNote:['複製地址後，可貼到地圖應用程式查詢路線。','复制地址后，可粘贴到地图应用中查询路线。','Paste the address into a maps app to get directions.'],
    addressCopied:['已複製地址','已复制地址','Address copied'],
    copyManually:['請複製選取的地址。','请复制选中的地址。','Copy the selected address.'],
    scheduled:['已排定','已排定','Scheduled'], live:['進行中','进行中','In progress'],
    ended:['活動已結束','活动已结束','Event finished'], cancelled:['活動已取消','活动已取消','Event cancelled'],
    open:['開桌中','开桌中','Open'], closed:['已收桌','已收桌','Closed'],
    eventDetails:['活動詳情','活动详情','Event Details'], cashDetails:['現金桌詳情','现金桌详情','Cash Table Details'],
    today:['今天','今天','TODAY'], lateEntry:['延遲入場截止','延迟入场截止','Late entry ends'],
    plannedEnd:['結束時間','结束时间','End time'],
    pool:['獎池','奖池','Prize pool'], averageStack:['平均籌碼','平均筹码','Average stack'],
    totalChips:['籌碼總量','筹码总量','Total chip count'], playerCount:['參賽玩家','参赛玩家','Players'],
    guarantees:['保證資訊','保证信息','Guarantees'], guarantee:['保證獎池','保证奖池','Guaranteed prize pool'],
    overlay:['保證差額','保证差额','Overlay'], venue:['活動地點','活动地点','Event Location'],
    name:['名稱','名称','Name'], eventInfo:['活動資訊','活动信息','Event Information'], rules:['活動規則','活动规则','Event Rules'],
    cashBlinds:['盲注','盲注','Blinds'], buyinRange:['買入範圍','买入范围','Buy-in range'], seats:['座位','座位','Seats'],
    entryCost:['買入費用','买入费用','Buy-in'], level:['級別','级别','Level'],
    reentries:['重新入場上限','重新入场上限','Max re-entries allowed'],
    entry:['入場','入场','Entry'], reentry:['入場與重新入場','入场与重新入场','Entry and re-entry'],
    chips:['籌碼','筹码','Chips'], cost:['費用','费用','Cost'], intoPool:['計入獎池','计入奖池','Into prize pool'],
    fee:['手續費','手续费','Fee'], staffCost:['包含工作人員支出','包含工作人员支出','Includes staff expenses'],
    buyinTotal:['總買入次數','总买入次数','Total buy-ins'],
    from:['開放時間','开放时间','Available from'], until:['截止時間','截止时间','Until'], before:['開賽前','开赛前','Before start'],
    break:['休息','休息','Break'], payouts:['獎金分配','奖金分配','Payout Structure'],
    table:['桌次','桌次','Table'], country:['國家','国家','Country'], sort:['排序','排序','Sort'],
    searchPlayers:['搜尋參與者或桌次','搜索参与者或桌次','Search players or tables'],
    emptyPlayers:['目前沒有符合條件的參與者','目前没有符合条件的参与者','No matching players'],
    anonymous:['匿名','匿名','Anonymous'], searchCash:['搜尋現金桌','搜索现金桌','Search cash tables'], searchEvents:['搜尋賽事','搜索赛事','Search events'],
    jumpCash:['跳至現金桌日期','跳至现金桌日期','Jump to cash table date'],
    jumpEvent:['跳至活動日期','跳至活动日期','Jump to event date'],
    emptyCash:['沒有符合條件的現金桌。','没有符合条件的现金桌。','No matching cash tables.'],
    emptyEvents:['沒有符合條件的活動。','没有符合条件的活动。','No matching events.'],
    emptyNews:['目前沒有新聞。','目前没有新闻。','No news yet.'],
    emptyCategory:['此分類目前沒有新聞。','此分类目前没有新闻。','No news in this category yet.'],
    clear:['清除篩選','清除筛选','Clear filters'],
    emptyClubs:['目前沒有可以預覽的俱樂部。','目前没有可以预览的俱乐部。','No clubs to preview.'],
    emptyPrizes:['尚未公布獎金分配。','尚未公布奖金分配。','Payouts are pending.'],
    emptyBlinds:['尚未公布盲注結構。','尚未公布盲注结构。','Blind structure is pending.'],
    unknown:['目前無法查看這筆內容。','目前无法查看这条内容。','This item is unavailable.'],
    prereg:['預先登記','预先登记','Pre-registration'], preregOpen:['預先登記開放','预先登记开放','Pre-registration available'],
    preregStart:['預先登記','预先登记','Pre-register'],
    preregWaiting:['尚未登記此活動。','尚未登记此活动。','You haven’t registered for this event.'],
    preregDone:['已確認預先登記。','已确认预先登记。','Pre-registration confirmed.'],
    preregFail:['目前無法完成預先登記。','目前无法完成预先登记。','Could not complete pre-registration.'],
    preregUnavailable:['僅已發布的場次可由有權限的人員模擬登記。','仅已发布的场次可由有权限的人员模拟登记。','Preview registration requires a published session and the appropriate permissions.'],
    preregHint:['勾選確認後即可模擬預先登記。','勾选确认后即可模拟预先登记。','Check the box to simulate pre-registration.'],
    preregSeat:['請在現場確認你的座位。','请在现场确认你的座位。','Please confirm your seat at the venue.'],
    cashPreregSeat:['預先登記不保留座位，請到場後向櫃檯報到。','预先登记不保留座位，请到场后到前台签到。','Pre-registration does not reserve a seat. Check in at the desk when you arrive.'],
    preregistered:['已預先登記','已预先登记','Pre-registered'],
    preregConfirm:['我已了解，並要繼續預先登記。','我已了解，并要继续预先登记。','I understand and would like to proceed with the pre-registration.'],
    proceed:['繼續','继续','Continue'], cancel:['取消','取消','Cancel'],
    map:['查看路線','查看路线','View directions'], share:['分享活動','分享活动','Share event'],
    shareNote:['可複製下方的活動資料。','可复制下方的活动资料。','Copy the event details below.'],
  };

  const extraIcons = {
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    'map-pin':'<path d="M20 10c0 5-8 10-8 10s-8-5-8-10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    hourglass:'<path d="M6 3h12M6 21h12M7 3v3c0 3 2 4 5 6-3 2-5 3-5 6v3m10-18v3c0 3-2 4-5 6 3 2 5 3 5 6v3"/>',
    money:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M7 11v2m10-2v2"/>',
    share:'<path d="M12 15V3m-4 4 4-4 4 4M8 10H5v10h14V10h-3"/>',
    phone:'<path d="m6 4 3 4-2 2a12 12 0 0 0 7 7l2-2 4 3-1 3c-8 0-15-7-15-15Z"/>',
  };

  function slideDestination(app, hash) {
    const [route, id, section] = hash === '#lobby' ? ['club', RiverData.clubId] : hash.slice(1).split('/');
    if (route === 'club' && id === RiverData.clubId) {
      const tab = !section || section === 'events' ? 'activities' : section;
      if (app.canAccess(CLUB_TABS[tab]) && app.data.clubs.some(club => club.id === id)) return {type:'club', id, tab};
    } else if (route === 'event') {
      const event = [...app.data.tournaments,...app.data.cash].find(item => item.clubId === RiverData.clubId && item.id === id && item.publication === 'published');
      const type = event?.buyins ? 'tournament' : 'cash';
      const tab = {players:'players',participation:'buyins',standings:'prizes',format:'blinds'}[section] || 'main';
      if (event && app.canAccess(COLLECTIONS[type])) return {type, id, tab};
    }
    app.toast(app.t('無法預覽此連結。','无法预览此链接。','This link is unavailable in preview.'));
    return null;
  }

  function open(app, startType, startId, initialTab, {onBack, readOnly = false} = {}) {
    const allowedTabs = Object.keys(CLUB_TABS).filter(tab => app.canAccess(CLUB_TABS[tab]));
    // The club shell also hosts the tournament, cash and news lists.
    if (startType === 'club') {
      if (!allowedTabs.length || (startId && startId !== RiverData.clubId)) return;
      if (!allowedTabs.includes(initialTab)) initialTab = allowedTabs.includes('activities') ? 'activities' : allowedTabs[0];
    } else if (!app.canAccess(COLLECTIONS[startType])) return;
    const esc = app.esc;
    const initialItem = find(startType, startId);
    const clubId = RiverData.clubId;
    if (startType !== 'club' && initialItem?.clubId !== clubId) return;
    const backToDetails = readOnly && Boolean(onBack);
    const editableSession = !['tournament','cash'].includes(startType) || (app.can('configure',initialItem?.clubId) &&
      initialItem?.status !== 'cancelled');
    const backToEditor = !readOnly && Boolean(initialItem) && (startType !== 'club' || onBack) && (onBack || editableSession)
      && !(startType === 'tournament' && isPast(initialItem));
    let lang = previewLanguage;
    let type = startType;
    let id = startType === 'club' ? clubId : startId;
    let clubTab = allowedTabs.includes(initialTab) ? initialTab : parentTab(type, initialItem);
    let eventTab = EVENT_TABS.includes(initialTab) ? initialTab : 'main';
    let category = 'all';
    let playerSort = 'chips';
    let playerQuery = '';
    let dateJump = null;
    let listPosition = null;
    const schedules = new Map();

    const dialog = app.drawer({
      title:app.t('玩家端預覽', '玩家端预览', 'Player preview'),
      body:'<div class="pv rr-ui" data-river-preview></div>',
      footer:backToDetails || backToEditor
        ? `<button class="btn ghost" type="button" data-pv-return>${esc(backToDetails
          ? app.t('返回詳情', '返回详情', 'Back to details')
          : app.t('返回編輯', '返回编辑', 'Back to edit'))}</button>`
        : '',
    });
    const root = dialog.querySelector('[data-river-preview]');
    const returnButton = dialog.querySelector('[data-pv-return]');
    const scroller = root.closest('.drawer-scroll');
    const icon = (name) => extraIcons[name]
      ? `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${extraIcons[name]}</svg>`
      : app.icon(name);

    function find(kind, target) {
      return app.data[COLLECTIONS[kind]]?.find((item) => item.id === target);
    }

    function locale(tc, sc, en) {
      return lang === 'en' ? en : lang === 'zh-Hans' ? sc : tc;
    }

    function text(key) {
      return Object.hasOwn(labels, key) ? locale(...labels[key]) : key;
    }

    function label(key) {
      return esc(text(key));
    }

    function localized(value) {
      if (Array.isArray(value)) return value.map(localized).filter(Boolean).join('\n');
      return typeof value === 'object' && value ? value[lang] || value['zh-Hant'] || value.en || value['zh-Hans'] || '' : value ?? '';
    }

    function money(value, standalone = false) {
      const display = String(localized(value));
      const parts = display.split(RiverMoney.inlineAmount);
      const amount = part => `<span class="pv-money money-value rr-amount">${esc(part)}</span>`;
      if (parts.length === 1 && standalone && display) return amount(display);
      return parts.map((part, index) => index % 2 ? amount(part) : esc(part)).join('');
    }

    function dateLabel(value, options = {dateStyle:'long'}, time = '12:00') {
      if (!value) return '';
      const instant = new Date(`${value}T${time}:00Z`);
      if (Number.isNaN(instant.valueOf())) return [value, time].join(' ');
      return new Intl.DateTimeFormat(lang === 'en' ? 'en-HK' : lang, {timeZone:'UTC', ...options}).format(instant);
    }

    function isPast(item) {
      return Boolean(item && (app.isHistory?.(item) ?? (tournamentStatus(item) === 'ended')));
    }

    function tournamentStatus(item) {
      return item ? app.eventStatus?.(item) ?? item.status : '';
    }

    function originalIsPast() {
      return startType === 'tournament' && isPast(find('tournament', startId));
    }

    function historicalView(item) {
      return type === 'tournament' && isPast(item) || type === 'club' && clubTab === 'history';
    }

    function hasResults(item) {
      return isPast(item) && tournamentStatus(item) !== 'cancelled';
    }

    function parentTab(kind, item) {
      if (kind === 'content') return 'news';
      if (kind === 'cash') return 'cash';
      return kind === 'tournament' && isPast(item) ? 'history' : 'activities';
    }

    function picture(source, className, alt = '') {
      const url = app.imageURL ? app.imageURL(source) : source;
      const dimensions = className.includes('club-cover-art') ? ' width="1200" height="488" draggable="false"' : '';
      return url ? `<img class="${className}" src="${esc(url)}"${dimensions} alt="${esc(localized(alt))}">` : '';
    }

    function clubBanner(club, event) {
      const featured = find('tournament', club.featuredEventId);
      const showFeatured = featured?.publication === 'published' && featured.clubId === club.id
        && (!event || featured.id === event.id);
      const cancelled = showFeatured && tournamentStatus(featured) === 'cancelled';
      const guarantee = showFeatured && !cancelled && !isPast(featured) ? guaranteeText(featured.guarantee) : '';
      const captions = RiverSlides.items(club).some(slide => localized(slide.coverTitle) ||
        localized(slide.coverMeta) || (slide.featured && (guarantee || (cancelled && !event))));
      // Reuse the player's cover layout, but keep link resolution and slide state in the preview.
      return RiverSlides.render(club, slide => {
        const meta = localized(slide.coverMeta);
        const prize = slide.featured && guarantee;
        const showCancelled = slide.featured && cancelled && !event;
        const title = localized(slide.coverTitle) || (captions && !meta && !prize ? localized(club.name) : '');
        const caption = title || meta || prize || showCancelled;
        const builtIn = caption && slide.cover && Object.values(RiverData.media).includes(slide.cover);
        return `<div class="club-cover${caption ? ' vellum-card' : ' rr-no-caption'}${builtIn ? ' pv-branded-cover' : ''}">
          ${picture(slide.cover, 'pv-banner-img club-cover-art', localized(slide.imageAlt) || title || club.name)}
          ${caption ? `<span class="club-cover-copy">
            ${builtIn ? `<span class="pv-cover-id">RIVER ROOM ${meta ? `<span>${esc(meta)}</span>` : ''}</span>` : ''}
            ${title ? `<strong class="club-cover-title">${esc(title)}</strong>` : ''}
            ${prize ? `<span class="pv-banner-prize club-cover-prize">${money(prize, true)}</span>` : ''}
            ${showCancelled ? `<span class="pv-cancelled-label">${label('cancelled')}</span>` : ''}
            ${!builtIn && meta ? `<span class="club-cover-meta">${esc(meta)}</span>` : ''}
          </span>` : ''}
        </div>`;
      }, {lang, name:localized(club.name), scope:event ? 'preview-detail' : 'preview', player:false});
    }

    function tabStrip(keys, active, target, ariaLabel, extra = '') {
      return `<nav class="pv-tabs ${extra}" aria-label="${esc(ariaLabel)}">
        ${keys.map((key) => `<button type="button" data-pv-${target}="${key}" aria-pressed="${key === active}">${label(key)}</button>`).join('')}
      </nav>`;
    }

    function facts(rows) {
      const filled = rows.filter(([, value]) => localized(value) !== '' && value !== false);
      if (!filled.length) return '';
      return `<dl class="pv-facts">${filled.map(([key, value, variant, glyph, hint]) => `<div>
        <dt>${glyph ? icon(glyph) : ''}<span>${typeof key === 'string' && Object.hasOwn(labels, key) ? label(key) : esc(localized(key))}${hint ? `<small>${label(hint)}</small>` : ''}</span></dt>
        <dd>${variant === 'money' ? money(value, true) : variant === 'inline-money' ? money(value) : esc(localized(value))}</dd>
      </div>`).join('')}</dl>`;
    }

    function paragraphs(value) {
      return String(localized(value)).split(/\r?\n/).filter((line) => line.trim()).map((line) => `<p>${money(line)}</p>`).join('');
    }

    function sectionTitle(key) {
      return `<h3 class="pv-section-title">${label(key)}</h3>`;
    }

    function formatted(item, field) {
      return RiverRichText.render(item,field,localized(item[field]),money) || paragraphs(item[field]);
    }

    function copy(key, item, field) {
      return localized(item[field]) ? `<section class="pv-section pv-copy">${sectionTitle(key)}<div>${formatted(item,field)}</div></section>` : '';
    }

    function directionsButton() {
      return `<button class="pv-detail-button" type="button" data-pv-action="directions">
        ${icon('map-pin')}<span>${label('directions')}</span>${icon('chevron')}
      </button>`;
    }

    function venueSection(item, club) {
      const venue = localized(item.venue) || localized(club.name);
      const address = localized(item.address) || localized(club.address);
      return `<section class="pv-section">${sectionTitle('venue')}${facts([['name', venue, '', 'map-pin']])}
        ${address && address !== venue ? `<div class="pv-address">${icon('map-pin')}<div>${paragraphs(address)}</div></div>` : ''}
        ${directionsButton()}
      </section>`;
    }

    function empty(key, clear = '') {
      return `<div class="pv-empty"><p role="status">${label(key)}</p>
        ${clear ? `<button type="button" data-pv-clear="${clear}">${label('clear')}</button>` : ''}</div>`;
    }

    function scheduleState() {
      const key = `${clubId}:${clubTab}`;
      if (!schedules.has(key)) schedules.set(key, {query:'', date:''});
      return schedules.get(key);
    }

    function normalize(value) {
      return String(value).normalize('NFKC').toLocaleLowerCase(lang).replace(/\s+/g, '');
    }

    function scheduleRows(club) {
      const cash = clubTab === 'cash';
      const history = clubTab === 'history';
      const query = normalize(scheduleState().query);
      return app.data[cash ? 'cash' : 'tournaments'].filter((item) => {
        if (item.clubId !== club.id || item.publication !== 'published' || (!cash && isPast(item) !== history)) return false;
        const descriptions = LANGUAGES.flatMap(([key]) => [item.title?.[key], item.venue?.[key], item.note?.[key], club.region?.[key]]);
        const shortDate = dateLabel(item.date, {month:'numeric', day:'numeric'});
        const cashBlinds = typeof item.blinds === 'string' ? item.blinds : '';
        const clues = [item.date, shortDate, dateLabel(item.date, {dateStyle:'full'}), ...descriptions,
          cashBlinds, cashBlinds.replace(/(?:HK|A)?\$|\s/g, '')];
        const status = cash ? item.status : tournamentStatus(item);
        if (Object.hasOwn(labels, status)) clues.push(...labels[status]);
        if (item.date === app.today) clues.push(text('today'));
        return !query || clues.some((clue) => clue && normalize(clue).includes(query));
      }).sort((a, b) => (history ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date))
        || (a.time || '').localeCompare(b.time || ''));
    }

    function scheduleGroups(club) {
      const groups = new Map();
      for (const item of scheduleRows(club)) {
        if (!groups.has(item.date)) groups.set(item.date, []);
        groups.get(item.date).push(item);
      }
      return groups;
    }

    function statusLabel(item, cash, status) {
      return (cash && localized(item.sourceStatus)) || text(status);
    }

    function guaranteeText(value) {
      return String(localized(value)).replace(/\bGTD\b/i, locale('保證', '保证', 'GTD'));
    }

    function eventFigure(item, cash) {
      if (cash) return {key:'cashBlinds', value:item.blinds};
      if (tournamentStatus(item) === 'cancelled') return {};
      const pool = String(localized(item.pool));
      const guarantee = !isPast(item) && (localized(item.guarantee) || (/\sGTD$/i.test(pool) && pool));
      return guarantee ? {key:'guarantee', value:String(guarantee).replace(/\s+GTD$/i, '')} : {key:'pool', value:pool};
    }

    function searchBox(attribute, name, value) {
      return `<label class="pv-search">${icon('search')}
        <span>${label(name)}</span>
        <input type="search" ${attribute} value="${esc(value)}" autocomplete="off">
      </label>`;
    }

    function scheduleToolbar(groups) {
      const cash = clubTab === 'cash';
      return `<div class="pv-schedule-tools">
        ${searchBox('data-pv-schedule-search', cash ? 'searchCash' : 'searchEvents', scheduleState().query)}
        <div class="pv-dates" data-pv-dates role="group" aria-label="${label(cash ? 'jumpCash' : 'jumpEvent')}"${groups.size ? '' : ' hidden'}>${dateButtons(groups)}</div>
      </div>`;
    }

    function dateButtons(groups) {
      const state = scheduleState();
      if (!groups.has(state.date)) state.date = groups.keys().next().value || '';
      return [...groups.keys()].map(day => {
        const date = dateLabel(day, {month:lang === 'en' ? 'short' : 'numeric', day:'numeric'});
        const weekday = day === app.today ? text('today') : dateLabel(day, {weekday:'short'});
        return `<button type="button" data-pv-date="${esc(day)}" aria-pressed="${day === state.date}" aria-controls="pv-day-${esc(day)}">
          <span>${esc(date)} ${esc(weekday)}</span>
        </button>`;
      }).join('');
    }

    function scheduleCard(item) {
      const cash = clubTab === 'cash';
      const status = cash ? item.status : tournamentStatus(item);
      const cancelled = status === 'cancelled';
      const firstLevel = item.blinds?.[0];
      const level = !cancelled && (item.level || (!cash && firstLevel ? `${firstLevel.sb} / ${firstLevel.bb} · ${minutesText(firstLevel.minutes)}` : ''));
      const seats = !cancelled && (cash ? `${item.seated} / ${item.total}` : item.playerCount);
      const buyin = cancelled ? '' : cash ? item.buyin : item.buyinLabel || item.buyins?.cost;
      const figure = eventFigure(item, cash);
      const open = app.registrationOpen(item);
      const kind = cash ? 'cash' : 'tournament';
      const late = !cash && !cancelled && !isPast(item) ? item.lateEntryLabel || item.lateEntry : '';
      return `<button type="button" class="pv-schedule-card" data-pv-item="${kind}" data-id="${esc(item.id)}" data-status="${esc(status)}">
        <span class="pv-schedule-top">
          <span class="vellum-icon">${icon(cash ? 'chips' : 'trophy')}</span>
          <span>
            <strong class="pv-card-title">${cancelled ? esc(localized(item.title)) : money(item.title)}</strong>
            <small class="pv-card-status" data-status="${esc(status)}"><time>${esc(item.time)}</time> · ${esc(statusLabel(item, cash, status))}</small>
          </span>
          ${icon('chevron')}
        </span>
        ${seats || level ? `<span class="pv-card-facts">
          ${seats ? scheduleField(cash ? 'seats' : 'players', seats) : ''}
          ${level ? scheduleField('level', level) : ''}
        </span>` : ''}
        ${localized(item.note) ? `<small class="pv-card-note">${cancelled ? esc(localized(item.note)) : money(item.note)}</small>` : ''}
        ${localized(late) ? scheduleField('lateEntry', late) : ''}
        ${open || buyin ? `<span class="pv-card-meta">
          ${open ? `<span class="pv-card-prereg">${label(app.previewRegistration?.(item.id) ? 'preregistered' : 'preregOpen')}</span>` : ''}
          ${buyin ? `<span class="pv-card-entry"><small>${label(cash ? 'buyinRange' : 'entryCost')}</small> ${money(buyin, true)}</span>` : ''}
        </span>` : ''}
        ${figure.value ? `<span class="pv-card-amount"><small>${label(figure.key)}</small>${money(figure.value, true)}</span>` : ''}
      </button>`;
    }

    function scheduleField(key, value) {
      return `<span class="pv-card-field">${label(key)} ${esc(localized(value))}</span>`;
    }

    function dayCards(groups, club) {
      if (!groups.size) return empty(clubTab === 'cash' ? 'emptyCash' : 'emptyEvents', scheduleState().query ? 'schedule' : '');
      return [...groups].map(([day, items], groupIndex) => `<section class="pv-day" id="pv-day-${esc(day)}" data-pv-day="${esc(day)}">
        <h3 class="pv-day-heading${day === app.today ? ' is-today' : ''}">${icon('calendar')}
          <time datetime="${esc(day)}">${day === app.today ? label('today') : esc(dateLabel(day, {dateStyle:'full'}))}</time>
        </h3>
        ${items.map((item,index) => scheduleCard(item) +
          (!groupIndex && !index && !scheduleState().query ? feature(club) : '')).join('')}
      </section>`).join('');
    }

    function publicStories(club) {
      return app.data.contents.filter(({clubId:owner, kind, publication}) => owner === club.id && kind === 'news' && publication === 'published')
        .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    }

    function feature(club) {
      if (!app.canAccess('contents')) return '';
      const stories = publicStories(club);
      const story = clubTab === 'cash' ? stories.find((item) => item.category === 'cash')
        : clubTab === 'activities' && stories.find((item) => item.id === club.featuredNewsId && item.category === 'tournaments');
      if (!story) return '';
      const image = picture(story.thumbnail || story.cover, 'pv-feature-image');
      return `<button class="pv-feature" type="button" data-pv-feature="${esc(story.id)}">
        ${image || icon('newspaper')}<span><small>${label('news')} · ${label(story.category)}</small><strong>${money(story.title)}</strong></span>${icon('chevron')}
      </button>`;
    }

    function poster(item) {
      const image = picture(item.cover, 'pv-story-image', localized(item.imageAlt) || item.title);
      if (!image) return '';
      const caption = item.poster?.length && item.poster.some((line) => localized(line));
      return `<div class="pv-poster">
        ${image}
        ${caption ? `<div class="pv-poster-copy" aria-hidden="true">
          <span>${money(item.poster[0])}</span><strong>${money(item.poster[1])}</strong><span>${money(item.poster[2])}</span>
        </div>` : ''}
      </div>`;
    }

    function article(item, openable = false) {
      const title = money(item.title);
      return `<article class="pv-article" data-pv-story="${esc(item.id)}" tabindex="-1">
        <p class="pv-story-meta">${label(item.kind === 'notification' ? 'notification' : item.category)}</p>
        ${item.date ? `<time class="pv-story-meta" datetime="${esc(item.date)}">${esc(dateLabel(item.date))}</time>` : ''}
        <h2>${openable ? `<button type="button" data-pv-item="content" data-id="${esc(item.id)}">${title}</button>` : title}</h2>
        ${poster(item)}
        <div class="pv-article-copy">
          ${localized(item.bodyHeading) ? `<strong>${money(item.bodyHeading)}</strong>` : ''}
          ${formatted(item,'body')}
        ${facts((item.details || []).map((row) => [row.label, row.value, 'inline-money']))}
        </div>
      </article>`;
    }

    function newsList(club) {
      const stories = publicStories(club).filter(item => category === 'all' || item.category === category);
      return stories.length ? stories.map((item) => article(item, true)).join('') : category === 'all'
        ? empty('emptyNews') : empty('emptyCategory','category');
    }

    function clubPage(club) {
      let controls = '';
      let content;
      if (clubTab === 'info') {
        content = `<section class="pv-section">${facts([['phone', club.phone, '', 'phone']])}</section>`;
      } else if (clubTab === 'news') {
        controls = tabStrip(['all', ...Object.keys(RiverData.newsCategories)], category, 'category', text('news'), 'pv-categories');
        content = newsList(club);
      } else {
        const groups = scheduleGroups(club);
        controls = scheduleToolbar(groups);
        content = `<div class="pv-schedule" data-pv-schedule>${dayCards(groups, club)}</div>`;
      }

      return `<div data-club-cover>${clubBanner(club)}</div>
        <header class="pv-cover pv-club-heading">
          <div><h2>${esc(localized(club.name))}</h2>
          <p>${icon('map-pin')}${esc(localized(club.region))}</p></div>
        </header>
        <div class="pv-deck">${tabStrip(allowedTabs, clubTab, 'club-tab', text('navLabel'), 'pv-club-tabs')}${controls}</div>
        <div class="pv-content pv-club-${clubTab}">${content}</div>`;
    }

    function guaranteeSection(item, prizes = false) {
      if (tournamentStatus(item) === 'cancelled') return '';
      const guarantee = item.prizeGuarantee || (prizes ? item.guarantee || (!isPast(item) || /GTD/i.test(item.pool) ? item.pool : '') : '');
      if (!localized(guarantee)) return '';
      return `<section class="pv-section">${sectionTitle('guarantees')}${facts([
        ['guarantee', guarantee, 'money', 'money'],
        ['overlay', prizes || !isPast(item) ? item.overlay : '', 'money', 'money'],
      ])}</section>`;
    }

    function registrationState(item) {
      const cash = type === 'cash';
      if (!app.registrationOpen(item) || (!cash && !app.canAccess('players'))) return null;
      const registered = app.previewRegistration?.(item.id);
      const canRegister = app.canAccess('players') && item.publication === 'published' && app.registerPreview && !registered;
      const note = registered ? 'preregDone' : !canRegister ? 'preregUnavailable' : cash ? 'cashPreregSeat' : 'preregWaiting';
      return {canRegister, registered:Boolean(registered), note};
    }

    function entryBar(item, registration) {
      const cash = type === 'cash';
      const buyin = cash ? item.buyin : item.buyinLabel || item.buyins?.cost;
      return `<div class="pv-registration">
        ${buyin ? `<span><small>${label(cash ? 'buyinRange' : 'entryCost')}</small>${money(buyin, true)}</span>` : ''}
        ${registration.registered ? `<strong>${label('preregistered')}</strong>` :
          `<button class="pv-primary" type="button" data-pv-action="register"${registration.canRegister ? '' : ' disabled'}>${label('preregStart')}</button>`}
      </div>`;
    }

    function eventMain(item, club, registration) {
      const cash = type === 'cash';
      const status = cash ? item.status : tournamentStatus(item);
      const cancelled = status === 'cancelled';
      const exactCutoff = localized(item.lateEntryLabel);
      const cutoff = cancelled ? '' : exactCutoff || localized(item.lateEntry);
      const statusText = cancelled ? '' : statusLabel(item, cash, status);
      const plannedEnd = !cash && app.endFields?.(item);
      const count = item.playerCount || (item.participants?.length ? `${item.participants.filter(({table}) => table).length} / ${item.participants.length}` : '');
      return `<section class="pv-section pv-event-facts">
          ${registration ? `<div class="pv-session">
            <span class="vellum-icon">${icon(cash ? 'chips' : 'trophy')}</span>
            <div><h3>${label(registration.registered ? 'preregistered' : 'preregOpen')}</h3>
            <small>${esc(localized(club.name))}</small></div>
          </div>` : ''}
          <div class="pv-start">${icon('clock')}<div>
            <time datetime="${esc(item.date)}T${esc(item.time)}+08:00">${esc(dateLabel(item.date, {dateStyle:'full', timeStyle:'short'}, item.time))}</time>
            ${statusText ? `<strong data-status="${esc(status)}">${esc(statusText)}</strong>` : ''}
          </div></div>
          ${cutoff ? `<div class="pv-late">${icon('hourglass')}<div><small>${label('lateEntry')}</small><strong>${esc(cutoff)}</strong></div></div>` : ''}
          ${plannedEnd?.date && plannedEnd.time ? `<div class="pv-end">${icon('clock')}<div>
            <small>${label('plannedEnd')}</small>
            <time datetime="${esc(plannedEnd.date)}T${esc(plannedEnd.time)}+08:00">${esc(dateLabel(plannedEnd.date, {dateStyle:'long', timeStyle:'short'}, plannedEnd.time))}</time>
          </div></div>` : ''}
          ${!cash && hasResults(item) && count ? `<button class="pv-detail-button" type="button" data-pv-event-tab="players">
            ${icon('users')}<span>${label('playerCount')}</span><strong>${esc(count)}</strong>${icon('chevron')}
          </button>` : ''}
          ${facts(cash
            ? [['cashBlinds', item.blinds, 'money', 'layers'], ['buyinRange', item.buyin, 'money', 'money'], ['seats', `${item.seated} / ${item.total}`, '', 'seat']]
            : [['pool', item.pool, 'money', 'money'], ['averageStack', item.averageStack, '', 'layers'], ['totalChips', item.totalChips, '', 'layers']])}
          ${registration ? `<p class="pv-registration-state" role="status" tabindex="-1" data-registered="${registration.registered}">${label(registration.note)}</p>` : ''}
        </section>
        ${cash ? '' : guaranteeSection(item)}
        ${venueSection(item, club)}
        ${copy('eventInfo', item, cash ? 'note' : 'info')}
        ${cash ? '' : copy('rules', item, 'rules')}`;
    }

    function levelText(value) {
      return locale(`第 ${value} 級`, `第 ${value} 级`, `Level ${value}`);
    }

    function minutesText(value) {
      return locale(`${value} 分鐘`, `${value} 分钟`, `${value} min`);
    }

    function players(item) {
      const sourced = item.participants?.length ? item.participants :
        app.canAccess('players') ? app.data.players.filter((player) => player.eventId === item.id) : [];
      const roster = [...sourced].filter((player) => {
        const clues = [player.id, localized(player.name) || text('anonymous'), localized(player.country), player.table];
        return clues.some((part) => part != null && normalize(part).includes(normalize(playerQuery)));
      });
      roster.sort((a, b) => {
        if (playerSort === 'table') return (Number(a.table) || Infinity) - (Number(b.table) || Infinity) || (Number(a.seat) || 0) - (Number(b.seat) || 0);
        if (playerSort === 'country') return String(localized(a.country)).localeCompare(String(localized(b.country)), lang);
        return (Number(b.chips) || 0) - (Number(a.chips) || 0);
      });
      return roster.length ? `<ul class="pv-roster">
        ${roster.map((player, index) => {
          const time = player.eliminatedAt == null ? '' : new Intl.DateTimeFormat(lang, {hour:'numeric',minute:'2-digit',timeZone:'UTC'})
            .format(Date.UTC(2000, 0, 1, 0, player.eliminatedAt));
          const seat = player.table && player.seat
            ? locale(`第 ${player.table} 桌，第 ${player.seat} 座`, `第 ${player.table} 桌，第 ${player.seat} 座`, `Table ${player.table}, seat ${player.seat}`)
            : time && locale(`淘汰於 ${time}`, `淘汰于 ${time}`, `Eliminated at ${time}`);
          return `<li><span class="pv-player-mark">${icon('users')}</span>
            <div><small>${player.flag ? `<span role="img" aria-label="${esc(localized(player.country))}">${esc(player.flag)}</span> ` : ''}${esc(player.place || index + 1)}. #${esc(String(player.id).replace(/^#/, ''))}</small>
              <strong>${esc(localized(player.name) || text('anonymous'))}</strong>
              ${seat ? `<small>${esc(seat)}</small>` : ''}
            </div>${player.prize ? `<strong>${money(player.prize, true)}</strong>` : ''}
          </li>`;
        }).join('')}
      </ul>` : empty('emptyPlayers', playerQuery ? 'players' : '');
    }

    function playersPanel(item) {
      return `<section class="pv-section">
        ${tabStrip(['chips', 'table', 'country'], playerSort, 'player-sort', text('sort'), 'pv-player-sort')}
        <div data-pv-roster>${players(item)}</div>
      </section>`;
    }

    function buyins(item) {
      const b = item.buyins || {};
      const entryKey = Number(b.reentries) > 0 ? 'reentry' : 'entry';
      const from = b.openingBlinds
        ? locale(`開賽前（${b.openingBlinds}）`, `开赛前（${b.openingBlinds}）`, `Before start (${b.openingBlinds})`) : '';
      const closes = b.closingLevel ? (b.closingAfterBreak
        ? locale(`第 ${b.closingLevel} 級後休息`, `第 ${b.closingLevel} 级后休息`, `Break after Level ${b.closingLevel}`)
        : levelText(b.closingLevel)) : '';
      const until = b.closingBlinds ? locale(`${closes}（${b.closingBlinds}）`, `${closes}（${b.closingBlinds}）`, `${closes} (${b.closingBlinds})`) : closes;
      const breakdown = b.prizePool || b.fee
        ? `<details class="pv-breakdown">
            <summary>${icon('money')}<span>${label('cost')}</span><strong>${money(b.cost, true)}</strong>${icon('chevron')}</summary>
            ${facts([['intoPool', b.prizePool, 'money'], ['fee', b.fee, 'money', '', 'staffCost']])}
          </details>`
        : facts([['cost', b.cost, 'money', 'money']]);
      return `<section class="pv-section">${sectionTitle('buyins')}
        ${facts([['reentries', b.reentries, '', 'history']])}
        <h4>${label(entryKey)}</h4>
        ${facts([['chips', b.chips, '', 'layers']])}
        ${breakdown}
        ${facts([['buyinTotal', b.total, '', 'money'], ['from', from], ['until', until]])}
      </section>`;
    }

    function prizes(item) {
      return `${guaranteeSection(item, true)}
        <section class="pv-section">${facts([['pool', item.pool, 'money']])}</section>
        <section class="pv-section">${sectionTitle('payouts')}
          ${item.prizes?.length ? `<ol class="pv-payouts">${item.prizes.map(({place, amount}) =>
            `<li><span>${place < 4 ? icon('trophy') : ''}${esc(place)}.</span><strong>${money(amount, true)}</strong></li>`,
          ).join('')}</ol>` : empty('emptyPrizes')}
        </section>`;
    }

    function blindLevels(item) {
      return item.blinds?.length ? `<section class="pv-section" aria-label="${label('blinds')}">
        <ol class="pv-blinds">${item.blinds.map(({level, sb, bb, ante, minutes, breakMinutes, remaining}, index) => `<li>
          <div>${icon('hourglass')}<strong>${esc(levelText(level || index + 1))}</strong><small>${esc(minutesText(minutes))}</small></div>
          <div><strong>${esc(sb)} / ${esc(bb)}</strong>
            ${ante ? `<small>${esc(locale(`前注 ${ante}`, `前注 ${ante}`, `Ante ${ante}`))}</small>` : ''}
            ${remaining ? `<small class="pv-remaining">${esc(locale(`剩餘 ${remaining}`, `剩余 ${remaining}`, `${remaining} left`))}</small>` : ''}
          </div>
        </li>${breakMinutes ? `<li class="pv-break-row"><div>${icon('hourglass')}<strong>${label('break')}</strong><small>${esc(minutesText(breakMinutes))}</small></div></li>` : ''}`).join('')}</ol>
      </section>` : empty('emptyBlinds');
    }

    function detail(item, club) {
      const backTab = parentTab(type, item);
      const back = locale(`返回${text(backTab)}`, `返回${text(backTab)}`, `Back to ${text(backTab)}`);
      const status = type === 'tournament' ? tournamentStatus(item) : item.status;
      const cancelled = status === 'cancelled';
      const privateContent = !['published','sent'].includes(item.publication);
      const context = `<div class="pv-context">
        <button type="button" data-pv-back="${backTab}">${icon('arrow-left')}<span>${esc(back)}</span></button>
        <strong>${label(type === 'cash' ? 'cashDetails' : type === 'tournament' ? 'eventDetails' : item.kind === 'notification' ? 'notification' : 'news')}</strong>
        ${type === 'tournament' && item.publication === 'published' && !cancelled
          ? `<button type="button" class="pv-share" data-pv-action="share" aria-label="${label('share')}">${icon('share')}</button>` : '<span></span>'}
      </div>`;
      const privateNote = privateContent ? `<p class="pv-private">${label('private')}</p>` : '';
      if (type === 'content') return `${context}${privateNote}<div class="pv-content pv-club-news">${article(item)}</div>`;

      const tabs = type === 'tournament' && hasResults(item) ? EVENT_TABS : EVENT_TABS.filter((name) => name !== 'players');
      if (!tabs.includes(eventTab)) eventTab = 'main';
      const panel = type === 'cash' ? eventMain : {players:playersPanel, buyins, prizes, blinds:blindLevels}[eventTab] ?? eventMain;
      const registration = panel === eventMain ? registrationState(item) : null;
      const figure = eventFigure(item, type === 'cash');
      const day = dateLabel(item.date, {month:'numeric', day:'numeric', weekday:'short'});
      return `${context}${privateNote}
        <header class="pv-event-heading vellum-card" data-status="${esc(status)}">
          <div class="pv-session-meta">
            <span>${cancelled ? label('cancelled') : figure.value ? label(figure.key) : esc(localized(club.name))}</span>
            <time>${esc(day)}</time>
          </div>
          ${figure.value ? `<strong class="pv-figure">${money(figure.value, true)}</strong>` : ''}
          <div class="pv-session-meta"><h2>${money(item.title)}</h2><strong>${esc(item.time)}</strong></div>
          ${!registration && (figure.value || cancelled) ? `<p>${esc(localized(club.name))}</p>` : ''}
          ${localized(item.note) && type === 'tournament' ? `<p>${money(item.note)}</p>` : ''}
        </header>
        ${type === 'tournament' ? `<div class="pv-deck">
          ${tabStrip(tabs, eventTab, 'event-tab', text('detailNav'))}
          ${eventTab === 'players' ? searchBox('data-pv-player-search', 'searchPlayers', playerQuery) : ''}
        </div>` : ''}
        <div class="pv-content pv-event-content" data-status="${esc(status)}">${panel(item, club, registration)}</div>
        <div data-club-cover>${clubBanner(club, item)}</div>
        ${registration ? entryBar(item, registration) : ''}`;
    }

    function render({focus, top = false} = {}) {
      const club = find('club', clubId);
      const item = find(type, id);
      root.lang = lang;
      root.innerHTML = `<div class="pv-tools">
        <span class="pv-note">${esc(app.t('此處的登記僅供後台模擬。','此处的登记仅供后台模拟。','Registration here is a simulation.'))}</span>
        <label class="pv-select"><span>${label('previewLanguage')}</span>
          <select data-pv-lang aria-label="${label('previewLanguage')}">
            ${LANGUAGES.map(([value, name]) => `<option value="${value}"${lang === value ? ' selected' : ''}>${name}</option>`).join('')}
          </select>
        </label>
      </div><div class="pv-screen rr-ui">
        ${club && item ? type === 'club' ? clubPage(club) : detail(item, club)
          : empty(app.data.clubs.length ? 'unknown' : 'emptyClubs')}
      </div>`;
      if (returnButton) {
        const editing = backToEditor && !originalIsPast() && !historicalView(item);
        returnButton.toggleAttribute('data-pv-edit', Boolean(editing));
        returnButton.closest('.drawer-footer').hidden = !backToDetails && !editing;
      }
      if (top && scroller) scroller.scrollTop = 0;
      if (focus) root.querySelector(focus)?.focus({preventScroll:true});
      for (const selected of root.querySelectorAll('.pv-tabs [aria-pressed="true"], [data-pv-date][aria-pressed="true"]')) {
        revealSelection(selected);
      }
    }

    function revealSelection(button) {
      const rail = button.parentElement;
      const item = button.getBoundingClientRect();
      const bounds = rail.getBoundingClientRect();
      if (item.left < bounds.left) rail.scrollLeft += item.left - bounds.left;
      else if (item.right > bounds.right) rail.scrollLeft += item.right - bounds.right;
    }

    function updateSchedule() {
      const club = find('club', clubId);
      const groups = scheduleGroups(club);
      const rail = root.querySelector('[data-pv-dates]');
      rail.hidden = groups.size === 0;
      rail.innerHTML = dateButtons(groups);
      root.querySelector('[data-pv-schedule]').innerHTML = dayCards(groups, club);
      dateJump = null;
    }

    function setActiveDate(day) {
      if (!day) return;
      scheduleState().date = day;
      for (const button of root.querySelectorAll('[data-pv-date]')) {
        if (button.dataset.pvDate === day && button.getAttribute('aria-pressed') !== 'true') revealSelection(button);
        button.setAttribute('aria-pressed', String(button.dataset.pvDate === day));
      }
    }

    function deckHeight() {
      const deck = root.querySelector('.pv-deck');
      return deck && getComputedStyle(deck).position === 'sticky' ? deck.offsetHeight : 0;
    }

    function jumpTo(target) {
      if (!target || !scroller) return;
      scroller.scrollTop += target.getBoundingClientRect().top - scroller.getBoundingClientRect().top - deckHeight();
    }

    function modal(title, body, {registrable = false} = {}) {
      const sheet = document.createElement('dialog');
      const opener = document.activeElement;
      sheet.className = 'pv-modal rr-ui';
      sheet.lang = lang;
      sheet.setAttribute('aria-label', title);
      sheet.innerHTML = `<form method="dialog">
        <h2 tabindex="-1">${esc(title)}</h2>${body}
        <div class="pv-modal-actions">
          <button type="submit" value="dismiss" formnovalidate>${label('cancel')}</button>
          ${registrable ? `<button type="submit" value="registered" class="pv-primary" data-pv-confirm disabled>${label('preregStart')}</button>` : ''}
        </div>
      </form>`;
      root.append(sheet);
      sheet.addEventListener('close', () => {
        sheet.remove();
        if (opener?.isConnected) opener.focus({preventScroll:true});
      }, {once:true});
      sheet.showModal();
      sheet.querySelector('h2').focus({preventScroll:true});
      return sheet;
    }

    function showDirections(club, item) {
      const venue = localized(item?.venue) || localized(club.name);
      const address = localized(item?.address) || localized(club.address) || venue;
      const sheet = modal(locale(`前往 ${venue} 的路線`, `前往 ${venue} 的路线`, `Directions to ${venue}`),
        `<label class="pv-field">${label('address')}<textarea class="pv-share-link" rows="3" readonly>${esc(address)}</textarea></label>
        <p class="pv-modal-note" role="status">${label('directionsNote')}</p>`);
      const copy = document.createElement('button');
      copy.type = 'button';
      copy.className = 'pv-primary';
      copy.textContent = text('copyAddress');
      sheet.querySelector('.pv-modal-actions').append(copy);
      copy.addEventListener('click',async () => {
        const info = sheet.querySelector('.pv-modal-note');
        try {
          await navigator.clipboard.writeText(address);
          info.textContent = text('addressCopied');
        } catch {
          sheet.querySelector('textarea').select();
          info.textContent = text('copyManually');
        }
      });
    }

    function openRegistration(item, club) {
      const venue = localized(item.address) || localized(club.address);
      const clubName = localized(club.name);
      const title = localized(item.title);
      const when = dateLabel(item.date, {dateStyle:'full', timeStyle:'short'}, item.time);
      const buyin = type === 'cash' ? item.buyin : item.buyinLabel || item.buyins?.cost;
      const sheet = modal(text('prereg'),
        `<p><strong>${money(title)}</strong></p>
        <time datetime="${esc(item.date)}T${esc(item.time)}+08:00">${esc(when)}</time><p>${esc(clubName)}</p>
        ${buyin ? facts([[type === 'cash' ? 'buyinRange' : 'entryCost', buyin, 'money']]) : ''}
        ${venue ? `<div class="pv-modal-address">${paragraphs(venue)}
          <button type="button" data-pv-registration-map>${icon('map-pin')}${label('map')}</button></div>` : ''}
        <p>${label(type === 'cash' ? 'cashPreregSeat' : 'preregSeat')}</p>
        <label class="pv-confirm-check"><input type="checkbox" required>${label('preregConfirm')}</label>
        <p class="pv-modal-note" data-pv-hint>${label('preregHint')}</p>`,
        {registrable:true});
      sheet.querySelector('input').addEventListener('change', ({target}) => {
        sheet.querySelector('[data-pv-confirm]').disabled = !target.checked;
        sheet.querySelector('[data-pv-hint]').hidden = target.checked;
      });
      sheet.querySelector('[data-pv-registration-map]')?.addEventListener('click', () => showDirections(club, item));
      sheet.addEventListener('close', () => {
        if (sheet.returnValue !== 'registered' || !sheet.querySelector('input').checked) return;
        if (app.registerPreview?.(item.id)) render({focus:'.pv-registration-state'});
        else app.toast?.(app.t(...labels.preregFail));
      }, {once:true});
    }

    function shareEvent(item, club) {
      const details = [localized(item.title), dateLabel(item.date, {dateStyle:'long',timeStyle:'short'}, item.time),
        localized(item.address) || localized(club.address)].filter(Boolean).join('\n');
      const sheet = modal(text('share'),
        `<label class="pv-field">${label('shareNote')}<textarea class="pv-share-link" rows="4" readonly>${esc(details)}</textarea></label>`);
      sheet.querySelector('.pv-share-link').select();
    }

    root.addEventListener('change', ({target}) => {
      if (target.matches('[data-pv-lang]')) {
        previewLanguage = lang = target.value;
        render({focus:'[data-pv-lang]'});
      }
    });

    root.addEventListener('click', event => {
      const target = event.target;
      const link = target.closest('a[data-slide-link][href^="#"]');
      if (link) {
        event.preventDefault();
        const next = slideDestination(app, link.hash);
        if (!next) return;
        type = next.type;
        id = next.id;
        if (type === 'club') clubTab = next.tab;
        else eventTab = next.tab;
        category = 'all';
        playerQuery = '';
        dateJump = null;
        render({top:true});
        return;
      }
      const button = target.closest('button');
      if (!button) return;
      const {pvItem, pvBack, pvClubTab, pvEventTab, pvCategory, pvDate, pvFeature, pvPlayerSort, pvAction, pvClear} = button.dataset;
      if (pvClear === 'category') {
        category = 'all';
        render({focus:'[data-pv-category="all"]'});
      } else if (pvClear === 'schedule' || pvClear === 'players') {
        const input = root.querySelector(pvClear === 'schedule' ? '[data-pv-schedule-search]' : '[data-pv-player-search]');
        input.value = '';
        input.dispatchEvent(new Event('input', {bubbles:true}));
        input.focus();
      } else if (pvItem) {
        if (!app.canAccess(COLLECTIONS[pvItem])) return;
        listPosition = {tab:clubTab, category, top:scroller?.scrollTop || 0, id:button.dataset.id};
        type = pvItem;
        id = button.dataset.id;
        eventTab = 'main';
        playerQuery = '';
        playerSort = 'chips';
        render({focus:'[data-pv-back]', top:true});
      } else if (pvBack || pvClubTab || pvFeature) {
        const nextTab = pvBack || pvClubTab || 'news';
        if (!allowedTabs.includes(nextTab)) return;
        type = 'club';
        id = clubId;
        clubTab = nextTab;
        const prior = pvBack && listPosition?.tab === nextTab ? listPosition : null;
        category = prior?.category || 'all';
        listPosition = null;
        dateJump = null;
        render({focus:`[data-pv-club-tab="${clubTab}"]`, top:Boolean(pvBack)});
        if (prior && scroller) {
          scroller.scrollTop = prior.top;
          [...root.querySelectorAll('[data-pv-item]')].find(row => row.dataset.id === prior.id)?.focus({preventScroll:true});
        }
        if (pvFeature) {
          const story = [...root.querySelectorAll('[data-pv-story]')].find((row) => row.dataset.pvStory === pvFeature);
          jumpTo(story);
          story?.focus({preventScroll:true});
        }
      } else if (pvEventTab) {
        eventTab = pvEventTab;
        render({focus:`.pv-tabs [data-pv-event-tab="${eventTab}"]`});
      } else if (pvCategory) {
        category = pvCategory;
        render({focus:'[data-pv-category][aria-pressed="true"]'});
      } else if (pvDate) {
        const group = [...root.querySelectorAll('[data-pv-day]')].find((row) => row.dataset.pvDay === pvDate);
        setActiveDate(pvDate);
        jumpTo(group);
        dateJump = {offset:scroller?.scrollTop};
      } else if (pvPlayerSort) {
        playerSort = pvPlayerSort;
        render({focus:'[data-pv-player-sort][aria-pressed="true"]'});
      } else if (pvAction) {
        const club = find('club', clubId);
        const item = type === 'club' ? null : find(type, id);
        if (pvAction === 'register' && app.canAccess('players') && item?.publication === 'published' && app.registrationOpen(item)) openRegistration(item, club);
        if (pvAction === 'directions') showDirections(club, item);
        if (pvAction === 'share') shareEvent(item, club);
      }
    });

    returnButton?.addEventListener('click', () => {
      if (!backToDetails && (originalIsPast() || historicalView(find(type, id)))) return;
      app.closeDrawer();
      if (onBack) onBack();
      else app.edit(startType, startId);
    });

    root.addEventListener('input', ({target}) => {
      if (target.matches('[data-pv-schedule-search]')) {
        scheduleState().query = target.value;
        updateSchedule();
      } else if (target.matches('[data-pv-player-search]')) {
        playerQuery = target.value;
        root.querySelector('[data-pv-roster]').innerHTML = players(find('tournament', id));
      }
    });

    function updateScrollDate() {
      if (!root.isConnected) {
        scroller?.removeEventListener('scroll', updateScrollDate);
        return;
      }
      if (type !== 'club' || !SCHEDULE_TABS.includes(clubTab) || dateJump?.offset === scroller?.scrollTop) return;
      dateJump = null;
      const groups = Array.from(root.querySelectorAll('[data-pv-day]'));
      const edge = scroller.getBoundingClientRect().top + deckHeight() + 2;
      const latest = groups.filter((group) => group.getBoundingClientRect().top <= edge).at(-1) || groups[0];
      setActiveDate(latest?.dataset.pvDay);
    }

    scroller?.addEventListener('scroll', updateScrollDate, {passive:true});
    root.addEventListener('focusin', ({target}) => {
      if (!scroller || !target.closest('.pv-content') || !target.matches(':focus-visible')) return;
      const top = scroller.getBoundingClientRect().top + deckHeight();
      if (target.getBoundingClientRect().top < top) jumpTo(target);
    });
    dialog.addEventListener('close', () => scroller?.removeEventListener('scroll', updateScrollDate), {once:true});
    render();
  }

  window.RiverPreview = {open, slideDestination};
})();
