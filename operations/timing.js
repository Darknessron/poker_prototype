(() => {
  'use strict';

  // The two venues schedule their events in Hong Kong time, regardless of the viewer's location.
  const minute = 60_000;
  const hktOffset = 8 * 60 * minute;

  function venueFields(instant) {
    const local = new Date(instant + hktOffset).toISOString();
    return {date:local.slice(0,10), time:local.slice(11,16)};
  }

  function venueTime(date, time) {
    return Date.parse(date+'T'+time+':00+08:00');
  }

  function endFields(item) {
    if (item.endDate && item.endTime) return {date:item.endDate,time:item.endTime};
    const start = venueTime(item.date,item.time);
    if (!Number.isFinite(start)) return {date:item.date,time:''};

    // Legacy events have no closing time. Allow at least one level after late entry.
    const levels = item.blinds || [];
    const duration = levels.reduce((sum,level) =>
      sum + (Number(level.minutes) || 0) + (Number(level.breakMinutes) || 0),0);
    const entry = String(item.lateEntry || '').trim().split(/[ T]/);
    const cutoff = venueTime(entry.length === 2 ? entry[0] : item.date,entry.at(-1));
    const lastLevel = Number(levels.at(-1)?.minutes) || 15;
    const afterEntry = Number.isFinite(cutoff) ? cutoff + lastLevel * minute : start;
    const end = Math.max(start + (duration || lastLevel) * minute, afterEntry);
    return venueFields(end);
  }

  function fillEndTime(item) {
    if (item.endDate && item.endTime) return item;
    const {date,time} = endFields(item);
    return Object.assign(item,{endDate:date,endTime:time});
  }

  function today(now = Date.now()) {
    return venueFields(now).date;
  }

  window.RiverTiming = {today, venueFields, endFields, fillEndTime};
})();
