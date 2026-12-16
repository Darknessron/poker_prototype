function newsCategories() {
  return [
    ['all', t('全部', '全部', 'All')],
    ['event', t('賽事', '赛事', 'Events')],
    ['notice', t('公告', '公告', 'Notices')],
    ['guide', t('指南', '指南', 'Guides')]
  ]
}

function newsMeta(article, fullDate = false) {
  const day = article.day
  const short = `12 月 ${day} 日`
  const date = fullDate
    ? t('2026 年 ' + short, '2026 年 ' + short, day + ' December 2026')
    : t(short, short, day + ' Dec')
  const label = newsCategories().find(([category]) => category === article.cat)[1]
  return `<span class="news-meta muted"><strong>${label}</strong>
    <time datetime="2026-12-${String(day).padStart(2, '0')}">${date}</time></span>`
}

function newsImage(article, thumbnail = false) {
  const file = article.image + (thumbnail ? '-thumb' : '')
  return `<img class="news-image" alt="" width="${thumbnail ? 240 : 496}" height="${thumbnail ? 180 : 372}"
    src="${asset(file)}"${thumbnail ? ' loading="lazy"' : ''}>`
}

function newsPage() {
  const options = newsCategories()
  const category = options.some(([key]) => key === state.newsCat) ? state.newsCat : 'all'
  const [first, ...others] = articles.filter(a => category === 'all' || category === a.cat)
  const tabs = segments(options, category, 'newsCat')
  if (!first) return `<div class="stack">${tabs}<p class="panel muted">${t('暫無新聞', '暂无新闻', 'No news to display')}</p></div>`
  const link = (a, compact) => nav('article/' + a.id,
    `${newsImage(a, compact)}<span class="news-copy">
      ${newsMeta(a)}
      <span class="news-heading"><strong class="news-headline">${esc(tr(a.title))}</strong>
        ${compact?'':`<span class="news-arrow">${icon('right')}</span>`}
      </span>
    </span>`,
    compact ? 'news-item' : 'panel news-lead')
  return `<div class="stack news-feed">
    ${tabs}
    ${link(first, false)}
    ${others.length ? `<div class="panel news-list">${others.map(a => link(a, true)).join('')}</div>` : ''}
  </div>`
}

function newsRelated(target) {
  let route = 'event/' + target
  let label = t('查看賽事詳情', '查看赛事详情', 'View tournament')
  if (target === 'club') {
    route = 'club'
    label = t('查看場館資訊', '查看场馆信息', 'View venue')
  } else if (target === 'rules' || target === 'faq') {
    route = 'read/' + target
    label = tr(reading[target].title)
  }
  return nav(route, `<span>${esc(label)}</span>${icon('right')}`, 'primary news-related')
}

function newsUnavailable() {
  return `<div class="panel stack">
    <p>${t('此內容已下架或連結已失效。', '此内容已下架或链接已失效。', 'This page has been removed or the link has expired.')}</p>
    ${nav('news', t('查看新聞', '查看新闻', 'Browse news'), 'primary')}
  </div>`
}

function articlePage(id) {
  const article = articles.find(a => a.id === id)
  if (!article) return newsUnavailable()
  return `<article class="panel news-article">
    <div class="news-heading-block">
      ${newsMeta(article, true)}
      <h2>${esc(tr(article.title))}</h2>
    </div>
    ${newsImage(article)}
    <div class="news-body">
      ${article.body.map(paragraph => `<p>${esc(tr(paragraph))}</p>`).join('')}
      ${newsRelated(article.target)}
    </div>
  </article>`
}

function readPage(id) {
  if (!Object.prototype.hasOwnProperty.call(reading, id)) return newsUnavailable()
  const glyphs = {
    rules: ['ticket', 'stack', 'cards', 'clock'],
    about: ['pin', 'info'],
    privacy: ['user', 'lock', 'external'],
    terms: ['trophy', 'ticket']
  }
  const sections = reading[id].sections.map((section, index) => {
    const heading = esc(tr(section.heading))
    const text = esc(tr(section.text))
    if (id === 'faq') {
      return `<details class="news-section"${index === 0 ? ' open' : ''}>
        <summary><span>${heading}</span><i class="news-arrow">${icon('down')}</i></summary>
        <p>${text}</p>
      </details>`
    }
    const glyph=glyphs[id]?.[index]||'info'
    return `<section class="news-section">
      <h2><i class="tile">${icon(glyph)}</i>${heading}</h2><p>${text}</p>
    </section>`
  })
  const venue = id==='about' ? newsRelated('club') : ''
  return `<article class="panel news-reading">${sections.join('')}${venue}</article>`
}
