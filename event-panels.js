(() => {
  const sorting = [['chips', '籌碼'], ['table', '桌次'], ['country', '國家']];
  const upcomingExchange = { lateEntryLevel: 9, levelMinutes: 15, breakAfter: 7, breakMinutes: 30 };
  const demoCountries = [['香港', '🇭🇰'], ['日本', '🇯🇵'], ['新加坡', '🇸🇬']];
  const deepFreezeNames = ['Milo V.', 'Tessa H.', 'Rowan C.'];
  const blindPair = /([\d.,]+K?)\s*\/\s*([\d.,]+K?)/i;

  function numericAmount(value) {
    const amount = value?.match(/[\d.,]+K?/i)?.[0];
    return amount ? Number(amount.replaceAll(',', '').replace(/K$/i, '')) * (/K$/i.test(amount) ? 1000 : 1) : 0;
  }

  function formatPrize(amount) {
    return `HK$${amount.toLocaleString('en-HK')}`;
  }

  function prizeData(item, past) {
    const source = item.source ?? {};
    const pool = source.pool ?? source.guarantee ?? 'HK$3,000';
    const guarantee = source.prizeGuarantee ?? source.guarantee
      ?? (/GTD/i.test(pool) || !past ? pool : undefined);
    let payouts = past ? source.payouts : undefined;
    if (past && !payouts) {
      const total = numericAmount(pool);
      const shares = item.id === 'deep-freeze-history' ? [0.52, 0.29] : [0.42, 0.28, 0.18, 0.08];
      const topPayouts = shares.map((share) => Math.floor(total * share));
      const remaining = total - topPayouts.reduce((sum, amount) => sum + amount, 0);
      payouts = [...topPayouts, remaining];
    }
    const amounts = payouts?.filter((amount) => amount > 0);
    return { guarantee, overlay: source.overlay, pool, amounts, payouts: amounts?.map(formatPrize) };
  }

  function playerCounts(item) {
    const match = String(item.source?.players ?? '').match(/^\s*(\d+)\s*\/\s*(\d+)\s*$/);
    if (!match) return null;
    const active = Number(match[1]);
    const total = Number(match[2]);
    return Number.isSafeInteger(total) && active <= total ? { active, total } : null;
  }

  function demoPlayers(item) {
    const payouts = prizeData(item, true).payouts ?? [];
    const { active, total } = playerCounts(item) ?? { active: 1, total: 8 };
    const stack = numericAmount(item.source?.chips ?? item.buyins?.chips) || 30000;
    const seed = [...item.id].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
    const names = item.id === 'deep-freeze-history' ? deepFreezeNames : [];
    const [hour, minute] = (item.time ?? '18:00').split(':').map(Number);
    const start = hour * 60 + minute;
    const end = Math.max(start + 60, (20 + seed % 3) * 60);
    const eliminationInterval = Math.min(13, (end - start) / Math.max(total - 1, 1));
    return Array.from({ length: total }, (_, index) => ({
      id: 510 + seed % 100 + index * 13,
      name: names[index],
      table: index < active ? Math.floor(index / 8) + 1 : null,
      seat: index < active ? (seed + index) % 8 + 1 : null,
      eliminatedAt: end - Math.round(index * eliminationInterval),
      chips: Math.round(stack * (total + 1 - index) / 500) * 100,
      country: demoCountries[index % demoCountries.length],
      prize: payouts[index],
    }));
  }

  function entryWindow(item) {
    const opener = item.source?.level?.match(blindPair);
    const cutoff = item.source?.lateEntry?.match(/Level\s+(\d+)\s*\(([^)]+)\)/i);
    return {
      openingBlinds: item.buyins?.openingBlinds ?? (opener ? `${opener[1]}/${opener[2]}` : '100/200'),
      closingLevel: item.buyins?.closingLevel ?? (cutoff ? Number(cutoff[1]) : upcomingExchange.lateEntryLevel),
      closingBlinds: item.buyins?.closingBlinds ?? cutoff?.[2] ?? '1K/2K',
    };
  }

  function demoLevels(item) {
    const { openingBlinds, closingLevel, closingBlinds } = entryWindow(item);
    const first = openingBlinds.match(blindPair).slice(1);
    const last = closingBlinds.match(blindPair).slice(1);
    const breakAfterEntry = item.buyins?.closingAfterBreak;
    const cutoffIndex = Math.max(1, closingLevel - (breakAfterEntry ? 0 : 1));
    const isDeepFreeze = item.id === 'deep-freeze-history';
    const isKenwick = item.refKey === 'kenwick-upcoming';
    const duration = Number((item.source?.level ?? item.source?.note)?.match(/(\d+)\s*min/i)?.[1]) || (isDeepFreeze ? 20 : 15);
    const count = isDeepFreeze ? 19 : isKenwick ? 17 : closingLevel + 3;
    return Array.from({ length: count }, (_, index) => {
      const blinds = !index ? first : index === cutoffIndex ? last : first.map((value, position) => {
        const start = numericAmount(value);
        const end = numericAmount(last[position]);
        const amount = start * (end / start) ** (index / cutoffIndex);
        return (Math.round(amount / 25) * 25).toLocaleString('en-HK');
      });
      return [...blinds, isKenwick && index >= 12 && index < 15 ? 12 : duration];
    });
  }

  function playerSearch({ past, localized, icon }) {
    if (!past) return '';
    return `<label class="participant-search">
      ${icon('search')}
      <span class="sr-only">${localized('搜尋參與者或桌次')}</span>
      <input type="search" placeholder="${localized('搜尋參與者或桌次')}" autocomplete="off" aria-controls="participant-list">
    </label>`;
  }

  function players({ item, past, t, localized, moneyText = localized, language }) {
    if (!past) return '';
    const roster = demoPlayers(item);
    const days = item.source?.status?.match(/\b(\d+) days ago\b/i)?.[1];
    const elapsed = days ? t('{days} 天前', { days }) : t('一週前');
    const clock = new Intl.DateTimeFormat(language, { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'UTC' });
    const avatar = '<span class="participant-avatar" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2Z"/></svg></span>';
    return `<section class="event-detail-section" aria-label="${localized('玩家')}">
      <div class="participant-sort" role="group" aria-label="${localized('排序')}">
        <span class="participant-sort-label" aria-hidden="true">${localized('排序')}</span>
        <div class="participant-sort-options">
          ${sorting.map(([key, label]) => `<button type="button" data-player-sort="${key}" aria-controls="participant-list"
            aria-pressed="${key === 'chips'}">${localized(label)}</button>`).join('')}
        </div>
      </div>
      <ul class="participant-list" id="participant-list">
        ${roster.map(({ id, name, table, seat, eliminatedAt, prize, chips, country }, index) => `<li class="participant-row" data-participant-row
          data-rank="${index + 1}" data-chips="${chips ?? ''}" data-country="${localized(country[0])}" data-table="${table ?? ''}" data-seat="${seat ?? ''}">
          ${avatar}
          <span class="participant-copy">
            <span class="participant-meta"><span role="img" aria-label="${localized(country[0])}">${country[1]}</span> <span>${index + 1}.</span> <span>#${id}</span></span>
            <strong>${localized(name ?? '匿名')}</strong>
            <small>${table ? localized('第 {table} 桌，第 {seat} 座', { table, seat })
            : localized('淘汰於 {time}（{elapsed}）', { time: clock.format(Date.UTC(2000, 0, 1, 0, eliminatedAt)), elapsed })}</small>
          </span>
          ${prize ? `<strong class="participant-chips">${moneyText(prize)}</strong>` : ''}
        </li>`).join('')}
      </ul>
      <p class="empty-state" data-participant-empty role="status"${roster.length ? ' hidden' : ''}>${localized('目前沒有符合條件的參與者')}</p>
    </section>`;
  }

  function renderPrizeSummary(prize, localized, moneyText) {
    if (!prize?.guarantee) return '';
    return `<section class="event-detail-section event-prize-summary" aria-labelledby="event-prize-summary-title">
      <h2 id="event-prize-summary-title">${localized('保證資訊')}</h2>
      <dl>
        <div class="event-detail-row"><dt>${localized('保證獎池')}</dt><dd>${moneyText(prize.guarantee)}</dd></div>
        ${prize.overlay ? `<div class="event-detail-row"><dt>${localized('保證差額')}</dt><dd>${moneyText(prize.overlay)}</dd></div>` : ''}
      </dl>
    </section>`;
  }

  function standings({ item, past, localized, moneyText = localized, myPlace }) {
    const prize = prizeData(item, past);
    const podium = ['gold', 'silver', 'bronze'];
    return `${renderPrizeSummary(prize, localized, moneyText)}
      <section class="event-detail-section event-prize-summary" aria-label="${localized('獎池')}">
        <dl><div class="event-detail-row"><dt>${localized('獎池')}</dt><dd>${moneyText(prize.pool)}</dd></div></dl>
      </section>
      ${prize.payouts ? `<section class="event-detail-section" aria-labelledby="standings-title">
        <h2 id="standings-title">${localized('獎金分配')}</h2>
        <ol class="standings-list" role="list">
          ${prize.payouts.map((amount, index) => `<li class="standing-row${myPlace === index + 1 ? ' aw-mine' : ''}"${myPlace === index + 1 ? ' tabindex="-1"' : ''}>
            <span class="standing-place">
              ${podium[index] ? `<span class="theme-icon theme-icon--trophy standing-trophy standing-trophy--${podium[index]}" aria-hidden="true"></span>` : ''}
              <span class="standing-number">${index + 1}.</span>
              ${myPlace === index + 1 ? `<span class="aw-you">${localized('我的名次')}</span>` : ''}
            </span><strong>${moneyText(amount)}</strong>
          </li>`).join('')}
        </ol>
      </section>` : ''}`;
  }

  function format({ item, localized, icon }) {
    const timed = ['kenwick-upcoming', 'doubleview-upcoming'].includes(item.refKey);
    const breakAfterEntry = item.buyins?.closingAfterBreak;
    const breakAfter = breakAfterEntry ? item.buyins.closingLevel
      : item.refKey === 'doubleview-upcoming' ? null : upcomingExchange.breakAfter;
    const breakMinutes = item.id === 'deep-freeze-history' ? 15 : upcomingExchange.breakMinutes;
    const levels = demoLevels(item);
    const minutes = (value) => localized('{minutes} 分鐘', { minutes: value });
    return `<section class="event-detail-section" aria-label="${localized('盲注結構')}">
      <ol class="blind-levels" role="list">
        ${levels.map(([small, big, duration, ante = big], index) => {
          const level = index + 1;
          return `<li class="blind-level${level === 1 ? ' blind-level--first' : ''}">
            <span class="blind-level-time">${icon('hourglass')}<strong>${localized('第 {level} 級', { level })}</strong><small>${minutes(duration)}</small></span>
            <span class="blind-level-values"><strong>${small} / ${big}</strong>${ante ? `<small>${localized('前注 {ante}', { ante })}</small>` : ''}</span>
            ${timed && level === 1 ? `<span class="blind-level-badge">${localized('剩餘 {clock}', { clock: '12:30' })}</span>` : ''}
          </li>${level === breakAfter ? `<li class="blind-level blind-level--break">
            <span class="blind-level-time">${icon('hourglass')}<strong>${localized(breakAfterEntry ? '休息' : '休息：中場休息')}</strong><small>${minutes(breakMinutes)}</small></span>
          </li>` : ''}`;
        }).join('')}
      </ol>
    </section>`;
  }

  window.RIVER_EVENT_PANELS = { entryWindow, playerCounts, playerSearch, players, standings, format, upcomingExchange, prizeData, formatPrize };
})();
