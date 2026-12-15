// Player awards are separate from the account chip balance and cash sessions.
window.createPlayerAwards = function createPlayerAwards({
  tournaments, clubs, eventPanels, t, localized, escapeHtml, icon, formatDate,
}) {
  const cabinet = document.getElementById('awards');
  const controls = document.getElementById('award-controls');
  const results = document.getElementById('award-results');
  const ranks = [null, '冠軍', '亞軍', '季軍'];
  const medals = [null, 'gold', 'silver', 'bronze'];
  const { playerAwards } = window.RIVER_RECORDED;
  const finishes = new Map(playerAwards.map(({ eventId, place }) => [eventId, place]));

  // Preview states affect this page load only. No account data is written.
  const preview = new URLSearchParams(location.search).get('awards');
  const limit = preview === 'none' ? 0 : preview === 'first' ? 1 : Infinity;
  const records = tournaments.flatMap(item => {
    const place = finishes.get(item.id);
    if (!Number.isInteger(place) || place < 1) return [];
    const club = clubs.find(entry => entry.id === item.clubId);
    const total = eventPanels.playerCounts(item)?.total;
    const amount = eventPanels.prizeData(item, true).amounts?.[place - 1];
    if (!club || !amount || !total || place > total) return [];
    return [{ item, club, amount, place, total }];
  }).sort((a, b) => b.item.date.localeCompare(a.item.date) || b.item.time.localeCompare(a.item.time))
    .slice(0, limit);
  const counts = ranks.map((_, place) => records.filter(row => row.place === place).length);
  let activePlace = 0;
  let clubId = '';
  let order = 'latest';

  const cup = place => `<span aria-hidden="true" class="theme-icon standing-trophy--${medals[place]}"></span>`;
  const money = amount => `<b class="money-value">${eventPanels.formatPrize(amount)}</b>`;
  const sum = rows => rows.reduce((total, row) => total + row.amount, 0);

  function renderCup(place) {
    const count = counts[place];
    const rank = t(ranks[place]);
    return `<button class="aw-cup aw-${medals[place]}" type="button" data-place="${place}"
        aria-label="${localized('{rank}，{count} 次', { rank, count })}" aria-controls="aw-recent"
        aria-pressed="${activePlace === place}"${count ? '' : ' disabled'}>
      ${cup(place)}
      <span class="aw-plinth"><span>${escapeHtml(rank)}</span><b>× ${count}</b></span>
    </button>`;
  }

  function renderRow({ item, club, amount, place, total }) {
    // Leave the buy-in and guarantee in the event details; the amount here is the player's prize.
    const title = t(item.title).split(/｜|（| · /, 1)[0];
    const rank = ranks[place] ? localized(ranks[place]) : localized('第 {place} 名', { place });
    return `<a class="aw-row" data-route data-award="${escapeHtml(item.id)}"
        href="#event/${escapeHtml(item.id)}/standings">
      <span class="aw-rank aw-${medals[place] || 'lower'}">${medals[place] ? cup(place) : ''}${rank}</span>
      <span class="aw-desc"><strong>${escapeHtml(title)}</strong>
        <span class="aw-meta"><time datetime="${escapeHtml(item.date)}">${formatDate(item.date, { month: 'short', day: 'numeric' })}</time>
          <span>${localized(club.name)}</span></span>
      </span>
      <span class="aw-payout">${money(amount)}<small>${localized('{count} 人參賽', { count: total })}</small></span>
      ${icon('chevron')}
    </a>`;
  }

  function emptyMessage() {
    return `<div class="aw-empty"><strong>${localized('尚未有獲獎紀錄')}</strong>
      <p>${localized('獲得前三名，就會點亮對應的獎盃。')}</p></div>`;
  }

  function renderRecent() {
    const recent = cabinet.querySelector('#aw-recent');
    if (!records.length) {
      recent.innerHTML = emptyMessage();
      return;
    }
    const rows = activePlace ? records.filter(row => row.place === activePlace) : records.slice(0, 2);
    const title = activePlace ? localized('{rank}紀錄', { rank: t(ranks[activePlace]) }) : localized('最近獲獎');
    recent.innerHTML = `<div class="aw-caption"><h3>${title}</h3>
        ${activePlace ? `<button type="button" class="aw-link" data-place="0">${localized('取消篩選')}</button>` : ''}
      </div>${rows.map(renderRow).join('')}`;
  }

  function renderCabinet() {
    cabinet.innerHTML = `<div class="aw-title"><h2 id="cabinet-title">${localized('錦標賽獎盃櫃')}</h2>
        ${records.length ? `<a href="#profile/awards" class="aw-link" data-route data-open-results>
          ${localized('查看全部（{count}）', { count: records.length })}${icon('chevron')}</a>` : ''}
      </div>
      <div class="aw-stage">
        <div class="aw-cups">${[2, 1, 3].map(renderCup).join('')}</div>
        ${records.length ? `<div class="aw-stage-total"><span>${localized('累計獎金')}</span>${money(sum(records))}</div>` : ''}
      </div>
      <div id="aw-recent" aria-live="polite"></div>`;
    renderRecent();
  }

  cabinet.addEventListener('click', event => {
    const button = event.target.closest('button[data-place]');
    if (!button || button.disabled) return;
    const selected = Number(button.dataset.place);
    const previous = activePlace;
    activePlace = selected === previous ? 0 : selected;
    for (const entry of cabinet.querySelectorAll('.aw-cup')) {
      entry.setAttribute('aria-pressed', String(Number(entry.dataset.place) === activePlace));
    }
    renderRecent();
    if (!selected) cabinet.querySelector(`.aw-cup[data-place="${previous}"]`)?.focus({ preventScroll: true });
  });

  function picker(key, label, art, options, selected) {
    return `<label class="aw-picker">${icon(art)}
      <span aria-hidden="true">${localized(options.find(([value]) => value === selected)[1])}</span>${icon('chevron')}
      <select data-picker="${key}" aria-label="${localized(label)}" aria-controls="award-results">
        ${options.map(([value, name]) => `<option value="${escapeHtml(value)}"${selected === value ? ' selected' : ''}>${localized(name)}</option>`).join('')}
      </select>
    </label>`;
  }

  function renderHistory() {
    const rows = records.filter(row => !clubId || row.club.id === clubId);
    let list;
    if (order === 'best') {
      list = rows.sort((a, b) => a.place - b.place).map(renderRow).join('');
    } else {
      const months = new Map();
      for (const row of rows) {
        const key = row.item.date.slice(0, 7);
        if (!months.has(key)) months.set(key, []);
        months.get(key).push(row);
      }
      list = [...months.values()].map(group => {
        const month = formatDate(group[0].item.date, { month: 'long', year: 'numeric' });
        const count = group.length === 1 ? localized('1 場') : localized('{count} 場', { count: group.length });
        return `<h2 class="aw-period">${month}<span>${count}</span></h2>${group.map(renderRow).join('')}`;
      }).join('');
    }
    results.innerHTML = list + `<div class="aw-foot"><span>${localized('獲獎 {count} 場', { count: rows.length })}</span>
      ${money(sum(rows))}</div>`;
  }

  controls.addEventListener('change', event => {
    const select = event.target;
    if (select.dataset.picker === 'club') clubId = select.value;
    else if (select.dataset.picker === 'order') order = select.value;
    else return;
    select.parentElement.querySelector('span').textContent = select.selectedOptions[0].textContent;
    renderHistory();
    document.getElementById('app-main').scrollTop = 0;
  });

  function render() {
    renderCabinet();
    if (!records.length) {
      controls.hidden = true;
      results.innerHTML = emptyMessage();
      return;
    }
    const choices = clubs.filter(club => records.some(row => row.club === club)).map(club => [club.id, club.name]);
    controls.innerHTML = picker('club', '主辦俱樂部', 'location', [['', '全部俱樂部'], ...choices], clubId)
      + picker('order', '排序', 'calendar', [['latest', '最新優先'], ['best', '名次優先']], order);
    renderHistory();
  }

  return { render, placeFor: id => records.find(row => row.item.id === id)?.place };
};
