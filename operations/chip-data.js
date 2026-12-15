(() => {
  'use strict';

  const methods = {
    cash: ['現金', '现金', 'CASH'],
    transfer: ['轉帳', '转账', 'Transfer'],
  };
  const methodKeys = Object.keys(methods);
  const noteLimit = 300;
  const minute = 60_000;
  const fixtures = [
    {clubId:'studio', eventId:'doubleview-single-reentry', playerId:'RR-1042', name:'Milo V.', method:'transfer', status:'unpaid', minutesAgo:5},
    {clubId:'river', eventId:'hk-rose-monday-lunch', playerId:'RR-L203', name:'Sean M.', method:'cash', status:'unpaid', minutesAgo:11},
    {clubId:'studio', eventId:'doubleview-single-reentry', playerId:'RR-1057', name:'Tessa H.', method:'cash', status:'fulfilled', minutesAgo:18},
    {clubId:'river', eventId:'winter-cup', playerId:'RR-1121', name:'Aria Q.', method:'transfer', status:'fulfilled', minutesAgo:31},
    {clubId:'studio', eventId:'cash-northbank-friday', playerId:'RR-1103', name:'Jun A.', method:'cash', status:'fulfilled', minutesAgo:49},
    {clubId:'river', eventId:'hk-rose-monday-lunch', playerId:'RR-L201', name:'Nina Y.', method:'transfer', status:'fulfilled', minutesAgo:72},
    {clubId:'studio', name:'Avery K.', method:'cash', status:'cancelled', minutesAgo:96},
    {clubId:'river', name:'Jules P.', method:'transfer', status:'cancelled', minutesAgo:128},
  ];

  function digits(value) {
    const text = String(value ?? '').trim();
    return /^[0-9]+$/.test(text) ? text : '';
  }

  function positiveAmount(value) {
    const number = Number(value);
    return Number.isSafeInteger(number) && number > 0;
  }

  function dayPrefix(timestamp) {
    return 'CH-'+window.RiverTiming.today(timestamp).replaceAll('-','')+'-';
  }

  function translatedSnapshot(value) {
    const text = typeof value === 'object' && value ? value : {'zh-Hant':value, 'zh-Hans':value, en:value};
    const fallback = text['zh-Hant'] || text['zh-Hans'] || text.en || '';
    return {'zh-Hant':text['zh-Hant'] || fallback, 'zh-Hans':text['zh-Hans'] || fallback, en:text.en || fallback};
  }

  const retiredMethod = value => /^(?:split(?:\s+payment)?|分[開开]付款)$/i.test(String(value).trim());
  const separator = /[,，、;；/\n]+/;

  // Recorded events and older local snapshots contain translated, comma-separated lists.
  function prepare(data) {
    const tournaments = data.tournaments.concat((data.deletedClubs || []).flatMap(entry => entry.tournaments));
    for (const {buyins} of tournaments) {
      const previous = buyins?.paymentMethods;
      if (!previous) continue;
      const clean = (value,lang) => {
        const names = String(value).split(separator).map(name => name.trim()).filter(Boolean);
        if (!names.some(retiredMethod)) return value;
        const kept = names.filter(name => !retiredMethod(name));
        const index = lang === 'zh-Hant' ? 0 : lang === 'zh-Hans' ? 1 : 2;
        const options = kept.length ? kept : methodKeys.map(key => methods[key][index]);
        return options.join(index === 2 ? ', ' : '、');
      };
      buyins.paymentMethods = typeof previous === 'string' ? clean(previous,'en') :
        Object.fromEntries(Object.entries(previous).map(([lang,value]) => [lang,clean(value,lang)]));
    }
    const orders = ensure(data).concat((data.deletedClubs || []).flatMap(entry => entry.orders || []));
    for (const order of orders) {
      // Never infer how a past order was paid.
      order.paymentMethods = order.paymentMethods.filter(method => !retiredMethod(method));
      // Older snapshots could stop after payment. Do not charge or log payment again.
      if (order.status === 'paid') {
        const history = order.history ||= [];
        if (!history.some(entry => entry.status === 'fulfilled')) {
          const payment = history.find(entry => entry.status === 'paid');
          history.push({status:'fulfilled', at:payment?.at || order.at, actor:'system'});
        }
        order.status = 'fulfilled';
      }
    }
  }

  function availableMethods(value) {
    const text = value && typeof value === 'object' && !Array.isArray(value)
      ? value['zh-Hant'] || value['zh-Hans'] || value.en : value;
    if (!text) return ['cash'];
    const tokens = (Array.isArray(text) ? text : String(text).split(separator))
      .map(name => String(name).trim().toLowerCase());
    return methodKeys.filter(key => [key, ...methods[key]].some(label => tokens.includes(label.toLowerCase())));
  }

  function terms(event) {
    if (!event) return {currency:'HKD', amount:'', chips:'', min:'', max:'', methods:[...methodKeys]};

    const money = window.RiverMoney;
    const tournament = Boolean(event.buyins) || Array.isArray(event.blinds);
    const sources = tournament
      ? [event.pool, event.buyins?.cost, event.guarantee, event.prizeGuarantee, event.overlay]
      : [event.blinds, event.buyin];
    const currency = String(event.currency || sources.map(source => money.parse(source,'').currency).find(Boolean) || 'HKD').trim().toUpperCase();

    if (tournament) {
      const buyins = event.buyins || {};
      return {
        currency,
        amount:digits(money.parse(buyins.cost,currency).amount),
        chips:digits(money.parse(buyins.chips).amount),
        min:'',
        max:'',
        methods:availableMethods(buyins.paymentMethods),
      };
    }

    const range = money.pair(event.buyin, /[–—~～至-]/, currency);
    const min = digits(range.low);
    return {currency, amount:min, chips:min, min, max:digits(range.high), methods:[...methodKeys]};
  }

  function findEvent(data, clubId, id) {
    if (!id) return undefined;
    return [...data.tournaments, ...data.cash].find(event =>
      event.id === id && event.clubId === clubId && event.publication !== 'draft' &&
      !['ended','cancelled','closed'].includes(event.status));
  }

  const actorFields = actor => typeof actor === 'string' ? {actor} : actor;

  function orderRecord(input, id, at, role) {
    return {
      id,
      clubId:input.club.id,
      clubName:translatedSnapshot(input.club.name),
      playerId:input.playerId,
      playerName:input.playerName,
      eventId:input.event?.id || '',
      eventTitle:input.event ? translatedSnapshot(input.event.title) : '',
      currency:input.currency,
      amount:input.amount,
      chips:input.chips,
      paymentMethods:input.paymentMethods,
      note:input.note,
      status:'unpaid',
      at,
      history:[{status:'unpaid',at,...actorFields(role)}],
    };
  }

  function ensure(data) {
    if (Array.isArray(data.orders)) return data.orders;
    const now = Date.now();
    data.orders = fixtures.flatMap((fixture,index) => {
      const club = data.clubs.find(item => item.id === fixture.clubId);
      if (!club) return [];
      const player = data.players.find(item => item.id === fixture.playerId && item.clubId === club.id);
      const candidate = findEvent(data,club.id,fixture.eventId);
      const offer = terms(candidate);
      const event = positiveAmount(offer.amount) && positiveAmount(offer.chips) && offer.methods.length ? candidate : undefined;
      const available = event ? offer.methods : methodKeys;
      const started = now - fixture.minutesAgo * minute;
      const paymentMethod = available.includes(fixture.method) ? fixture.method : available[0];
      const order = orderRecord({
        club, event, playerId:player?.id || '', playerName:player?.name || fixture.name,
        currency:event ? offer.currency : 'HKD', amount:event ? offer.amount : '500',
        chips:event ? offer.chips : '500', paymentMethods:[paymentMethod], note:'',
      },dayPrefix(started)+String(fixtures.length - index).padStart(3,'0'), new Date(started).toISOString(),'staff');
      if (fixture.status !== 'unpaid') {
        advance(order, fixture.status === 'fulfilled' ? 'paid' : 'cancelled', 'staff', new Date(started + minute).toISOString());
      }
      return [order];
    });
    return data.orders;
  }

  function create(data, input, role, allOrders) {
    const club = data.clubs.find(item => item.id === input.clubId);
    const player = input.playerId && data.players.find(item => item.id === input.playerId && item.clubId === input.clubId);
    const playerName = String(player?.name || input.playerName || '').trim();
    const event = findEvent(data,input.clubId,input.eventId);
    const currency = String(input.currency || '').trim().toUpperCase();
    const amount = digits(input.amount);
    const chips = digits(input.chips);
    const offer = terms(event);
    const paymentMethods = Array.isArray(input.paymentMethods) ? [...new Set(input.paymentMethods)] : [];
    const outsideRange = (offer.min && Number(amount) < Number(offer.min))
      || (offer.max && Number(amount) > Number(offer.max));
    if (!club || !playerName || (input.playerId && !player) || (input.eventId && !event)
      || !/^[A-Z]{3}$/.test(currency) || (event && currency !== offer.currency)
      || !positiveAmount(amount) || !positiveAmount(chips) || outsideRange || !paymentMethods.length
      || paymentMethods.some(method => !offer.methods.includes(method)) || String(input.note ?? '').trim().length > noteLimit) return null;

    const orders = ensure(data);
    const now = new Date();
    const prefix = dayPrefix(now.getTime());
    const sequence = (allOrders || orders).reduce((largest,order) => {
      if (!order.id?.startsWith(prefix)) return largest;
      const suffix = digits(order.id.slice(prefix.length));
      return suffix ? Math.max(largest,Number(suffix)) : largest;
    },0)+1;
    const id = prefix+String(sequence).padStart(3,'0');
    const order = orderRecord({
      club, event, playerId:player?.id || '', playerName, currency, amount, chips,
      paymentMethods, note:String(input.note ?? '').trim(),
    },id,now.toISOString(),role);
    orders.unshift(order);
    return order;
  }

  function advance(order, action, role, at = new Date().toISOString()) {
    if (order?.status !== 'unpaid' || !['paid','cancelled'].includes(action)) return false;
    const history = order.history ||= [];
    // Payment and issuance share a single confirmation, actor and timestamp.
    const entry = {at,...actorFields(role)};
    if (action === 'paid') history.push({...entry,status:'paid'});
    order.status = action === 'paid' ? 'fulfilled' : 'cancelled';
    history.push({...entry,status:order.status});
    return true;
  }

  window.RiverChipData = {prepare, ensure, terms, create, advance, methods, noteLimit};
})();
