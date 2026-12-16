// Adapt only cash-table pre-registration. Tournaments and existing check-ins
// remain independent, including cash players already linked to an old session.
export function cashChanges(name, js) {
  function replaceOnce(before, after) {
    const parts = js.split(before)
    if (parts.length !== 2) throw Error('Cash template changed in '+name+': '+before)
    js = parts.join(after)
  }
  if (name === 'seed.js') {
    replaceOnce('seated, total, preRegistration: item.preRegistration ?? true,',
      'seated, total, preRegistration: false,')
  }
  if (name === 'app.js') {
    replaceOnce('session.preRegistration ??= true;', 'session.preRegistration = false;')
    replaceOnce("const available = Object.hasOwn(item,'seated') ? ['scheduled','open'] : ['scheduled','live'];",
      "if (Object.hasOwn(item,'seated')) return false;\n      const available = ['scheduled','live'];")
    const roster = js.match(/  function cashRoster\(item\) \{[\s\S]*?\n  \}\n\n/)
    if (!roster) throw Error('Missing cash roster template')
    replaceOnce(roster[0], '')
    replaceOnce("+'</time>'+cashRoster(item)+'</div>'", "+'</time></div>'")
    replaceOnce("forEvent(item.id).length || (Object.hasOwn(item,'seated') ? item.publication === 'published' && app.registrationOpen(item) : !isHistory(item))",
      "forEvent(item.id).length || (!Object.hasOwn(item,'seated') && !isHistory(item))")
  }
  if (name === 'editors.js') {
    replaceOnce("publication: 'draft', preRegistration:true};", "publication: 'draft', preRegistration:false};")
    replaceOnce('      preRegistration:source.preRegistration ?? true,\n', '')
    replaceOnce("\n        + toggle('preRegistration', l.preRegistration, initial.preRegistration)))", '))')
    replaceOnce('            preRegistration: Boolean(raw.preRegistration),\n', '')
    replaceOnce('updated = {...updated, seated, total, status};',
      'updated = {...updated, seated, total, status, preRegistration:false};')
    replaceOnce('], entry, [l.blinds,item.blinds]', '], [l.blinds,item.blinds]')
  }
  return js
}
