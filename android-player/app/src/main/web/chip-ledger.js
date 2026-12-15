// Shared by the standalone player, offline WebViews and operations.
// The preview server reads this JSON literal for the same players and opening entries.
(() => {
  'use strict';
  const fixtures = {
    "players": [
      ["RR-1001","Jamie Chan","jamie.chan@example.com"],
      ["RR-1002","Kai B.","kai.b@example.com"],
      ["RR-1003","Noa S.","noa.s@example.com"],
      ["RR-1042","Milo V.","milo.v@example.com"],
      ["RR-1057","Tessa H.","tessa.h@example.com"],
      ["RR-1086","Rowan C.","rowan.c@example.com"],
      ["RR-1103","Jun A.","jun.a@example.com"],
      ["RR-1142","Milo V.","miloven@example.com"],
      ["RR-L101","Nina Y.","nina.y@example.com"],
      ["RR-L102","Adrian L.","adrian.l@example.com"],
      ["RR-L103","Sean M.","sean.m@example.com"]
    ],
    "opening": [
      [100,"issue","system","studio",1000000000,0,"系統"],
      [71,"buy","studio","RR-L101",55000,3,"陳安"],
      [48,"buy","studio","RR-1103",500,4,"陳安"],
      [30,"buy","studio","RR-1001",36000,5,"陳安"],
      [17,"buy","studio","RR-1057",180000,6,"陳安"],
      [12,"send","RR-1001","RR-1042",25000,0,"Jamie Chan"],
      [8,"send","RR-1057","RR-1001",1800,0,"Tessa H."]
    ]
  };
  const admin = Boolean(document.querySelector('#drawer') && document.querySelector('#confirm'));
  const native = document.querySelector('meta[name="rr-native"]');
  // Only network previews use the operations service. Never switch to a
  // separate local balance on a temporary network failure.
  const shared = !native && /^https?:$/.test(location.protocol) &&
    (location.port === '8000' || location.port === '8888' || (admin && location.pathname === '/'));
  const endpoint = shared ? new URL('/chip-ledger.json', location.href) : null;
  if (endpoint && location.port === '8000') endpoint.port = '8888';
  const query = new URLSearchParams(location.search);
  const people = fixtures.players.map(([id,name,email]) => ({id,name,email}));
  const me = people.find(p => p.id === query.get('player'))?.id || 'RR-1001';
  const key = () => crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint32Array(4)), x => x.toString(16)).join('');
  const minute = 60000;
  const iso = time => new Date(time).toISOString();
  const day = time => iso(time+480*minute).slice(0,10).replaceAll('-','');
  const orderId = (time,index) => 'CH-'+day(time)+'-'+String(index).padStart(3,'0');
  const listeners = new Set();
  const storage = 'river-room-studio-ledger-v1';
  const fail = code => { throw new Error(code); };
  const opening = (started = Date.now()) => ({
    epoch:key(),started,
    events:fixtures.opening.map(([ago,type,from,to,amount,index,actor],i) => {
      const time = started-ago*minute;
      return {id:'TX-'+String(i+1).padStart(6,'0'),at:iso(time),type,from,to,amount,actor,
        orderId:index ? orderId(time-minute,index) : ''};
    })
  });

  // One event represents both sides. Balances are always derived from the journal.
  function project(snapshot) {
    const balances = new Map();
    const records = [], settled = new Map();
    for (const entry of snapshot.events) {
      const {type,from,to,amount,orderId} = entry;
      if (orderId) settled.set(orderId,entry);
      if (!admin && from !== me && to !== me && shared) continue;
      if (type === 'cancel') continue;
      const fromBefore = balances.get(from) || 0, toBefore = balances.get(to) || 0;
      const fromAfter = type === 'issue' || (shared && !admin && from !== me) ? 0 : fromBefore-amount;
      const toAfter = shared && !admin && to !== me ? 0 : toBefore+amount;
      balances.set(from,fromAfter);
      balances.set(to,toAfter);
      records.push({ ...entry,fromBefore,fromAfter,toBefore,toAfter });
    }
    return {balances,players:people,records:records.reverse(),settled};
  }
  let snapshot = opening(), view = project(snapshot), online = !shared, loaded = false;
  const balance = id => view.balances.get(id) || 0;
  function apply(data,local=false) {
    const changed = !online || !loaded || data.epoch !== snapshot.epoch || data.events.length !== snapshot.events.length;
    loaded = online = true;
    if (!changed) return;
    snapshot = data;
    view = project(snapshot);
    for (const fn of listeners) fn({local});
  }
  const valid = n => Number.isSafeInteger(n) && n > 0;
  function change(data,command) {
    if (!command) return data;
    if (command.epoch!==data.epoch) fail('stale');
    if (command.type==='reset') return opening();
    const {type,from,to,amount,requestId,orderId} = command;
    const current = project(data);
    if (type==='send') {
      const prior = data.events.find(event=>event.requestId===requestId);
      if (prior) {
        if (prior.from!==from || prior.to!==to || prior.amount!==amount) fail('duplicate');
        return data;
      }
      if (from!==me || from===to || !current.players.some(p=>p.id===to)) fail('invalid');
    } else {
      if (current.settled.has(orderId)) fail('duplicate');
      if (!orderId || !admin || from!=='studio') fail('invalid');
    }
    if (type!=='cancel') {
      if (!valid(amount) || !/^RR-[A-Za-z0-9-]+$/.test(to)) fail('invalid');
      const available = current.balances.get(from) || 0;
      if (available<amount) fail('funds');
      if (available!==command.before) fail('stale');
    }
    data.events.push({...command,id:'TX-'+String(data.events.length+1).padStart(6,'0'),at:iso(Date.now())});
    return data;
  }

  // A read/write IndexedDB transaction serializes simultaneous offline tabs.
  let dbPromise;
  function db() {
    return dbPromise ||= new Promise(resolve => {
      try {
        const req = indexedDB.open(storage,1);
        req.onupgradeneeded = () => req.result.createObjectStore('journal');
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch { resolve(null); }
    });
  }
  async function offline(command) {
    const database = await db();
    if (!database) {
      const stored = localStorage.getItem(storage);
      const data = change(JSON.parse(stored) || opening(),command);
      if (command || !stored) localStorage.setItem(storage,JSON.stringify(data));
      return data;
    }
    return new Promise((resolve,reject)=>{
      const tx = database.transaction('journal','readwrite');
      const store = tx.objectStore('journal'), req = store.get('studio');
      let next;
      req.onsuccess = () => {
        try {
          next = change(req.result || opening(),command);
          if (command || !req.result) store.put(next,'studio');
        } catch (error) { reject(error); tx.abort(); }
      };
      tx.oncomplete = () => resolve(next);
      tx.onabort = () => reject(new Error('offline'));
    });
  }
  async function request(command) {
    const url = new URL(endpoint);
    if (!admin) url.searchParams.set('player',me);
    if (loaded && !command) url.searchParams.set('since',snapshot.epoch+':'+snapshot.events.length);
    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort(),5000);
    try {
      const response = await fetch(url,{cache:'no-store', signal:controller.signal, ...(command ? {
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(command)
      } : {})});
      const result = await response.json();
      if (!response.ok) fail(result.error || 'offline');
      return result.unchanged ? snapshot : result;
    } finally { clearTimeout(timeout); }
  }
  let queue = Promise.resolve();
  function run(command) {
    const action = async ()=>{
      let data;
      try {
        data = await (shared ? request(command) : offline(command));
        if (!data?.epoch || !Array.isArray(data.events)) fail('offline');
      } catch(error) {
        if (['duplicate','stale','invalid','funds'].includes(error.message)) {
          refresh();
          throw error;
        }
        if (online) {
          online=false;
          for(const fn of listeners) fn({local:false});
        }
        fail('offline');
      }
      apply(data,Boolean(command));
      if (!command || command.type==='reset') return;
      const record = command.type === 'cancel' ? view.settled.get(command.orderId)
        : view.records.find(e => e.requestId===command.requestId);
      if (command.type!=='cancel' && !record) fail('stale');
      return record;
    };
    const result = queue.then(action);
    queue = result.catch(()=>{});
    return result;
  }
  const refresh = () => run().catch(()=>{});
  const ready = refresh();
  // Keep the two ports, separate browsers and offline windows in sync.
  document.addEventListener('visibilitychange',()=>{ if (!document.hidden) refresh(); });
  window.addEventListener('focus',refresh);
  if (!native) setInterval(()=>{ if (!document.hidden) refresh(); },3500);

  function settle(type,order,actor,to) {
    if (!admin || order.clubId !== 'studio' || order.status !== 'unpaid') return Promise.reject(new Error('invalid'));
    const recipient = view.players.find(player=>player.id===to);
    if (type === 'buy' && !recipient) return Promise.reject(new Error('invalid'));
    const playerName = recipient?.name || order.playerName;
    return run({type,epoch:snapshot.epoch,from:'studio',to,playerName,amount:Number(order.chips),before:balance('studio'),
      orderId:order.id,requestId:key(),actor,role:window.RiverOperations?.role,order:{
        id:order.id,clubId:'studio',clubName:order.clubName,playerId:to,playerName,
        currency:order.currency,amount:order.amount,chips:order.chips,at:order.at,eventId:order.eventId,eventTitle:order.eventTitle,
        history:order.history.slice(0,1)
      }});
  }
  window.RiverLedger = {
    me,ready,key,refresh,balance,
    get online(){return online;},
    get players(){return view.players;},
    get records(){return admin ? view.records : view.records.filter(row=>row.from===me||row.to===me);},
    get stock(){return balance('studio');},
    get started(){return snapshot.started;},
    get epoch(){return snapshot.epoch;},
    get settled(){return view.settled;},
    subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn);},
    issue:(order,actor,to=order.playerId)=>settle('buy',order,actor,to),
    cancel:(order,actor)=>settle('cancel',order,actor,order.playerId),
    reset:()=>admin ? run({type:'reset',epoch:snapshot.epoch}) : Promise.reject(new Error('invalid')),
    transfer(to,amount,requestId=key()){
      return run({type:'send',epoch:snapshot.epoch,from:me,to,amount,before:balance(me),requestId,
        actor:view.players.find(player=>player.id===me).name,orderId:''});
    }
  };
})();
