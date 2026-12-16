// UI changes are applied to the imported templates when building the offline file.
import {readFileSync} from 'node:fs'
const design=name=>readFileSync(new URL('./design/'+name,import.meta.url),'utf8')
export const homepage=JSON.parse(design('home/lineup.json'))
// Use the same cover composition in the published gallery and the unsaved slide editor.
function coverCopy(escape,title,meta,pool=''){
  return '<span class="club-art-copy"><span data-cover-meta>'+escape(meta.trim())+'</span>'+
    '<strong data-cover-title>'+escape(title.trim())+'</strong><span data-cover-pool>'+escape(pool)+'</span></span>';
}
function venueFields(t){
  return [
    ['transit',t('交通指引','交通指引','Getting here')],
    ['hours',t('每日開放時間（香港）','每日开放时间（香港）','Daily hours (Hong Kong)')],
    ['facilities',t('場館設施','场馆设施','Facilities')],
    ['whatsapp',t('WhatsApp 連結','WhatsApp 链接','WhatsApp link'),true],
    ['website',t('場館網站','场馆网站','Venue website'),true],
  ];
}
function publishedSlideEvent(item){
  return item.clubId===RiverData.clubId && item.publication==='published' && item.status!=='cancelled';
}
function slidePool(item,t){
  if(Number.isFinite(item?.poolPoints))
    return t('積分獎池','积分奖池','Prize pool')+'  '+item.poolPoints.toLocaleString('en')+t(' 分',' 分',' pts');
  return item?.pool ? t('獎池','奖池','Prize pool')+'  '+item.pool : '';
}
const helpers=[venueFields,publishedSlideEvent,slidePool,coverCopy].join('\n')
export function clubChanges(name,js) {
  function replaceOnce(before,after){
    const pieces=js.split(before)
    if(pieces.length!==2)throw Error('Club template changed in '+name+' at '+before.slice(0,60))
    js=pieces.join(after)
  }
  function section(from,to,after){
    const start=js.indexOf(from),end=js.indexOf(to,start)
    if(start<0||end<=start)throw Error('Missing club section '+from)
    js=js.slice(0,start)+after+'\n'+js.slice(end)
  }
  if(name==='seed.js'){
    section('  function slideData(club)', '  function normalizeClub(club)',design('club-data.js').replace('__HOME_LINEUP__',()=>JSON.stringify(homepage.items)))
    replaceOnce("      phone: club.phone ?? '',",`      phone: club.phone ?? '',
      transit:copy('港鐵荔枝角站','港铁荔枝角站','Lai Chi Kok MTR station'),hours:'09:00 – 22:00',
      facilities:copy('十張專業撲克桌、選手休息區及賽況螢幕。','十张专业扑克桌、选手休息区及赛况屏幕。','Ten poker tables, a player lounge and tournament screens.'),
      whatsapp:'https://wa.me/85246440040', website:'https://www.hkpokers.com/',`)
    replaceOnce("featuredEventId: club.featuredEventId ?? '',","featuredEventId: '', homeEdition:1,")
  }
  if(name==='app.js'){
    section('  function clubArtwork(club)', '  function showResults(id)', '')
    section('  function clubsPage()', '  function scheduleDates(rows)',helpers+'\n'+design('club-view.js'))
  }
  if(name==='editors.js'){
    section('  function validSlide(value, data)', '  function duplicateBasics(',helpers+`
  function validSlide(value,data) {
    const href=String(value??'').trim();
    if(data && href.startsWith('#event/'))return data.tournaments.some(item=>publishedSlideEvent(item) && '#event/'+item.id===href);
    return !href || (/^https?:\\/\\//i.test(href) && window.RiverSlides.validHref(href));
  }`)
    replaceOnce('      return profile + clubSlidesFields(initial);',`
      const venue=grid(venueFields(t).map(([key,title,url])=>input(key,title,app.l(initial[key]),
        {wide:true,type:url?'url':'text',placeholder:url?'https://…':'',attr:url?'data-venue-url inputmode="url"':''})).join(''));
      return profile + section(t('場館資訊','场馆信息','Venue information'),venue) + clubSlidesFields(initial);`)
    replaceOnce("address:copy('address'), phone};",`address:copy('address'), phone};
          for(const [key,,url] of venueFields(t)){
            if(url && !validSlide(value(key)))fail(key,urlError());
            if(app.l(initial[key])!==value(key))updated[key]=value(key);
          }`)
    replaceOnce('    function clubSlideRow(slide, key) {',`
    const slideText=value=>String(app.l(value)??'');
    const savedSlideText=(previous,value)=>slideText(previous).trim()===value&&previous!=null
      ? previous : tri(value,value,value);
    function clubSlideRow(slide, key) {`)
    // Display the selected locale. Changing only the photo or URL preserves all translations.
    for(const field of ['coverTitle','coverMeta']){
      js=js.replaceAll('editorText(slide.'+field+')','slideText(slide.'+field+')')
      replaceOnce('savedText(previous.'+field+',','savedSlideText(previous.'+field+',')
    }
    replaceOnce('<div class="editor-slide-thumb" data-club-slide-thumbnail>${thumbnail}</div>',`
            <div class="club-art">
              <div class="editor-slide-thumb" data-club-slide-thumbnail>\${thumbnail}</div>
              \${coverCopy(e,slideText(slide.coverTitle),slideText(slide.coverMeta),slidePool(eventFor(eventId),t))}
            </div>`)
    replaceOnce("if (target.matches('[data-club-slide-title]')) {",`if (target.matches('[data-club-slide-title],[data-club-slide-meta]')) {
          const copyField=target.hasAttribute('data-club-slide-title')?'[data-cover-title]':'[data-cover-meta]';
          target.closest('[data-club-slide]').querySelector(copyField).textContent=target.value.trim();
        }
        if (target.matches('[data-club-slide-title]')) {`)
    replaceOnce("const target = t('連結', '链接', 'Link');","const target = t('圖片連結（選填）','图片链接（选填）','Hyperlink (optional)');")
    section("      const manual = t('其他連結'",'      return `<details class="editor-slide"', `
      const eventId=slide.href?.startsWith('#event/') ? slide.href.slice(7) : '';
      const href=eventId?'':slide.href||'';
      const choices=[['', t('網址或不跳轉','网址或不跳转','Website or no link')],
        ...app.data.tournaments.filter(publishedSlideEvent)
          .sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time))
          .map(item=>[item.id,item.date+' '+item.time+' · '+app.l(item.title)])];`)
    section('            <label class="field editor-field form-wide">${e(target)}','            ${input(name(\'title\'), l.coverTitle',`
            \${select(name('eventId'),t('連結目標','链接目标','Link to'),eventId,choices,{wide:true})}
            <div class="form-wide" data-slide-address \${eventId?'hidden':''}>
              \${input(name('href'),target,href,{type:'url',wide:true,disabled:!!eventId,attr:'data-club-slide-url inputmode="url" autocomplete="off" spellcheck="false"',
                placeholder:'https://example.com/',help:t('輸入完整網址，留空則不跳轉。','输入完整网址，留空则不跳转。','Enter a full URL or leave blank for no link.')})}
            </div>`)
    section("        if (target.matches('[data-slide-destination]'))", "        if (!target.matches('[data-club-slide-file]')", `
        if(target.matches('select[name$="-eventId"]')){
          const row=target.closest('[data-club-slide]');
          const url=row.querySelector('[data-club-slide-url]');
          url.disabled=row.querySelector('[data-slide-address]').hidden=!!target.value;
          errorAt(form,url.name);
          row.querySelector('[data-cover-pool]').textContent=slidePool(eventFor(target.value),t);
          return;
        }`)
    replaceOnce("    function bindClubSlides(form, dialog, initial) {",`    const urlError=()=>t('請輸入以 https:// 或 http:// 開頭的完整網址。','请输入以 https:// 或 http:// 开头的完整网址。','Use a complete https:// or http:// URL.');
    function bindClubSlides(form, dialog, initial) {
      form.addEventListener('focusout',({target})=>{
        if(target.matches('[data-club-slide-url],[data-venue-url]'))errorAt(form,target.name,validSlide(target.value)?'':urlError());
      });`)
    replaceOnce("        const href = value(name('href'));",`        const eventId=value(name('eventId'));
        const href=eventId?'#event/'+eventId:value(name('href'));`)
    replaceOnce("        if (!validSlide(href,app.data)) {",`        if(eventId && !validSlide(href,app.data)){
          fail(name('eventId'),t('請選擇已發布的賽事。','请选择已发布的赛事。','Choose a published tournament.'));
        } else if (!eventId && !validSlide(href)) {`)
    section("          fail(name('href'), t('請輸入 HTTP", "        }\n        if (!cover)", "          fail(name('href'),urlError());")
    replaceOnce("const title = t('封面投影片', '封面幻灯片', 'Cover slides');", "const title = t('首頁輪播', '首页轮播', 'Homepage carousel');")
  }
  return js
}
