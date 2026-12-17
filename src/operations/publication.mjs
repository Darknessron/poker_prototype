// Injected in the existing editor closure to share its permissions, confirmation
// dialog, local snapshot writer, audit trail and translated text helpers.
function changeContentState(current,operation,edited) {
  const removal=operation==='deleteDraft'
  const notification=current.kind==='notification'
  const expected=removal?'draft':notification?'sent':'published'
  const allowed=()=>['news','notification'].includes(current.kind)
    && current.publication===expected
    && app.data?.contents.find(row=>row.id===current.id)===current
    && canUseMode('content',current)
  if(!allowed())return
  const inDrawer=document.querySelector('#drawer[open]')!==null
  const next=edited||current
  const title=app.l(current.title)
  const kind=notification?t('通知','通知','notification'):t('新聞','新闻','article')
  const message=removal
    ?t('將刪除「'+title+'」及其未儲存的修改。刪除後無法復原。','将删除“'+title+'”及其未保存的修改。删除后无法恢复。','Delete “'+title+'” and any unsaved changes? This cannot be undone.')
    :notification
      ?t('「'+title+'」將回到草稿，可再次編輯。已送出的通知無法收回。','“'+title+'”将回到草稿，可再次编辑。已发送的通知无法收回。','“'+title+'” will return to drafts. Notifications already sent cannot be recalled.')
      :t('「'+title+'」將從新聞列表移除並轉為草稿，可再次編輯和發布。','“'+title+'”将从新闻列表移除并转为草稿，可再次编辑和发布。','“'+title+'” will leave the news feed. You can edit and publish it again from drafts.')
  const label=removal?app.status('deleteDraft'):t('下架並轉為草稿','下架并转为草稿','Return to drafts')
  const heading=removal?t('刪除'+kind+'草稿？','删除'+kind+'草稿？','Delete '+kind+' draft?')
    :t('下架'+kind+'？','下架'+kind+'？','Unpublish '+kind+'?')
  app.confirm({title:heading,text:message,action:label,danger:true},async()=>{
    if(!allowed())return
    const data=app.data
    const items=data.contents
    const logs=data.logs.slice()
    const draft={...next,publication:'draft'}
    delete draft.sentAt
    delete draft.sentCount
    data.contents=removal?items.filter(item=>item!==current):items.map(item=>item===current?draft:item)
    app.log(operation,current.clubId,removal?current.title:draft.title)
    let saved=false
    try { saved=await app.save({type:'content',record:removal?current:draft}) }
    finally {
      if(!saved){
        data.contents=items
        data.logs=logs
        await app.save({type:'content',record:current})
        app.toast(l.saveError)
      }
    }
    if(!saved)return
    if(inDrawer){
      if(removal)app.closeDrawer()
      else open('content',draft.id)
    }
    app.toast(removal?t('已刪除草稿。','已删除草稿。','Draft deleted.'):t('已轉為草稿。','已转为草稿。','Returned to drafts.'))
  })
}

