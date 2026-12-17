(() => {
  const sorting = [['rank', '名次'], ['country', '國家']];
  const upcomingExchange = { lateEntryLevel: 9, levelMinutes: 15, breakAfter: 7, breakMinutes: 30 };
  const demoCountries = ['香港', '日本', '新加坡'];
  const demoFinalists = ['Milo V.', 'Tessa H.', 'Rowan C.', 'Kai B.', 'Noa S.', 'Jun A.', 'Nina Y.', 'Adrian L.', 'Sean M.'];
  const blindPair = /([\d.,]+K?)\s*\/\s*([\d.,]+K?)/i;

  function numericAmount(value) {
    const amount = value?.match(/[\d.,]+K?/i)?.[0];
    return amount ? Number(amount.replaceAll(',', '').replace(/K$/i, '')) * (/K$/i.test(amount) ? 1000 : 1) : 0;
  }

  function formatPoints(amount) {
    return `${amount.toLocaleString('en-HK')} pts`;
  }

  function prizeData(item, past) {
    const source = item.source ?? {};
    const pool = source.pool ?? source.guarantee ?? '3,000 pts';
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
    return { guarantee, overlay: source.overlay, pool, amounts, payouts: amounts?.map(formatPoints) };
  }

  function playerCounts(item) {
    const match = String(item.source?.players ?? '').match(/^\s*(\d+)\s*\/\s*(\d+)\s*$/);
    if (!match) return null;
    const active = Number(match[1]);
    const total = Number(match[2]);
    return Number.isSafeInteger(total) && active <= total ? { active, total } : null;
  }

  function demoPlayers(item, myPlace, myName) {
    const payouts = prizeData(item, true).payouts ?? [];
    const total = playerCounts(item)?.total ?? 8;
    const seed = [...item.id].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
    const first = item.id === 'deep-freeze-history' ? 0 : seed % demoFinalists.length;
    const [hour, minute] = (item.time ?? '18:00').split(':').map(Number);
    const start = hour * 60 + minute;
    const end = Math.max(start + 60, (20 + seed % 3) * 60);
    const eliminationInterval = Math.min(13, (end - start) / Math.max(total - 1, 1));
    return Array.from({ length: total }, (_, index) => ({
      id: 510 + seed % 100 + index * 13,
      name: myPlace === index + 1 ? myName : payouts[index] ? demoFinalists[(first + index) % demoFinalists.length] : null,
      eliminatedAt: index === 0 ? null : end - Math.round((index - 1) * eliminationInterval),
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

  function playerSearch(localized, icon) {
    return `<div class="roster-tools">
      <label class="participant-search schedule-search">
        ${icon('search')}
        <input type="search" placeholder="${localized('搜尋玩家')}" aria-label="${localized('搜尋玩家')}" autocomplete="off" aria-controls="participant-list">
      </label>
      <div class="roster-picker">
        <button type="button" class="aw-picker" aria-expanded="false" aria-controls="roster-options">
          <span class="sr-only">${localized('排序')}</span><span data-choice-label></span>${icon('chevron')}
        </button>
        <select data-player-sort hidden>
          ${sorting.map(([key,label]) => `<option value="${key}">${localized(label)}</option>`).join('')}
        </select>
        <div class="picker-options" id="roster-options" role="group" aria-label="${localized('排序')}" hidden>
          ${sorting.map(([key,label]) => `<button type="button" value="${key}" aria-controls="participant-list">${localized(label)}${icon('check')}</button>`).join('')}
        </div>
      </div>
    </div>`;
  }

  function players({ item, past, localized, detailValue = localized, language, icon, myPlace, myName }) {
    if (!past) return '';
    const roster = demoPlayers(item, myPlace, myName);
    const clock = new Intl.DateTimeFormat(language, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'UTC' });
    return `<section class="event-detail-section" aria-label="${localized('玩家')}">
      ${playerSearch(localized, icon)}
      <ul class="participant-list" id="participant-list" role="list">
        ${roster.map(({ id, name, eliminatedAt, prize, country }, index) => `<li class="participant-row" data-participant-row
          data-rank="${index + 1}" data-country="${localized(country)}">
          <img class="participant-avatar" src="${window.RiverAvatars.source(id)}" alt="">
          <span class="participant-copy">
            <span class="participant-meta"><span>${index + 1}.</span> <span>#${id}</span> <span>${localized(country)}</span></span>
            <strong>${localized(name ?? '匿名')}</strong>
            <small>${eliminatedAt === null ? localized('賽事冠軍')
            : localized('淘汰於 {time}', { time: clock.format(Date.UTC(2000, 0, 1, 0, eliminatedAt)) })}</small>
          </span>
          ${prize ? `<strong class="participant-chips">${detailValue(prize)}</strong>` : ''}
        </li>`).join('')}
      </ul>
      <div data-participant-empty${roster.length ? ' hidden' : ''}>
        <p role="status">${localized('目前沒有符合條件的參與者')}</p>
        ${roster.length ? `<button type="button" data-participant-clear>${localized('清除搜尋')}</button>` : ''}
      </div>
    </section>`;
  }

  function standings({ item, past, localized, detailValue = localized, myPlace, myName, imageUrl }) {
    const prize = prizeData(item, past);
    const roster = prize.payouts ? demoPlayers(item, myPlace, myName) : [];
    const sameAmount = numericAmount(prize.guarantee) === numericAmount(prize.pool);
    return `<section class="event-detail-section event-prize-summary" aria-label="${localized('獎池')}">
        <dl>
          <div class="event-detail-row prize-highlight"><dt><img class="prize-trophy" src="${imageUrl('prize-trophy.webp')}" alt="">${localized(sameAmount ? '保證獎池' : '獎池')}</dt><dd>${detailValue(prize.pool)}</dd></div>
          ${!sameAmount && prize.guarantee ? `<div class="event-detail-row"><dt>${localized('保證獎池')}</dt><dd>${detailValue(prize.guarantee)}</dd></div>` : ''}
          ${prize.overlay && !sameAmount ? `<div class="event-detail-row"><dt>${localized('保證差額')}</dt><dd>${detailValue(prize.overlay)}</dd></div>` : ''}
        </dl>
      </section>
      ${prize.payouts ? `<section class="event-detail-section" aria-labelledby="standings-title">
        <h2 id="standings-title">${localized('積分分配')}</h2>
        <ol class="standings-list" role="list">
          ${prize.payouts.map((amount, index) => `<li class="standing-row${myPlace === index + 1 ? ' aw-mine' : ''}"${myPlace === index + 1 ? ' tabindex="-1"' : ''}>
            <span class="standing-place">
              <span class="aw-rank rr-num" data-place="${index + 1}">${index + 1}</span>
              <span class="standing-player">
                <span>${localized(roster[index]?.name ?? '匿名')}</span>
                ${myPlace === index + 1 ? `<span class="aw-you">${localized('我的名次')}</span>` : ''}
              </span>
            </span><strong>${detailValue(amount)}</strong>
          </li>`).join('')}
        </ol>
      </section>` : ''}`;
  }

  function format({ item, localized, icon }) {
    const breakAfterEntry = item.buyins?.closingAfterBreak;
    const breakAfter = breakAfterEntry ? item.buyins.closingLevel
      : item.refKey === 'doubleview-upcoming' ? null : upcomingExchange.breakAfter;
    const breakMinutes = item.id === 'deep-freeze-history' ? 15 : upcomingExchange.breakMinutes;
    const levels = demoLevels(item);
    const minutes = value => localized('{minutes} 分鐘', { minutes: value });
    return `<section class="event-detail-section">
      <table class="blind-table">
        <caption class="sr-only">${localized('盲注結構')}</caption>
        <thead><tr><th>${localized('級別')}</th><th>${localized('盲注')}</th><th>${localized('前注')}</th><th>${localized('時間')}</th></tr></thead>
        <tbody>${levels.map(([small,big,duration,ante = big],index) => `
          <tr><th scope="row"><span>${index + 1}</span></th><td>${small} / ${big}</td><td>${ante || '—'}</td><td>${minutes(duration)}</td></tr>
          ${index + 1 === breakAfter ? `<tr class="level-break"><td colspan="4"><span>${icon('clock')}${localized('休息')} · ${minutes(breakMinutes)}</span></td></tr>` : ''}`).join('')}
        </tbody>
      </table>
    </section>`;
  }

  window.RIVER_EVENT_PANELS = { entryWindow, playerCounts, players, standings, format, upcomingExchange, prizeData, formatPoints };
})();
