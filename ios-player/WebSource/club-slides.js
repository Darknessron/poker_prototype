(() => {
  'use strict';

  const copy = {
    slides: ['封面輪播', '封面轮播', 'Cover slides'],
    prev: ['上一張', '上一张', 'Previous slide'],
    next: ['下一張', '下一张', 'Next slide'],
    play: ['播放輪播', '播放轮播', 'Play slideshow'],
    pause: ['暫停輪播', '暂停轮播', 'Pause slideshow'],
    link: ['開啟連結', '打开链接', 'Open link'],
  };
  const tr = (lang, key) => copy[key][lang === 'en' ? 2 : lang === 'zh-Hans' ? 1 : 0];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  }[c]));
  const selected = new Map();
  const delay = 10_000;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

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

  const arrow = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg>';
  const playback = '<svg aria-hidden="true" viewBox="0 0 24 24"><path class="rr-pause" d="M8 5v14m8-14v14"/><path class="rr-play" d="m7 5 12 7-12 7Z"/></svg>';

  function render(club, artwork, {lang, name, scope, player = false, autoplay = true, showControls = true}) {
    const slides = items(club);
    if (!slides.length) return '';
    const key = scope + '/' + club.id;
    const saved = selected.get(key);
    const current = saved?.index < slides.length ? saved.index : 0;
    const paused = reducedMotion.matches || (saved?.paused ?? !autoplay);
    const label = tr(lang, 'slides');
    const pages = slides.map((slide, i) => {
      const href = String(slide.href ?? '').trim();
      let content = artwork(slide);
      const eventId = player && href.startsWith('#event/') && href.split('/')[1];
      const knownEvent = !eventId || ['events', 'pastEvents', 'cashTables'].some(key =>
        window.RIVER_RECORDED[key].some(entry => entry.id === eventId && entry.clubId === club.id));
      if (href && validHref(href) && knownEvent) {
        const attrs = href.startsWith('#') ? (player ? ' data-route' : '') :
          ' rel="noopener noreferrer"' + (document.querySelector('meta[name="rr-native"]') ? '' : ' target="_blank"');
        content = '<a data-slide-link href="'+esc(href)+'"'+attrs+' aria-label="'+esc(name)+' · '+tr(lang,'link')+' '+(i+1)+'">'+content+'</a>';
      }
      const focusable = !showControls && slides.length > 1 && !href ? ' tabindex="0"' : '';
      return '<div data-slide-index="'+i+'"'+focusable+(current !== i ? ' hidden' : '')+'>'+content+'</div>';
    }).join('');
    const buttons = slides.map((_, i) => '<button type="button" data-slide-dot="'+i+'" aria-label="'+label+' '+(i+1)+' / '+slides.length+'" aria-pressed="'+(i===current)+'"></button>').join('');
    const button = (action, icon) => '<button type="button" data-slide-'+action+' aria-label="'+tr(lang,action === 'toggle' ? paused ? 'play' : 'pause' : action)+'">'+icon+'</button>';
    const controls = showControls && slides.length > 1 ?
      '<div class="rr-slide-tools">'+button('prev',arrow)+'<div class="rr-slide-dots">'+buttons+'</div>'+button('next',arrow)+button('toggle',playback)+'</div>' : '';
    return '<rr-club-slides class="rr-slides" '+(player ? 'data-player-slides ' : '')+'data-rr-slides="'+esc(key)+'" data-paused="'+paused+'" lang="'+esc(lang)+'" role="group" aria-label="'+esc(name)+' · '+label+'">'+pages+controls+'</rr-club-slides>';
  }

  function select(box, index, paused = box.dataset.paused === 'true') {
    const slides = box.querySelectorAll('[data-slide-index]');
    const active = (index + slides.length) % slides.length;
    selected.set(box.dataset.rrSlides, {index:active,paused});
    box.dataset.paused = paused;
    box.restartTimer();
    slides.forEach((slide,i) => { slide.hidden = i !== active; });
    const toggle = box.querySelector('[data-slide-toggle]');
    if (!toggle) return;
    toggle.setAttribute('aria-label', tr(box.lang, paused ? 'play' : 'pause'));
    const dots = box.querySelectorAll('[data-slide-dot]');
    dots.forEach((dot,i) => dot.setAttribute('aria-pressed', String(active === i)));
    const dot = dots[active];
    dot.parentNode.scrollLeft = dot.offsetLeft - (dot.parentNode.clientWidth - dot.offsetWidth)/2;
  }

  const hasMultiple = box => Boolean(box?.querySelector('[data-slide-index="1"]'));
  const current = box => Number(box.querySelector('[data-slide-index]:not([hidden])').dataset.slideIndex);
  document.addEventListener('click', event => {
    const button = event.target.closest('.rr-slide-tools button');
    if (!button) return;
    const box = button.closest('[data-rr-slides]');
    const i = current(box);
    if (button.hasAttribute('data-slide-toggle')) {
      if (reducedMotion.matches) return;
      select(box, i, box.dataset.paused !== 'true');
    }
    else if (button.hasAttribute('data-slide-dot')) select(box, Number(button.dataset.slideDot));
    else select(box, i + (button.hasAttribute('data-slide-next') ? 1 : -1));
  });

  document.addEventListener('keydown', event => {
    if (!['ArrowRight','ArrowLeft'].includes(event.key)) return;
    const box = event.target.closest('[data-rr-slides]');
    if (!hasMultiple(box)) return;
    event.preventDefault();
    select(box, current(box) + (event.key === 'ArrowRight' ? 1 : -1));
    if (event.target.closest('[data-slide-dot], [data-slide-index]')) {
      const active = box.querySelector('[data-slide-index]:not([hidden])');
      (box.querySelector('[aria-pressed=true]') || active.querySelector('a') || active).focus({preventScroll:true});
    }
  });

  let drag;
  document.addEventListener('pointerdown', event => {
    const box = event.target.closest('[data-rr-slides]');
    if (hasMultiple(box) && event.isPrimary && event.button === 0 && !event.target.closest('.rr-slide-tools')) {
      drag = {box, x:event.clientX, y:event.clientY, id:event.pointerId};
    }
  });
  document.addEventListener('pointercancel', () => {drag = null;});
  document.addEventListener('pointerup', event => {
    if (!drag || event.pointerId !== drag.id) return;
    const {box, x, y} = drag;
    drag = null;
    const dx = event.clientX-x;
    if (Math.abs(dx) < 35 || Math.abs(dx) <= Math.abs(event.clientY-y)) return;
    select(box,current(box) + (dx < 0 ? 1 : -1));
    // Suppress only the synthetic click from this swipe.
    const cancel = click => { click.preventDefault(); click.stopPropagation(); };
    box.addEventListener('click',cancel,{capture:true,once:true});
    setTimeout(() => box.removeEventListener('click',cancel,true), 300);
  });
  document.addEventListener('dragstart', event => {
    if (event.target.closest('[data-rr-slides]')) event.preventDefault();
  });
  // Each visible slide gets a full interval, including after a swipe or a button click.
  customElements.define('rr-club-slides', class extends HTMLElement {
    connectedCallback() {
      const toggle = this.querySelector('[data-slide-toggle]');
      if (toggle) toggle.hidden = reducedMotion.matches;
      this.restartTimer();
    }
    disconnectedCallback() { clearTimeout(this.timer); }

    restartTimer() {
      clearTimeout(this.timer);
      if (reducedMotion.matches) return;
      if (document.hidden || !this.isConnected || this.dataset.paused === 'true' || !hasMultiple(this)) return;
      this.timer = setTimeout(() => {
        const rect = this.getBoundingClientRect();
        const focused = this.hasAttribute('data-player-slides')
          ? this.matches(':focus-within') : this.querySelector(':focus-visible');
        if (focused || drag?.box === this ||
            !rect.width || rect.bottom <= 0 || rect.top >= innerHeight) {
          this.restartTimer();
          return;
        }
        select(this, current(this) + 1);
      }, delay);
    }
  });
  reducedMotion.addEventListener('change', () => {
    for (const box of document.querySelectorAll('rr-club-slides')) {
      const toggle = box.querySelector('[data-slide-toggle]');
      if (toggle) toggle.hidden = reducedMotion.matches;
      if (reducedMotion.matches && hasMultiple(box)) select(box, current(box), true);
    }
  });
  document.addEventListener('visibilitychange', () => {
    for (const box of document.querySelectorAll('rr-club-slides')) box.restartTimer();
  });

  // The two standalone documents can share a browser store where file origins permit it.
  // Network previews exchange just the published covers, never the operations snapshot.
  const offline = location.protocol === 'file:';
  const native = document.querySelector('meta[name="rr-native"]');
  const previewEndpoint = new URL('/club-slides.json', location.href);
  if (location.port === '8000') previewEndpoint.port = '8888';

  function offlineCovers(update) {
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
    if (offline) return offlineCovers(data);
    if (location.port !== '8888') return;
    const response = await fetch(previewEndpoint, {
      method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Slide preview unavailable');
  }

  function watch(clubs, changed) {
    if (native || (!offline && location.port !== '8000')) return;
    const original = new Map(clubs.map(club => [club.id,club.slides]));
    let loading = false;
    async function load() {
      if (loading) return;
      loading = true;
      try {
        const data = offline ? await offlineCovers() : await fetch(previewEndpoint, {cache:'no-store', credentials:'omit'}).then(response => {
          if (!response.ok) throw new Error('No preview server');
          return response.json();
        });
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
      } catch { /* The built-in covers work without a running admin preview. */ }
      finally { loading = false; }
    }
    window.addEventListener('focus', load);
    load();
  }

  window.RiverSlides = {render, items, validHref, publish, watch};
})();
