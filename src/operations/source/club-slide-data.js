(() => {
  'use strict';

  function validHref(value) {
    const href = String(value ?? '').trim();
    if (!href) return true;
    if (/^#(?:lobby|club\/studio(?:\/(?:news|events|cash|history|info))?|event\/[\w-]+(?:\/(?:overview|players|participation|standings|format))?)$/.test(href)) return true;
    if (!/^https?:\/\/[^/]/i.test(href) || /[\s\\\u0000-\u001f\u007f]/.test(href)) return false;
    try {
      const url = new URL(href);
      return Boolean(url.hostname && !url.username && !url.password);
    } catch { return false; }
  }

  function items(club) {
    if (Array.isArray(club.slides)) return club.slides;
    const {cover, imageAlt, coverTitle, coverMeta} = club;
    return cover ? [{cover, imageAlt, coverTitle, coverMeta, href:'', featured:false}] : [];
  }

  // The two standalone documents can share a browser store where file origins permit it.
  function localCovers(update) {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('river-room-club-slides', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('covers', {keyPath:'id'});
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        const tx = db.transaction('covers', update ? 'readwrite' : 'readonly');
        const store = tx.objectStore('covers');
        const result = !update ? store.getAll() : update.reset ? store.clear() : store.put(update);
        tx.oncomplete = () => {
          db.close();
          resolve(update ? null : Object.fromEntries(result.result.map(row => [row.id, row.slides])));
        };
        tx.onabort = () => {db.close(); reject(tx.error);};
      };
    });
  }

  async function publish(club) {
    if (club && !window.RIVER_RECORDED.clubs.some(item => item.id === club.id)) return;
    const data = club ? {id:club.id, slides:items(club)} : {reset:true};
    return localCovers(data);
  }

  function watch(clubs, changed) {
    const original = new Map(clubs.map(club => [club.id,club.slides]));
    let loading = false;
    async function load() {
      if (loading) return;
      loading = true;
      try {
        const data = await localCovers();
        let updated = false;
        for (const club of clubs) {
          const custom = data[club.id];
          if (custom && (!Array.isArray(custom) || !custom.every(item =>
            /^data:image\/(png|jpeg|webp|avif);base64,/i.test(item.cover) && validHref(item.href)))) continue;
          const slides = custom || original.get(club.id);
          if (slides === club.slides || JSON.stringify(slides) === JSON.stringify(club.slides)) continue;
          club.slides = slides;
          updated = true;
        }
        if (updated) changed();
      } catch { /* Keep the built-in slides if browser storage is unavailable. */ }
      finally { loading = false; }
    }
    window.addEventListener('focus', load);
    load();
  }

  window.RiverSlides = {items, validHref, publish, watch};
})();
