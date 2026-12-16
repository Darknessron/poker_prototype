// Display the same image files the mobile homepage uses, at their full aspect ratio.
function clubsPage() {
  const club=state.data.clubs[0];
  const slides=RiverSlides.items(club);
  const editLabel=can('manage',club.id)?t('編輯俱樂部','编辑俱乐部','Edit club'):s('editClubSlides');
  const controls=verbButton(editLabel,'edit','edit',{classes:'primary',data:{type:'club',id:club.id}});
  const facts=[[t('地區','地区','Region'),l(club.region)],[t('電話','电话','Phone'),club.phone],[t('地址','地址','Address'),l(club.address)]];
  const title=t('首頁輪播','首页轮播','Homepage carousel');
  const cards=slides.map((slide,i)=>{
    const href=slide.href||'';
    const caption=l(slide.coverTitle),meta=l(slide.coverMeta);
    const alt=caption||meta?'':l(slide.imageAlt)||title+' '+(i+1);
    const event=state.data.tournaments.find(item=>publishedSlideEvent(item) && '#event/'+item.id===href);
    const destination=href && RiverEditors.validSlide(href);
    const art='<span class="club-art"><img class="club-photo" src="'+e(imageURL(slide.cover))+'" alt="'+e(alt)+'">'+
      coverCopy(e,caption,meta,slidePool(event,t))+'</span>';
    const preview=content=>'<button type="button" class="club-art-link" data-do="edit" data-type="tournament" data-mode="view" data-id="'+
      e(event.id)+'" aria-label="'+e(t('查看賽事','查看赛事','View tournament')+' '+l(event.title))+'">'+content+'</button>';
    const display=event ? preview(art) : destination?'<a class="club-art-link" href="'+e(href)+'" target="_blank" rel="noopener noreferrer" title="'+e(href)+'">'+art+'</a>':art;
    const link=event ? preview(e(event.date+' '+event.time+' · '+l(event.title))+icon('arrow-right')) : destination
      ? '<a href="'+e(href)+'" target="_blank" rel="noopener noreferrer" title="'+e(href)+'"><span>'+e(href)+'</span>'+icon('arrow-right')+'</a>'
      : '<span class="note">'+e(t('未設定連結','未设置链接','No link set'))+'</span>';
    return '<figure class="club-banner" data-banner-panel="'+i+'" '+(i?'hidden':'')+'>'+
      display+'<figcaption class="club-destination">'+link+'</figcaption></figure>';
  }).join('');
  const thumbs=slides.map((slide,i)=>'<button type="button" data-banner-index="'+i+'" aria-label="'+
    e(t('查看第 '+(i+1)+' 張','查看第 '+(i+1)+' 张','Show slide '+(i+1))+' '+(l(slide.coverTitle)||''))+
    '" aria-pressed="'+(i===0)+'"><img alt="" src="'+e(imageURL(slide.cover))+'"></button>').join('');
  const gallery='<section class="club-library" aria-label="'+e(title)+'"><div class="club-library-head"><h2>'+e(title)+'</h2>'+
    '<span class="note" data-banner-position>'+(slides.length?'1 / '+slides.length:'0')+'</span></div>'+
    '<div class="club-active" aria-live="polite">'+(cards||'<p class="empty">'+e(t('尚未上傳圖片','尚未上传图片','No images yet'))+'</p>')+'</div>'+
    '<div class="club-thumbs" role="group" aria-label="'+e(title)+'">'+thumbs+'</div></section>';
  const details=venueFields(t).map(([key,label,url])=>{
    const value=l(club[key]);
    const text=url && value && RiverEditors.validSlide(value)
      ? '<a href="'+e(value)+'" target="_blank" rel="noopener noreferrer">'+e(value)+'</a>' : e(value||'—');
    return '<div data-venue-detail><dt>'+e(label)+'</dt><dd>'+text+'</dd></div>';
  }).join('');
  const profile='<section class="club-info"><h2>'+e(l(club.name))+'</h2><dl>'+
    facts.map(([key,value])=>'<div><dt>'+e(key)+'</dt><dd>'+e(value||'—')+'</dd></div>').join('')+details+'</dl></section>';
  return pageHead(s('clubs'),'',controls)+'<article class="panel club-settings">'+gallery+profile+'</article>';
}
root.addEventListener('click', event=>{
  const current=event.target.closest('button[data-banner-index]');
  if(!current)return;
  const container=current.closest('.club-library');
  const buttons=container.querySelectorAll('[data-banner-index]');
  for(const b of buttons)b.setAttribute('aria-pressed',String(b===current));
  for(const panel of container.querySelectorAll('[data-banner-panel]'))panel.hidden=panel.dataset.bannerPanel!==current.dataset.bannerIndex;
  container.querySelector('[data-banner-position]').textContent=(Number(current.dataset.bannerIndex)+1)+' / '+buttons.length;
});
