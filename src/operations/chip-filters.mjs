// Keep the stock and the venue-wide pending badge independent of list filters.
export function chipFilters(name, js, rule) {
  if (name === 'chip-orders.js') {
    return rule(js, `document.querySelector('.order-tabs [aria-pressed="true"]')`,
      `document.querySelector('main[data-view="orders"] [data-filter="status"]')`)
  }
  if (name !== 'app.js') return js
  const replace = (before, after) => { js = rule(js, before, after) }

  replace('  function ordersPage() {', `  function inChipRange({at}) {
    if (!state.dateFrom && !state.dateTo) return true;
    const instant = Date.parse(at);
    return Number.isFinite(instant) && inDateRange(RiverTiming.today(instant));
  }
  function ordersPage() {`)
  const prefix = "    const prefix = pageHead(s(includeLedger ? 'chipManagement' : 'orders'),'',create)+(includeLedger ? ledger.hero(app) : '');"
  replace(prefix+'\n','')
  replace('    if (ledgerTab) {', prefix.replace("'',create)", "'',create,switcher)")+'\n    if (ledgerTab) {')
  replace('const rows = ledger.query(app,state);', 'const rows = ledger.query(app,state).filter(inChipRange);')
  replace("'Search transfer, order or player'))+datePicker()+",
    "'Search transfer, order or player'),state.lang === 'en' ? 'Transfer, order or player' : undefined)+dateRange()+")
  replace('return prefix+switcher+filterBar(tools,rows.length)', 'return prefix+filterBar(tools,rows.length)')
  replace('(!state.date || RiverTiming.today(Date.parse(order.at)) === state.date)', 'inChipRange(order)')
  replace(`      const active = status === state.status;
      return '<button type="button" class="tab" data-do="order-filter" data-status="'+status+'" aria-pressed="'+active+'">'+e(text)+'<span>'+count+'</span></button>';
    }).join('');`, `      return [status,text+t('（'+count+'）','（'+count+'）',' ('+count+')')];
    });`)
  replace("      datePicker();", `      dateRange()+picker(t('訂單狀態','订单状态','Order status'),'status',filters,state.status,'filter','order-status-filter');`)
  replace(`    return prefix+
      '<div class="order-categories">'+switcher+'<div class="tabs order-tabs" role="group" aria-label="'+e(s('state'))+'">'+filters+'</div></div>'+
      filterBar(toolbar,results.length)`, '    return prefix+filterBar(toolbar,results.length)')
  replace(`      case 'order-filter':
        state.status = button.dataset.status;
        redraw();
        root.querySelector('.order-tabs [aria-pressed=true]')?.focus({preventScroll:true});
        break;
`, '')
  for (const table of ['ledger-table','order-table']) {
    replace(`'${table}') : empty()`, `'${table}') : dateRangeEmpty()`)
  }
  return js
}
