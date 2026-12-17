(() => {
  'use strict';

  const noteLimit = 300;
  const minute = 60_000;
  const fixtures = [
    {playerId:'RR-1001', name:'Jamie Chan', chips:'3000', status:'unpaid', minutesAgo:3},
    {eventId:'doubleview-single-reentry', playerId:'RR-1042', name:'Milo V.', status:'unpaid', minutesAgo:5},
    {eventId:'hk-studio-monday-lunch', playerId:'RR-L103', name:'Sean M.', status:'unpaid', minutesAgo:11},
    {eventId:'doubleview-single-reentry', playerId:'RR-1057', name:'Tessa H.', status:'fulfilled', minutesAgo:18},
    {eventId:'hk-studio-friday-bounty', playerId:'RR-1001', name:'Jamie Chan', status:'fulfilled', minutesAgo:31},
    {playerId:'RR-1103', name:'Jun A.', status:'fulfilled', minutesAgo:49},
    {eventId:'hk-studio-monday-lunch', playerId:'RR-L101', name:'Nina Y.', status:'fulfilled', minutesAgo:72},
    {name:'Avery K.', status:'cancelled', minutesAgo:96},
    {name:'Jules P.', status:'cancelled', minutesAgo:128},
  ];

  function digits(value) {
    const text = String(value ?? '').trim();
    return /^[0-9]+$/.test(text) ? text : '';
  }

  function positivePoints(value) {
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

  // An older snapshot or shared journal may reference a session that no longer exists.
  // Retain issued points and their history, without linking back to that session.
  function normalizeOrder(data,order) {
    if (!('currency' in order || 'amount' in order || 'paymentMethods' in order)) return;
    delete order.paymentMethods;
    delete order.currency;
    delete order.amount;
    const event = data.tournaments.find(item => item.id === order.eventId);
    order.eventId = event?.id || '';
    order.eventTitle = event ? translatedSnapshot(event.title) : '';
  }

  function prepare(data) {
    for (const order of ensure(data)) {
      normalizeOrder(data,order);
      if (order.status === 'paid') {
        const history = order.history ||= [];
        if (!history.some(entry => entry.status === 'fulfilled')) {
          const confirmation = history.find(entry => entry.status === 'paid');
          history.push({status:'fulfilled', at:confirmation?.at || order.at, actor:'system'});
        }
        order.status = 'fulfilled';
      }
    }
  }

  function startingPoints(event) {
    const points = RiverData.numericAmount(event?.buyins?.chips);
    return positivePoints(points) ? String(points) : '';
  }

  function findEvent(data, clubId, id) {
    if (!id) return undefined;
    return data.tournaments.find(event =>
      event.id === id && event.clubId === clubId && event.publication === 'published' &&
      ['scheduled','live'].includes(event.status));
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
      chips:input.chips,
      note:input.note,
      status:'unpaid',
      at,
      history:[{status:'unpaid',at,...actorFields(role)}],
    };
  }

  function ensure(data) {
    if (Array.isArray(data.orders)) return data.orders;
    const now = window.RiverLedger?.started || Date.now();
    const club = data.clubs.find(item => item.id === RiverData.clubId);
    if (!club) return [];
    data.orders = fixtures.map((fixture,index) => {
      const player = data.players.find(item => item.id === fixture.playerId && item.clubId === club.id)
        || window.RiverLedger?.players.find(item => item.id === fixture.playerId);
      const candidate = findEvent(data,club.id,fixture.eventId);
      const points = startingPoints(candidate);
      const event = points ? candidate : undefined;
      const started = now - fixture.minutesAgo * minute;
      const order = orderRecord({
        club, event, playerId:player?.id || '', playerName:player?.name || fixture.name,
        chips:points || fixture.chips || '500', note:'',
      },dayPrefix(started)+String(fixtures.length - index).padStart(3,'0'), new Date(started).toISOString(),'staff');
      if (fixture.status !== 'unpaid') {
        advance(order, fixture.status === 'fulfilled' ? 'paid' : 'cancelled', 'staff', new Date(started + minute).toISOString());
      }
      return order;
    });
    return data.orders;
  }

  function create(data, input, role) {
    if (input.clubId !== RiverData.clubId) return null;
    const club = data.clubs.find(item => item.id === input.clubId);
    const player = input.playerId && (data.players.find(item => item.id === input.playerId && item.clubId === input.clubId)
      || window.RiverLedger?.players.find(item => item.id === input.playerId));
    const playerName = String(player?.name || input.playerName || '').trim();
    const event = findEvent(data,input.clubId,input.eventId);
    const chips = digits(input.chips);
    if (!club || !playerName || (input.playerId && !player) || (input.eventId && !event)
      || !positivePoints(chips)
      || String(input.note ?? '').trim().length > noteLimit) return null;

    const orders = ensure(data);
    const now = new Date();
    const prefix = dayPrefix(now.getTime());
    // Counters on separate devices can create orders on the same day.
    const id = prefix + RiverLedger.key().slice(0,8).toUpperCase();
    const order = orderRecord({
      club, event, playerId:player?.id || '', playerName, chips,
      note:String(input.note ?? '').trim(),
    },id,now.toISOString(),role);
    orders.unshift(order);
    return order;
  }

  function advance(order, action, role, at = new Date().toISOString()) {
    if (order?.status !== 'unpaid' || !['paid','cancelled'].includes(action)) return false;
    const history = order.history ||= [];
    // Confirm and issue in one action with the same actor and timestamp.
    const entry = {at,...actorFields(role)};
    if (action === 'paid') history.push({...entry,status:'paid'});
    order.status = action === 'paid' ? 'fulfilled' : 'cancelled';
    history.push({...entry,status:order.status});
    return true;
  }

  // Replay confirmed orders from the journal without issuing any points twice.
  function sync(data) {
    if (!RiverLedger.available) return;
    if (data.chipEpoch && data.chipEpoch !== RiverLedger.epoch) {
      delete data.orders;
      ensure(data);
    }
    if (!data.chipEpoch) {
      // Legacy browsers may have generated the same example orders on an older day.
      const initial = ensure({...data, orders:undefined});
      for (const sample of initial) {
        if (data.orders.some(order => order.id === sample.id)) continue;
        const earlier = data.orders.find(order => order.id.endsWith(sample.id.slice(-4))
          && order.playerId === sample.playerId && order.history?.[0]?.actor === 'staff'
          && !order.history[0].actorId && order.status === sample.status);
        if (earlier && sample.status === 'fulfilled') earlier.ledgerOrderId = sample.id;
        else if (!earlier && sample.status !== 'cancelled') data.orders.push(sample);
      }
    }
    data.chipEpoch = RiverLedger.epoch;
    const orders = new Map(data.orders.map(order => [order.ledgerOrderId || order.id,order]));
    for (const [id,entry] of RiverLedger.settled) {
      let order = orders.get(id);
      if (!order && entry.order) {
        order = {...entry.order, history:[...entry.order.history], status:'unpaid', note:''};
        normalizeOrder(data,order);
        data.orders.unshift(order);
      }
      if (!order || order.status !== 'unpaid') continue;
      if (entry.type === 'buy') {
        order.playerId = entry.to;
        order.playerName = entry.playerName || order.playerName;
      }
      advance(order,entry.type === 'buy' ? 'paid' : 'cancelled',
        {actor:entry.role || 'staff',actorName:entry.actor},entry.at);
    }
  }

  window.RiverChipData = {prepare, ensure, startingPoints, create, advance, sync, noteLimit};
})();