export function publicationChanges(name,js) {
  function once(from,to) {
    const chunks=js.split(from)
    if(chunks.length!==2)throw Error('Unexpected '+name+' template: '+from.slice(0,75))
    js=chunks.join(to)
  }
  if(name==='chip-ledger-ui.js'){
    once("['期初入帳', '期初入账', 'Opening balance']","['系統入帳', '系统入账', 'System credit']")
  }
  if(name==='seed.js'){
    // The recording calls the announcement category "News", also used for the content type.
    const labels = "[translated('zh-Hant-TW', name), translated('zh-Hans', name), name]"
    once(labels, "key === 'Announcement' ? ['公告', '公告', 'Announcements'] : " + labels)
    // Backfill the arrival reminder once. Explicit deletions must survive reload.
    once("function migrateContents({contents = [], tournaments = []}) {",`function migrateContents(data) {
    const {contents=[],tournaments=[]}=data;`)
    once("if (!contents.some(item => item.id === reminder.id) &&", "if (!data.arrivalReminderSeeded && !contents.some(item => item.id === reminder.id) &&")
    once("    for (const item of contents) {",`    data.arrivalReminderSeeded=true;
    for (const item of contents) {
      if (item.publication==='unpublished'){
        item.publication='draft';
        delete item.sentCount;
        delete item.sentAt;
      }`)
    once("return { clubs, tournaments, cash, players, contents, logs };", "return { clubs, tournaments, cash, players, contents, logs, arrivalReminderSeeded:true };")
  }
  if(name==='app.js'){
    const categoryLabel = "t('分類','分类','Category')"
    once("picker(t('主題','主题','Topic'),'category'", "picker(" + categoryLabel + ",'category'")
    once("t('所有主題','所有主题','All topics')", "t('所有分類','所有分类','All categories')")
    once("heads.push(t('主題','主题','Topic'),", "heads.push(" + categoryLabel + ",")
    once("unpublished:['已下架','已下架','Unpublished'], ","deleteDraft:['刪除草稿','删除草稿','Delete draft'], ")
    once("deleteTournament:'trash',","deleteDraft:'trash',deleteTournament:'trash',")
    once("(item.publication === 'sent' ? '' : 'send')","(item.publication === 'sent' ? 'unpublish' : 'send')")
    once("rowActions(editButton('content',item.id),visibilityAction ? quick('content',item.id,visibilityAction) : '')",`rowActions(
          item.publication==='sent'
            ? iconButton(t('查看送出結果','查看发送结果','View delivery details'),'newspaper','edit',{type:'content',id:item.id})
            : editButton('content',item.id),
          quick('content',item.id,visibilityAction),
          item.publication==='draft'?iconButton(s('deleteDraft'),'trash','mutate',{type:'content',id:item.id,action:'deleteDraft'}):'')`)
    once("['draft','published','unpublished']", "['draft','published']")
    once("['draft','published','unpublished','sent']", "['draft','published','sent']")
    once('  function contentPage() {',`  function contentPage() {
    if (state.publication==='unpublished')state.publication='draft';`)
  }
  if(name==='editors.js'){
    const anchor='    function action(type, id, operation, edited) {'
    once(anchor,changeContentState.toString()+'\n\n'+anchor)
    once("      const record = edited ?? current;",`      if(type==='content'&&['deleteDraft','unpublish'].includes(operation))return changeContentState(current,operation,edited);
      const record = edited ?? current;`)
    once("operation === 'unpublish' && ['tournament','cash','content'].includes(type)", "operation === 'unpublish' && ['tournament','cash'].includes(type)")
    once("patch = {publication: type === 'content' ? 'unpublished' : 'draft'};", "patch = {publication:'draft'};")
    once("      if (readonly) {\n        const dialog = app.drawer({",`      if (readonly) {
        const allowReturn=type==='content' && initial.publication==='sent' && canUseMode(type,initial);
        const dialog = app.drawer({`)
    once("footer:button('close',l.close), wide:type === 'tournament',", "footer:button('close',l.close)+(allowReturn?button('unpublish',l.unpublish,'ghost','unpublish'):''), wide:type === 'tournament',")
    once(`        dialog.querySelector('[data-editor="close"]').addEventListener('click',app.closeDrawer);`,`        dialog.querySelector('[data-editor="close"]').addEventListener('click',app.closeDrawer);
        if(allowReturn)dialog.querySelector('[data-editor="unpublish"]').addEventListener('click',()=>action('content',initial.id,'unpublish'));`)
    once("      let actions = button('close', l.close);",`      let actions = !newRecord && type==='content' && initial.publication==='draft'
        ? button('deleteDraft',app.status('deleteDraft'),'ghost','trash') : '';
      actions += button('close', l.close);`)
    once("          const dirty = snapshot() !== baseline || newRecord;",`          if(operation==='deleteDraft'){
            if(!form.dataset.saving && !form.dataset.uploading)action(type,initial.id,operation);
            return;
          }
          const dirty = snapshot() !== baseline || newRecord;`)
  }
  return js
}
