(() => {
  'use strict';

  // Reference date for the recorded historical rosters and sample articles.
  const recordingDate = '2026-12-11';
  const asset = (name) => '../assets/' + name;
  const media = {
    studio: asset('studio-sunday-banner.webp'),
    sunday: asset('studio-sunday-banner.webp'),
    newsTable: asset('news-table.webp'),
    newsShowdown: asset('news-showdown.webp'),
    checkIn: asset('news-check-in.webp'),
    saturdayStack: asset('news-saturday-stack.webp'),
  };
  const images = {
    'studio-sunday-banner.webp': media.studio,
    'news-table.webp': media.newsTable,
    'news-showdown.webp': media.newsShowdown,
    'news-check-in.webp': media.checkIn,
    'news-saturday-stack.webp': media.saturdayStack,
  };

  const copy = (traditional, simplified, english) => ({
    'zh-Hant': traditional,
    'zh-Hans': simplified,
    en: english,
  });
  const recorded = window.RIVER_RECORDED;
  const clubId = recorded.clubs[0].id;
  const recordedHistoryIds = new Set(recorded.pastEvents.map(event => event.id));
  const recordedTranslations = window.RIVER_RECORDED_TRANSLATIONS;
  const translated = (locale, text) => recordedTranslations[locale]?.[text] ?? text;
  const localized = (text = '') => copy(translated('zh-Hant-TW', text), translated('zh-Hans', text), text);
  const newsCategories = Object.fromEntries(Object.entries(recorded.newsCategories).map(([key, name]) =>
    [key.toLowerCase(), [translated('zh-Hant-TW', name), translated('zh-Hans', name), name]]
  ));

  function arrivalReminder() {
    return {
      id: 'studio-arrival-draft', clubId, kind: 'notification', category: 'announcement', date: recordingDate,
      publication: 'draft', cover: '', audience: 'event', eventId: 'hk-studio-friday-bounty',
      title: copy('長沙灣週五報到提醒', '长沙湾周五报到提醒', 'Cheung Sha Wan Friday check-in reminder'),
      body: copy(
        '已預先登記的玩家可於晚上 6 時起到長沙灣接待櫃檯報到。',
        '已预先登记的玩家可于晚上 6 时起到长沙湾接待柜台报到。',
        'Pre-registered players can check in at the Cheung Sha Wan welcome desk from 6:00 PM.'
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
        const original = recorded.news.find(article => article.id === item.id);
        item.category = original?.category.toLowerCase() ?? 'announcement';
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
  const formatPoints = new Intl.NumberFormat('en-US', {maximumFractionDigits: 0}).format;
  const blindPair = /([\d.,]+K?)\s*\/\s*([\d.,]+K?)/i;

  function numericAmount(text) {
    const token = String(text ?? '').match(/\d[\d.,]*K?/i)?.[0];
    if (!token) return 0;
    return Number(token.replaceAll(',', '').replace(/K$/i, '')) * (/K$/i.test(token) ? 1000 : 1);
  }

  // Old snapshots have a separate table collection. Migrate in memory on read
  // so previously saved tournament edits, accounts and attendance still work.
  function migratePoints(data) {
    if (!Array.isArray(data.cash)) return;
    const removed = new Set(data.cash.map(row => row.id));
    delete data.cash;
    data.players = data.players.filter(row => !removed.has(row.eventId));
    data.contents = data.contents.filter(row =>
      row.category !== 'cash' && row.feedKind !== 'cash' && !removed.has(row.eventId));
    const tableReference = /[現现]金桌|\bcash[ -](?:tables?|games?)\b/i;
    const oldCopy = /\p{Sc}|[買买]入|[賞赏獎奖]金|\bpayouts?\b/u;
    const defaults = seed();
    function updateTitle(value) {
      if (typeof value === 'string') {
        return value.replace(/賞金/g,'獎勵').replace(/赏金/g,'奖励')
          .replace(/單次買入/g,'單次入場').replace(/单次买入/g,'单次入场')
          .replace(/\s*(?:·|｜|（)\s*(?:保[證证底][獎奖]池 )?(?:[A-Z]{1,3})?\p{Sc}[\d,.]+(?: GTD)?）?$/u,'');
      }
      if (value && typeof value === 'object') {
        for (const key of Object.keys(value)) value[key] = updateTitle(value[key]);
      }
      return value;
    }
    function refresh(row, original, fields) {
      if (!original) return;
      for (const key of fields) {
        const text = JSON.stringify(row[key]);
        if (tableReference.test(text) || oldCopy.test(text)) row[key] = original[key];
      }
    }
    function convert(row, fields) {
      for (const key of fields) {
        if (row?.[key]) row[key] = formatPoints(numericAmount(row[key]));
      }
    }
    for (const event of data.tournaments) {
      delete event.currency;
      delete event.buyinLabel;
      convert(event, ['pool','guarantee','prizeGuarantee','overlay']);
      convert(event.buyins, ['cost','prizePool','fee']);
      if (event.buyins) delete event.buyins.paymentMethods;
      for (const prize of event.prizes || []) convert(prize, ['amount']);
      for (const player of event.participants || []) convert(player, ['prize']);
      event.title = updateTitle(event.title);
      refresh(event, defaults.tournaments.find(row => row.id === event.id), ['note','info','rules']);
    }
    for (const article of data.contents) {
      article.title = updateTitle(article.title);
      refresh(article, defaults.contents.find(row => row.id === article.id), ['body','poster','details']);
    }
    for (const club of data.clubs) {
      if (Array.isArray(club.slides)) {
        club.slides = club.slides.filter(slide => slide.href !== '#club/studio/cash' && !tableReference.test(JSON.stringify(slide.coverTitle)));
      }
      for (const slide of [club, ...(club.slides || [])]) {
        slide.coverTitle = updateTitle(slide.coverTitle);
        slide.imageAlt = updateTitle(slide.imageAlt);
      }
    }
    data.logs = data.logs.filter(log => !tableReference.test(JSON.stringify(log.subject)));
    for (const log of data.logs) {
      const order = data.orders?.find(row => String(log.subject).startsWith(row.id+' · '));
      if (order) {
        const label = [order.id, order.playerName, formatPoints(order.chips)].join(' · ');
        log.subject = copy(label+' 積分',label+' 积分',label+' points');
      } else {
        log.subject = updateTitle(log.subject);
      }
    }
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
      };
    }

    const template = currentEvents.find((event) => event.clubId === item.clubId && event.buyins)?.buyins;
    const cost = numericAmount(source.buyin) || 150;
    const fee = Math.round(cost * 0.2);
    return {
      reentries: template?.reentries ?? 1,
      chips: source.chips ?? template?.chips ?? '30K',
      cost: formatPoints(cost),
      prizePool: formatPoints(cost - fee),
      fee: formatPoints(fee),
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
      return explicit.filter((amount) => amount > 0).map((amount, index) => ({ place: index + 1, amount: formatPoints(amount) }));
    }
    const total = numericAmount(pool);
    const shares = item.id === 'deep-freeze-history' ? [0.52, 0.29] : [0.42, 0.28, 0.18, 0.08];
    const payouts = shares.map((share) => Math.floor(total * share));
    payouts.push(total - payouts.reduce((sum, amount) => sum + amount, 0));
    return payouts.filter((amount) => amount > 0).map((amount, index) => ({ place: index + 1, amount: formatPoints(amount) }));
  }

  const countries = [
    copy('香港', '香港', 'Hong Kong'),
    copy('日本', '日本', 'Japan'),
    copy('新加坡', '新加坡', 'Singapore'),
  ];
  const freezeoutAliases = ['Milo V.', 'Tessa H.', 'Rowan C.'];

  function historyPlayers(item, prizes) {
    const total = Number(item.source.players?.match(/\/\s*(\d+)\s*$/)?.[1] ?? 8);
    const salt = [...item.id].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
    const aliases = item.id === 'deep-freeze-history' ? freezeoutAliases : [];
    return Array.from({ length: total }, (_, index) => ({
      id: 510 + salt % 100 + index * 13,
      name: aliases[index] ?? '',
      place: index + 1,
      country: countries[index % countries.length],
      prize: prizes[index]?.amount ?? '',
    }));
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
    };
  }

  function normalizeTournament(item, currentEvents) {
    const source = item.source;
    const past = item.date < recordingDate;
    const cancelled = source.status === 'Event cancelled';
    const pool = source.pool ?? source.guarantee ?? '3,000';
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

  function player(id, eventId, name, table = '', seat = '') {
    return { id, clubId, eventId, name, status: seat ? 'checkedIn' : 'registered', table, seat };
  }

  function seed() {
    const clubs = recorded.clubs.map(normalizeClub);
    const allEvents = [...recorded.events, ...recorded.pastEvents];
    const currentEvents = allEvents.filter((item) => item.date >= recordingDate);
    const tournaments = allEvents.map(item => {
      const event = normalizeTournament(item, currentEvents);
      if (item.id === 'hk-studio-monday-lunch') {
        return {...event, status:'live', endDate:item.date, endTime:'14:15', sourceStatus:undefined};
      }
      const end = RiverTiming.endFields(event);
      return {...event,endDate:end.date,endTime:end.time};
    });
    const players = [
      player('RR-1042', 'doubleview-single-reentry', 'Milo V.'),
      player('RR-1057', 'doubleview-single-reentry', 'Tessa H.', 1, 2),
      player('RR-1086', 'doubleview-single-reentry', 'Rowan C.', 1, 4),
      player(recorded.playerId, 'hk-studio-friday-bounty', 'Jamie Chan', 1, 2),
      player('RR-1002', 'hk-studio-friday-bounty', 'Kai B.', 1, 3),
      player('RR-1003', 'hk-studio-friday-bounty', 'Noa S.'),
      player('RR-L101', 'hk-studio-monday-lunch', 'Nina Y.', 1, 1),
      player('RR-L102', 'hk-studio-monday-lunch', 'Adrian L.', 1, 2),
      player('RR-L103', 'hk-studio-monday-lunch', 'Sean M.'),
    ];
    const contents = [
      ...recorded.news.map(normalizeNews),
      arrivalReminder(),
    ];
    const logs = [
      { id: 'log-104', clubId, action: 'checkIn', actor: 'staff', at: '2026-12-11T06:46:00Z', subject: 'Tessa H. · RR-1057' },
      { id: 'log-103', clubId, action: 'seat', actor: 'staff', at: '2026-12-11T06:32:00Z', subject: 'Rowan C. · RR-1086' },
      { id: 'log-105', clubId, action: 'publish', actor: 'editor', at: '2026-12-11T02:18:00Z', subject: localized(recorded.events.find(item => item.id === 'hk-studio-friday-bounty').title) },
      { id: 'log-101', clubId, action: 'cancel', actor: 'manager', at: '2026-12-10T05:05:00Z', subject: localized(recorded.pastEvents[0].title) },
      { id: 'log-100', clubId, action: 'publish', actor: 'editor', at: '2026-12-05T01:00:00Z', subject: localized(recorded.news[1].title) },
    ];

    return { clubs, tournaments, players, contents, logs };
  }

  window.RiverData = {clubId, seed, newsCategories, numericAmount, migratePoints, migrateContents, restoreSlides, isRecordedHistory:id => recordedHistoryIds.has(id), media};
})();
