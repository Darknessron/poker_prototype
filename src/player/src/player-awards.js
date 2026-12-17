// Player awards are separate from the available points and table sessions.
window.createPlayerAwards = function createPlayerAwards({
  tournaments, eventPanels, localized, escapeHtml, icon, numericDate, sessionName, bindPicker,
}) {
  const controls = document.getElementById('award-controls');
  const results = document.getElementById('award-results');
  const ranks = [null, '冠軍', '亞軍', '季軍'];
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
    return [{ item, amount, place }];
  }).sort((a, b) => b.item.date.localeCompare(a.item.date) || b.item.time.localeCompare(a.item.time))
    .slice(0, limit);
  let order = 'latest';

  const points = amount => `<b class="rr-amount">${localized(eventPanels.formatPoints(amount))}</b>`;
  const sum = rows => rows.reduce((total, row) => total + row.amount, 0);

  function renderRow({ item, amount, place }) {
    const rank = ranks[place] ? localized(ranks[place]) : localized('第 {place} 名', { place });
    return `<li class="aw-row">
      <span class="aw-rank rr-num" data-place="${place}"><span aria-hidden="true">${place}</span><span class="sr-only">${rank}</span></span>
      <span class="aw-desc"><strong>${sessionName(item)}</strong>
        <span class="aw-meta"><time datetime="${escapeHtml(item.date)}">${numericDate(item.date)}</time></span>
      </span>
      <span class="aw-payout">${points(amount)}</span>
    </li>`;
  }

  function renderList() {
    const sorted = order === 'best' ? [...records].sort((a, b) => a.place - b.place) : records;
    results.innerHTML = `<div class="aw-summary">
      <span>${localized('累計積分')} ${points(sum(records))}</span>
      <span>${localized('獲獎 {count} 場', { count: records.length })}</span>
    </div><ul class="aw-list">${sorted.map(renderRow).join('')}</ul>`;
  }

  const options = { latest: '最新優先', best: '名次優先' };
  function render() {
    controls.hidden = records.length < 2;
    if (!records.length) {
      results.innerHTML = `<p class="aw-empty" role="status">${localized('尚未有獲獎紀錄')}</p>`;
      return;
    }
    controls.innerHTML = `<button class="aw-picker" type="button" aria-expanded="false" aria-controls="award-options">
      <span class="sr-only">${localized('排序')}</span>${localized(options[order])}${icon('chevron')}
    </button>
    <div class="picker-options" id="award-options" role="group" aria-label="${localized('排序')}" hidden>
      ${Object.entries(options).map(([key, label]) => `<button type="button" value="${key}" aria-pressed="${key === order}" aria-controls="award-results">
        ${localized(label)}${icon('check')}
      </button>`).join('')}
    </div>`;
    bindPicker(controls, value => {
      order = value;
      render();
      controls.querySelector(".aw-picker").focus({preventScroll:true});
    });
    renderList();
  }

  return { render, placeFor: id => records.find(row => row.item.id === id)?.place };
};
