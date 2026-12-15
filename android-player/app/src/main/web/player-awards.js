// Player awards are separate from the account chip balance and cash sessions.
window.createPlayerAwards = function createPlayerAwards({
  tournaments, eventPanels, t, localized, escapeHtml, icon, formatDate,
}) {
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
    const total = eventPanels.playerCounts(item)?.total;
    const amount = eventPanels.prizeData(item, true).amounts?.[place - 1];
    if (!amount || !total || place > total) return [];
    return [{ item, amount, place, total }];
  }).sort((a, b) => b.item.date.localeCompare(a.item.date) || b.item.time.localeCompare(a.item.time))
    .slice(0, limit);
  let order = 'latest';

  const cup = place => `<span aria-hidden="true" class="theme-icon standing-trophy--${medals[place]}"></span>`;
  const money = amount => `<b class="money-value">${eventPanels.formatPrize(amount)}</b>`;
  const sum = rows => rows.reduce((total, row) => total + row.amount, 0);

  function renderRow({ item, amount, place, total }) {
    // Leave the buy-in and guarantee in the event details; the amount here is the player's prize.
    const title = t(item.title).split(/｜|（| · /, 1)[0];
    const rank = ranks[place] ? localized(ranks[place]) : localized('第 {place} 名', { place });
    return `<li><a class="aw-row" data-route data-award="${escapeHtml(item.id)}"
        href="#event/${escapeHtml(item.id)}/standings">
      <span class="aw-rank aw-${medals[place] || 'lower'}">${medals[place] ? cup(place) : ''}${rank}</span>
      <span class="aw-desc"><strong>${escapeHtml(title)}</strong>
        <span class="aw-meta"><time datetime="${escapeHtml(item.date)}">${formatDate(item.date, { year: 'numeric', month: 'short', day: 'numeric' })}</time></span>
      </span>
      <span class="aw-payout">${money(amount)}<small>${localized('{count} 人參賽', { count: total })}</small></span>
      ${icon('chevron')}
    </a></li>`;
  }

  function renderList() {
    const sorted = order === 'best' ? [...records].sort((a, b) => a.place - b.place) : records;
    results.innerHTML = `<div class="aw-summary">
      <span>${localized('獲獎 {count} 場', { count: records.length })}</span>
      <span>${localized('累計獎金')} ${money(sum(records))}</span>
    </div><ul class="aw-list">${sorted.map(renderRow).join('')}</ul>`;
  }

  controls.addEventListener('change', event => {
    order = event.target.value;
    renderList();
  });

  function render() {
    controls.hidden = records.length < 2;
    if (!records.length) {
      results.innerHTML = `<p class="aw-empty">${localized('尚未有獲獎紀錄')}</p>`;
      return;
    }
    controls.innerHTML = `<label class="aw-picker">
      <select data-picker="order" aria-label="${localized('排序')}" aria-controls="award-results">
        <option value="latest">${localized('最新優先')}</option>
        <option value="best">${localized('名次優先')}</option>
      </select>${icon('chevron')}
    </label>`;
    controls.querySelector('select').value = order;
    renderList();
  }

  return { render, placeFor: id => records.find(row => row.item.id === id)?.place };
};
