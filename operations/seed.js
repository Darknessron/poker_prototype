(() => {
  'use strict';

  // Reference date for the recorded historical rosters and sample articles.
  const recordingDate = '2026-12-11';
  const asset = (name) => '../assets/' + name;
  const media = {
    studio: asset('studio-sunday-banner.webp'),
    river: asset('river-winter-banner.webp'),
    sunday: asset('studio-sunday-banner.webp'),
    winter: asset('river-winter-banner.webp'),
    cashBlinds: asset('news-cash-blinds.webp'),
    newsTable: asset('news-table.webp'),
    newsShowdown: asset('news-showdown.webp'),
    checkIn: asset('news-check-in.webp'),
    saturdayStack: asset('news-saturday-stack.webp'),
    weekdayCash: asset('news-weekday-cash.webp'),
    roseSchedule: asset('news-rose-schedule.webp'),
    roseFreezeout: asset('news-rose-freezeout.webp'),
  };
  const images = {
    'studio-sunday-banner.webp': media.studio,
    'river-winter-banner.webp': media.river,
    'news-cash-blinds.webp': media.cashBlinds,
    'news-table.webp': media.newsTable,
    'news-showdown.webp': media.newsShowdown,
    'news-check-in.webp': media.checkIn,
    'news-saturday-stack.webp': media.saturdayStack,
    'news-weekday-cash.webp': media.weekdayCash,
    'news-rose-schedule.webp': media.roseSchedule,
    'news-rose-freezeout.webp': media.roseFreezeout,
  };

  const copy = (traditional, simplified, english) => ({
    'zh-Hant': traditional,
    'zh-Hans': simplified,
    en: english,
  });
  const recorded = window.RIVER_RECORDED;
  const recordedHistoryIds = new Set(recorded.pastEvents.map(event => event.id));
  const recordedTranslations = window.RIVER_RECORDED_TRANSLATIONS;
  const translated = (locale, text) => recordedTranslations[locale]?.[text] ?? text;
  const localized = (text = '') => copy(translated('zh-Hant-TW', text), translated('zh-Hans', text), text);
  const newsCategories = Object.fromEntries(Object.entries(recorded.newsCategories).map(([key, name]) =>
    [key.toLowerCase(), [translated('zh-Hant-TW', name), translated('zh-Hans', name), name]]
  ));

  function arrivalReminder() {
    return {
      id: 'rose-arrival-draft', clubId: 'river', kind: 'notification', category: 'announcement', date: recordingDate,
      publication: 'draft', cover: '', audience: 'event', eventId: 'winter-cup',
      title: copy('尖沙咀週五報到提醒', '尖沙咀周五报到提醒', 'Tsim Sha Tsui Friday check-in reminder'),
      body: copy(
        '已預先登記的玩家可於晚上 6 時起到 Club Rosé 接待櫃檯報到。',
        '已预先登记的玩家可于晚上 6 时起到 Club Rosé 接待柜台报到。',
        'Pre-registered players can check in at the Club Rosé welcome desk from 6:00 PM.'
      ),
    };
  }

  function migrateContents({contents = [], tournaments = []}) {
    // Backfill saves from the version without the draft. Keep edited and sent copies intact.
    const reminder = arrivalReminder();
    if (!contents.some(item => item.id === reminder.id) &&
        tournaments.some(item => item.id === reminder.eventId && item.clubId === reminder.clubId && item.status !== 'cancelled')) {
      contents.push(reminder);
    }
    for (const item of contents) {
      if (!Object.hasOwn(newsCategories, item.category)) {
        // Older snapshots grouped tournament and cash articles under General or Update.
        const original = recorded.news.find(article => article.id === item.id);
        item.category = original?.category.toLowerCase() ?? (item.feedKind === 'cash' ? 'cash' : 'announcement');
      }
      delete item.feedKind;
    }
  }

  function paragraphs(lines = []) {
    return copy(
      lines.map((line) => translated('zh-Hant-TW', line)).join('\n\n'),
      lines.map((line) => translated('zh-Hans', line)).join('\n\n'),
      lines.join('\n\n')
    );
  }
  const readImage = (filename) => filename ? (images[filename] ?? asset(filename)) : '';
  const hkFormat = new Intl.NumberFormat('en-HK');
  const prizeAmount = (amount) => 'HK$' + hkFormat.format(amount);
  const blindPair = /([\d.,]+K?)\s*\/\s*([\d.,]+K?)/i;

  function numericAmount(text) {
    const token = String(text ?? '').match(/[\d.,]+K?/i)?.[0];
    if (!token) return 0;
    return Number(token.replaceAll(',', '').replace(/K$/i, '')) * (/K$/i.test(token) ? 1000 : 1);
  }

  function lateEntryTime(source) {
    const match = /@\s*(\d{1,2}):(\d{2})(?:\s*(AM|PM))?\s*$/i.exec(source);
    if (!match) return '';
    const [, hours, minutes, period] = match;
    const hour = period ? (Number(hours) % 12) + (period.toUpperCase() === 'PM' ? 12 : 0) : Number(hours);
    return String(hour).padStart(2, '0') + ':' + minutes;
  }

  function buyinsFor(item, past, currentEvents) {
    const source = item.source;
    const opener = source.level?.match(blindPair);
    const cutoff = source.lateEntry?.match(/Level\s+(\d+)\s*\(([^)]+)\)/i);
    const openingBlinds = opener ? opener[1] + '/' + opener[2] : '100/200';
    const closingLevel = cutoff ? Number(cutoff[1]) : 9;
    const closingBlinds = cutoff?.[2] ?? '1K/2K';
    const recorded = item.buyins;
    if (recorded) {
      return {
        prizePool: '', fee: '', openingBlinds, closingLevel, closingBlinds,
        ...recorded,
        paymentMethods: localized(recorded.paymentMethods),
      };
    }

    const template = currentEvents.find((event) => event.clubId === item.clubId && event.buyins)?.buyins;
    const cost = numericAmount(source.buyin) || 150;
    const fee = Math.round(cost * 20) / 100;
    const currency = (amount) => hkFormat.format(amount) + ' HKD';
    return {
      paymentMethods: localized(template?.paymentMethods ?? 'CASH, Transfer'),
      reentries: template?.reentries ?? 1,
      chips: source.chips ?? template?.chips ?? '30K',
      cost: currency(cost),
      prizePool: currency(cost - fee),
      fee: currency(fee),
      total: past ? source.players?.split('/').at(-1)?.trim() : undefined,
      openingBlinds, closingLevel, closingBlinds,
    };
  }

  // Match the player panel's sample blind curve, with numeric fields the editor can update.
  function blindStructure(item, buyins) {
    const first = buyins.openingBlinds.match(blindPair).slice(1).map(numericAmount);
    const last = buyins.closingBlinds.match(blindPair).slice(1).map(numericAmount);
    const cutoffIndex = Math.max(1, buyins.closingLevel - (buyins.closingAfterBreak ? 0 : 1));
    const deepFreeze = item.id === 'deep-freeze-history';
    const fridayBounty = item.refKey === 'kenwick-upcoming';
    const singleReentry = item.refKey === 'doubleview-upcoming';
    const duration = Number((item.source.level ?? item.source.note)?.match(/(\d+)\s*min/i)?.[1]) || (deepFreeze ? 20 : 15);
    const count = deepFreeze ? 19 : fridayBounty ? 17 : buyins.closingLevel + 3;
    const breakAfter = buyins.closingAfterBreak ? buyins.closingLevel : singleReentry ? null : 7;

    return Array.from({ length: count }, (_, index) => {
      const level = index + 1;
      const [sb, bb] = index === 0 ? first : index === cutoffIndex ? last : first.map((start, position) => {
        const amount = start * (last[position] / start) ** (index / cutoffIndex);
        return Math.round(amount / 25) * 25;
      });
      const minutes = fridayBounty && index >= 12 && index < 15 ? 12 : duration;
      const row = { level, sb, bb, ante: bb, minutes };
      if (level === breakAfter) row.breakMinutes = deepFreeze ? 15 : 30;
      if (level === 1 && (fridayBounty || singleReentry)) row.remaining = '12:30';
      return row;
    });
  }

  function prizesFor(item, pool) {
    const explicit = item.source.payouts;
    if (explicit) {
      return explicit.filter((amount) => amount > 0).map((amount, index) => ({ place: index + 1, amount: prizeAmount(amount) }));
    }
    const total = numericAmount(pool);
    const shares = item.id === 'deep-freeze-history' ? [0.52, 0.29] : [0.42, 0.28, 0.18, 0.08];
    const payouts = shares.map((share) => Math.floor(total * share));
    payouts.push(total - payouts.reduce((sum, amount) => sum + amount, 0));
    return payouts.filter((amount) => amount > 0).map((amount, index) => ({ place: index + 1, amount: prizeAmount(amount) }));
  }

  const countries = [
    { name: copy('香港', '香港', 'Hong Kong'), flag: '🇭🇰' },
    { name: copy('日本', '日本', 'Japan'), flag: '🇯🇵' },
    { name: copy('新加坡', '新加坡', 'Singapore'), flag: '🇸🇬' },
  ];
  const freezeoutAliases = ['Milo V.', 'Tessa H.', 'Rowan C.'];

  function historyPlayers(item, prizes) {
    const playerCount = item.source.players?.match(/^\s*(\d+)\s*\/\s*(\d+)\s*$/);
    const active = Number(playerCount?.[1] ?? 1);
    const total = Number(playerCount?.[2] ?? 8);
    const stack = numericAmount(item.source.chips ?? item.buyins?.chips) || 30000;
    const salt = [...item.id].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
    const aliases = item.id === 'deep-freeze-history' ? freezeoutAliases : [];
    const [hour, minute] = item.time.split(':').map(Number);
    const start = hour * 60 + minute;
    const end = Math.max(start + 60, (20 + salt % 3) * 60);
    const eliminationInterval = Math.min(13, (end - start) / Math.max(total - 1, 1));

    return Array.from({ length: total }, (_, index) => {
      const region = countries[index % countries.length];
      return {
        id: 510 + salt % 100 + index * 13,
        name: aliases[index] ?? '',
        table: index < active ? Math.floor(index / 8) + 1 : '',
        seat: index < active ? (salt + index) % 8 + 1 : '',
        place: index + 1,
        eliminatedAt: end - Math.round(index * eliminationInterval),
        chips: Math.round(stack * (total + 1 - index) / 500) * 100,
        country: { ...region.name },
        flag: region.flag,
        prize: prizes[index]?.amount ?? '',
      };
    });
  }

  function slideData(club) {
    return club.slides.map(slide => ({
      cover: readImage(slide.image), href: slide.href, featured: Boolean(slide.featured),
      imageAlt: localized(slide.imageAlt), coverTitle: localized(slide.coverTitle), coverMeta: localized(slide.coverMeta),
    }));
  }

  function restoreSlides(club) {
    if (Array.isArray(club.slides)) return;
    const original = recorded.clubs.find(item => item.id === club.id);
    const defaults = original ? slideData(original) : [];
    // Retain a customized single cover without giving it the original promotion's link.
    if (defaults.length && club.cover === defaults[0].cover) {
      defaults[0] = {...defaults[0], coverTitle:club.coverTitle, coverMeta:club.coverMeta, imageAlt:club.imageAlt};
      club.slides = defaults;
    } else {
      club.slides = RiverSlides.items(club);
    }
  }

  function normalizeClub(club) {
    const slides = slideData(club);
    const first = slides[0];
    return {
      id: club.id,
      name: localized(club.name),
      region: localized(club.location ?? club.city),
      address: paragraphs(club.address),
      phone: club.phone ?? '',
      slides, cover: first.cover, imageAlt: first.imageAlt,
      coverTitle: first.coverTitle, coverMeta: first.coverMeta,
      featuredEventId: club.featuredEventId ?? '',
      featuredNewsId: club.featuredNewsId ?? '',
    };
  }

  function normalizeTournament(item, currentEvents) {
    const source = item.source;
    const past = item.date < recordingDate;
    const cancelled = source.status === 'Event cancelled';
    const pool = source.pool ?? source.guarantee ?? 'HK$3,000';
    const buyins = buyinsFor(item, past, currentEvents);
    const prizes = past && !cancelled ? prizesFor(item, pool) : [];
    return {
      id: item.id, clubId: item.clubId, date: item.date, time: item.time,
      title: localized(item.title),
      venue: localized(item.location),
      address: paragraphs(item.address),
      note: localized(source.note),
      lateEntry: lateEntryTime(source.lateEntry),
      lateEntryLabel: localized(source.lateEntry),
      sourceStatus: localized(source.status),
      pool,
      guarantee: source.guarantee ?? '',
      prizeGuarantee: source.prizeGuarantee ?? '',
      overlay: source.overlay ?? '',
      averageStack: source.averageStack ?? '',
      totalChips: source.totalChips ?? '',
      playerCount: source.players ?? '',
      preRegistration: Boolean(item.preRegistration),
      info: paragraphs(source.information),
      rules: paragraphs(item.rules),
      status: cancelled ? 'cancelled' : past ? 'ended' : 'scheduled',
      publication: 'published',
      buyins, prizes,
      blinds: blindStructure(item, buyins),
      participants: past && !cancelled ? historyPlayers(item, prizes) : [],
    };
  }

  function normalizeCash(item) {
    const source = item.source;
    const [seated, total] = source.players.split('/').map(Number);
    return {
      id: item.id, clubId: item.clubId, date: item.date, time: item.time,
      title: localized(item.title), venue: localized(item.location), address: paragraphs(item.address),
      note: localized(source.note), status: 'scheduled', publication: 'published', sourceStatus: localized(source.status),
      blinds: source.blinds, buyin: source.buyin, seated, total, preRegistration: item.preRegistration ?? true,
    };
  }

  function normalizeNews(article) {
    return {
      id: article.id, clubId: article.clubId, kind: 'news',
      category: article.category.toLowerCase(), date: article.date,
      title: localized(article.title), body: paragraphs(article.body),
      bodyHeading: localized(article.bodyHeading),
      cover: readImage(article.image), imageAlt: localized(article.imageAlt),
      poster: (article.poster ?? []).map(localized),
      details: (article.details ?? []).map(([label, value]) => ({ label: localized(label), value: localized(value) })),
      publication: 'published', audience: 'club', eventId: '',
    };
  }

  function player(id, clubId, eventId, name, table = '', seat = '') {
    return { id, clubId, eventId, name, status: seat ? 'checkedIn' : 'registered', table, seat };
  }

  function addLunchEvent(data) {
    const id = 'hk-rose-monday-lunch';
    const club = data.clubs.find(item => item.id === 'river');
    if (!club || data.tournaments.some(item => item.id === id)) return;
    const entry = recorded.events.find(item => item.id === 'hk-rose-midweek-deep-stack');
    const event = normalizeTournament(entry,recorded.events);
    data.tournaments.push({
      ...event, id, venue:club.name, address:club.address, status:'live',
      title:copy('尖沙咀午間深籌碼賽','尖沙咀午间深筹码赛','Tsim Sha Tsui Lunch Deep Stack'),
      date:'2026-12-14', time:'11:00', endDate:'2026-12-14', endTime:'14:15',
      lateEntry:'13:00', lateEntryLabel:copy('第 8 級（800/1.6K）13:00','第 8 级（800/1.6K）13:00','Level 8 (800/1.6K) at 13:00'),
      info:copy('午間賽採 45,000 起始籌碼，每級 15 分鐘。','午间赛采用 45,000 起始筹码，每级 15 分钟。','Start with 45,000 chips and play 15-minute levels.'),
      sourceStatus:undefined
    });
    data.players.push(
      player('RR-L201',club.id,id,'Nina Y.',1,1),
      player('RR-L202',club.id,id,'Adrian L.',1,2),
      player('RR-L203',club.id,id,'Sean M.')
    );
  }

  function seed() {
    const clubs = recorded.clubs.map(normalizeClub);
    const allEvents = [...recorded.events, ...recorded.pastEvents];
    const currentEvents = allEvents.filter((item) => item.date >= recordingDate);
    const tournaments = allEvents.map(item => {
      const event = normalizeTournament(item, currentEvents);
      const end = RiverTiming.endFields(event);
      return {...event,endDate:end.date,endTime:end.time};
    });
    const cash = recorded.cashTables.map(normalizeCash);
    const players = [
      player('RR-1042', 'studio', 'doubleview-single-reentry', 'Milo V.'),
      player('RR-1057', 'studio', 'doubleview-single-reentry', 'Tessa H.', 1, 2),
      player('RR-1086', 'studio', 'doubleview-single-reentry', 'Rowan C.', 1, 4),
      player('RR-1103', 'studio', 'cash-northbank-friday', 'Jun A.'),
      player('RR-1121', 'river', 'winter-cup', 'Aria Q.'),
      player('RR-1155', 'river', 'winter-cup', 'Kai B.', 1, 2),
      player('RR-1168', 'river', 'winter-cup', 'Noa S.'),
    ];
    const contents = [
      ...recorded.news.map(normalizeNews),
      {
        id: 'cash-blinds-draft', clubId: 'studio', kind: 'news', category: 'cash', date: recordingDate,
        publication: 'draft', cover: media.cashBlinds, audience: 'club', eventId: '',
        title: copy('長沙灣週五現金桌盲注更新', '长沙湾周五现金桌盲注更新', 'Cheung Sha Wan Friday cash-table blinds update'),
        body: copy(
          '週五晚上 6 時在長沙灣開桌，盲注為 HK$10 / HK$20，買入範圍為 HK$500–HK$1,500。請先到接待櫃檯報到。',
          '周五晚上 6 时在长沙湾开桌，盲注为 HK$10 / HK$20，买入范围为 HK$500–HK$1,500。请先到接待柜台报到。',
          'The Cheung Sha Wan Friday cash table opens at 6:00 PM with HK$10 / HK$20 blinds and a buy-in range of HK$500–HK$1,500. Please check in at the welcome desk.'
        ),
      },
      arrivalReminder(),
    ];
    const logs = [
      { id: 'log-104', clubId: 'studio', action: 'checkIn', actor: 'staff', at: '2026-12-11T06:46:00Z', subject: 'Tessa H. · RR-1057' },
      { id: 'log-103', clubId: 'studio', action: 'seat', actor: 'staff', at: '2026-12-11T06:32:00Z', subject: 'Rowan C. · RR-1086' },
      { id: 'log-102', clubId: 'river', action: 'publish', actor: 'editor', at: '2026-12-11T02:18:00Z', subject: localized(recorded.events[0].title) },
      { id: 'log-101', clubId: 'studio', action: 'cancel', actor: 'manager', at: '2026-12-10T05:05:00Z', subject: localized(recorded.pastEvents[0].title) },
      { id: 'log-100', clubId: 'studio', action: 'publish', actor: 'editor', at: '2026-12-05T01:00:00Z', subject: localized(recorded.news[1].title) },
    ];

    const data = { clubs, tournaments, cash, players, contents, logs };
    addLunchEvent(data);
    return data;
  }

  window.RiverData = {seed, addLunchEvent, newsCategories, migrateContents, restoreSlides, isRecordedHistory:id => recordedHistoryIds.has(id), media};
})();
