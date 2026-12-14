(async () => {
  'use strict';

  const icons = {
    account: '<circle cx="9" cy="7.5" r="3.5"/><path d="M2 20v-1a6 6 0 0 1 10-4.5M18 12l4 1.5v3c0 2-1.7 3.9-4 5-2.3-1.1-4-3-4-5v-3z"/>',
    unlock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0M12 15v2"/>',
    chips: '<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="5.5"/><path d="M12 2.5v4m0 11v4M2.5 12h4m11 0h4M5.3 5.3l2.8 2.8m7.8 7.8 2.8 2.8m0-13.4-2.8 2.8m-7.8 7.8-2.8 2.8"/>',
    receipt: '<path d="M5 3h14v18l-3.5-2-3.5 2-3.5-2L5 21V3Zm4 5h6m-6 4h6"/>',
    wallet: '<path d="M20 8H5a2 2 0 0 1-2-2m0 0a2 2 0 0 1 2-2h12v4M3 6v12a2 2 0 0 0 2 2h15V8m0 4h-4v4h4"/>',
    brand: '<path d="M12 3C9.3 7 5 9.4 5 13a4 4 0 0 0 7 2.65A4 4 0 0 0 19 13c0-3.6-4.3-6-7-10Z"/><path d="M12 14.5c0 2.3-.7 4.1-2.5 5.5h5c-1.8-1.4-2.5-3.2-2.5-5.5ZM3 19l2 2m14 0 2-2"/>',
    dashboard: '<rect x="3" y="3" width="7" height="8" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="3" y="15" width="7" height="6" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/>',
    building: '<path d="M3 21h18m-2 0V8L12 3 5 8v13m4 0v-5h6v5M9 10h.01M15 10h.01"/>',
    trophy: '<path d="M8 21h8m-4-4v4M7 4h10v7a5 5 0 0 1-10 0V4ZM7 6H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5"/>',
    users: '<path d="M4 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2m5 0v-2a4 4 0 0 0-3-4m-1-10a4 4 0 0 1 0 8"/><circle cx="10" cy="8" r="4"/>',
    newspaper: '<path d="M5 4h15a1 1 0 0 1 1 1v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7h3m1-7v14a2 2 0 0 1-2 2m5-12h7m-7 4h7m-7 4h4"/>',
    history: '<path d="M3 12a9 9 0 1 0 2.65-6.4L3 8m0-5v5h5m4-1v5l3 2"/>',
    eye: '<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-13 5h2m4 0h2"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18m-9-9a14 14 0 0 1 0 18m0-18a14 14 0 0 0 0 18"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    'arrow-right': '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    'arrow-left': '<path d="M19 12H5m6-6-6 6 6 6"/>',
    external: '<path d="M13 5h6v6m0-6-8 8m6 0v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/>',
    filter: '<path d="M4 6h16M7 12h10m-7 6h4"/>',
    edit: '<path d="m14 6 4 4M4 20l4.5-1 11-11a2.8 2.8 0 0 0-4-4l-11 11L4 20Z"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    x: '<path d="m6 6 12 12M18 6 6 18"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    userCheck: '<path d="M15 20v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2m13-9 2 2 4-4"/><circle cx="9" cy="7" r="4"/>',
    seat: '<path d="M6 13V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8M4 17v3m16-3v3M4 13h16a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1Z"/>',
    send: '<path d="M22 2 9 15m13-13-7 20-6-7-7-6L22 2Z"/>',
    publish: '<path d="M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4M12 15V4m-4 4 4-4 4 4"/>',
    unpublish: '<path d="M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4M12 4v11m-4-4 4 4 4-4"/>',
    cancel: '<circle cx="12" cy="12" r="8"/><path d="m7 7 10 10"/>',
    box: '<path d="M4 5h16v4H4zm1 4v10h14V9m-9 4h4"/>',
    bell: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0"/>',
    trash: '<path d="M3 6h18m-2 0-1 15H6L5 6m4 0V3h6v3m-5 4v6m4-6v6"/>',
    signOut:'<path d="M9 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4m7-13 5 5-5 5M8 12h13"/>',
    signIn:'<path d="M15 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M9 7l5 5-5 5M3 12h11"/>',
    save: '<path d="M4 3h13l4 4v14H3V4a1 1 0 0 1 1-1Zm3 0v6h10V3M7 21v-7h10v7"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
  };
  const localeNames = {'zh-Hant':'繁體中文','zh-Hans':'简体中文',en:'English'};
  const labels = {
    editClubSlides:['編輯封面投影片','编辑封面幻灯片','Edit cover slides'],
    overview:['總覽','总览','Overview'], clubs:['俱樂部管理','俱乐部管理','Clubs'],
    tournaments:['賽事管理','赛事管理','Tournaments'], cash:['現金桌管理','现金桌管理','Cash tables'],
    players:['玩家與報到','玩家与签到','Players & check-in'], contents:['新聞與通知','新闻与通知','News & notifications'],
    orders:['籌碼訂單','筹码订单','Chip orders'], createOrder:['建立訂單','创建订单','Create order'],
    payOrder:['確認收款','确认收款','Confirm payment'], issueChips:['發放籌碼','发放筹码','Issue chips'],
    cancelOrder:['取消訂單','取消订单','Cancel order'], unpaid:['待收款','待收款','Unpaid'],
    fulfilled:['已完成','已完成','Completed'],
    orderDetails:['訂單詳情','订单详情','Order details'], orderNumber:['訂單編號','订单编号','Order number'],
    chipCount:['籌碼數量','筹码数量','Chips'], orderAmount:['訂單金額','订单金额','Amount'],
    paymentMethods:['付款方式','付款方式','Payment methods'], counter:['俱樂部櫃台','俱乐部柜台','Club counter'],
    logs:['操作紀錄','操作记录','Activity log'], preview:['玩家端預覽','玩家端预览','Player preview'],
    accounts:['帳號管理','账号管理','Accounts'],newAccount:['新增帳號','新增账号','New account'],
    editAccount:['編輯帳號','编辑账号','Edit account'],disableAccount:['停用帳號','停用账号','Disable account'],
    updateTerms:['修改賽制或金額','修改赛制或金额','Change tournament terms'],
    enableAccount:['啟用帳號','启用账号','Enable account'],accountEnabled:['啟用中','已启用','Active'],
    accountDisabled:['已停用','已停用','Disabled'], allClubs:['所有俱樂部','所有俱乐部','All clubs'],
    roleLabel:['角色權限','角色权限','Role'],memberClubs:['所屬俱樂部','所属俱乐部','Assigned clubs'],
    displayName:['姓名','姓名','Name'],username:['登入帳號','登录账号','Username'],password:['密碼','密码','Password'],
    manager:['俱樂部主管','俱乐部主管','Club manager'], staff:['現場人員','现场人员','Floor staff'], editor:['內容編輯','内容编辑','Content editor'],
    scheduled:['已排定','已排定','Scheduled'], live:['進行中','进行中','In progress'],
    ended:['已結束','已结束','Ended'], cancelled:['已取消','已取消','Cancelled'],
    open:['已開桌','已开桌','Open'], closed:['已關桌','已关桌','Closed'],
    draft:['草稿','草稿','Draft'], published:['已發布','已发布','Published'], unpublished:['已下架','已下架','Unpublished'], sent:['已送出','已发送','Sent'],
    registered:['待報到','待签到','Awaiting check-in'], checkedIn:['已報到','已签到','Checked in'],
    register:['預先登記','预先登记','Pre-register'], player:['玩家','玩家','Player'],
    createClub:['新增俱樂部','新增俱乐部','New club'],deleteClub:['刪除俱樂部','删除俱乐部','Delete club'],restoreClub:['還原俱樂部','恢复俱乐部','Restore club'],
    deleteTournament:['刪除賽事','删除赛事','Delete tournament'],updateStatus:['更新賽事狀態','更新赛事状态','Update tournament status'],
    confirmDelete:['確認刪除','确认删除','Confirm deletion'],deletedClubs:['已刪除的俱樂部','已删除的俱乐部','Deleted clubs'],
    statusMenu:['賽事營運狀態','赛事运营状态','Tournament status'],login:['登入','登录','Sign in'],
    news:['新聞','新闻','News'], notification:['通知','通知','Notification'],
    cashCategory:RiverData.newsCategories.cash, tournamentsCategory:RiverData.newsCategories.tournaments,
    publish:['發布','发布','Publish'], cancel:['取消賽事','取消赛事','Cancel tournament'],
    checkIn:['完成報到','完成签到','Check in'], seat:['更新座位','更新座位','Update seats'],
    unpublish:['下架','下架','Unpublish'], send:['送出','发送','Send'],
    edit:['編輯','编辑','Edit'], copy:['複製','复制','Duplicate'], action:['操作','操作','Actions'],
    club:['俱樂部','俱乐部','Club'], time:['時間','时间','Time'], date:['日期','日期','Date'],
    state:['狀態','状态','Status'], publication:['發布狀態','发布状态','Publication'], ops:['營運狀態','运营状态','Operations'],
    venue:['場地','场地','Venue'], eventName:['場次','场次','Session']
  };
  const pages = [
    ['overview','dashboard'], ['clubs','building'], ['tournaments','trophy'], ['cash','layers'],
    ['players','users'], ['orders','chips'], ['contents','newspaper'], ['accounts','account'], ['logs','history']
  ];
  const logsIcon = {publish:'publish', cancel:'cancel', register:'users', checkIn:'userCheck', seat:'seat', unpublish:'unpublish', send:'send',
    createClub:'building',deleteClub:'trash',restoreClub:'history',deleteTournament:'trash',updateStatus:'trophy',
    createOrder:'receipt',payOrder:'wallet',issueChips:'chips',cancelOrder:'cancel',
    newAccount:'account',editAccount:'edit',disableAccount:'cancel',enableAccount:'unlock',updateTerms:'trophy'};
  const operators = {
    manager:{account:'wen.lin',initials:'WL',name:['林文','林文','Wen Lin'],
      home:'overview', pages:pages.map(([page]) => page)},
    staff:{account:'an.chen',initials:'AC',name:['陳安','陈安','An Chen'],
      home:'players', pages:['tournaments','cash','players','orders']},
    editor:{account:'kai.mei',initials:'MK',name:['梅凱','梅凯','Kai Mei'],
      home:'contents', pages:['clubs','tournaments','cash','contents']}
  };
  const initialPassword = 'river8888';
  const sessionKey = 'river-room-operations-session-v1';
  const accountSyncKey = 'river-room-account-revision';
  const languageKey = 'river-room-operations-language';
  const collections = {club:'clubs', tournament:'tournaments', cash:'cash', player:'players', content:'contents', order:'orders'};
  const storageKey = 'river-room-operations-hk-v2';
  const largeSnapshot = 'indexeddb:operations';
  let largeStorage;
  // A pair of 2 MB images encoded as data URLs can exceed the localStorage quota.
  // Keep the entire snapshot together so a form and its cover commit atomically.
  function openLargeStorage() {
    if (!largeStorage) {
      largeStorage = new Promise((resolve,reject) => {
        const request = indexedDB.open(storageKey,1);
        request.onupgradeneeded = () => request.result.createObjectStore('snapshots');
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    }
    return largeStorage;
  }
  async function snapshotInDatabase(value) {
    const db = await openLargeStorage();
    const writing = value !== undefined;
    return new Promise((resolve,reject) => {
      const transaction = db.transaction('snapshots',writing ? 'readwrite' : 'readonly');
      const store = transaction.objectStore('snapshots');
      const request = writing ? store.put(value,storageKey) : store.get(storageKey);
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error);
    });
  }
  const mediaByUrl = new Map(Object.entries(RiverData.media).map(([key,url]) => [url,key]));
  // Keep bundled image bytes out of local storage. Uploaded images retain their data URLs.
  function serializeMedia(key, value) {
    return key === 'cover' && mediaByUrl.has(value) ? {riverAsset:mediaByUrl.get(value)} : value;
  }
  function restoreMedia(key, value) {
    if (key !== 'cover' || !value?.riverAsset) return value;
    return RiverData.media[value.riverAsset] || '';
  }
  const root = document.querySelector('#app');
  const drawer = document.querySelector('#drawer');
  const confirmDialog = document.querySelector('#confirm');

  async function readStore() {
    try {
      const source = localStorage.getItem(storageKey);
      const stored = JSON.parse(source === largeSnapshot ? await snapshotInDatabase() : source,restoreMedia);
      // Earlier snapshots have no orders. Validate the original collections before adding them.
      if (stored && ['clubs','tournaments','cash','players','contents','logs'].every(key => Array.isArray(stored.data?.[key]))) {
        if (stored.data.tournaments.some(item => item.id === 'hk-rose-midweek-deep-stack' && !item.endTime)) {
          RiverData.addLunchEvent(stored.data);
        }
        stored.data.tournaments.forEach(RiverTiming.fillEndTime);
        stored.data.clubs.forEach(RiverData.restoreSlides);
        for (const removed of stored.data.deletedClubs || []) RiverData.restoreSlides(removed.club);
        for (const removed of stored.data.deletedClubs || []) removed.tournaments.forEach(RiverTiming.fillEndTime);
        // Cash sessions created before publication controls were already public.
        for (const group of [stored.data, ...(stored.data.deletedClubs || [])]) {
          for (const session of group.cash || []) {
            session.publication ??= 'published';
            session.preRegistration ??= true;
          }
          RiverData.migrateContents(group);
        }
        RiverChipData.prepare(stored.data);
        return stored;
      }
    } catch {}
    return {};
  }

  function seedData() {
    const data = RiverData.seed();
    RiverChipData.prepare(data);
    return data;
  }
  const stored = await readStore();
  const A = RiverAccounts;
  let master = stored.data || seedData();
  let directory = Array.isArray(stored.accounts) ? stored.accounts : A.defaults(operators);
  function readSession() {
    // Built-in accounts keep the original session keys; changing roles never changes the ID.
    let id = stored.role || 'manager';
    try { id = localStorage.getItem(sessionKey) ?? id; } catch {}
    const user = directory.find(entry => entry.id === id);
    return A.available(user,master) ? user : null;
  }
  function readLanguage() {
    let locale = stored.lang;
    try { locale = localStorage.getItem(languageKey) || locale; } catch {}
    return Object.hasOwn(localeNames,locale) ? locale : 'zh-Hant';
  }
  const contextKey = 'river-room-operations-active-club';
  function sessionContext(user,restore) {
    let preferred;
    if (restore && user) {
      try {
        const previous = JSON.parse(sessionStorage.getItem(contextKey));
        if (previous?.userId === user.id) preferred = previous.club;
      } catch {}
    }
    return A.context(user,master,preferred);
  }
  const currentUser = readSession();
  const firstContext = sessionContext(currentUser,true);
  const state = {
    data:A.view(master,firstContext.scope),
    lang:readLanguage(),
    user:currentUser,
    access:firstContext,
    get role() { return this.access.role; },
    page: 'overview', club: '', selectedClub: '', navOpen: false,
    query: '', date: '', status: '', publication: '', tab: '', action: '', eventId:'', category:'',
  };

  function t(tc,sc,en) { return (state.lang === 'en' ? en : state.lang === 'zh-Hans' ? sc : tc) ?? tc; }
  function l(value) { return typeof value === 'object' && value ? (value[state.lang] || value['zh-Hant'] || value.en || value['zh-Hans'] || '') : (value ?? ''); }
  function s(key) { return labels[key] ? t(...labels[key]) : key; }
  function operator(role,name) { return l(name) || (operators[role] ? t(...operators[role].name) : s(role)); }
  function homePage() { return operators[state.role]?.home || 'overview'; }
  function canAccess(page) { return operators[state.role]?.pages.includes(page) === true; }
  const capabilities = {
    configure:['manager','editor'], operate:['manager','staff'], manage:['manager']
  };
  function can(action,clubId) {
    if (!capabilities[action]?.includes(state.role)) return false;
    if (!clubId) return true;
    return A.includes(state.access.scope,clubId) && A.roleAt(state.user,clubId) === state.role;
  }
  function canEdit(type) { return Object.hasOwn(collections,type) && canAccess(collections[type]); }
  function canReset() { return Boolean(state.user?.enabled && state.role); }
  function canManageClubList() { return can('manage') && A.globalAccess(state.user); }
  function e(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[ch]));
  }
  function icon(name, extra = '') {
    return '<svg class="ico '+e(extra)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[name] || '')+'</svg>';
  }
  function imageURL(value) {
    return /^(data:image\/(webp|png|jpe?g|gif|avif);base64,|https?:\/\/|\.\.\/assets\/)/i.test(value || '') ? value : '';
  }
  async function persist() {
    try {
      A.merge(master,state.data,state.access.scope);
      const snapshot = JSON.stringify({data:master,accounts:directory},serializeMedia);
      if (!largeStorage && localStorage.getItem(storageKey) !== largeSnapshot) {
        try {
          localStorage.setItem(storageKey,snapshot);
          return true;
        } catch (error) {
          if (error.name !== 'QuotaExceededError') throw error;
        }
      }
      await snapshotInDatabase(snapshot);
      localStorage.setItem(storageKey,largeSnapshot);
      return true;
    } catch {
      return false;
    }
  }

  const app = {
    get data() { return state.data; },
    get lang() { return state.lang; },
    get role() { return state.role; },
    get clubFilter() { return state.club || state.access.club; },
    get today() { return RiverTiming.today(); },
    t, l, esc:e, icon, status:s, imageURL, isHistory, playerReadOnly, eventStatus, operator, badge, money,
    can, canAccess, canEdit, canManageClubList, categoryOptions,
    get actor() { return {actor:state.role,actorId:state.user.id,actorName:state.user.name}; },
    createOrder(input) {
      if (!canAccess('orders')) return null;
      return RiverChipData.create(state.data,input,app.actor,master.orders);
    },
    endFields:RiverTiming.endFields,
    uid: () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+Math.random().toString(36).slice(2),
    log(action, clubId, subject) {
      state.data.logs.unshift({id:app.uid(), action, clubId, subject, ...app.actor, at:new Date().toISOString()});
    },
    registrationOpen(item) {
      if (!item?.preRegistration || isHistory(item)) return false;
      const available = Object.hasOwn(item,'seated') ? ['scheduled','open'] : ['scheduled','live'];
      return available.includes(eventStatus(item));
    },
    previewRegistration(eventId) {
      if (!canAccess('players')) return null;
      return state.data.players.find(player => player.fromPreview && player.eventId === eventId) || null;
    },
    registerPreview(eventId) {
      if (!canAccess('players')) return false;
      const event = findSession(eventId);
      if (!app.registrationOpen(event) || event.publication !== 'published' ||
          !can('operate',event.clubId) || app.previewRegistration(eventId)) return false;
      const players = master.players.concat((master.deletedClubs || []).flatMap(entry => entry.players));
      const id = 'RR-' + (Math.max(1000,...players.map(player => Number(String(player.id).replace(/^RR-/, '')) || 0)) + 1);
      const player = {id, name:'Alex W.', eventId, clubId:event.clubId, status:'registered', fromPreview:true, table:'', seat:''};
      state.data.players.unshift(player);
      state.data.logs.unshift({id:app.uid(), action:'register', actor:'player', clubId:event.clubId, subject:player.name+' · '+id, at:new Date().toISOString()});
      app.save();
      return true;
    },
    async save(change) {
      if (!state.role || (change?.type && !canEdit(change.type))) return false;
      if (change?.type === 'club') {
        const {record,created} = change;
        if (!record || !state.data.clubs.includes(record) || !can('configure',record.id) ||
            (created && !canManageClubList())) return false;
        state.selectedClub = record.id;
        if (created) {
          state.club = record.id;
          app.log('createClub',record.id,record.name);
          if (state.page !== 'clubs') go('clubs');
        }
      }
      if (change?.type === 'tournament' && isHistory(change.record) && state.page === 'tournaments' && state.tab !== 'history') {
        resetFilters();
        state.tab = 'history';
      }
      if (change?.created) {
        const {type,record} = change;
        const target = collections[type];
        if (target && ['tournament','content','cash','order'].includes(type)) {
          if (state.club && state.club !== record.clubId) state.club = record.clubId;
          const newPage = state.page !== target;
          state.page = target;
          resetFilters();
          state.tab = type === 'tournament' && isHistory(record) ? 'history' : '';
          if (type === 'content') state.tab = record.kind;
          rememberRoute(newPage);
        }
      }
      const saving = persist();
      redraw();
      const persisted = await saving;
      if (persisted && change?.type === 'club') {
        try { await RiverSlides.publish(change.record); }
        catch {
          window.setTimeout(() => toast(t('已儲存。玩家端輪播尚未同步，請確認預覽服務後再儲存。',
            '已保存。玩家端轮播尚未同步，请确认预览服务后再保存。',
            'Saved locally. Check the preview server and save again to update player slides.')), 250);
        }
      }
      if (!persisted) window.setTimeout(() => toast(t('無法儲存變更。請先保留此頁面，再檢查瀏覽器的儲存空間。','无法保存更改。请先保留此页面，再检查浏览器的存储空间。','Could not save changes. Keep this tab open and check browser storage.')), 200);
      return persisted;
    },
    drawer: openDrawer, closeDrawer, confirm: ask, toast,
    edit(type,id,mode) { if (canEdit(type)) return RiverEditors.open(app,type,id,mode); },
    preview(type,id,tab) { if (state.role) return RiverPreview.open(app,type,id,tab); },
  };
  window.RiverOperations = app;

  function verbButton(text, glyph, action, options = {}) {
    const classes = options.classes ?? '';
    const attributes = Object.entries(options.data ?? {}).map(([key,value]) => ' data-'+key+'="'+e(value)+'"').join('');
    return '<button type="button" class="btn '+e(classes)+'" data-do="'+e(action)+'"'+attributes+'>'+(glyph ? icon(glyph) : '')+e(text)+'</button>';
  }
  function iconButton(text, glyph, action, data = {}) {
    const attributes = Object.entries(data).map(([key,value]) => ' data-'+key+'="'+e(value)+'"').join('');
    return '<button type="button" class="icon-btn" data-do="'+e(action)+'"'+attributes+' aria-label="'+e(text)+'" title="'+e(text)+'">'+icon(glyph)+'</button>';
  }
  function textButton(text, action, data = {}) {
    const attributes = Object.entries(data).map(([key,value]) => ' data-'+key+'="'+e(value)+'"').join('');
    return '<button type="button" class="text-button" data-do="'+e(action)+'"'+attributes+'>'+e(text)+icon('chevron')+'</button>';
  }
  function picker(label, key, options, current, glyph = '', extra = '') {
    return '<label class="control '+extra+'">'+(glyph ? icon(glyph) : '')+'<span class="sr-only">'+e(label)+'</span><select data-filter="'+key+'" aria-label="'+e(label)+'">'+options.map(([value,text]) =>
      '<option value="'+e(value)+'"'+(value === current ? ' selected' : '')+'>'+e(text)+'</option>').join('')+'</select>'+icon('down')+'</label>';
  }
  function clubPicker() {
    if (state.access.club) {
      const choices = state.user.clubIds.flatMap(id => {
        const club = master.clubs.find(item => item.id === id);
        return club ? [[id,l(club.name)+' · '+assignedRoleName(state.user,id)]] : [];
      });
      return picker(s('club'),'club',choices,state.access.club,'building','assigned-picker');
    }
    if (!A.globalAccess(state.user) && state.data.clubs.length === 1) {
      return '<span class="head-section club-scope">'+icon('building')+e(l(state.data.clubs[0].name))+'</span>';
    }
    const title = A.globalAccess(state.user) ? s('allClubs') : t('全部所屬俱樂部','全部所属俱乐部','All assigned clubs');
    return picker(s('club'), 'club', [['',title], ...state.data.clubs.map(club => [club.id,l(club.name)])], state.club, 'building');
  }
  function languagePicker() {
    return picker(t('介面語言','界面语言','Interface language'),'lang',Object.entries(localeNames),state.lang,'globe','lang-control');
  }
  function datePicker() {
    return '<label class="control date-control"><span class="sr-only">'+e(s('date'))+'</span><input type="date" aria-label="'+e(s('date'))+'" data-filter="date" value="'+e(state.date)+'"></label>';
  }
  function searchField(placeholder) {
    return '<label class="control search">'+icon('search')+'<span class="sr-only">'+e(placeholder)+'</span><input type="search" autocomplete="off" data-filter="query" aria-label="'+e(placeholder)+'" placeholder="'+e(placeholder)+'" value="'+e(state.query)+'"></label>';
  }
  function statusPicker(keys, filter = 'status', empty = t('所有狀態','所有状态','All statuses')) {
    return picker(filter === 'publication' ? s('publication') : s('state'), filter, [['',empty], ...keys.map(key => [key,s(key)])], state[filter], 'filter');
  }
  function dateLong(date, withWeekday = false) {
    if (!date) return '—';
    return new Intl.DateTimeFormat(state.lang, {year:'numeric',month:'long',day:'numeric',...(withWeekday ? {weekday:'long'} : {}),timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'));
  }
  function timeLog(value) {
    return new Intl.DateTimeFormat(state.lang, {hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Asia/Taipei'}).format(new Date(value));
  }
  function newestLogFirst(first, second) { return Date.parse(second.at) - Date.parse(first.at); }
  function badge(key) { return '<span class="badge '+e(key)+'">'+e(s(key))+'</span>'; }
  function categoryOptions() {
    return Object.entries(RiverData.newsCategories).map(([key,labels]) => [key,t(...labels)]);
  }
  function category(key) {
    return '<span class="badge category">'+e(t(...RiverData.newsCategories[key]))+'</span>';
  }
  function money(value) { return '<span class="money">'+e(value || '—')+'</span>'; }
  function deletedClubs() { return state.data.deletedClubs || []; }
  function clubName(id) {
    if (id === '*') return s('allClubs');
    const club = state.data.clubs.find(item => item.id === id) || deletedClubs().find(entry => entry.club.id === id)?.club;
    return l(club?.name);
  }
  function findSession(id) {
    return state.data.tournaments.find(item => item.id === id) || state.data.cash.find(item => item.id === id);
  }
  function eventTitle(id) { return l(findSession(id)?.title); }
  function scoped(rows) { return state.club ? rows.filter(row => row.clubId === state.club || row.clubIds?.includes(state.club) || row.clubId === '*') : rows; }
  function matches(...values) {
    const query = state.query.trim().toLocaleLowerCase();
    return !query || values.some(value => (typeof value === 'object' && value ? Object.values(value) : [value]).some(item => String(item ?? '').toLocaleLowerCase().includes(query)));
  }
  function chronological(first, second) { return (first.date+first.time).localeCompare(second.date+second.time); }
  function displayCount(count) { return t('共 '+count+' 筆','共 '+count+' 条', count+' '+(count === 1 ? 'result' : 'results')); }
  function table(heads, rows, classes = 'responsive-table') {
    return '<div class="table-wrap"><table class="'+classes+'"><thead><tr>'+heads.map(head => '<th scope="col">'+e(head)+'</th>').join('')+'</tr></thead><tbody>'+
      rows.map(row => '<tr>'+row.map((cell,index) => '<td><span class="mobile-label">'+e(heads[index])+'</span>'+cell+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  }
  function cellTitle(text, subtitle = '', action = '', data = {}) {
    const attributes = Object.entries(data).map(([key,value]) => ' data-'+key+'="'+e(value)+'"').join('');
    const title = action ? '<button type="button" class="cell-title" data-do="'+e(action)+'"'+attributes+'>'+e(text)+'</button>' : '<span class="cell-title">'+e(text)+'</span>';
    return title+(subtitle ? '<span class="cell-sub">'+e(subtitle)+'</span>' : '');
  }
  function rowActions(...buttons) { return '<div class="row-actions">'+buttons.join('')+'</div>'; }
  function editButton(type,id,label = s('edit'),mode = '',glyph = 'edit') {
    return verbButton(label,glyph,'edit',{data:{type,id,mode}});
  }
  function addButton(type,label,mode = 'new') {
    return verbButton(label,'plus','edit',{classes:'primary',data:{type,id:'',mode}});
  }
  function previewButton(type,id,tab = '') {
    return iconButton(s('preview'),'eye','preview',{type,id,tab});
  }
  function quick(type,id,action) {
    return verbButton(s(action), logsIcon[action], 'mutate', {data:{type,id,action}});
  }
  function pageHead(title, description, actions = '') {
    return '<div class="page-head"><div><h1>'+e(title)+'</h1>'+(description ? '<p>'+e(description)+'</p>' : '')+'</div>'+(actions ? '<div class="head-actions">'+actions+'</div>' : '')+'</div>';
  }
  function panel(title, action, content, extra = '') {
    return '<section class="panel '+extra+'">'+(title ? '<header class="panel-head"><h2>'+e(title)+'</h2>'+(action || '')+'</header>' : '')+content+'</section>';
  }
  function filterBar(controls, count) {
    const clear = hasFilters() ? verbButton(t('清除篩選','清除筛选','Clear filters'),'x','clear',{classes:'ghost reset-filter'}) : '';
    return '<div class="filterbar"><div class="filters">'+controls+clear+'</div><div class="result-count" aria-live="polite">'+e(displayCount(count))+'</div></div>';
  }
  function hasFilters() {
    return state.query || state.date || state.club || state.status || state.publication || state.action || state.eventId || state.category;
  }
  function empty(showClear = true, title = '') {
    const filtered = hasFilters();
    return '<div class="empty">'+icon(filtered ? 'search' : 'box')+'<strong>'+e(title || (filtered ? t('沒有符合條件的資料','没有符合条件的数据','No matching results') : t('這裡還沒有資料','这里还没有数据','Nothing here yet')))+'</strong>'+
      (filtered && showClear ? '<p>'+e(t('調整搜尋條件後再試一次。','调整搜索条件后再试一次。','Try another search or clear the filters.'))+'</p>' : '')+'</div>';
  }

  function tabBar(options, current) {
    return '<div class="tabs" role="group">'+options.map(([key,label]) =>
      '<button type="button" class="tab '+(key === current ? 'active' : '')+'" data-do="tab" data-tab="'+e(key)+'" aria-pressed="'+(key === current)+'">'+e(label)+'</button>').join('')+'</div>';
  }

  function eventStatus(item) {
    return item.finalized ? 'ended' : item.status;
  }
  function isHistory(item) {
    return eventStatus(item) === 'ended' || RiverData.isRecordedHistory(item.id);
  }
  function playerReadOnly(player) {
    const event = findSession(player.eventId);
    return Boolean(event && (isHistory(event) || ['cancelled','closed'].includes(event.status)));
  }
  function forEvent(id) {
    return state.data.players.filter(player => player.eventId === id);
  }
  function rosterButton(item) {
    if (item.status === 'cancelled') return '—';
    if (isHistory(item)) {
      return textButton(t('查看結果','查看结果','View results'),'preview',{type:'tournament',id:item.id,tab:'players'});
    }
    const players = forEvent(item.id);
    const checked = players.filter(player => player.status === 'checkedIn').length;
    const count = checked+' / '+players.length;
    return canAccess('players') ? textButton(count,'roster',{id:item.id}) : e(count);
  }
  function seats(item) {
    return '<span class="seat-indicator"><strong>'+e(item.seated)+'</strong> / '+e(item.total)+
      '<progress aria-label="'+e(t('入座進度','入座进度','Seat occupancy'))+'" value="'+e(item.seated)+'" max="'+e(item.total)+'"></progress></span>';
  }
  function activityTime(at) {
    const relativeDate = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Hong_Kong'}).format(new Date(at));
    return (relativeDate === app.today ? '' : relativeDate.slice(5).replace('-','/')+' ')+timeLog(at);
  }
  function clubArtwork(club) {
    const cover = imageURL(club.cover);
    return cover ? '<img class="club-art" src="'+e(cover)+'" alt="" width="1200" height="488">' : '';
  }
  function clubSpotlight(club) {
    const mainEvent = state.data.tournaments.find(item => item.clubId === club.id && item.id === club.featuredEventId &&
      item.publication === 'published' && !isHistory(item) && item.status !== 'cancelled');
    const slides = RiverSlides.render(club, slide => {
      const headline = l(slide.coverTitle);
      const prize = slide.featured && (mainEvent?.guarantee || mainEvent?.pool);
      const meta = l(slide.coverMeta);
      return '<div class="club-artwork'+(headline || prize || meta ? '' : ' rr-no-caption')+'">'+clubArtwork(slide)+
        '<div class="art-caption">'+(headline ? '<strong>'+e(headline)+'</strong>' : '')+
        (prize ? '<span class="gold">'+e(l(prize))+'</span>' : '')+
        (meta ? '<span>'+e(meta)+'</span>' : '')+'</div></div>';
    }, {lang:state.lang,name:l(club.name),scope:'admin',autoplay:false,showControls:true});
    return slides || '<div class="club-artwork"></div>';
  }
  function overview() {
    const tournaments = scoped(state.data.tournaments).filter(event => event.date === app.today && !isHistory(event));
    const sessions = scoped(state.data.cash).filter(session => session.date === app.today);
    const pendingPlayers = scoped(state.data.players).filter(player => player.status === 'registered' && !playerReadOnly(player));
    const drafts = scoped(state.data.contents).filter(item => item.publication === 'draft');
    const activity = scoped(state.data.logs).slice().sort(newestLogFirst).slice(0,4);
    const metrics = [
      [t('今日賽事','今日赛事','Tournaments today'),tournaments.length,'trophy','gold','tournaments','today'],
      [t('今日現金桌','今日现金桌','Cash tables today'),sessions.length,'layers','blue','cash','today'],
      [t('待報到玩家','待签到玩家','Awaiting check-in'),pendingPlayers.length,'userCheck','green','players','registered'],
      [t('待發布內容','待发布内容','Content drafts'),drafts.length,'newspaper','violet','contents','draft']
    ];
    const metricMarkup = metrics.map(([label,count,glyph,tint,target,filter]) =>
      '<button type="button" class="metric" data-do="go" data-page="'+target+'" data-preset="'+filter+'"><span class="metric-icon '+tint+'">'+icon(glyph)+'</span>'+
      '<span class="metric-data"><span class="metric-label">'+e(label)+'</span><strong class="metric-value num">'+count+'</strong></span>'+icon('chevron','metric-arrow')+'</button>').join('');
    const schedule = [...tournaments.map(item => [item,'tournament']), ...sessions.map(item => [item,'cash'])].sort(([first],[second]) => chronological(first,second));
    const scheduleTable = schedule.length ? table([s('time'),s('eventName'),s('state'),t('報到 / 入座','签到 / 入座','Attendance / seats'),s('action')],schedule.map(([item,type]) => [
      '<time class="time-cell num">'+e(item.time)+'</time>',
      cellTitle(l(item.title),clubName(item.clubId),'edit',{type,id:item.id}),
      badge(type === 'cash' ? item.status : eventStatus(item))+(item.publication === 'draft' ? ' '+badge('draft') : ''),
      type === 'cash' ? seats(item) : rosterButton(item),
      rowActions(type === 'cash' ? editButton(type,item.id,s('seat'),'seats','seat') :
        item.status === 'cancelled' ? previewButton(type,item.id) :
          verbButton(t('報到名單','签到名单','Check-in list'),'userCheck','roster',{data:{id:item.id}}))
    ]),'responsive-table schedule-table') : empty(false);
    const feed = activity.length ? '<ul class="activity-feed">'+activity.map(log =>
      '<li><span class="activity-icon">'+icon(logsIcon[log.action] || 'history')+'</span><div class="activity-copy">'+
      cellTitle(s(log.action)+' · '+l(log.subject),operator(log.actor,log.actorName)+' · '+clubName(log.clubId))+'</div><time datetime="'+e(log.at)+'">'+e(activityTime(log.at))+'</time></li>').join('')+'</ul>' : empty(false);
    const clubs = state.data.clubs.filter(club => !state.club || club.id === state.club);
    const banners = clubs.map(club =>
      '<article class="club-tile" data-club="'+e(club.id)+'">'+clubArtwork(club)+
      '<div class="club-tile-copy"><span>'+icon('map-pin')+e(l(club.region))+'</span><h2>'+e(l(club.name))+'</h2>'+
      '<div>'+textButton(t('編輯俱樂部','编辑俱乐部','Edit club'),'edit',{type:'club',id:club.id})+
      textButton(s('preview'),'preview',{type:'club',id:club.id,tab:'news'})+'</div></div></article>').join('');
    const primary = addButton('tournament',t('新增賽事','新增赛事','New tournament'));
    const actions = verbButton(t('新增現金桌','新增现金桌','New cash table'),'plus','edit',{data:{type:'cash',mode:'new'}})+primary;
    return pageHead(t('營運總覽','运营总览','Operations overview'),dateLong(app.today,true),actions)+
      '<div class="metrics">'+metricMarkup+'</div><div class="dash-grid">'+
      panel(t('今日場次','今日场次','Today’s schedule'),textButton(t('現金桌列表','现金桌列表','Cash tables'),'go',{page:'cash'}),scheduleTable,'schedule-panel')+
      panel(t('近期操作','近期操作','Recent activity'),textButton(t('查看紀錄','查看记录','View log'),'go',{page:'logs'}),feed,'activity-panel')+'</div>'+
      '<div class="club-strip">'+banners+'</div>';
  }
  const clubCollections = ['tournaments','cash','players','contents'];
  function selectClub(id) {
    state.club = state.selectedClub = id;
    resetFilters();
  }

  function deleteClub(id) {
    if (!canManageClubList()) return;
    const club = state.data.clubs.find(item => item.id === id);
    if (!club) return;
    const name = l(club.name);
    const entry = {club};
    for (const key of clubCollections) {
      entry[key] = state.data[key].filter(item => item.clubId === id);
    }
    const counts = [entry.tournaments.length+t(' 場賽事',' 场赛事',' tournaments'),entry.cash.length+t(' 場現金桌',' 场现金桌',' cash sessions'),
      entry.players.length+t(' 筆玩家登記',' 条玩家登记',' registrations'),entry.contents.length+t(' 筆新聞與通知',' 条新闻与通知',' news and notification records')];
    const items = counts.join(state.lang === 'en' ? ', ' : '、');
    ask({
      title:t('刪除「'+name+'」？','删除“'+name+'”？','Delete “'+name+'”?'),
      text:t('刪除後，後台與玩家端會一併移除這間俱樂部及所屬的 '+items+'。操作紀錄會保留，日後可從「已刪除的俱樂部」一併還原。',
        '删除后，后台与玩家端会一并移除这间俱乐部及所属的 '+items+'。操作记录会保留，可从“已删除的俱乐部”一并恢复。',
        'This removes the club from the dashboard and player view, along with '+items+'. The activity log stays available. Restore the club and its records under Deleted clubs.'),
      action:s('confirmDelete'),danger:true
    },() => {
      if (!canManageClubList() || !state.data.clubs.some(item => item.id === id)) return;
      entry.deletedAt = new Date().toISOString();
      state.data.deletedClubs = [entry,...deletedClubs()];
      state.data.clubs = state.data.clubs.filter(item => item.id !== id);
      for (const key of clubCollections) state.data[key] = state.data[key].filter(item => item.clubId !== id);
      selectClub(state.data.clubs[0]?.id || '');
      app.log('deleteClub',id,club.name);
      app.save();
      toast(t('已刪除「'+name+'」，可從下方清單還原。','已删除“'+name+'”，可从下方列表恢复。','Deleted “'+name+'”. Restore it from the list below.'));
    });
  }

  function restoreClub(id) {
    if (!canManageClubList()) return;
    const entry = deletedClubs().find(item => item.club.id === id);
    if (!entry || state.data.clubs.some(item => item.id === id)) return;
    state.data.deletedClubs = deletedClubs().filter(item => item.club.id !== id);
    state.data.clubs.push(entry.club);
    for (const key of clubCollections) state.data[key].push(...entry[key]);
    selectClub(id);
    app.log('restoreClub',id,entry.club.name);
    app.save();
    const name = l(entry.club.name);
    toast(t('已還原「'+name+'」及所屬資料。','已恢复“'+name+'”及所属数据。','Restored “'+name+'” and its records.'));
  }

  function deletedClubList() {
    if (!canManageClubList()) return '';
    const deleted = deletedClubs();
    if (!deleted.length) return '';
    const list = deleted.map(({club,deletedAt}) =>
      '<div class="removed-club"><div>'+cellTitle(l(club.name),l(club.region))+'</div>'+
      '<time datetime="'+e(deletedAt)+'">'+t('刪除時間','删除时间','Deleted')+' '+e(new Date(deletedAt).toLocaleString(state.lang,{hour12:false}))+'</time>'+
      verbButton(s('restoreClub'),'history','restore-club',{classes:'ghost',data:{id:club.id}})+'</div>'
    ).join('');
    return '<section class="removed-clubs panel"><h2>'+s('deletedClubs')+' ('+deleted.length+')</h2>'+list+'</section>';
  }

  function noClubs() {
    if (!canManageClubList()) return panel('','',empty(false,t('尚無俱樂部，請聯絡俱樂部主管。','暂无俱乐部，请联系俱乐部主管。','No clubs available. Contact the club manager.')));
    return '<section class="panel empty no-clubs">'+icon('building')+'<strong>'+t('尚無俱樂部','暂无俱乐部','No clubs yet')+'</strong>'+
      '<p>'+t('請先新增俱樂部，再建立賽事、現金桌或新聞。','请先新增俱乐部，再创建赛事、现金桌或新闻。','Add a club to create tournaments, cash tables or news.')+'</p>'+addButton('club',s('createClub'))+
      (state.page !== 'clubs' && deletedClubs().length ? verbButton(t('查看已刪除的俱樂部','查看已删除的俱乐部','View deleted clubs'),'history','go',{data:{page:'clubs'}}) : '')+'</section>';
  }

  function clubsPage() {
    const club = state.data.clubs.find(item => item.id === (state.selectedClub || state.club)) || state.data.clubs[0];
    if (!club) return pageHead(s('clubs'),'')+noClubs()+deletedClubList();
    const tabs = '<div class="tabs club-tabs" role="group" aria-label="'+e(s('club'))+'">'+state.data.clubs.map(item =>
      '<button type="button" class="tab '+(item === club ? 'active' : '')+'" aria-pressed="'+(item === club)+'" data-do="club" data-id="'+e(item.id)+'">'+e(l(item.name))+'</button>').join('')+'</div>';
    const actions = canManageClubList() ? addButton('club',s('createClub')) : '';
    const editLabel = can('manage',club.id) ? t('編輯俱樂部','编辑俱乐部','Edit club') : s('editClubSlides');
    const controls = verbButton(s('preview'),'eye','preview',{data:{type:'club',id:club.id,tab:'news'}})+
      verbButton(editLabel,'edit','edit',{classes:'ghost',data:{type:'club',id:club.id}})+
      (canManageClubList() ? verbButton(s('deleteClub'),'trash','delete-club',{classes:'danger',data:{id:club.id}}) : '');
    const facts = [[t('地區','地区','Region'),l(club.region)],[t('電話','电话','Phone'),club.phone],[t('地址','地址','Address'),l(club.address)]];
    const profile = '<article class="panel club-card">'+clubSpotlight(club)+'<div class="club-copy"><h2>'+e(l(club.name))+'</h2>'+
      '<dl class="club-facts">'+facts.map(([key,value]) => '<div><dt>'+e(key)+'</dt><dd>'+e(value || '—')+'</dd></div>').join('')+'</dl></div>'+
      '<footer class="club-controls">'+controls+'</footer></article>';
    return pageHead(s('clubs'),'',actions)+tabs+profile+deletedClubList();
  }

  function scheduleDates(rows) {
    const dates = [...new Set(rows.map(row => row.date))];
    const formatter = new Intl.DateTimeFormat(state.lang,{month:'numeric',day:'numeric',weekday:'short',timeZone:'UTC'});
    const filters = [['',t('全部日期','全部日期','All dates')], ...dates.map(date => [
      date, date === app.today ? t('今天','今天','Today') : formatter.format(new Date(date+'T00:00:00Z'))
    ])];
    return '<div class="day-strip" role="group" aria-label="'+e(s('date'))+'">'+filters.map(([date,label]) => {
      const count = date ? rows.filter(row => row.date === date).length : rows.length;
      return '<button class="day-chip" type="button" aria-pressed="'+(date === state.date)+'" data-do="date" data-date="'+e(date)+'">'+e(label)+'<span>'+count+'</span></button>';
    }).join('')+'</div>';
  }
  function canTransition(item,next) {
    if (!item || isHistory(item) || item.status === 'cancelled' || !can('operate',item.clubId)) return false;
    if (next === 'cancelled') return can('manage',item.clubId);
    if (next === 'delete') return can('manage',item.clubId) && item.status === 'scheduled' &&
      item.publication === 'draft' && !forEvent(item.id).length;
    return ['scheduled','live','ended'].includes(next);
  }
  function tournamentStatus(item) {
    if (!can('operate',item.clubId) || item.status === 'cancelled') return badge(item.status);
    const menuId = 'event-actions-'+item.id;
    const label = [s('statusMenu'),l(item.title),s(item.status)].join(' · ');
    const choice = (key,title,detail = '',glyph = '') => {
      const selected = key === item.status;
      const mark = glyph ? icon(glyph) : '<span class="status-dot '+key+'"></span>';
      return '<button type="button" class="event-choice '+key+'" data-do="event-status" data-status="'+key+
        '" data-id="'+e(item.id)+'"'+(selected ? ' aria-current="true" disabled' : '')+'>'+mark+
        '<span>'+e(title)+(detail ? '<small>'+e(detail)+'</small>' : '')+'</span>'+(selected ? icon('check') : '')+'</button>';
    };
    return '<button type="button" class="badge status-trigger '+e(item.status)+'" data-do="tournament-menu" data-id="'+e(item.id)+
      '" aria-label="'+e(label)+'" aria-expanded="false" aria-controls="'+e(menuId)+'">'+e(s(item.status))+icon('down')+'</button>'+
      '<div id="'+e(menuId)+'" class="event-menu" role="group" aria-label="'+e(label)+'" hidden>'+
      choice('scheduled',s('scheduled'))+choice('live',s('live'))+
      choice('ended',s('ended'),t('移至歷史，僅供查閱','移至历史，仅供查阅','Move to read-only history'))+
      (canTransition(item,'cancelled') ? '<div class="event-menu-divider"></div>'+
        choice('cancelled',s('cancel'),t('玩家端保留並顯示已取消','玩家端保留并显示已取消','Players will see it as cancelled'),'cancel') : '')+
      (canTransition(item,'delete') ? choice('delete',s('deleteTournament'),t('移除沒有玩家登記的草稿','移除没有玩家登记的草稿','Remove draft without registrations'),'trash') : '')+'</div>';
  }
  function eventRange(item) {
    const end = app.endFields(item);
    const endDate = end.date === item.date ? '' : end.date.slice(5).replace('-','/')+' ';
    return cellTitle(item.date,item.time+' – '+endDate+end.time);
  }

  let openStatusButton;
  function closeStatusMenu(returnFocus = false) {
    if (!openStatusButton) return;
    const menu = document.getElementById(openStatusButton.getAttribute('aria-controls'));
    if (menu) menu.hidden = true;
    openStatusButton.setAttribute('aria-expanded','false');
    if (returnFocus) openStatusButton.focus({preventScroll:true});
    openStatusButton = null;
  }
  function toggleStatusMenu(button) {
    const alreadyOpen = button === openStatusButton;
    closeStatusMenu();
    if (alreadyOpen) return;
    const menu = document.getElementById(button.getAttribute('aria-controls'));
    openStatusButton = button;
    button.setAttribute('aria-expanded','true');
    menu.hidden = false;
    const rect = button.getBoundingClientRect();
    const below = innerHeight - rect.bottom;
    const above = rect.top;
    const up = below < menu.offsetHeight + 12 && above > below;
    menu.style.maxHeight = Math.max(100,(up ? above : below) - 14)+'px';
    menu.style.top = (up ? rect.top-menu.offsetHeight-5 : rect.bottom+5)+'px';
    menu.style.left = Math.max(8,Math.min(rect.left,innerWidth-menu.offsetWidth-8))+'px';
    menu.querySelector('button:enabled')?.focus({preventScroll:true});
  }

  function removeTournament(item) {
    if (!canTransition(item,'delete')) return;
    const data = state.data;
    data.tournaments = data.tournaments.filter(event => event.id !== item.id);
    for (const club of data.clubs) {
      if (club.featuredEventId === item.id) club.featuredEventId = '';
    }
    for (const content of data.contents) {
      if (content.kind === 'notification' && content.publication === 'draft' && content.eventId === item.id) {
        content.eventId = '';
      }
    }
    app.log('deleteTournament',item.clubId,item.title);
  }

  function changeTournamentStatus(id, next) {
    const item = state.data.tournaments.find(event => event.id === id);
    if (!canTransition(item,next) || next === item.status) return;
    const name = state.lang === 'zh-Hant' ? '「'+l(item.title)+'」' : '“'+l(item.title)+'”';
    const unpublished = item.publication !== 'published';
    const remove = next === 'delete';
    const cancel = next === 'cancelled';
    let title, text, action, result;
    if (remove) {
      title = t('刪除賽事？','删除赛事？','Delete tournament?');
      text = name+t('尚無玩家登記，將刪除這筆草稿。','尚无玩家登记，将删除这条草稿。',' has no registrations. This draft will be deleted.');
      if (state.data.contents.some(entry => entry.eventId === id && entry.publication === 'draft')) {
        text += t('相關通知草稿需重新選擇場次。','相关通知草稿需重新选择场次。',' Choose a new session for any related notification drafts.');
      }
      text += t('刪除後無法復原。','删除后无法恢复。',' This cannot be undone.');
      action = s('confirmDelete');
      result = t('已刪除賽事，玩家端列表已移除。','已删除赛事，玩家端列表已移除。','Tournament removed from both views.');
    } else if (cancel) {
      title = t('取消賽事？','取消赛事？','Cancel tournament?');
      text = name+(unpublished ? t('目前是草稿。確認後會公開這場賽事，','目前是草稿。确认后会公开这场赛事，',' is a draft. Confirming will publish it. ') :
        t('會保留在玩家端，','会保留在玩家端，',' will remain visible to players. '))+
        t('在列表和詳情顯示「已取消」，並停止預先登記與報到。','在列表和详情显示“已取消”，并停止预先登记与签到。','The list and details will show “Cancelled”. Pre-registration and check-in will close.');
      action = unpublished ? t('確認取消並發布','确认取消并发布','Cancel and publish') : t('確認取消賽事','确认取消赛事','Confirm cancellation');
      result = t('玩家端已顯示「已取消」。','玩家端已显示“已取消”。','Players now see the tournament as cancelled.');
    } else if (next === 'ended') {
      title = t('結束賽事？','结束赛事？','End tournament?');
      text = name+t('結束後會移到歷史賽事。賽事與報到紀錄將改為唯讀，無法再變更。','结束后会移到历史赛事。赛事与签到记录将改为只读，无法再更改。',' will move to history. The tournament and its check-in records will become read-only.');
      action = t('確認結束','确认结束','End tournament');
      result = t('已移至歷史賽事。','已移至历史赛事。','Moved to tournament history.');
    } else {
      title = t('更新營運狀態？','更新运营状态？','Update status?');
      text = name+t('的營運狀態將改為「'+s(next)+'」。','的运营状态将改为“'+s(next)+'”。',' will change to “'+s(next)+'”.');
      action = t('確認變更','确认更改','Confirm change');
      result = t('賽事狀態已改為「'+s(next)+'」。','赛事状态已改为“'+s(next)+'”。','Tournament status changed to “'+s(next)+'”.');
    }
    ask({title,text,action,danger:cancel || remove || next === 'ended'},() => {
      if (!state.data.tournaments.includes(item) || !canTransition(item,next)) return;
      if (remove) {
        removeTournament(item);
      } else {
        item.status = next;
        delete item.sourceStatus;
        if (cancel && unpublished) {
          item.publication = 'published';
          app.log('publish',item.clubId,item.title);
        }
        const subject = Object.fromEntries(Object.keys(localeNames).map((lang,i) => [
          lang, (item.title?.[lang] || l(item.title))+' · '+labels[item.status][i]
        ]));
        app.log(cancel ? 'cancel' : 'updateStatus',item.clubId,cancel ? item.title : subject);
        if (state.status && state.status !== item.status) state.status = '';
        if (state.publication && state.publication !== item.publication) state.publication = '';
      }
      app.save(remove ? undefined : {type:'tournament',record:item});
      toast(result);
      const trigger = [...root.querySelectorAll('[data-do="tournament-menu"]')].find(button => button.dataset.id === id);
      (trigger || root.querySelector('main')).focus({preventScroll:true});
    });
  }

  document.addEventListener('pointerdown',event => {
    if (!event.target.closest('.event-menu, .status-trigger')) closeStatusMenu();
  });
  document.addEventListener('focusin',event => {
    if (!event.target.closest('.event-menu, .status-trigger')) closeStatusMenu();
  });
  document.addEventListener('keydown',event => {
    if (!openStatusButton) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeStatusMenu(true);
      return;
    }
    const menu = event.target.closest('.event-menu');
    if (!menu || !['ArrowUp','ArrowDown','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const choices = [...menu.querySelectorAll('button:enabled')];
    const step = event.key === 'ArrowUp' ? -1 : 1;
    const index = (choices.indexOf(event.target)+step+choices.length) % choices.length;
    const next = event.key === 'Home' ? choices[0] : event.key === 'End' ? choices.at(-1) : choices[index];
    next.focus();
  });
  window.addEventListener('resize',() => closeStatusMenu());
  document.addEventListener('scroll',event => {
    if (openStatusButton && !event.target.closest?.('.event-menu')) closeStatusMenu();
  },true);

  function tournamentsPage() {
    const tab = state.tab || 'active';
    const history = tab === 'history';
    const viewOnly = item => history || item.status === 'cancelled' || !can('configure',item.clubId);
    const events = scoped(state.data.tournaments).filter(item =>
      history === isHistory(item) && (!state.status || eventStatus(item) === state.status) &&
      (!state.publication || item.publication === state.publication) && matches(item.title,item.venue,clubName(item.clubId)))
      .sort((first,second) => history ? chronological(second,first) : chronological(first,second));
    const results = events.filter(item => !state.date || item.date === state.date);
    const rows = results.map(item => [
      cellTitle(l(item.title),clubName(item.clubId),viewOnly(item) ? 'view' : 'edit',{type:'tournament',id:item.id}),
      eventRange(item),
      money(item.pool),
      rosterButton(item),
      history ? badge(eventStatus(item)) : tournamentStatus(item),
      badge(item.publication),
      viewOnly(item) ? rowActions(previewButton('tournament',item.id),verbButton(t('查看詳情','查看详情','View details'),null,'view',{data:{type:'tournament',id:item.id}})) :
        rowActions(previewButton('tournament',item.id),iconButton(s('copy'),'copy','edit',{type:'tournament',id:item.id,mode:'duplicate'}),editButton('tournament',item.id))
    ]);
    const bar = filterBar(searchField(t('搜尋賽事或場地','搜索赛事或场地','Search events or venues'))+datePicker()+
      statusPicker(history ? ['ended','cancelled'] : ['scheduled','live','cancelled'],'status',t('所有營運狀態','所有运营状态','All operations statuses'))+
      statusPicker(['draft','published'],'publication',t('所有發布狀態','所有发布状态','All publication statuses')),results.length);
    return pageHead(s('tournaments'),history ? t('歷史賽事僅供查閱。','历史赛事仅供查阅。','Tournament history is read-only.') : '',history || !can('configure') ? '' : addButton('tournament',t('新增賽事','新增赛事','New tournament')))+
      tabBar([['active',t('賽事列表','赛事列表','Tournament list')],['history',t('歷史賽事','历史赛事','Tournament history')]],tab)+bar+scheduleDates(events)+
      panel('','',results.length ? table([t('賽事名稱','赛事名称','Tournament'),t('起訖時間（香港）','起止时间（香港）','Start – end (HKT)'),t('獎池','奖池','Prize pool'),history ? t('賽果','赛果','Results') : t('報到 / 登記','签到 / 登记','Checked in / registered'),s('ops'),s('publication'),s('action')],rows,'responsive-table tournament-table') : empty());
  }

  function cashRoster(item) {
    const count = forEvent(item.id).length;
    const open = item.publication === 'published' && app.registrationOpen(item);
    if (!open && !count) return '';
    if (!canAccess('players')) return open ? '<span class="cell-sub">'+t('開放預先登記','开放预先登记','Pre-registration open')+'</span>' : '';
    const label = open ? t('預先登記','预先登记','Pre-registered') : t('登記名單','登记名单','Registrations');
    return textButton(label+' · '+count,'roster',{id:item.id});
  }

  function cashPage() {
    const configure = can('configure');
    const operate = can('operate');
    const sessions = scoped(state.data.cash).filter(item => (!state.status || state.status === item.status) &&
      (!state.publication || item.publication === state.publication) &&
      matches(item.title,item.venue,item.blinds,clubName(item.clubId))).sort(chronological);
    const results = sessions.filter(item => !state.date || state.date === item.date);
    const rows = results.map(item => [
      cellTitle(l(item.title),[...new Set([clubName(item.clubId),l(item.venue)].filter(Boolean))].join(' · '),'edit',{type:'cash',id:item.id,mode:configure ? '' : 'operate'})+cashRoster(item),
      cellTitle(item.date,item.time), e(item.blinds), money(item.buyin),seats(item),
      badge(item.status),badge(item.publication),
      rowActions(previewButton('cash',item.id),orderShortcut('cash',item),
        configure ? iconButton(s('copy'),'copy','edit',{type:'cash',id:item.id,mode:'duplicate'}) : '',
        configure ? iconButton(s('edit'),'edit','edit',{type:'cash',id:item.id}) : '',
        !operate ? '' : configure ? editButton('cash',item.id,s('seat'),'seats','seat') :
          editButton('cash',item.id,t('管理桌況','管理桌况','Manage table'),'operate','seat'))
    ]);
    return pageHead(s('cash'),'',configure ? addButton('cash',t('新增場次','新增场次','New session')) : '')+
      filterBar(searchField(t('搜尋場次或盲注','搜索场次或盲注','Search sessions or blinds'))+datePicker()+
        statusPicker(['scheduled','open','closed'],'status',t('所有開桌狀態','所有开桌状态','All table statuses'))+
        statusPicker(['draft','published'],'publication',t('所有發布狀態','所有发布状态','All publication statuses')),results.length)+
      scheduleDates(sessions)+panel('','',results.length ? table([s('eventName'),t('開桌時間','开桌时间','Opening time'),t('盲注','盲注','Blinds'),t('買入範圍','买入范围','Buy-in range'),
        t('座位','座位','Seats'),t('開桌狀態','开桌状态','Table status'),s('publication'),s('action')],rows,'responsive-table cash-table') : empty());
  }

  function playersPage() {
    const events = scoped([...state.data.tournaments,...state.data.cash]).filter(item =>
      forEvent(item.id).length || (Object.hasOwn(item,'seated') ? item.publication === 'published' && app.registrationOpen(item) : !isHistory(item))
    ).sort(chronological);
    const options = [['',t('所有場次','所有场次','All sessions')],...events.map(item => [item.id,item.date.slice(5).replace('-','/')+'  '+l(item.title)])];
    const results = scoped(state.data.players).filter(item =>
      (!state.eventId || item.eventId === state.eventId) && (!state.status || item.status === state.status) &&
      (state.status !== 'registered' || !playerReadOnly(item)) &&
      matches(item.name,item.id,eventTitle(item.eventId),clubName(item.clubId),item.table && item.table+'-'+item.seat));
    return pageHead(s('players'),'',verbButton(t('待報到','待签到','Awaiting check-in'),'userCheck','pending',{classes:state.status === 'registered' ? 'primary' : 'ghost'}))+
      filterBar(searchField(t('搜尋暱稱、編號或桌號-座號','搜索昵称、编号或桌号-座号','Search nickname, ID or table-seat'))+
        picker(s('eventName'),'eventId',options,state.eventId,'trophy','event-filter')+statusPicker(['registered','checkedIn']),results.length)+
      panel('','',results.length ? table([t('玩家','玩家','Player'),s('eventName'),s('state'),t('桌次','桌次','Table'),t('座位','座位','Seat'),s('action')],results.map(item => [
        cellTitle(item.name,item.id,playerReadOnly(item) ? '' : 'edit',{type:'player',id:item.id}),
        cellTitle(eventTitle(item.eventId),clubName(item.clubId)),
        playerReadOnly(item) ? badge(eventStatus(findSession(item.eventId))) : badge(item.status),
        e(item.table || '—'), e(item.seat || '—'),
        playerReadOnly(item) ? '<div class="row-actions"><span class="cell-sub">'+t('報到紀錄唯讀','签到记录只读','Read-only check-in')+'</span></div>' :
          rowActions(orderShortcut('player',item),editButton('player',item.id,item.status === 'registered' ? t('報到與安排座位','签到与安排座位','Check in & seat') : t('更換座位','更换座位','Change seat'),'',item.status === 'registered' ? 'userCheck' : 'seat'))
      ]),'responsive-table players-table') : empty());
  }

  function orderShortcut(type,item) {
    if (!RiverChipOrders.canManage(app) || !RiverChipOrders.session(app,type === 'player' ? item.eventId : item.id)) return '';
    return iconButton(t('購買籌碼','购买筹码','Buy chips')+' · '+(item.name || l(item.title)),'chips','new-order',{type,id:item.id});
  }

  function ordersPage() {
    const {methodLabel, cancelAction, nextAction} = RiverChipOrders;
    const orders = scoped(state.data.orders).filter(order =>
      (!state.date || RiverTiming.today(Date.parse(order.at)) === state.date) &&
      (!state.category || order.paymentMethods.includes(state.category)) &&
      matches(order.id,order.playerName,order.playerId,order.clubName,order.eventTitle));
    const results = orders.filter(order => !state.status || order.status === state.status);
    const filters = ['', 'unpaid','fulfilled','cancelled'].map(status => {
      const count = status ? orders.filter(order => order.status === status).length : orders.length;
      const text = status ? s(status) : t('全部訂單','全部订单','All orders');
      const active = status === state.status;
      return '<button type="button" class="tab '+(active ? 'active' : '')+'" data-do="order-filter" data-status="'+status+'" aria-pressed="'+active+'">'+e(text)+'<span>'+count+'</span></button>';
    }).join('');
    const methods = [['',t('所有付款方式','所有付款方式','All payment methods')],
      ...Object.keys(RiverChipData.methods).map(key => [key,methodLabel(app,[key])])];
    const toolbar = searchField(t('搜尋訂單、玩家或場次','搜索订单、玩家或场次','Order, player or session'))+
      datePicker()+picker(s('paymentMethods'),'category',methods,state.category,'wallet');
    const rows = results.map(order => {
      const {id,playerName,playerId,clubName,eventTitle,at,status} = order;
      const {date,time} = RiverTiming.venueFields(Date.parse(at));
      const detail = {id};
      const next = nextAction(app,order);
      const actions = next ? iconButton(s('orderDetails')+' · '+id,'eye','order-details',detail)+cancelAction(app,order)+next :
        verbButton(t('查看詳情','查看详情','Details'),'eye','order-details',{data:detail,classes:'ghost'});
      return [
        cellTitle(id,date+' '+time,'order-details',detail),
        cellTitle(playerName,playerId || t('現場玩家','现场玩家','Walk-in')),
        cellTitle(l(eventTitle) || s('counter'),l(clubName)),
        '<strong>'+e(Number(order.chips).toLocaleString('en-US'))+'</strong>',
        money(RiverMoney.format(order.amount,order.currency))+'<span class="cell-sub">'+e(methodLabel(app,order.paymentMethods))+'</span>',
        badge(status),rowActions(actions)
      ];
    });
    const create = state.data.clubs.length ? verbButton(t('新增訂單','新增订单','New order'),'plus','new-order',{classes:'primary'}) : '';
    return pageHead(s('orders'),'',create)+
      '<div class="tabs order-tabs" role="group" aria-label="'+e(s('state'))+'">'+filters+'</div>'+
      filterBar(toolbar,results.length)+panel('','',rows.length ? table([s('orderNumber'),s('player'),s('eventName'),s('chipCount'),s('orderAmount'),s('state'),s('action')],rows,'responsive-table order-table') : empty());
  }

  function notificationAudience(item) {
    if (item.publication === 'sent') return t('已送出給 '+item.sentCount+' 位玩家','已发送给 '+item.sentCount+' 位玩家','Sent to '+item.sentCount+(item.sentCount === 1 ? ' player' : ' players'));
    if (item.audience !== 'event') return t('俱樂部玩家','俱乐部玩家','Club players');
    if (state.data.cash.some(session => session.id === item.eventId && session.publication !== 'published')) {
      return t('場次尚未發布，請重新選擇','场次尚未发布，请重新选择','Unpublished session · choose another');
    }
    const target = state.data.tournaments.find(event => event.id === item.eventId);
    return target?.status === 'cancelled' ? t('場次已取消，請重新選擇','场次已取消，请重新选择','Cancelled · choose another session') :
      eventTitle(item.eventId) || t('請重新選擇場次','请重新选择场次','Choose another session');
  }
  function contentPage() {
    const tab = state.tab || 'all';
    const categoryPick = picker(t('分類','分类','Category'),'category',[
      ['',t('所有分類','所有分类','All categories')], ...categoryOptions()
    ],state.category);
    const results = scoped(state.data.contents).filter(item => (tab === 'all' || item.kind === tab) &&
      (!state.category || item.category === state.category) && (!state.publication || item.publication === state.publication) &&
      matches(item.title,item.body,clubName(item.clubId)))
      .sort((first,second) => second.date.localeCompare(first.date));
    const tabs = tabBar([['all',t('全部內容','全部内容','All content')],['news',s('news')],['notification',t('通知','通知','Notifications')]],tab);
    const actions = addButton('content',t('新增新聞','新增新闻','New article'))+
      verbButton(t('推播通知','推送通知','Push notification'),'bell','edit',{data:{type:'content',id:'',mode:'notification'}});
    const rows = results.map(item => {
      const img = item.kind === 'news' && imageURL(item.cover) ? '<img class="news-thumb" src="'+e(imageURL(item.cover))+'" alt="">' : '<span class="activity-icon">'+icon(item.kind === 'news' ? 'newspaper' : 'bell')+'</span>';
      const visibilityAction = item.kind === 'news'
        ? (item.publication === 'published' ? 'unpublish' : 'publish')
        : (item.publication === 'sent' ? '' : 'send');
      return [
        '<div class="news-cell">'+img+'<div>'+cellTitle(l(item.title),clubName(item.clubId),'edit',{type:'content',id:item.id})+'</div></div>',
        cellTitle(s(item.kind),item.kind === 'notification' ? notificationAudience(item) : ''),category(item.category),e(item.date),badge(item.publication),
        rowActions(previewButton('content',item.id),editButton('content',item.id),visibilityAction ? quick('content',item.id,visibilityAction) : '')
      ];
    });
    return pageHead(s('contents'),'',actions)+tabs+
      filterBar(searchField(t('搜尋標題或正文','搜索标题或正文','Search title or text'))+categoryPick+
        statusPicker(tab === 'news' ? ['draft','published','unpublished'] : tab === 'notification' ? ['draft','sent'] : ['draft','published','unpublished','sent'],'publication'),results.length)+
      panel('','',results.length ? table([t('標題','标题','Title'),t('類型與對象','类型与对象','Type & audience'),t('分類','分类','Category'),s('date'),s('publication'),s('action')],rows,'responsive-table content-table') : empty());
  }

  function manageHere(user) {
    if (!canAccess('accounts') || !A.canManage(state.user,user)) return false;
    return !user || A.globalManager(state.user) || user.id === state.user.id ||
      user.clubIds.every(id => can('manage',id));
  }
  function assignmentName(id) {
    if (id === '*') return s('allClubs');
    return l(master.clubs.find(club => club.id === id)?.name) || t('已移除的俱樂部','已移除的俱乐部','Removed club');
  }
  function assignedRoleName(user,id) {
    const role = A.roleAt(user,id);
    if (role !== 'manager') return s(role);
    return id === '*' ? t('全館主管','全馆主管','All-club manager') : t('分館主管','分馆主管','Local manager');
  }
  function accountsPage() {
    const roleOptions = [['',t('所有角色','所有角色','All roles')],...Object.keys(operators).map(role => [role,s(role)])];
    const rows = directory.filter(user => manageHere(user) &&
      (!state.club || A.includes(user,state.club)) &&
      (!state.category || (state.club ? A.roleAt(user,state.club) === state.category : A.assignedRoles(user).includes(state.category))) &&
      (!state.status || state.status === (user.enabled ? 'accountEnabled' : 'accountDisabled')) &&
      matches(user.name,user.account,user.clubIds.map(clubName).join(' '))).map(user => {
      const self = user === state.user;
      const current = self ? `<span class="account-me">${t('目前登入','当前登录','You')}</span>` : '';
      const identity = `<div class="account-person"><span class="avatar" aria-hidden="true">${e(user.initials)}</span>
        <div><div class="account-name">${cellTitle(l(user.name),'','edit-account',{id:user.id})}${current}</div>
        <span class="cell-sub">${e(user.account)}</span></div></div>`;
      const grants = user.clubIds.map(id => {
        const role = A.roleAt(user,id);
        return `<div class="club-assignment"><span class="account-club">${icon('building')}${e(assignmentName(id))}</span>
          <span class="account-role ${e(role)}">${icon({manager:'account',staff:'userCheck',editor:'edit'}[role])}${e(assignedRoleName(user,id))}</span></div>`;
      }).join('');
      const edit = verbButton(s('edit'),'edit','edit-account',{data:{id:user.id}});
      const toggle = self ? '' : verbButton(user.enabled ? t('停用','停用','Disable') : t('啟用','启用','Enable'),
        user.enabled ? 'cancel' : 'unlock','toggle-account',{data:{id:user.id},classes:user.enabled ? 'disable-account' : 'enable-account'});
      const status = badge(user.enabled ? 'accountEnabled' : 'accountDisabled');
      const missing = user.enabled && !A.available(user,master) ? '<span class="cell-sub">'+t('待指派俱樂部','待分配俱乐部','Needs club access')+'</span>' : '';
      return [identity,`<div class="account-clubs">${grants}</div>`,status+missing,rowActions(edit,toggle)];
    });
    const filters = searchField(t('搜尋姓名或登入帳號','搜索姓名或登录账号','Search names or usernames'))+
      picker(s('roleLabel'),'category',roleOptions,state.category,'users')+statusPicker(['accountEnabled','accountDisabled']);
    const scopeHint = A.globalManager(state.user) ? '' : t('可管理本館的現場人員與內容編輯。主管及跨館帳號由全館主管管理。',
      '可管理本馆的现场人员与内容编辑。主管及跨馆账号由全馆主管管理。',
      'Manage local floor staff and content editors. All-club managers handle manager and multi-club accounts.');
    return pageHead(s('accounts'),scopeHint,verbButton(s('newAccount'),'plus','new-account',{classes:'primary'}))+
      filterBar(filters,rows.length)+panel('','',rows.length ? table([t('使用者','用户','User'),
        t('所屬俱樂部與角色權限','所属俱乐部与角色权限','Club and role'),s('state'),s('action')],rows,'responsive-table account-table') : empty());
  }

  function loginExists(login,except) {
    return directory.some(user => user.id !== except && user.account === login);
  }

  async function storeAccount(actor,previous,next,action) {
    if (state.user !== actor || !manageHere(previous) || !manageHere(next)) return false;
    if (!Object.hasOwn(operators,next.role) || !next.clubIds.length || loginExists(next.account,next.id)) return false;
    if (next.clubIds.some(id => !A.roleAt(next,id)) || (A.globalAccess(next) && next.clubIds.length !== 1)) return false;
    if (previous && !directory.includes(previous)) return false;
    if (previous === actor && (!next.enabled || next.role !== actor.role ||
        JSON.stringify(next.clubIds) !== JSON.stringify(actor.clubIds) ||
        actor.clubIds.some(id => A.roleAt(next,id) !== A.roleAt(actor,id)))) return false;
    if (next.clubIds.some(id => id !== '*' && !state.data.clubs.some(club => club.id === id) && !previous?.clubIds.includes(id))) return false;
    const before = directory;
    directory = previous ? directory.map(entry => entry === previous ? next : entry) : [next,...directory];
    const subject = `${l(next.name)} · ${next.account}`;
    const affected = previous === actor && !A.globalManager(actor) ? state.data.clubs.map(club => club.id) : next.clubIds;
    app.log(action,affected[0],subject);
    const log = state.data.logs[0];
    log.clubIds = affected.slice();
    log.accountRoles = affected.map(id => ({id,role:A.roleAt(next,id)}));
    if (!await persist()) {
      directory = before;
      state.data.logs = state.data.logs.filter(row => row !== log);
      master.logs = master.logs.filter(row => row !== log);
      return false;
    }
    if (state.user !== actor) return false;
    if (previous === actor) state.user = next;
    try { localStorage.setItem(accountSyncKey,app.uid()); } catch {}
    if (action === 'newAccount' || action === 'editAccount') {
      resetFilters();
      if (state.club && !A.includes(next,state.club)) state.club = '';
    }
    redraw();
    return true;
  }

  function editAccount(id) {
    if (!canAccess('accounts')) return;
    const actor = state.user;
    const user = directory.find(row => row.id === id);
    if ((id && !user) || !manageHere(user)) return;
    A.open(app,actor,user,operators,loginExists,next =>
      storeAccount(actor,user,next,user ? 'editAccount' : 'newAccount'));
  }

  function toggleAccount(id) {
    const actor = state.user;
    const user = directory.find(row => row.id === id);
    if (!user || user === actor || !manageHere(user)) return;
    const disable = user.enabled;
    const action = disable ? 'disableAccount' : 'enableAccount';
    const description = disable
      ? t('停用後無法登入，既有操作紀錄會保留。','停用后无法登录，原操作记录将保留。','Sign-in will be blocked. Activity history will be kept.')
      : t('啟用後可依原有角色與所屬俱樂部登入。','启用后可按原角色与所属俱乐部登录。','Sign-in will be restored with the assigned role and clubs.');
    ask({title:s(action),text:`${l(user.name)} · ${user.account}\n${description}`,action:s(action),danger:disable},async () => {
      const saved = await storeAccount(actor,user,{...user,enabled:!disable},action);
      if (!saved) return toast(t('無法變更帳號狀態。','无法更改账号状态。','Could not update account status.'));
      toast(user.account+' · '+s(disable ? 'accountDisabled' : 'accountEnabled'));
    });
  }

  function logsPage() {
    const entries = scoped(state.data.logs).filter(log => !state.action || state.action === log.action)
      .slice().sort(newestLogFirst);
    const dateTime = new Intl.DateTimeFormat(state.lang,{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Asia/Taipei'});
    const types = [['',t('所有操作','所有操作','All actions')],...Object.keys(logsIcon).map(key => [key,s(key)])];
    return pageHead(s('logs'),'')+
      filterBar(picker(t('操作類型','操作类型','Action type'),'action',types,state.action,'filter'),entries.length)+
      panel('','',entries.length ? table([s('action'),t('項目','项目','Item'),s('club'),t('操作者','操作者','Operator'),s('time')],entries.map(log => [
        '<div class="news-cell"><span class="activity-icon">'+icon(logsIcon[log.action] || 'history')+'</span>'+e(s(log.action))+'</div>',
        cellTitle(l(log.subject)),log.accountRoles ? log.accountRoles.map(({id,role}) =>
          '<span class="account-log">'+e(assignmentName(id))+' · '+e(s(role))+'</span>').join('') :
          e((log.clubIds || [log.clubId]).map(clubName).join(' / ')),cellTitle(operator(log.actor,log.actorName),s(log.actor)),'<time datetime="'+e(log.at)+'">'+e(dateTime.format(new Date(log.at)))+'</time>'
      ])) : empty());
  }

  const contentByPage = {overview, clubs:clubsPage, tournaments:tournamentsPage, cash:cashPage, players:playersPage, orders:ordersPage, contents:contentPage, accounts:accountsPage, logs:logsPage};

  const filterKeys = ['query','date','status','publication','action','eventId','category'];
  const routeKeys = ['page','tab','club','selectedClub', ...filterKeys];
  function rememberRoute(push = false) {
    const snapshot = Object.fromEntries(routeKeys.map(key => [key,state[key]]));
    snapshot.userId = state.user?.id;
    snapshot.contextClub = state.access.club;
    const hash = '#'+state.page;
    if (push) history.pushState(snapshot,'',hash);
    else history.replaceState(snapshot,'',hash);
  }
  function restoreRoute() {
    const page = location.hash.slice(1);
    state.page = canAccess(page) ? page : homePage();
    resetFilters();
    state.tab = '';
    if (history.state?.page === state.page && history.state.userId === state.user?.id &&
        history.state.contextClub === state.access.club) {
      for (const key of routeKeys) {
        const value = history.state[key];
        if (typeof value === 'string') state[key] = value;
      }
    }
    if (state.page === 'orders' && !Object.hasOwn(RiverChipData.methods,state.category)) state.category = '';
    if (state.page === 'orders' && state.status === 'paid') state.status = 'fulfilled';
    if (!state.data.clubs.some(club => club.id === state.club)) state.club = '';
    if (!state.data.clubs.some(club => club.id === state.selectedClub)) state.selectedClub = state.club;
    if (!findSession(state.eventId)) state.eventId = '';
    state.navOpen = false;
  }
  function brandMarkup() {
    return '<span class="brand-mark"></span><span><span class="brand-name">RIVER ROOM</span><span class="brand-label">'+t('河牌俱樂部 · 營運後台','河牌俱乐部 · 运营后台','Club operations')+'</span></span>';
  }
  function showLogin() {
    document.title = s('login')+' · River Room';
    const accounts = directory.filter(user => !user.credential && operators[user.id]?.account === user.account && A.available(user,master)).map(user =>
      '<li><strong>'+e(l(user.name))+'</strong><span>'+e(A.assignedRoles(user).map(s).join(' / '))+'</span><code>'+e(user.account)+'</code></li>').join('');
    root.innerHTML = '<div class="signed-out">'+
      '<header class="topbar"><div class="brand">'+brandMarkup()+'</div>'+
      '<div class="top-actions">'+languagePicker()+'<button class="btn ghost" type="submit" form="session-form">'+icon('signIn')+s('login')+'</button></div></header>'+
      '<main class="login-main" id="main" tabindex="-1">'+
      '<section class="login-panel panel"><form id="session-form" novalidate autocomplete="off">'+
      '<h1>'+t('登入營運後台','登录运营后台','Sign in to River Room')+'</h1><p>'+t('請輸入登入帳號與密碼。','请输入登录账号与密码。','Enter your username and password.')+'</p>'+
      '<label class="field">'+t('帳號','账号','Username')+'<input name="account" type="text" inputmode="text" autocapitalize="none" autocomplete="off" spellcheck="false" placeholder="'+t('例如 wen.lin','例如 wen.lin','e.g. wen.lin')+'" required aria-describedby="login-error"></label>'+
      '<label class="field">'+t('密碼','密码','Password')+'<input name="password" type="password" autocomplete="off" required aria-describedby="login-error"></label>'+
      '<div id="login-error" class="field-error" role="alert" hidden></div>'+
      '<button type="submit" class="btn primary">'+icon('signIn')+t('登入後台','登录后台','Sign in to dashboard')+'</button></form>'+
      (accounts ? '<aside class="login-credentials"><h2>'+t('登入帳號','登录账号','Sign-in accounts')+'</h2><ul>'+accounts+'</ul>'+
      '<p>'+t('共用密碼','共用密码','Shared password')+' <code>'+initialPassword+'</code></p></aside>' : '')+'</section></main></div>';
    history.replaceState(null,'','#login');
    root.querySelector('[name="account"]').focus();
  }
  function setContext(access) {
    state.access = access;
    state.data = A.view(master,access.scope);
    try {
      if (access.club) sessionStorage.setItem(contextKey,JSON.stringify({userId:state.user.id,club:access.club}));
      else sessionStorage.removeItem(contextKey);
    } catch {}
    selectClub('');
    state.navOpen = false;
    state.tab = '';
  }
  function switchClub(id) {
    const access = A.context(state.user,master,id);
    if (access.club !== id || !access.role) return;
    if (confirmDialog.open) confirmDialog.close();
    if (drawer.open) closeDrawer();
    confirmDialog.replaceChildren();
    drawer.replaceChildren();
    document.querySelector('#toast').hidden = true;
    setContext(access);
    if (!canAccess(state.page)) state.page = homePage();
    redraw('club');
    window.scrollTo(0,0);
    toast(clubName(id)+' · '+s(state.role));
  }
  function setSession(user, sync = true) {
    if (confirmDialog.open) confirmDialog.close();
    if (drawer.open) closeDrawer();
    confirmDialog.replaceChildren();
    drawer.replaceChildren();
    document.querySelector('#toast').hidden = true;
    state.user = user;
    setContext(sessionContext(user,!sync));
    if (sync) {
      try { localStorage.setItem(sessionKey,user?.id || 'signed-out'); } catch {}
    }
    state.page = homePage();
    redraw();
    window.scrollTo(0,0);
    if (user) root.querySelector('main').focus({preventScroll:true});
  }
  root.addEventListener('submit',async event => {
    if (event.target.id !== 'session-form') return;
    event.preventDefault();
    const form = event.target;
    const account = form.elements.account.value.trim().toLowerCase();
    const password = form.elements.password.value;
    const user = directory.find(entry => entry.account === account);
    if (form.dataset.busy) return;
    form.dataset.busy = 'true';
    const valid = await A.verify(user,password,initialPassword).catch(() => false);
    if (!form.isConnected) return;
    delete form.dataset.busy;
    if (valid && directory.includes(user) && A.available(user,master)) {
      form.reset();
      setSession(user);
      return;
    }
    const error = form.querySelector('#login-error');
    error.textContent = !account ? t('請輸入帳號。','请输入账号。','Enter your username.') :
      !password ? t('請輸入密碼。','请输入密码。','Enter your password.') :
      valid && !user.enabled ? t('此帳號已停用，請聯絡俱樂部主管。','此账号已停用，请联系俱乐部主管。','Account disabled. Contact the club manager.') :
      valid ? t('此帳號沒有可使用的俱樂部。','此账号没有可用的俱乐部。','No assigned clubs are available.') :
      t('帳號或密碼有誤。','账号或密码有误。','Incorrect username or password.');
    error.hidden = false;
    const control = !account || !user || valid ? form.elements.account : form.elements.password;
    control.setAttribute('aria-invalid','true');
    control.focus();
    control.select();
  });
  window.addEventListener('storage',async event => {
    if (![sessionKey,storageKey,accountSyncKey].includes(event.key)) return;
    const latest = await readStore();
    const directoryChanged = latest.accounts && JSON.stringify(latest.accounts) !== JSON.stringify(directory);
    const accessChanged = state.user && latest.data && !A.available(state.user,latest.data);
    if (event.key !== sessionKey && !directoryChanged && !accessChanged) return;
    if (latest.accounts) directory = latest.accounts;
    if (latest.data) master = latest.data;
    setSession(readSession(),false);
  });
  function redraw(focusFilter, selection) {
    closeStatusMenu();
    document.documentElement.lang = state.lang;
    document.querySelector('.skip').textContent = t('略過導覽','跳过导航','Skip navigation');
    if (!state.role) {
      showLogin();
      return;
    }
    if (!canAccess(state.page)) {
      state.page = homePage();
      state.tab = '';
      resetFilters();
    }
    document.title = s(state.page)+' · River Room';
    const nav = pages.filter(([page]) => canAccess(page)).map(([page,glyph],index) => {
      const group = index === 0 ? t('俱樂部營運','俱乐部运营','Club operations') :
        page === 'contents' ? (canAccess('accounts') ? t('內容與管理','内容与管理','Content & administration') : t('內容管理','内容管理','Content')) : '';
      return (group ? '<div class="nav-label">'+e(group)+'</div>' : '')+
        '<button type="button" class="nav-link '+(state.page === page ? 'active' : '')+'" '+(state.page === page ? 'aria-current="page" ' : '')+
        'data-do="go" data-page="'+e(page)+'">'+icon(glyph)+e(s(page))+'</button>';
    }).join('');
    const roleInitial = e(state.user.initials);
    const roleTitle = assignedRoleName(state.user,A.globalAccess(state.user) ? '*' : state.data.clubs[0]?.id);
    const previewClub = (state.page === 'clubs' ? state.selectedClub : '') || state.club || state.selectedClub || state.data.clubs[0]?.id;
    const previewTab = {cash:'cash',contents:'news',tournaments:state.tab === 'history' ? 'history' : 'activities',clubs:'info'}[state.page] || (canAccess('contents') ? 'news' : 'activities');
    const preview = previewClub ? '<button type="button" class="btn side-preview" data-do="preview" data-type="club" data-id="'+e(previewClub)+'" data-tab="'+previewTab+'">'+icon('eye')+e(s('preview'))+icon('chevron','last')+'</button>' : '';
    const logout = verbButton(t('登出','退出登录','Sign out'),'signOut','logout',{classes:'ghost logout'});
    const resetText = t('重設系統資料','重置系统数据','Reset system data');
    const reset = canReset() ? '<div class="side-foot"><button type="button" class="nav-link reset-data" data-do="reset">'+icon('history')+e(resetText)+'</button></div>' : '';
    const switcher = (state.page === 'clubs' && !state.access.club) || !state.data.clubs.length ? '<span class="head-section">'+t('河牌俱樂部','河牌俱乐部','River Room')+'</span>' : clubPicker();
    const page = !state.data.clubs.length && !['clubs','logs','orders','accounts'].includes(state.page)
      ? pageHead(s(state.page),'')+noClubs() : contentByPage[state.page]();
    root.innerHTML = '<div class="shell '+(state.navOpen ? 'menu-open' : '')+'">'+
      '<button type="button" class="mobile-overlay" data-do="menu" aria-label="'+e(t('關閉導覽','关闭导航','Close navigation'))+'"></button>'+
      '<aside class="sidebar" id="sidebar"><button type="button" class="brand" data-do="go" data-page="'+homePage()+'">'+
      brandMarkup()+'</button>'+
      '<nav class="nav" aria-label="'+e(t('營運導覽','运营导航','Operations navigation'))+'">'+nav+'</nav>'+
      '<div class="side-bottom">'+preview+reset+'</div></aside>'+
      '<div class="workspace"><header class="topbar"><div class="topbar-left"><button type="button" class="icon-btn mobile-toggle" data-do="menu" aria-controls="sidebar" aria-expanded="'+state.navOpen+'" aria-label="'+e(t('開啟導覽','打开导航','Open navigation'))+'">'+icon('menu')+'</button>'+
      switcher+'</div><div class="top-actions">'+languagePicker()+
      '<div class="role-control"><span class="avatar" aria-hidden="true">'+roleInitial+'</span><div class="role-name"><strong>'+e(l(state.user.name))+'</strong>'+'<span>'+e(roleTitle)+'</span></div></div>'+logout+'</div></header>'+
      '<main tabindex="-1" id="main" class="main" data-view="'+e(state.page)+'">'+page+'</main></div></div>';
    if (focusFilter) {
      const field = root.querySelector('[data-filter="'+focusFilter+'"]');
      field?.focus({preventScroll:true});
      if (selection && field?.setSelectionRange) field.setSelectionRange(...selection);
    }
    rememberRoute();
  }
  function resetFilters() {
    for (const key of filterKeys) state[key] = '';
  }
  function go(page, preset, eventId = '') {
    if (!canAccess(page)) return;
    resetFilters();
    state.page = page;
    state.tab = '';
    state.eventId = eventId;
    state.navOpen = false;
    if (state.club && page === 'clubs') state.selectedClub = state.club;
    if (preset === 'today') state.date = app.today;
    if (preset === 'registered') state.status = 'registered';
    if (preset === 'draft') state.publication = 'draft';
    rememberRoute(true);
    redraw();
    root.querySelector('main').focus({preventScroll:true});
    window.scrollTo(0,0);
  }

  let drawerOpener;
  function openDrawer({title, subtitle = '', body = '', footer = '', wide = false}) {
    if (!drawer.open && root.contains(document.activeElement)) {
      const trigger = document.activeElement;
      drawerOpener = {element:trigger, data:{...trigger.dataset}, text:trigger.innerText};
    }
    const currentToast = drawer.querySelector('#toast');
    if (currentToast) document.body.append(currentToast);
    drawer.classList.toggle('wide',wide);
    drawer.innerHTML = '<header class="drawer-titlebar"><div><h2 tabindex="-1" id="drawer-title">'+e(title)+'</h2>'+
      (subtitle ? '<p>'+e(subtitle)+'</p>' : '')+'</div><button class="icon-btn" type="button" data-close-drawer aria-label="'+e(t('關閉面板','关闭面板','Close panel'))+'">'+icon('x')+'</button></header>'+
      '<div class="drawer-scroll">'+body+'</div>'+(footer ? '<footer class="drawer-footer">'+footer+'</footer>' : '');
    drawer.querySelector('[data-close-drawer]').addEventListener('click',app.closeDrawer);
    if (!drawer.open) drawer.showModal();
    if (currentToast && !currentToast.hidden) drawer.append(currentToast);
    else currentToast?.classList.remove('drawer-toast');
    drawer.querySelector('#drawer-title').focus({preventScroll:true});
    return drawer;
  }

  function ask({title,text,action,danger = false},callback) {
    confirmDialog.innerHTML = '<div class="confirm-inner"><h2 id="confirm-title">'+e(title)+'</h2><p>'+e(text)+'</p><div class="confirm-actions">'+
      '<button type="button" class="btn ghost" data-no>'+e(t('返回','返回','Go back'))+'</button><button type="button" class="btn '+(danger ? 'danger' : 'primary')+'" data-yes>'+e(action)+'</button></div></div>';
    confirmDialog.querySelector('[data-no]').addEventListener('click',() => confirmDialog.close());
    confirmDialog.querySelector('[data-yes]').addEventListener('click',() => {
      confirmDialog.close();
      callback();
    });
    if (!confirmDialog.open) confirmDialog.showModal();
    confirmDialog.querySelector('[data-no]').focus();
    return confirmDialog;
  }

  let toastTimer;
  function toast(message) {
    const target = document.querySelector('#toast');
    const parent = drawer.open ? drawer : document.body;
    parent.append(target);
    target.classList.toggle('drawer-toast',drawer.open);
    target.innerHTML = icon('check')+'<span>'+e(message)+'</span>';
    target.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { target.hidden = true; }, 4500);
  }

  function closeDrawer() {
    drawer.close();
    restoreDrawerFocus();
  }

  function restoreDrawerFocus() {
    if (drawer.open) return;
    if (drawerOpener) {
      const {element,data,text} = drawerOpener;
      const updated = [...root.querySelectorAll('button[data-do]')].filter(button =>
        Object.keys(data).every(key => button.dataset[key] === data[key]));
      const next = updated.find(button => button.innerText === text) || updated[0];
      (element.isConnected ? element : next || root.querySelector('main'))?.focus({preventScroll:true});
      drawerOpener = null;
    }
    const target = drawer.querySelector('#toast');
    if (target) {
      document.body.append(target);
      target.classList.remove('drawer-toast');
    }
    if (drawer.querySelector('#order-form,.order-detail,#account-form')) drawer.replaceChildren();
  }
  drawer.addEventListener('close',restoreDrawerFocus);
  drawer.addEventListener('cancel',event => {
    if (event.target !== drawer) return;
    event.preventDefault();
    closeDrawer();
  });

  root.addEventListener('click',event => {
    const link = event.target.closest('a[data-slide-link][href^="#"]');
    if (link) {
      event.preventDefault();
      const target = RiverPreview.slideDestination(app,link.hash);
      if (target) app.preview(target.type,target.id,target.tab);
      return;
    }
    const button = event.target.closest('[data-do]');
    if (!button) return;
    const {do:action,page,preset,type,id,mode,tab,action:mutation} = button.dataset;
    switch (action) {
      case 'logout': setSession(null); break;
      case 'go': go(page,preset); break;
      case 'club': if (canAccess('clubs')) { selectClub(id); redraw(); } break;
      case 'delete-club': deleteClub(id); break;
      case 'tournament-menu': toggleStatusMenu(button); break;
      case 'event-status':
        closeStatusMenu(true);
        changeTournamentStatus(id,button.dataset.status);
        break;
      case 'restore-club': restoreClub(id); break;
      case 'date': {
        state.date = button.dataset.date;
        redraw();
        root.querySelector('.day-chip[aria-pressed="true"]')?.focus({preventScroll:true});
        break;
      }
      case 'roster': go('players','',id); break;
      case 'new-account': editAccount(); break;
      case 'edit-account': editAccount(id); break;
      case 'toggle-account': toggleAccount(id); break;
      case 'new-order': RiverChipOrders.open(app,type,id); break;
      case 'order-details': RiverChipOrders.details(app,id); break;
      case 'order-action': RiverChipOrders.advance(app,id,button.dataset.status); break;
      case 'order-filter':
        state.status = button.dataset.status;
        redraw();
        root.querySelector('.order-tabs .active')?.focus({preventScroll:true});
        break;
      case 'pending':
        state.status = state.status === 'registered' ? '' : 'registered';
        redraw();
        root.querySelector('[data-do="pending"]')?.focus({preventScroll:true});
        break;
      case 'menu': {
        state.navOpen = !state.navOpen;
        redraw();
        root.querySelector(state.navOpen ? '.nav-link[aria-current]' : '.mobile-toggle')?.focus();
        break;
      }
      case 'edit': app.edit(type,id,mode); break;
      case 'view': app.edit(type,id,'view'); break;
      case 'preview':
        if (!id) break;
        if (state.navOpen) { state.navOpen = false; redraw(); }
        app.preview(type,id,tab || undefined);
        break;
      case 'mutate': RiverEditors.action(app,type,id,mutation); break;
      case 'tab':
        state.tab = tab;
        state.status = state.publication = state.category = state.date = '';
        rememberRoute(true);
        redraw();
        root.querySelector('.tab.active')?.focus({preventScroll:true});
        break;
      case 'clear': state.club = ''; resetFilters(); redraw(); break;
      case 'reset': {
        if (!canReset()) return;
        state.navOpen = false;
        const actor = state.user;
        const defaults = A.defaults(operators);
        // Never turn a reset by a restricted user into a manager session.
        const returning = defaults.find(user => user.id === actor.id && user.account === actor.account &&
          user.role === state.role && A.globalAccess(actor) && !actor.credential);
        const signInAgain = returning ? '' : t('重設後請重新登入。','重置后请重新登录。',' You will need to sign in again.');
        ask({
          title:t('確定要重設系統資料嗎？','确定要重置系统数据吗？','Reset system data?'),
          text:t('所有俱樂部的資料、帳號及權限將恢復為初始狀態。新增的帳號會被移除，此操作無法復原。','所有俱乐部的数据、账号及权限将恢复到初始状态。新增的账号会被移除，此操作无法撤销。','All club data, accounts and permissions will return to their initial state. Newly created accounts will be removed. This cannot be undone.')+signInAgain,
          action:t('確認重設','确认重置','Confirm reset'), danger:true
        },async () => {
          if (!canReset() || state.user !== actor) return;
          master = seedData();
          directory = defaults;
          setSession(returning || null);
          const saved = await persist();
          if (saved) {
            try { await RiverSlides.publish(null); }
            catch { return toast(t('資料已重設。玩家端輪播尚未同步。','数据已重置。玩家端轮播尚未同步。','Data reset. Player slides could not be refreshed.')); }
          }
          toast(saved ? t('系統資料已重設。','系统数据已重置。','System data reset.') :
            t('重設結果僅保留在目前頁面。','重置结果仅保留在当前页面。','The reset applies only to this tab.'));
        });
        break;
      }
    }
  });

  root.addEventListener('change',event => {
    const key = event.target.dataset.filter;
    if (key === 'lang' && Object.hasOwn(localeNames,event.target.value)) {
      const login = root.querySelector('#session-form');
      state.lang = event.target.value;
      try { localStorage.setItem(languageKey,state.lang); } catch {}
      document.getElementById('toast').hidden = true;
      redraw(key);
      if (login) {
        const form = root.querySelector('#session-form');
        form.elements.account.value = login.elements.account.value;
        form.elements.password.value = login.elements.password.value;
        root.querySelector('[data-filter="lang"]').focus({preventScroll:true});
      }
      return;
    }
    if (![...filterKeys,'club'].includes(key) || key === 'query') return;
    if (key === 'club' && state.access.club) {
      switchClub(event.target.value);
      return;
    }
    state[key] = event.target.value;
    if (key === 'club') {
      state.selectedClub = state.club;
      state.eventId = state.category = '';
    }
    redraw(key);
  });

  root.addEventListener('input',event => {
    if (event.target.dataset.filter !== 'query' || event.isComposing) return;
    state.query = event.target.value;
    redraw('query',[event.target.selectionStart,event.target.selectionEnd]);
  });
  root.addEventListener('compositionend',event => {
    if (event.target.dataset.filter !== 'query') return;
    state.query = event.target.value;
    redraw('query',[event.target.selectionStart,event.target.selectionEnd]);
  });

  document.addEventListener('keydown',event => {
    if (event.key === 'Escape' && state.navOpen && !drawer.open && !confirmDialog.open) {
      state.navOpen = false;
      redraw();
      root.querySelector('.mobile-toggle')?.focus();
    }
  });

  Object.assign(icons,{
    'map-pin':'<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    'chevron-right':icons.chevron,
    user:'<circle cx="12" cy="8" r="4"/><path d="M5 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2"/>'
  });
  window.addEventListener('popstate',() => {
    if (confirmDialog.open) confirmDialog.close();
    if (drawer.open) drawer.close();
    restoreRoute();
    redraw();
  });
  restoreRoute();
  redraw();
})();
