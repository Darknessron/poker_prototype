  // Stable keys keep embedded binary data out of browser storage.
  const homeSlides=__HOME_LINEUP__;
  for(const item of homeSlides)media['home-'+item.id]=asset(item.file);
  function slideData() {
    return homeSlides.map(item=>({
      cover:media['home-'+item.id],href:'',featured:false,
      imageAlt:copy(...item.title),coverTitle:copy(...item.title),coverMeta:copy(item.caption,item.caption,item.caption)
    }));
  }
  function restoreSlides(club) {
    const old=recorded.clubs.find(c=>c.id===club.id);
    if(!old)return;
    const defaults=slideData();
    if(!Array.isArray(club.slides)){
      club.slides=club.cover===readImage(old.slides[0].image)?defaults:RiverSlides.items(club);
    }
    if(club.homeEdition===1)return;
    // Replace only stock imagery. Preserve manual uploads, links, edits and custom order.
    const isOriginal=club.slides.length===old.slides.length&&club.slides.every((slide,i)=>slide.cover===readImage(old.slides[i].image));
    const source=isOriginal?[club.slides[0],club.slides[2],club.slides[1]]:club.slides;
    club.slides=source.map(slide=>{
      const n=old.slides.findIndex(s=>readImage(s.image)===slide.cover);
      if(n<0)return slide;
      const target=defaults[[0,2,1][n]];
      if(!target)return slide;
      const original=old.slides[n];
      const changed=key=>Object.entries(localized(original[key])).some(([k,v])=>slide[key]?.[k]!==v);
      return {...slide,...target,href:slide.href===original.href?'':slide.href,
        coverTitle:changed('coverTitle')?slide.coverTitle:target.coverTitle,
        coverMeta:changed('coverMeta')?slide.coverMeta:target.coverMeta};
    });
    club.homeEdition=1;
    const first=club.slides[0];
    if(first)Object.assign(club,{cover:first.cover,imageAlt:first.imageAlt,coverTitle:first.coverTitle,coverMeta:first.coverMeta});
  }
