// The imported app is a checksum-verified snapshot. Inject the shared range
// control and filter state for schedules and chip management at build time.
export function scheduleChanges(js, rule) {
  const replace = (before, after) => { js = rule(js, before, after) }
  function section(start, end, replacement) {
    const from = js.indexOf(start)
    const to = js.indexOf(end, from)
    if (from < 0 || to < 0) throw Error('Missing schedule template: '+start)
    replace(js.slice(from, to), replacement)
  }

  section('  function datePicker()', '  function searchField(', '')
  replace("query: '', date: '', status:", "query: '', dateFrom: '', dateTo: '', status:")
  replace("const filterKeys = ['query','date',", "const filterKeys = ['query','dateFrom','dateTo',")
  replace('state.query || state.date || state.status', 'state.query || state.dateFrom || state.dateTo || state.status')
  replace("state.category = state.date = '';", "state.category = state.dateFrom = state.dateTo = '';")
  replace("if (preset === 'today') state.date = app.today;", "if (preset === 'today') state.dateFrom = state.dateTo = app.today;")
  // A browser history entry created by the previous bundle represents one day.
  replace('      for (const key of routeKeys) {', `      if (typeof history.state.date === 'string' && ['tournaments','cash','orders'].includes(state.page)) {
        state.dateFrom = state.dateTo = history.state.date;
      }
      for (const key of routeKeys) {`)

  replace("function pageHead(title, description, actions = '')", "function pageHead(title, description, actions = '', tabs = '')")
  replace("e(title)+'</h1>'+(description", "e(title)+'</h1>'+tabs+(description")
  replace('results.length,tabs);', 'results.length);')
  replace("'New tournament')))+\n      bar+scheduleDates(events)+", "'New tournament')),tabs)+\n      bar+")
  replace('scheduleDates(sessions)+panel(', 'panel(')
  replace("'Event or venue'))+", "'Event or venue'))+dateRange()+")
  replace("function searchField(placeholder) {", "function searchField(label, placeholder = label) {")
  replace("aria-label=\"'+e(placeholder)+'\"", "aria-label=\"'+e(label)+'\"")
  replace("'Search sessions or blinds'))+", "'Search sessions or blinds'),state.lang === 'en' ? 'Table or blinds' : undefined)+dateRange()+")
  replace('class="icon-btn reset-filter" data-do="clear"', `class="icon-btn reset-filter" data-do="clear" data-compact="'+e(t('清除','清除','Clear'))+'"`)
  replace('events.filter(item => !state.date || item.date === state.date)', 'events.filter(item => inDateRange(item.date))')
  replace('sessions.filter(item => !state.date || state.date === item.date)', 'sessions.filter(item => inDateRange(item.date))')
  replace('scheduleEmpty(events)', 'dateRangeEmpty(events)')
  replace('scheduleEmpty(sessions)', 'dateRangeEmpty(sessions)')

  section('  function scheduleDates(rows)', '  function sessionState(', `  function inDateRange(date) {
    // All callers pass a Hong Kong calendar date in YYYY-MM-DD format.
    return (!state.dateFrom || date >= state.dateFrom) && (!state.dateTo || date <= state.dateTo);
  }
  function reversedDates() {
    return state.dateFrom && state.dateTo && state.dateFrom > state.dateTo;
  }
  function dateRange() {
    const start = t('開始日期','开始日期','Start date');
    const end = t('結束日期','结束日期','End date');
    const clear = e(t('清除日期','清除日期','Clear dates'));
    const invalid = reversedDates() ? ' aria-invalid="true" aria-describedby="date-range-error"' : '';
    function bound(key, label) {
      return '<label class="range-bound" title="'+e(label)+'">'+(key === 'dateFrom' ? icon('calendar') : '')+
        '<input type="date" aria-label="'+e(label)+'" data-filter="'+key+'" value="'+e(state[key])+'"'+invalid+'>'+
        '<span aria-hidden="true">'+e(label)+'</span></label>';
    }
    return '<div class="control-box date-range" role="group" aria-label="'+e(t('日期範圍','日期范围','Date range'))+'">'+
      bound('dateFrom',start)+
      '<span class="range-to" aria-hidden="true">'+t('至','至','to')+'</span>'+
      bound('dateTo',end)+
      '<button type="button" class="range-clear" data-do="clear-dates" aria-label="'+clear+'" title="'+clear+'"'+
      (state.dateFrom || state.dateTo ? '' : ' disabled')+'>'+icon('x')+'</button></div>';
  }
  function dateRangeEmpty(rows) {
    if (reversedDates()) {
      return '<div class="empty" role="alert" id="date-range-error"><strong>'+e(t('結束日期不能早於開始日期','结束日期不能早于开始日期','End date must be on or after start date'))+'</strong></div>';
    }
    if ((!state.dateFrom && !state.dateTo) || !rows?.length) return empty();
    const label = t('清除日期，查看 '+rows.length+' 場','清除日期，查看 '+rows.length+' 场','Clear dates to see '+rows.length+' results');
    return '<div class="empty"><strong>'+e(t('這段期間沒有符合條件的場次','这段期间没有符合条件的场次','No matching sessions in this date range'))+
      '</strong>'+textButton(label,'clear-dates')+'</div>';
  }

  // Keep native date segments and keyboard focus intact while editing a date.
  // Validate the pair together. Coupling min/max makes Chromium's year
  // segment wrap at a boundary, and prevents moving either endpoint first.
  function updateDateRange(field) {
    state[field.dataset.filter] = field.value;
    field.setAttribute('value', field.value);
    const range = field.closest('.date-range');
    for (const input of range.querySelectorAll('input')) {
      if (reversedDates()) {
        input.setAttribute('aria-invalid','true');
        input.setAttribute('aria-describedby','date-range-error');
      } else {
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-describedby');
      }
    }
    range.querySelector('.range-clear').disabled = !state.dateFrom && !state.dateTo;
    const next = document.createElement('template');
    next.innerHTML = contentByPage[state.page]();
    root.querySelector('main .panel').replaceWith(next.content.querySelector('.panel'));
    // Refresh the counts in the status options, leaving the global badge alone.
    const status = next.content.querySelector('.order-status-filter');
    if (status) root.querySelector('.order-status-filter').replaceWith(status);
    root.querySelector('.result-count').textContent = next.content.querySelector('.result-count').textContent;
    root.querySelector('.reset-filter').disabled = !hasFilters();
    syncTableFocus();
    rememberRoute();
  }

`)
  section("    const day = root.querySelector('.day-chip", '    if (focusFilter)', '')
  section("      case 'date': {", "      case 'results':", `      case 'clear-dates':
        state.dateFrom = state.dateTo = '';
        redraw('dateFrom');
        break;
`)
  replace("    state[key] = event.target.value;\n    redraw(key);", `    if (key === 'dateFrom' || key === 'dateTo') {
      updateDateRange(event.target);
      return;
    }
    state[key] = event.target.value;
    redraw(key);`)
  return js
}
