(() => {
  const records = {club: 'clubs', tournament: 'tournaments', cash: 'cash', player: 'players', content: 'contents'};
  const maxImageMB = 2;
  const maxImageBytes = maxImageMB * 1024 * 1024;
  const tri = (tc, sc, en) => ({'zh-Hant': tc, 'zh-Hans': sc, en});
  const emptyText = () => tri('', '', '');
  const editorText = (value) => typeof value === 'object' && value
    ? value['zh-Hant'] || value['zh-Hans'] || value.en || '' : String(value ?? '');
  const savedText = (previous, value) => previous != null && String(editorText(previous)).trim() === value
    ? previous : tri(value, value, value);
  // Earlier versions stored same-day cutoffs as HH:mm and overnight ones with a date prefix.
  function cutoffFields(item) {
    const parts = String(item.lateEntry || '').trim().split(/[ T]/);
    return {date:parts.length > 1 ? parts[0] : item.date, time:parts.at(-1)};
  }
  function shiftDate(date, start, nextStart) {
    if (!date || !start || !nextStart || start === nextStart) return date;
    const offset = Date.parse(nextStart) - Date.parse(start);
    return new Date(Date.parse(date) + offset).toISOString().slice(0,10);
  }
  const blankBuyins = {cost: '', prizePool: '', fee: '', chips: '', reentries: 0, openingBlinds: '', closingLevel: '', closingBlinds: '', total: '', closingAfterBreak: false};

  function labels(app) {
    const t = (...args) => app.t(...args);
    return {
      club: t('俱樂部', '俱乐部', 'Club'),
      tournament: t('賽事', '赛事', 'Tournament'),
      cash: t('現金桌場次', '现金桌场次', 'Cash session'),
      player: t('玩家', '玩家', 'Player'),
      news: t('新聞', '新闻', 'News'),
      notification: t('通知', '通知', 'Notification'),
      content: t('內容', '内容', 'Content'),
      name: t('名稱', '名称', 'Name'),
      title: t('標題', '标题', 'Title'),
      general: t('基本資料', '基本资料', 'General information'),
      copy: t('玩家端內容', '玩家端内容', 'Player-facing content'),
      date: t('日期', '日期', 'Date'),
      openingDate: t('開桌日期', '开桌日期', 'Opening date'),
      time: t('開桌時間', '开桌时间', 'Opening time'),
      startDate: t('開賽日期', '开赛日期', 'Start date'),
      startTime: t('開賽時間', '开赛时间', 'Start time'),
      endDate: t('結束日期', '结束日期', 'End date'),
      endTime: t('結束時間', '结束时间', 'End time'),
      venue: t('場地', '场地', 'Venue'),
      lateDate: t('延遲入場截止日期', '延迟入场截止日期', 'Late entry cutoff date'),
      lateTime: t('延遲入場截止時間', '延迟入场截止时间', 'Late entry cutoff time'),
      pool: t('獎池', '奖池', 'Prize pool'),
      guarantee: t('保證獎池', '保证奖池', 'Guaranteed prize pool'),
      overlay: t('保證差額', '保证差额', 'Overlay'),
      averageStack: t('平均籌碼', '平均筹码', 'Average stack'),
      totalChips: t('籌碼總量', '筹码总量', 'Total chip count'),
      preRegistration: t('開放預先登記', '开放预先登记', 'Open pre-registration'),
      playerDetails: t('玩家端活動資料', '玩家端活动资料', 'Player event details'),
      status: t('營運狀態', '运营状态', 'Operations status'),
      publication: t('發布狀態', '发布状态', 'Publication status'),
      info: t('活動資訊', '活动信息', 'Event information'),
      rules: t('活動規則', '活动规则', 'Event rules'),
      reentries: t('重新入場上限', '重新入场上限', 'Re-entry limit'),
      chips: t('籌碼', '筹码', 'Starting stack'),
      cost: t('費用', '费用', 'Cost'),
      contribution: t('計入獎池', '计入奖池', 'Prize pool contribution'),
      fee: t('手續費', '手续费', 'Fee'),
      openingBlinds: t('開放盲注', '开放盲注', 'Opening blinds'),
      closingLevel: t('截止級別', '截止级别', 'Closing level'),
      closingBlinds: t('截止盲注', '截止盲注', 'Closing blinds'),
      totalBuyins: t('總買入次數', '总买入次数', 'Total buyins'),
      closingAfterBreak: t('休息後停止延遲入場', '休息后停止延迟入场', 'Late entry closes after the break'),
      buyins: t('買入', '买入', 'Buyins'),
      prizes: t('獎項', '奖项', 'Prizes'),
      place: t('名次', '名次', 'Place'),
      amount: t('金額', '金额', 'Amount'),
      structure: t('盲注結構', '盲注结构', 'Blind Structure'),
      level: t('級別', '级别', 'Level'),
      sb: t('小盲', '小盲', 'Small blind'),
      bb: t('大盲', '大盲', 'Big blind'),
      ante: t('前注', '前注', 'Ante'),
      minutes: t('分鐘', '分钟', 'Minutes'),
      blinds: t('盲注', '盲注', 'Blinds'),
      range: t('買入範圍', '买入范围', 'Buy-in range'),
      seated: t('入座人數', '入座人数', 'Occupied seats'),
      total: t('總座位', '总座位', 'Capacity'),
      note: t('場次備註', '场次备注', 'Session notes'),
      region: t('地區', '地区', 'Region'),
      address: t('地址', '地址', 'Address'),
      phone: t('俱樂部電話', '俱乐部电话', 'Club phone'),
      cover: t('封面圖片', '封面图片', 'Cover image'),
      coverTitle: t('封面標題', '封面标题', 'Cover title'),
      coverMeta: t('封面副文', '封面副文', 'Cover caption'),
      body: t('正文', '正文', 'Body'),
      bodyHeading: t('正文小標', '正文小标题', 'Body heading'),
      detail: t('補充資料', '补充信息', 'Article details'),
      detailLabel: t('欄名', '字段名', 'Label'),
      detailValue: t('內容', '内容', 'Value'),
      addDetail: t('新增一列資料', '新增一行信息', 'Add detail row'),
      category: t('分類', '分类', 'Category'),
      audience: t('通知對象', '通知对象', 'Audience'),
      session: t('指定場次', '指定场次', 'Specific session'),
      table: t('桌次', '桌次', 'Table'),
      seat: t('座位', '座位', 'Seat'),
      checkIn: t('確認報到', '确认签到', 'Confirm check-in'),
      changeSeat: t('安排座位', '安排座位', 'Assign seat'),
      publish: t('發布', '发布', 'Publish'),
      unpublish: t('下架', '下架', 'Unpublish'),
      remove: t('移除', '移除', 'Remove'),
      close: t('關閉', '关闭', 'Close'),
      cancel: t('取消', '取消', 'Cancel'),
      save: t('儲存變更', '保存更改', 'Save changes'),
      draft: t('儲存草稿', '保存草稿', 'Save draft'),
      send: app.status('send'),
      addRow: t('新增級別', '新增级别', 'Add level'),
      addPrize: t('新增名次', '新增名次', 'Add payout'),
      upload: t('上傳圖片', '上传图片', 'Upload image'),
      uploadFormat: t(`PNG、JPEG、WebP 或 AVIF，檔案上限 ${maxImageMB} MB。`, `PNG、JPEG、WebP 或 AVIF，文件上限 ${maxImageMB} MB。`, `PNG, JPEG, WebP, or AVIF, up to ${maxImageMB} MB.`),
      uploadWorking: t('正在讀取圖片…', '正在读取图片…', 'Reading image…'),
      uploadInvalid: t(`請選用 ${maxImageMB} MB 以內的 PNG、JPEG、WebP 或 AVIF 圖片。`, `请选择 ${maxImageMB} MB 以内的 PNG、JPEG、WebP 或 AVIF 图片。`, `Choose a PNG, JPEG, WebP, or AVIF image up to ${maxImageMB} MB.`),
      uploadReadError: t('無法讀取檔案，請重新選擇圖片。', '无法读取文件，请重新选择图片。', 'Could not read the file. Choose the image again.'),
      uploadDecodeError: t('無法載入這張圖片，請選擇其他檔案。', '无法加载这张图片，请选择其他文件。', 'Could not load this image. Choose another file.'),
      noCover: t('無封面', '无封面', 'No cover'),
      required: t('請填寫此欄位。', '请填写此字段。', 'Complete this field.'),
      invalid: t('請輸入有效值。', '请输入有效值。', 'Enter a valid value.'),
      invalidPhone: t('請輸入至少 7 位數字的電話號碼。', '请输入至少 7 位数字的电话号码。', 'Enter a phone number with at least seven digits.'),
      integer: t('請輸入有效的整數。', '请输入有效的整数。', 'Enter a valid whole number.'),
      select: t('請選擇', '请选择', 'Select an option'),
      saveError: t('儲存失敗。請縮小圖片後重試。', '保存失败。请缩小图片后重试。', 'Could not save. Use a smaller image and try again.'),
      saved: t('已儲存變更。', '已保存更改。', 'Changes saved.'),
      draftSaved: t('已儲存草稿。', '已保存草稿。', 'Draft saved.'),
      sent: t('通知已送出', '通知已发送', 'Notification sent')
    };
  }

  function validSlide(value, data) {
    const href = String(value ?? '').trim();
    if (!window.RiverSlides.validHref(href)) return false;
    if (!href.startsWith('#') || href === '#lobby') return true;
    const [route, id] = href.slice(1).split('/');
    if (route === 'club') return id === RiverData.clubId;
    return route === 'event' && [...data.tournaments, ...data.cash].some(item =>
      item.clubId === RiverData.clubId && item.id === id && item.publication === 'published');
  }

  function duplicateBasics(app, source) {
    const title = tri(editorText(source.title) + '（副本）',
      (source.title?.['zh-Hans'] ?? editorText(source.title)) + '（副本）',
      (source.title?.en ?? editorText(source.title)) + ' (copy)');
    const date = source.date < app.today ? app.today : source.date;
    const basics = {id:'',clubId:source.clubId,currency:source.currency,title,date,time:source.time};
    if (source.richText) basics.richText = {...source.richText};
    return basics;
  }

  function duplicateCash(app, source) {
    // Occupancy, operating state and publication always start with the new-session defaults.
    return {
      ...template(app,'cash'), ...duplicateBasics(app,source),
      blinds:source.blinds, buyin:source.buyin, total:source.total,
      preRegistration:source.preRegistration ?? true,
      venue:source.venue, address:source.address, note:source.note
    };
  }

  function duplicateTournament(app, source) {
    const basics = duplicateBasics(app,source);
    const {date} = basics;
    const cutoff = cutoffFields(source);
    const cutoffDate = shiftDate(cutoff.date,source.date,date);
    const lateEntry = cutoff.time && (cutoffDate === date ? cutoff.time : cutoffDate+' '+cutoff.time);
    const end = app.endFields(source);
    // Start from a new event and copy only its configuration, never the source roster or results.
    const buyins = source.buyins || blankBuyins;
    return {
      ...template(app, 'tournament'),
      ...basics, lateEntry,
      lateEntryLabel: date === source.date ? source.lateEntryLabel : undefined,
      endDate: shiftDate(end.date, source.date, date), endTime: end.time,
      venue: source.venue, address: source.address, info: source.info, rules: source.rules, note: source.note,
      preRegistration: Boolean(source.preRegistration),
      pool: source.pool, guarantee: source.guarantee, prizeGuarantee: source.prizeGuarantee, overlay: source.overlay,
      buyins: {
        cost: buyins.cost, prizePool: buyins.prizePool, fee: buyins.fee, chips: buyins.chips,
        reentries: buyins.reentries, openingBlinds: buyins.openingBlinds,
        closingLevel: buyins.closingLevel, closingBlinds: buyins.closingBlinds, closingAfterBreak: buyins.closingAfterBreak,
      },
      prizes: (source.prizes || []).map(({place, amount}) => ({place, amount})),
      blinds: (source.blinds || []).map(({level, sb, bb, ante, minutes, breakMinutes}) =>
        ({level, sb, bb, ante, minutes, breakMinutes})),
      participants: [],
    };
  }

  function template(app, type, mode) {
    const common = {clubId: RiverData.clubId, date: app.today};
    if (type === 'tournament') {
      return {
        ...common, title: emptyText(), time: '', lateEntry: '', endDate: common.date, endTime: '', pool: '',
        venue: emptyText(), address: emptyText(), info: emptyText(),
        rules: emptyText(), note: emptyText(), status: 'scheduled', publication: 'draft', buyins: blankBuyins, prizes: [],
        preRegistration: false, guarantee: '', overlay: '', averageStack: '', totalChips: '',
        blinds: [{level: 1, sb: '', bb: '', ante: 0, minutes: 15}]
      };
    }
    if (type === 'cash') {
      return {...common, title: emptyText(), time: '', blinds: '', buyin: '', seated: 0, total: 9,
        venue: emptyText(), note: emptyText(), status: 'scheduled', publication: 'draft', preRegistration:true};
    }
    if (type === 'content') {
      const notification = mode === 'notification';
      return {...common, kind: notification ? 'notification' : 'news', title: emptyText(),
        category: 'announcement', body: emptyText(), cover: '', publication: 'draft', audience: 'club', eventId: ''};
    }
    return null;
  }

  function editor(app) {
    const originalClubSlides = new WeakMap();
    const l = labels(app);
    const e = (value) => app.esc(String(value ?? ''));
    const t = (...args) => app.t(...args);
    const icon = (name) => app.icon(name) || '';
    const button = (name, caption, type = 'ghost', symbol = '') =>
      `<button class="btn ${type}" type="button" data-editor="${name}">${symbol ? icon(symbol) : ''}${e(caption)}</button>`;
    const mark = (required) => required ? '<span class="required-mark" aria-hidden="true">*</span>' : '';
    const field = (caption, name, control, required = false, wide = false, help = '') =>
      `<label class="field editor-field${wide ? ' form-wide' : ''}" data-field="${e(name)}">
        <span class="field-label">${e(caption)}${mark(required)}</span>
        ${control}
        ${help ? `<small class="editor-help">${e(help)}</small>` : ''}
        <small class="field-error editor-error" id="error-${e(name)}" aria-live="polite" hidden></small>
      </label>`;
    const input = (name, caption, value, options = {}) => {
      const {required = false, disabled = false, wide = false, multiline = false, type = 'text', placeholder = '', help = '', min, max, attr = ''} = options;
      const attrs = `name="${e(name)}" aria-describedby="error-${e(name)}" ${required ? 'required' : ''} ${disabled ? 'disabled' : ''} ${min != null ? `min="${min}"` : ''} ${max != null ? `max="${max}"` : ''} ${placeholder ? `placeholder="${e(placeholder)}"` : ''} ${attr}`;
      if (multiline) return RiverRichText.field(app, name, caption, value, options);
      return field(caption, name, `<input type="${e(type)}" ${attrs} value="${e(value)}">`, required, wide, help);
    };
    const select = (name, caption, value, list, options = {}) => {
      const {required = false, disabled = false, wide = false, help = ''} = options;
      const rows = list.map(([key, description, blocked]) => `<option value="${e(key)}"${blocked ? ' disabled' : ''}${String(key) === String(value) ? ' selected' : ''}>${e(description)}</option>`).join('');
      return field(caption, name, `<select name="${e(name)}" aria-describedby="error-${e(name)}" ${required ? 'required' : ''} ${disabled ? 'disabled' : ''}>${rows}</select>`, required, wide, help);
    };
    const toggle = (name, caption, checked) => `<label class="editor-toggle form-wide"><input type="checkbox" name="${e(name)}"${checked ? ' checked' : ''}>${e(caption)}</label>`;
    const section = (title, contents, help = '', options = {}) => {
      const {key, collapsible, open} = options;
      const heading = `<h3 tabindex="-1">${e(title)}</h3>`;
      const attrs = key ? ` data-editor-section="${e(key)}"` : '';
      const body = `${help ? `<p class="editor-help">${e(help)}</p>` : ''}${contents}`;
      return collapsible ? `<details class="editor-section editor-disclosure"${attrs}${open ? ' open' : ''}>
        <summary>${heading}${icon('down')}</summary><div class="editor-section-body">${body}</div></details>` :
        `<section class="editor-section"${attrs}>${heading}${body}</section>`;
    };
    const sectionLinks = (sections) => `<nav class="editor-section-links" aria-label="${e(t('表單區段', '表单区段', 'Form sections'))}">
      ${sections.map(([key, label]) => `<button type="button" class="editor-section-link" data-editor-jump="${e(key)}">${e(label)}</button>`).join('')}
    </nav>`;
    const grid = (contents) => `<div class="form-grid editor-grid">${contents}</div>`;
    const statuses = (keys) => keys.map((key) => [key, app.status(key)]);
    const statusField = (value, keys, disabled = false) => select('status', l.status, value, statuses(keys), {required: !disabled, disabled});
    const dateField = (name, caption, value) => input(name, caption, value, {type:'date',required:true});
    const timeField = (name, caption, value) => input(name, caption, value, {type:'time',required:true,attr:'step="60"'});
    const copyFields = (initial, definitions) => grid(definitions.map(([property, label, options]) =>
      input(property, label, editorText(initial[property]), {wide: true, ...options})).join(''));

    function covers(initial) {
      const current = app.imageURL(initial.cover);
      const thumb = current ? `<img alt="${e(l.cover)}" src="${e(current)}">`
        : `<span>${icon('image')}${e(l.noCover)}</span>`;
      return section(l.cover, `<div class="editor-cover">
        <div class="editor-cover-thumb" data-editor-cover-thumb>${thumb}</div>
        <div class="editor-cover-controls">
          <div class="editor-field" data-field="coverFile">
            <label class="cover-upload btn ghost">
              ${icon('publish')}<span class="field-label">${e(l.upload)}</span>
              <input type="file" name="coverFile" accept="image/png,image/jpeg,image/webp,image/avif"
                  aria-describedby="cover-format error-coverFile">
            </label>
            <small class="editor-help" id="cover-format">${e(l.uploadFormat)}
              ${t('列表縮圖採 4:3，主體請置中。','列表缩图采用 4:3，主体请居中。','Keep the subject centered for the 4:3 list thumbnail.')}</small>
            <span class="upload-result" data-upload-result role="status"></span>
            <small class="field-error editor-error" id="error-coverFile" aria-live="polite" hidden></small>
          </div>
          <input type="hidden" name="cover" value="${e(initial.cover || '')}">
        </div>
      </div>`);
    }

    const slideName = (key, field) => `slide-${key}-${field}`;
    const slidePosition = (number) => t(`第 ${number} 張`, `第 ${number} 张`, `Slide ${number}`);

    function clubSlideRow(slide, key) {
      const name = (field) => slideName(key, field);
      const image = app.imageURL(slide.cover);
      const thumbnail = image ? `<img src="${e(image)}" alt="">` : `<span>${icon('image')}${e(l.noCover)}</span>`;
      const target = t('連結', '链接', 'Link');
      const upload = image ? t('更換圖片','更换图片','Replace image') : l.upload;
      const order = [
        ['up',t('上移投影片','上移幻灯片','Move slide up')],
        ['down',t('下移投影片','下移幻灯片','Move slide down')],
      ];
      const manual = t('其他連結','其他链接','Custom link');
      const destinations = [
        ['', t('不連結','不链接','No link')],
        ['#lobby', t('首頁','首页','Home')],
        ...['news','cash','events','history','info'].map((panel,i) =>
          [`#club/${RiverData.clubId}/${panel}`, [l.news,l.cash,l.tournament,t('歷史賽事','历史赛事','Tournament history'),l.club][i]]),
        ...[...app.data.tournaments, ...app.data.cash].filter(item =>
          item.clubId === RiverData.clubId && item.publication === 'published')
          .map(item => [`#event/${item.id}`, `${item.date} ${item.time} · ${app.l(item.title)}`]),
      ];
      const href = slide.href || '';
      const custom = !destinations.some(([key]) => key === href);
      const choices = [...destinations, ['custom', manual]];
      return `<details class="editor-slide" data-club-slide="${key}"${!key || !image ? ' open' : ''}>
        <summary class="editor-slide-header">
          <strong data-club-slide-position>${e(slidePosition(key + 1))}</strong>
          <span data-slide-caption>${e(editorText(slide.coverTitle) || l.cover)}</span>
          ${icon('down')}
        </summary>
        <div class="editor-slide-actions">
            ${order.map(([direction, label]) => `<button type="button" class="btn ghost editor-slide-move"
              data-club-slide-move="${direction}" aria-label="${e(label)}" title="${e(label)}">${icon('down')}</button>`).join('')}
            <button type="button" class="btn ghost editor-slide-remove" data-club-slide-remove>${e(l.remove)}</button>
        </div>
        <div class="editor-slide-body">
          <div class="editor-slide-media">
            <div class="editor-slide-thumb" data-club-slide-thumbnail>${thumbnail}</div>
            <div class="editor-field" data-field="${name('file')}">
              <label class="editor-slide-upload btn ghost">
                ${icon('publish')}<span class="field-label" data-club-slide-upload-label>${e(upload)}</span>
                <input type="file" name="${name('file')}" accept="image/png,image/jpeg,image/webp,image/avif"
                  data-club-slide-file aria-describedby="club-slide-format error-${name('file')}">
              </label>
              <span class="upload-result" data-club-slide-upload-result role="status"></span>
              <small class="field-error editor-error" id="error-${name('file')}" aria-live="polite" hidden></small>
            </div>
            <input type="hidden" name="${name('cover')}" value="${e(slide.cover || '')}">
          </div>
          <div class="editor-slide-fields">
            <label class="field editor-field form-wide">${e(target)}
              <select data-slide-destination>${choices.map(([value, label]) =>
                `<option value="${e(value)}"${value === (custom ? 'custom' : href) ? ' selected' : ''}>${e(label)}</option>`).join('')}</select>
            </label>
            <div class="form-wide" data-slide-manual${custom ? '' : ' hidden'}>
              ${input(name('href'), manual, href, {attr:'data-club-slide-url inputmode="url" autocomplete="off"',
                placeholder:'https://…'})}
            </div>
            ${input(name('title'), l.coverTitle, editorText(slide.coverTitle), {attr:'data-club-slide-title'})}
            ${input(name('meta'), l.coverMeta, editorText(slide.coverMeta), {attr:'data-club-slide-meta'})}
          </div>
        </div>
      </details>`;
    }

    function clubSlidesFields(initial) {
      const slides = window.RiverSlides.items(initial);
      const title = t('封面投影片', '封面幻灯片', 'Cover slides');
      const add = t('新增投影片', '新增幻灯片', 'Add slide');
      return `<section class="editor-section editor-club-slides" data-club-slides>
        <header class="editor-slides-header">
          <h3>${e(title)}</h3>
          <button type="button" class="btn ghost" data-club-slide-add>${icon('plus')}${e(add)}</button>
        </header>
        <p class="editor-help" id="club-slide-format">${e(l.uploadFormat)}</p>
        <div class="editor-slide-list" data-club-slide-list>${(slides.length ? slides : [{}]).map(clubSlideRow).join('')}</div>
      </section>`;
    }

    const money = window.RiverMoney;
    const currencyLabel = t('幣別','币种','Currency');
    const numericAttrs = 'inputmode="numeric" pattern="[0-9]*" autocomplete="off" data-money';
    const numericError = t('金額只能輸入數字 0–9。','金额只能输入数字 0–9。','Use digits 0–9 only.');
    const currencyOptions = (current) => (money.codes.includes(current) ? money.codes : [current,...money.codes])
      .map(code => [code,code]);

    function currencyField(initial) {
      // Older records embed the unit in each amount. Prefer the pool or cash blinds.
      const sources = Array.isArray(initial.blinds)
        ? [initial.pool,initial.buyins?.cost,initial.guarantee,initial.prizeGuarantee,initial.overlay]
        : [initial.blinds,initial.buyin];
      const currency = initial.currency || sources.map(value => money.parse(value,'').currency).find(Boolean) || 'HKD';
      return select('currency',currencyLabel,currency,currencyOptions(currency),{required:true});
    }

    function syncUnits(form) {
      const currency = form.elements.currency?.value;
      if (!currency) return;
      for (const unit of form.querySelectorAll('[data-money-unit]')) unit.textContent = currency;
    }

    function amountField(name, caption, source, {required=false} = {}) {
      const {amount,currency} = money.parse(source);
      return `<div class="field editor-field" data-field="${e(name)}">
        <label class="field-label" for="money-${e(name)}">${e(caption)}${mark(required)}</label>
        <div class="money-control">
          <span id="unit-${e(name)}" data-money-unit>${e(currency)}</span>
          <input type="text" id="money-${e(name)}" name="${e(name)}" value="${e(amount)}" ${numericAttrs}
            aria-describedby="unit-${e(name)} error-${e(name)}" ${required ? 'required' : ''}>
        </div>
        <small class="field-error editor-error" id="error-${e(name)}" aria-live="polite" hidden></small>
      </div>`;
    }

    const contentType = (notification) => notification ? l.notification : l.news;
    const eventFor = (id) => [...app.data.tournaments, ...app.data.cash].find((event) => event.id === id);
    const cashQuick = (mode) => mode === 'seats' || mode === 'operate';
    const capability = (name, item) => app.can(name, item?.clubId);
    const historicalRecord = (type, item) => Boolean(item && (type === 'tournament'
      ? app.isHistory(item) || app.eventStatus(item) === 'cancelled'
      : type === 'player' && app.playerReadOnly(item)));
    const historicalNotice = t('已結束或已取消的賽事及其報到紀錄，僅供查閱。',
      '已结束或已取消的赛事及其签到记录，仅供查阅。',
      'Completed and cancelled tournaments and their check-in records are read-only.');
    const roleNotice = t('目前角色只能查看這筆資料。', '当前角色只能查看这条数据。', 'Your current role has view-only access.');
    const liveNotice = t('賽事進行中。時間、金額及賽制設定僅主管可修改。',
      '赛事进行中。时间、金额及赛制设置仅主管可修改。', 'The tournament is live. Only managers can change timing, amounts, and tournament terms.');
    const cashConfigureNotice = t('開關桌及入座人數由主管或現場人員更新。',
      '开关桌及入座人数由主管或现场人员更新。', 'Managers and floor staff update table status and occupied seats.');
    const tournamentTermKeys = ['date','time','lateEntry','endDate','endTime','currency','pool','guarantee','prizeGuarantee',
      'overlay','averageStack','totalChips','preRegistration','buyins','prizes','blinds','rules'];
    const termFields = new Set(['date','time','lateEntryDate','lateEntry','endDate','endTime','currency','pool','guarantee',
      'overlay','averageStack','totalChips','preRegistration','reentries','chips','cost','prizePool',
      'fee','totalBuyins','openingBlinds','closingLevel','closingBlinds','closingAfterBreak','rules']);
    const termField = (name) => Boolean(name && (termFields.has(name) || name.startsWith('blind-') || name.startsWith('prize-')));
    const liveTermsLocked = (record) => Boolean(record && app.eventStatus(record) === 'live' && !capability('manage', record));

    function canUseMode(type, item, mode = '') {
      if (!app.canEdit(type) || mode === 'view') return false;
      if (type === 'club') return item?.id === RiverData.clubId && app.can('configure',item.id);
      if (item?.clubId !== RiverData.clubId) return false;
      if (type === 'tournament' || type === 'content') return capability('configure', item);
      if (type === 'cash') return capability(cashQuick(mode) ? 'operate' : 'configure', item);
      if (type === 'player') return capability('operate', item);
      return false;
    }

    function canWrite(type, item, mode = '') {
      return canUseMode(type, item, mode) && item?.publication !== 'sent' && !historicalRecord(type, item);
    }

    function preserveTerms(record, previous) {
      for (const key of [...tournamentTermKeys,'lateEntryLabel','sourceStatus','buyinLabel']) {
        if (Object.hasOwn(previous, key)) record[key] = previous[key];
        else delete record[key];
      }
      return record;
    }

    function changedTerms(previous, next) {
      return tournamentTermKeys.some((key) => JSON.stringify(previous[key]) !== JSON.stringify(next[key]));
    }

    function needsTermConfirmation(type, previous, next) {
      return type === 'tournament' && previous &&
        (previous.publication === 'published' || app.eventStatus(previous) === 'live') && changedTerms(previous, next);
    }
    const canNotify = (item, clubId) => Boolean(item && item.clubId === clubId && item.status !== 'cancelled' &&
      (item.buyins || item.publication === 'published'));
    const sessionOptions = (clubId) => [
      ['', l.select],
      ...[...app.data.tournaments, ...app.data.cash].filter(item => canNotify(item,clubId))
        .sort((first, second) => `${first.date} ${first.time}`.localeCompare(`${second.date} ${second.time}`))
        .map((item) => [item.id, `${app.l(item.title)} · ${item.date} ${item.time}`]),
    ];

    function detailFields(detail, rowName) {
      return grid(input(rowName('label'), l.detailLabel, editorText(detail.label))
        + input(rowName('value'), l.detailValue, editorText(detail.value)));
    }

    function rowFields(kind, value, key) {
      const rowName = (property) => `${kind}-${key}-${property}`;
      let cells;
      if (kind === 'detail') {
        cells = detailFields(value, rowName);
      } else if (kind === 'prize') {
        cells = input(rowName('place'), l.place, value.place, {type: 'number', min: 1, required: true})
          + amountField(rowName('amount'),l.amount,value.amount,{required:true});
      } else {
        cells = input(rowName('level'), l.level, value.level, {type: 'number', min: 1, required: true})
          + input(rowName('sb'), l.sb, value.sb, {type: 'number', min: 0, required: true})
          + input(rowName('bb'), l.bb, value.bb, {type: 'number', min: 1, required: true})
          + input(rowName('ante'), l.ante, value.ante, {type: 'number', min: 0, required: true})
          + input(rowName('minutes'), l.minutes, value.minutes, {type: 'number', min: 1, required: true});
      }
      const rowLabel = kind === 'blind' ? l.level : kind === 'prize' ? l.place : l.detail;
      const removeLabel = `${l.remove} · ${rowLabel} ${value.level ?? value.place ?? (Number(key) + 1)}`;
      return `<div class="editor-repeat-row editor-${kind}-row" data-editor-${kind}="${key}">${cells}
        <button class="btn ghost editor-remove" type="button" data-editor-remove aria-label="${e(removeLabel)}" title="${e(removeLabel)}">${icon('trash')}</button></div>`;
    }

    const repeat = (kind, scanned, title, label, help = '', options) => section(title, `
      <div class="editor-repeat" data-editor-rows="${kind}">${scanned.map((value, key) => rowFields(kind, value, key)).join('')}</div>
      <p class="field-error editor-error" data-editor-repeat-error="${kind}" aria-live="polite" hidden></p>
      ${button(`add-${kind}`, label, 'ghost', 'plus')}`, help, options);

    function tournamentFields(initial) {
      const buyins = initial.buyins ?? blankBuyins;
      const cutoff = cutoffFields(initial);
      const end = app.endFields(initial);
      const timing = section(l.general, grid(
        input('title', l.title, editorText(initial.title), {required: true, wide: true})
        + dateField('date',l.startDate,initial.date)
        + dateField('lateEntryDate',l.lateDate,cutoff.date)
        + dateField('endDate',l.endDate,end.date)
        + timeField('time',l.startTime,initial.time)
        + timeField('lateEntry',l.lateTime,cutoff.time)
        + timeField('endTime',l.endTime,end.time)
        + currencyField(initial)
        + amountField('pool',l.pool,initial.pool,{required:true})
        + amountField('cost',l.cost,buyins.cost,{required:true})
        + input('chips', l.chips, buyins.chips, {required: true, placeholder: t('例 30,000','例 30,000','e.g. 30,000')})
        + input('reentries', l.reentries, buyins.reentries, {type: 'number', min: 0, required: true})
        + (initial.status === 'cancelled' ? '' : toggle('preRegistration', l.preRegistration, initial.preRegistration))
      ), '', {key: 'timing'});
      const publicCopy = section(l.copy, copyFields(initial, [
        ['venue', l.venue, {placeholder: t('留空則沿用俱樂部名稱', '留空则沿用俱乐部名称', 'Defaults to the club name')}],
        ['address', l.address, {placeholder: t('留空則沿用俱樂部地址', '留空则沿用俱乐部地址', 'Defaults to the club address')}],
        ['info', l.info, {multiline: true}],
        ['rules', l.rules, {multiline: true}],
        ['note', t('活動列表備註', '活动列表备注', 'Activity list note'), {}],
      ]), '', {key: 'copy', collapsible: true});
      const displayDetails = section(l.playerDetails, grid(
        amountField('guarantee',l.guarantee,initial.guarantee || initial.prizeGuarantee)
        + amountField('overlay',l.overlay,initial.overlay)
        + input('averageStack', l.averageStack, initial.averageStack, {placeholder: '85,000'})
        + input('totalChips', l.totalChips, initial.totalChips, {placeholder: '1.58M'})
      ), '', {key: 'display', collapsible: true});
      const buyinFields = section(l.buyins, grid(
        amountField('prizePool',l.contribution,buyins.prizePool)
        + amountField('fee',l.fee,buyins.fee)
        + input('totalBuyins', l.totalBuyins, buyins.total, {type: 'number', min: 0})
        + input('openingBlinds', l.openingBlinds, buyins.openingBlinds, {placeholder: '100 / 200'})
        + input('closingLevel', l.closingLevel, buyins.closingLevel, {type: 'number', min: 1})
        + input('closingBlinds', l.closingBlinds, buyins.closingBlinds, {placeholder: '1,000 / 2,000'})
        + toggle('closingAfterBreak', l.closingAfterBreak, buyins.closingAfterBreak)
      ), '', {key: 'buyins', collapsible: true});
      const blindFields = repeat('blind', initial.blinds ?? [], l.structure, l.addRow,
        t('依序輸入級別、大小盲、前注與每級時長。', '依序输入级别、大小盲、前注与每级时长。', 'Enter levels in order with blinds, ante, and duration.'),
        {key: 'blinds', collapsible: true, open: !initial.id && initial.blinds?.some(row => !row.bb)});
      return sectionLinks([['timing', t('基本資料','基本资料','Basics')], ['blinds', l.blinds],
        ['buyins', l.buyins], ['prizes', l.prizes], ['copy', l.content], ['display', t('數據','数据','Stats')]])
        + timing + blindFields + buyinFields
        + repeat('prize', initial.prizes ?? [], l.prizes, l.addPrize, '', {key: 'prizes', collapsible: true})
        + publicCopy + displayDetails;
    }

    function cashFields(initial, mode) {
      const operating = capability('operate', initial);
      const canSetCapacity = capability('configure', initial) && mode !== 'operate';
      const status = statusField(initial.status, ['scheduled', 'open', 'closed'], !operating);
      const disabled = operating ? '' : ' disabled';
      const occupied = `<div class="field editor-field" data-field="seated">
        <label class="field-label" for="editor-seated">${e(l.seated)}${mark(operating)}</label>
        <div class="editor-stepper">
          <button class="btn ghost" type="button" data-editor-step="-1" aria-label="${e(t('減少一個座位', '减少一个座位', 'Decrease occupied seats by one'))}"${disabled}><svg class="ico" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14"/></svg></button>
          <input id="editor-seated" type="number" inputmode="numeric" name="seated" min="0" value="${e(initial.seated)}" required aria-describedby="error-seated"${disabled}>
          <button class="btn ghost" type="button" data-editor-step="1" aria-label="${e(t('增加一個座位', '增加一个座位', 'Increase occupied seats by one'))}"${disabled}>${icon('plus')}</button>
        </div><small class="field-error editor-error" id="error-seated" aria-live="polite" hidden></small>
      </div>`;
      const seats = grid(occupied + input('total', l.total, initial.total,
        {type: 'number', min: 1, required: canSetCapacity, disabled: !canSetCapacity}));
      const seatSection = section(t('座位', '座位', 'Seats'), seats);
      if (cashQuick(mode)) {
        const record = `<div class="editor-record-info"><strong>${e(app.l(initial.title))}</strong><span>${e(initial.blinds)} · ${e(initial.buyin)}</span></div>`;
        return record + (mode === 'operate' ? section(l.status, grid(status)) : '') + seatSection;
      }
      const blinds = money.pair(initial.blinds, /[／/]/);
      const buyin = money.pair(initial.buyin, /[–—~～至-]/,blinds.currency);
      return section(l.general, grid(
        input('title', l.title, editorText(initial.title), {required:true,wide:true})
        + dateField('date',l.openingDate,initial.date)
        + timeField('time',l.time,initial.time)
        + currencyField(initial)
        + status
        + amountField('smallBlind',l.sb,blinds.low,{required:true})
        + amountField('bigBlind',l.bb,blinds.high,{required:true})
        + amountField('buyinMin',t('最低買入','最低买入','Minimum buy-in'),buyin.low,{required:true})
        + amountField('buyinMax',t('最高買入','最高买入','Maximum buy-in'),buyin.high,{required:true})
        + toggle('preRegistration', l.preRegistration, initial.preRegistration)))
        + seatSection
        + section(l.copy, copyFields(initial, [
          ['venue', l.venue, {placeholder: t('留空則沿用俱樂部名稱', '留空则沿用俱乐部名称', 'Defaults to the club name')}],
          ['address', l.address, {placeholder: t('留空則沿用俱樂部地址', '留空则沿用俱乐部地址', 'Defaults to the club address')}],
          ['note', l.note, {multiline: true}],
        ]), '', {collapsible: true});
    }

    function clubFields(initial) {
      if (!app.can('manage',initial.id)) return clubSlidesFields(initial);
      const profile = section(l.general, copyFields(initial, [
        ['name', l.name, {required: true}],
        ['region', l.region, {required: true, wide: false}],
        ['phone', l.phone, {type: 'tel', wide: false, placeholder: '+852 0000 0101', attr: 'autocomplete="tel"'}],
        ['address', l.address, {required: true}],
      ]));
      return profile + clubSlidesFields(initial);
    }

    function contentFields(initial) {
      const isNotification = initial.kind === 'notification';
      let details = select('category', l.category, initial.category, app.categoryOptions(), {required: true}) + dateField('date',l.date,initial.date);
      if (isNotification) {
        details += select('audience', l.audience, initial.audience, [
          ['club', t('全部玩家', '全部玩家', 'All players')],
          ['event', l.session],
        ], {required: true, wide: true});
        details += select('eventId', l.session, initial.eventId, sessionOptions(initial.clubId), {wide: true, required: true});
      }
      const meta = section(l.general, grid(input('title', l.title, editorText(initial.title), {required:true,wide:true}) + details));
      const mainCopy = copyFields(initial, [['body', l.body, {multiline:true, required:true}]]);
      if (isNotification) return meta + mainCopy;
      const poster = {};
      const imageCopy = [['bodyHeading', l.bodyHeading, {}]];
      for (const index of [0, 1, 2]) {
        const property = `poster-${index}`;
        poster[property] = initial.poster?.[index];
        const line = index + 1;
        imageCopy.push([property, t(`封面圖文字第 ${line} 行`, `封面图文字第 ${line} 行`, `Poster line ${line}`), {}]);
      }
      const extraText = section(t('小標與封面文字', '小标与封面文字', 'Subheading and poster text'),
        copyFields({...initial,...poster}, imageCopy), '', {collapsible:true});
      const articleDetails = repeat('detail', initial.details ?? [], l.detail, l.addDetail, '', {collapsible: true, open: Boolean(initial.details?.length)});
      return meta + mainCopy + covers(initial) + extraText + articleDetails;
    }

    function sessionCapacity(player) {
      const cash = app.data.cash.find((row) => row.id === player.eventId);
      return {seats: cash?.total ?? 9, tables: cash ? 1 : 12};
    }

    const seatOccupants = (player, table) => app.data.players.filter((other) => other.id !== player.id
      && other.clubId === player.clubId && other.eventId === player.eventId
      && Number(other.table) === Number(table) && Number(other.seat) > 0);

    function seatOptions(player, table) {
      const {seats} = sessionCapacity(player);
      const occupied = new Map(seatOccupants(player, table).map((item) => [Number(item.seat), item.name]));
      return [['', l.select], ...Array.from({length: seats}, (_, index) => {
        const seat = index + 1;
        return [seat, occupied.has(seat) ? `${seat} · ${t('已占用', '已占用', 'Occupied')} (${occupied.get(seat)})` : seat, occupied.has(seat)];
      })];
    }

    function playerFields(initial) {
      const session = eventFor(initial.eventId);
      const {tables} = sessionCapacity(initial);
      const tableOptions = [['', l.select], ...Array.from({length: tables}, (_, index) => [index + 1, index + 1])];
      const existingSeat = initial.table && initial.seat
        ? t(`第 ${initial.table} 桌，第 ${initial.seat} 座`, `第 ${initial.table} 桌，第 ${initial.seat} 座`, `Table ${initial.table}, seat ${initial.seat}`)
        : t('尚未安排座位', '尚未安排座位', 'Seat unassigned');
      const identity = `<div class="editor-record-info"><strong>${e(initial.name)}</strong><span>${e(initial.id)} · ${e(app.status(initial.status))}</span>
        <span>${e(app.l(session?.title) || '—')} · ${e(existingSeat)}</span></div>`;
      return identity + section(l.changeSeat, grid(
        select('table', l.table, initial.table, tableOptions)
        + select('seat', l.seat, initial.seat, seatOptions(initial, initial.table))
      ), t('可先報到，稍後排座。灰色座位已有人使用。', '可先签到，稍后排座。灰色座位已有人使用。', 'Check in now or assign a seat first. Occupied seats are disabled.'));
    }

    function deliveryMessage(count) {
      return t(`通知已送出給 ${count} 位玩家。`, `通知已发送给 ${count} 位玩家。`, `Notification sent to ${count} ${count === 1 ? 'player' : 'players'}.`);
    }


    function errorAt(form, name, message = '') {
      const group = form.elements.namedItem(name);
      const source = group instanceof RadioNodeList ? group[0] : group;
      const control = source?.closest('[data-rich-field]')?.querySelector('[data-rich-editor]') || source;
      const error = control?.closest('.editor-field')?.querySelector('.editor-error');
      if (!error) return null;
      const wasInvalid = control.hasAttribute('aria-invalid');
      control.toggleAttribute('aria-invalid', Boolean(message));
      if (message) control.setAttribute('aria-invalid', 'true');
      error.hidden = !message;
      error.textContent = message;
      if (wasInvalid !== Boolean(message)) markSectionErrors(form);
      return control;
    }

    function optionsAt(control, list, value = '') {
      control.replaceChildren(...list.map(([key, label, blocked]) =>
        Object.assign(new Option(label, key), {disabled: Boolean(blocked)})));
      control.value = String(value);
    }

    async function readCoverImage(file) {
      if (file.size > maxImageBytes || !/^image\/(png|jpeg|webp|avif)$/.test(file.type)) throw new Error(l.uploadInvalid);
      const url = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error(l.uploadReadError));
        reader.readAsDataURL(file);
      });
      const image = new Image();
      image.src = url;
      await image.decode().catch(() => { throw new Error(l.uploadDecodeError); });
      return {url, image};
    }

    function bindCoverUpload(form, dialog) {
      const input = form.elements.coverFile;
      if (!input) return;
      const result = form.querySelector('[data-upload-result]');
      const actions = dialog.querySelectorAll('.drawer-footer button:not([data-editor="close"])');
      let revision = 0;
      input.addEventListener('change', async () => {
        const file = input.files[0];
        if (!file) return;
        const selection = ++revision;
        result.textContent = l.uploadWorking;
        errorAt(form, 'coverFile');
        actions.forEach(button => { button.disabled = true; });
        form.dataset.uploading = 'true';
        try {
          const {url, image} = await readCoverImage(file);
          image.alt = l.cover;
          if (selection !== revision || !form.isConnected) return;
          form.elements.cover.value = url;
          form.querySelector('[data-editor-cover-thumb]').replaceChildren(image);
          result.textContent = file.name;
        } catch (error) {
          if (selection !== revision) return;
          input.value = '';
          result.textContent = '';
          errorAt(form,'coverFile',error.message);
        } finally {
          if (selection === revision) {
            delete form.dataset.uploading;
            actions.forEach(button => { button.disabled = false; });
          }
        }
      });
    }

    function bindClubSlides(form, dialog, initial) {
      const editor = form.querySelector('[data-club-slides]');
      const list = editor.querySelector('[data-club-slide-list]');
      const originals = window.RiverSlides.items(initial);
      const actions = dialog.querySelectorAll('.drawer-footer button:not([data-editor="close"])');
      const pending = new Map();
      let nextKey = list.children.length;

      const syncBusy = () => {
        if (pending.size) form.dataset.uploading = 'true';
        else delete form.dataset.uploading;
        actions.forEach((button) => { button.disabled = pending.size > 0; });
      };

      function refreshOrder() {
        const count = list.children.length;
        [...list.children].forEach((row, index) => {
          row.querySelector('[data-club-slide-position]').textContent = slidePosition(index + 1);
          row.querySelector('[data-club-slide-move="up"]').disabled = index === 0;
          row.querySelector('[data-club-slide-move="down"]').disabled = index === count - 1;
        });
      }

      function appendSlide() {
        list.insertAdjacentHTML('beforeend', clubSlideRow({}, nextKey++));
        refreshOrder();
        return list.lastElementChild;
      }

      [...list.children].forEach((row, index) => originalClubSlides.set(row, originals[index] || {}));
      refreshOrder();
      editor.addEventListener('click', ({target}) => {
        const button = target.closest('button');
        if (!button || button.disabled) return;
        if (button.hasAttribute('data-club-slide-add')) {
          appendSlide().querySelector('[data-club-slide-file]').focus();
          return;
        }
        const row = button.closest('[data-club-slide]');
        if (!row) return;
        if (button.hasAttribute('data-club-slide-remove')) {
          const adjacent = row.nextElementSibling || row.previousElementSibling;
          pending.delete(row);
          row.remove();
          const focusRow = adjacent || appendSlide();
          syncBusy();
          refreshOrder();
          focusRow.open = true;
          focusRow.querySelector('[data-club-slide-file]').focus();
          return;
        }
        const direction = button.dataset.clubSlideMove;
        if (direction === 'up') row.previousElementSibling?.before(row);
        if (direction === 'down') row.nextElementSibling?.after(row);
        if (direction) {
          refreshOrder();
          (button.disabled ? row.querySelector('[data-club-slide-move]:enabled') : button)?.focus();
        }
      });
      editor.addEventListener('input', ({target}) => {
        if (target.matches('[data-club-slide-title]')) {
          target.closest('[data-club-slide]').querySelector('[data-slide-caption]').textContent = target.value.trim() || l.cover;
        }
      });
      editor.addEventListener('change', async ({target}) => {
        if (target.matches('[data-slide-destination]')) {
          const row = target.closest('[data-club-slide]');
          const manual = target.value === 'custom';
          const input = row.querySelector('[data-club-slide-url]');
          row.querySelector('[data-slide-manual]').hidden = !manual;
          input.value = manual ? '' : target.value;
          errorAt(form,input.name);
          if (manual) input.focus();
          return;
        }
        if (!target.matches('[data-club-slide-file]') || !target.files[0]) return;
        const row = target.closest('[data-club-slide]');
        const file = target.files[0];
        const revision = Symbol();
        const result = row.querySelector('[data-club-slide-upload-result]');
        target.value = '';
        pending.set(row, revision);
        result.textContent = l.uploadWorking;
        errorAt(form, target.name);
        syncBusy();
        try {
          const {url, image} = await readCoverImage(file);
          if (!form.isConnected || pending.get(row) !== revision) return;
          image.alt = '';
          form.elements[slideName(row.dataset.clubSlide,'cover')].value = url;
          row.querySelector('[data-club-slide-thumbnail]').replaceChildren(image);
          row.querySelector('[data-club-slide-upload-label]').textContent = t('更換圖片','更换图片','Replace image');
          result.textContent = file.name;
        } catch (error) {
          if (!form.isConnected || pending.get(row) !== revision) return;
          result.textContent = '';
          errorAt(form, target.name, error.message);
        } finally {
          if (pending.get(row) === revision) {
            pending.delete(row);
            syncBusy();
          }
        }
      });
    }

    function bindDeadline(form, initial) {
      const {date,time,lateEntryDate,lateEntry,endDate,endTime} = form.elements;
      if (!lateEntryDate) return;
      const deadlines = [lateEntryDate, endDate].map(control => ({control, followsStart:control.value === date.value}));
      let previousStart = date.value;
      let defaultEndTime = !initial.id && !endTime.value;
      const updateLimits = () => {
        for (const {control} of deadlines) control.min = date.value;
        const followsCutoff = defaultEndTime && deadlines[1].followsStart;
        lateEntryDate.max = !followsCutoff && endDate.value >= date.value ? endDate.value : '';
      };
      updateLimits();
      form.addEventListener('input', ({target}) => {
        if (target === date && date.value) {
          for (const {control, followsStart} of deadlines) {
            if (followsStart) control.value = shiftDate(control.value,previousStart,date.value) || date.value;
          }
          previousStart = date.value;
        } else {
          const deadline = deadlines.find(({control}) => control === target);
          if (deadline) deadline.followsStart = target.value === date.value;
        }
        if (target === endTime) defaultEndTime = !initial.id && !endTime.value;
        if (defaultEndTime && date.value && time.value && [date,time,lateEntryDate,lateEntry].includes(target)) {
          const late = lateEntryDate.value && lateEntry.value ? lateEntryDate.value+' '+lateEntry.value : '';
          const end = app.endFields({date:date.value,time:time.value,lateEntry:late,blinds:initial.blinds});
          if (deadlines[1].followsStart) endDate.value = end.date;
          endTime.value = end.time;
        }
        if (['date','time','lateEntryDate','lateEntry','endDate','endTime'].includes(target.name)) {
          updateLimits();
          for (const name of ['lateEntryDate','lateEntry','endDate','endTime']) errorAt(form,name);
        }
      });
    }

    function refreshAudience(form) {
      if (!form.elements.audience) return;
      const {eventId, audience} = form.elements;
      const options = sessionOptions(RiverData.clubId);
      optionsAt(eventId, options, options.some(([key]) => key === eventId.value) ? eventId.value : '');
      eventId.required = audience.value === 'event';
      eventId.disabled = !eventId.required;
      eventId.closest('label').hidden = !eventId.required;
      eventId.closest('label').querySelector('.required-mark')?.toggleAttribute('hidden', !eventId.required);
      errorAt(form, 'eventId');
    }

    function collision(form, reference) {
      const table = Number(form.elements.table.value);
      const seat = Number(form.elements.seat.value);
      const owner = seat && seatOccupants(reference, table).find((other) => Number(other.seat) === seat);
      if (!owner) return '';
      return t(`此座位已由 ${owner.name} 占用。`, `此座位已由 ${owner.name} 占用。`, `This seat is occupied by ${owner.name}.`);
    }

    function checkSeats(form) {
      const seated = form.elements.seated;
      const total = form.elements.total;
      if (!total?.value || !seated?.value) return '';
      return Number(seated.value) > Number(total.value)
        ? t(`目前有 ${total.value} 席，請輸入 0 至 ${total.value} 人。`, `当前有 ${total.value} 席，请输入 0 至 ${total.value} 人。`, `Capacity is ${total.value}. Enter 0 to ${total.value} occupants.`) : '';
    }

    function updateSeatStepper(form) {
      const seated = form.elements.seated;
      const current = Number(seated.value);
      const capacity = Number(form.elements.total.value);
      form.querySelector('[data-editor-step="-1"]').disabled = seated.matches(':disabled') || current <= 0;
      form.querySelector('[data-editor-step="1"]').disabled = seated.matches(':disabled') || current >= capacity;
    }

    function focusField(control) {
      for (let parent = control.parentElement; parent; parent = parent.parentElement) {
        if (parent.tagName === 'DETAILS') parent.open = true;
      }
      control.focus({preventScroll:true});
      control.scrollIntoView({block:'center'});
    }

    function markSectionErrors(form) {
      for (const button of form.querySelectorAll('[data-editor-jump]')) {
        const section = form.querySelector(`[data-editor-section="${button.dataset.editorJump}"]`);
        const count = section.querySelectorAll('[aria-invalid="true"]').length;
        if (count) button.dataset.errors = count;
        else delete button.dataset.errors;
      }
    }

    function showErrors(form, firstError) {
      markSectionErrors(form);
      const errors = [...form.querySelectorAll('[aria-invalid="true"]')];
      if (errors.length < 2) {
        focusField(firstError);
        return;
      }
      const summary = document.createElement('section');
      summary.className = 'editor-errors';
      summary.tabIndex = -1;
      const heading = document.createElement('strong');
      heading.textContent = t('請修正以下欄位','请修正以下字段','Check these fields');
      summary.append(heading);
      for (const control of errors) {
        const link = document.createElement('button');
        const label = control.closest('.editor-field').querySelector('.field-label').textContent.replace('*','');
        link.type = 'button';
        link.textContent = label;
        link.addEventListener('click', () => focusField(control));
        summary.append(link);
      }
      form.prepend(summary);
      summary.focus({preventScroll:true});
      summary.scrollIntoView({block:'start'});
    }

    function readClubSlides(form, value, fail) {
      return [...form.querySelectorAll('[data-club-slide]')].flatMap((row) => {
        const name = (field) => slideName(row.dataset.clubSlide, field);
        const previous = originalClubSlides.get(row) || {};
        const cover = value(name('cover'));
        const href = value(name('href'));
        const title = value(name('title'));
        const meta = value(name('meta'));
        if (!validSlide(href,app.data)) {
          fail(name('href'), t('請輸入 HTTP 或 HTTPS 網址、本館頁面或已發布的場次連結。',
            '请输入 HTTP 或 HTTPS 网址、本馆页面或已发布的场次链接。', 'Enter an HTTP or HTTPS URL, a club page or a published session link.'));
        }
        if (!cover) {
          if (href || title || meta) fail(name('file'), t('請上傳這張投影片的圖片。',
            '请上传这张幻灯片的图片。', 'Upload an image for this slide.'));
          return [];
        }
        const sameImage = cover === previous.cover;
        return [{
          ...previous,
          cover, href,
          coverTitle: savedText(previous.coverTitle, title),
          coverMeta: savedText(previous.coverMeta, meta),
          imageAlt: sameImage ? previous.imageAlt ?? emptyText() : emptyText(),
          featured: sameImage && Boolean(previous.featured),
        }];
      });
    }

    function formValues(form, type, initial, mode) {
      if (!canWrite(type, initial, mode)) return null;
      form.querySelector('.editor-errors')?.remove();
      let firstError = null;
      const fail = (name, message) => {
        const control = errorAt(form, name, message);
        if (control && (!firstError || control.compareDocumentPosition(firstError) & Node.DOCUMENT_POSITION_FOLLOWING)) firstError = control;
      };
      const raw = Object.fromEntries(new FormData(form));
      const value = (name) => typeof raw[name] === 'string' ? raw[name].trim() : '';
      const number = (name) => Number(value(name));
      const currency = value('currency');
      const amount = (name, original) => {
        const digits = value(name);
        if (!digits) return '';
        const old = money.parse(original);
        if (old.amount === digits && old.currency === currency && /[^\d,.\s]/.test(String(original))) return original;
        return money.format(digits,currency);
      };
      const copy = (name, previous = initial[name]) => savedText(previous, value(name));
      const cover = () => value('cover');
      const clubDefault = app.data.clubs.find(club => club.id === RiverData.clubId);
      const venue = (name, property) => value(name) ? copy(name) : clubDefault?.[property] ?? emptyText();

      for (const control of form.elements) {
        if (!control.name || control.name.startsWith('rich:') || !control.closest('.editor-field') || control.matches(':disabled')) continue;
        errorAt(form, control.name);
        const bad = control.validity.badInput || control.validity.rangeUnderflow || control.validity.rangeOverflow || control.validity.stepMismatch;
        if (control.required && !value(control.name)) {
          fail(control.name, l.required);
        } else if (control.hasAttribute('data-money') && !/^\d*$/.test(control.value) && control.value !== control.defaultValue) {
          fail(control.name,numericError);
        } else if (bad) {
          fail(control.name, control.type === 'number' ? l.integer : l.invalid);
        } else if (control.validity.typeMismatch) {
          fail(control.name, l.invalid);
        }
      }

      let updated = {...initial, id: initial.id || app.uid()};
      if (type === 'club') {
        if (app.can('manage',initial.id)) {
          const phone = value('phone');
          if (phone && (!/^\+?[\d(). -]+$/.test(phone) || phone.replace(/\D/g, '').length < 7)) fail('phone', l.invalidPhone);
          updated = {...updated, name:copy('name'), region:copy('region'), address:copy('address'), phone};
        }
        const slides = readClubSlides(form, value, fail);
        const first = slides[0];
        updated = {...updated, slides,
          cover: first?.cover ?? '', coverTitle: first?.coverTitle ?? emptyText(), coverMeta: first?.coverMeta ?? emptyText(),
          imageAlt: first?.imageAlt ?? emptyText()};
      } else if (type === 'cash') {
        const canOperate = capability('operate', initial);
        const canSetCapacity = capability('configure', initial) && mode !== 'operate';
        const seated = canOperate ? number('seated') : initial.seated;
        const total = canSetCapacity ? number('total') : initial.total;
        const status = canOperate && mode !== 'seats' ? value('status') : initial.status;
        if (Number(seated) > Number(total)) {
          fail(canOperate ? 'seated' : 'total', t('入座人數不可超過總座位。','入座人数不能超过总座位。','Occupied seats cannot exceed capacity.'));
        }
        if (!['scheduled','open','closed'].includes(status)) fail('status', l.invalid);
        updated = {...updated, seated, total, status};
        if (!cashQuick(mode)) {
          if (value('bigBlind') && (number('bigBlind') <= 0 || number('smallBlind') > number('bigBlind'))) {
            fail('bigBlind',t('大盲須大於 0 且不得小於小盲。','大盲须大于 0 且不得小于小盲。','The big blind must be positive and at least the small blind.'));
          }
          if (value('buyinMax') && number('buyinMax') < number('buyinMin')) {
            fail('buyinMax',t('最高買入不得低於最低買入。','最高买入不得低于最低买入。','Maximum buy-in cannot be below minimum buy-in.'));
          }
          const pair = (low,high,separator) =>
            [money.format(value(low),currency),money.format(value(high),currency)].join(separator);
          updated = {...updated, currency, date: value('date'), time: value('time'),
            preRegistration: Boolean(raw.preRegistration),
            title: copy('title'), venue: venue('venue', 'name'), address: venue('address', 'address'), note: copy('note'),
            blinds: pair('smallBlind','bigBlind',' / '),
            buyin: pair('buyinMin','buyinMax','–')};
        }
        if (['date', 'time', 'status'].some((property) => updated[property] !== initial[property])) delete updated.sourceStatus;
      } else if (type === 'player') {
        const table = value('table') ? number('table') : '';
        const seat = value('seat') ? number('seat') : '';
        if ((table && !seat) || (!table && seat)) fail(table ? 'seat' : 'table', l.required);
        const occupied = collision(form, initial);
        if (occupied) fail('seat', occupied);
        updated = {...updated, table, seat, status: 'checkedIn'};
      } else if (type === 'content') {
        const audience = value('audience') || 'club';
        const eventId = audience === 'event' ? value('eventId') : '';
        if (audience === 'event' && !canNotify(eventFor(eventId),initial.clubId)) fail('eventId', l.required);
        updated = {...updated, title: copy('title'), body: copy('body'),
          date: value('date'), category: value('category'), cover: cover(), audience, eventId};
        if (initial.kind === 'news') {
          const poster = [0, 1, 2].map((line) => copy(`poster-${line}`, initial.poster?.[line]));
          while (poster.length && !editorText(poster.at(-1))) poster.pop();
          const details = [...form.querySelectorAll('[data-editor-detail]')].flatMap((row) => {
            const index = row.dataset.editorDetail;
            const labelName = `detail-${index}-label`;
            const valueName = `detail-${index}-value`;
            const hasLabel = Boolean(value(labelName));
            const hasValue = Boolean(value(valueName));
            if (hasLabel !== hasValue) fail(hasLabel ? valueName : labelName, l.required);
            return hasLabel || hasValue ? [{label: copy(labelName, initial.details?.[index]?.label),
              value: copy(valueName, initial.details?.[index]?.value)}] : [];
          });
          updated = {...updated, bodyHeading: copy('bodyHeading'), poster, details};
        }
      } else if (type === 'tournament' && liveTermsLocked(initial)) {
        updated = {...updated, title: copy('title'), venue: venue('venue', 'name'),
          address: venue('address', 'address'), info: copy('info'), note: copy('note')};
      } else if (type === 'tournament') {
        const date = value('date');
        const time = value('time');
        const cutoffDate = value('lateEntryDate');
        const cutoffTime = value('lateEntry');
        const endDate = value('endDate');
        const endTime = value('endTime');
        const lateEntry = cutoffDate === date ? cutoffTime : cutoffDate+' '+cutoffTime;
        const previousEnd = app.endFields(initial);
        if (date && endDate && endDate < date) {
          fail('endDate',t('結束日期不能早於開賽日期。', '结束日期不能早于开赛日期。', 'The end date cannot be before the start date.'));
        } else if (date && endDate === date && time && endTime && endTime <= time) {
          fail('endTime',t('結束時間須晚於開賽時間。', '结束时间须晚于开赛时间。', 'The end time must be after the start time.'));
        }
        if (date && cutoffDate && cutoffDate < date) {
          fail('lateEntryDate',t('延遲入場截止日期不能早於開賽日期。', '延迟入场截止日期不能早于开赛日期。', 'The late entry cutoff date cannot be before the start date.'));
        } else if (date && cutoffDate === date && time && cutoffTime && cutoffTime <= time) {
          fail('lateEntry', t('延遲入場截止須晚於開賽時間。', '延迟入场截止须晚于开赛时间。', 'Late entry must end after the start time.'));
        } else if (endDate >= date && endDate && cutoffDate && cutoffDate > endDate) {
          fail('lateEntryDate',t('延遲入場截止日期不能晚於結束日期。', '延迟入场截止日期不能晚于结束日期。', 'The late entry cutoff date cannot be after the end date.'));
        } else if (endDate && (endDate > date || endTime > time) && cutoffDate === endDate && cutoffTime && endTime && cutoffTime > endTime) {
          fail('lateEntry',t('延遲入場截止不能晚於結束時間。', '延迟入场截止不能晚于结束时间。', 'Late entry cannot end after the tournament ends.'));
        }

        const blindRows = [...form.querySelectorAll('[data-editor-blind]')];
        const blindError = form.querySelector('[data-editor-repeat-error="blind"]');
        blindError.hidden = Boolean(blindRows.length);
        blindError.textContent = blindRows.length ? '' : t('至少新增一個盲注級別。', '至少新增一个盲注级别。', 'Add at least one blind level.');
        let previousLevel = 0;
        const blinds = blindRows.map((row) => {
          const prefix = `blind-${row.dataset.editorBlind}-`;
          const k = (key) => prefix + key;
          const out = {...initial.blinds?.[row.dataset.editorBlind],
            ...Object.fromEntries(['level', 'sb', 'bb', 'ante', 'minutes'].map((key) => [key, number(k(key))]))};
          if (out.level <= previousLevel) fail(k('level'), t('級別須依序遞增。', '级别须依序递增。', 'Enter levels in increasing order.'));
          if (out.bb && out.bb <= out.sb) fail(k('bb'), t('大盲須高於小盲。', '大盲须高于小盲。', 'The big blind must exceed the small blind.'));
          previousLevel = out.level;
          return out;
        });
        const payoutPlaces = new Set();
        const prizes = [...form.querySelectorAll('[data-editor-prize]')].map((row) => {
          const prefix = `prize-${row.dataset.editorPrize}-`;
          const place = number(prefix + 'place');
          if (payoutPlaces.has(place)) fail(prefix + 'place', t('請勿重複名次。', '请勿重复名次。', 'Enter each place once.'));
          payoutPlaces.add(place);
          return {place, amount: amount(prefix+'amount',initial.prizes?.[row.dataset.editorPrize]?.amount)};
        });
        const closingLevel = number('closingLevel') || blinds.at(-1)?.level || '';
        const cutoffLevel = blinds.find((row) => row.level === closingLevel);
        if (value('closingLevel') && !cutoffLevel && blindRows.length) {
          fail('closingLevel', t('請輸入盲注結構中已有的級別。', '请输入盲注结构中已有的级别。', 'Choose a level in the blind structure.'));
        }
        const blindPair = (level) => level ? `${level.sb} / ${level.bb}` : '';
        const entryBlinds = (field, row, original) => {
          const typed = value(field);
          const unchanged = typed === initial.buyins?.[field];
          const changedPair = blindPair(row) !== blindPair(original);
          return !typed || (unchanged && changedPair) ? blindPair(row) : typed;
        };
        const originalCutoff = initial.blinds?.find((row) => String(row.level) === String(initial.buyins?.closingLevel));
        const buyins = {
          ...initial.buyins,
          cost: amount('cost',initial.buyins?.cost), prizePool: amount('prizePool',initial.buyins?.prizePool),
          fee: amount('fee',initial.buyins?.fee), chips: value('chips'),
          reentries: number('reentries'), closingLevel,
          total: value('totalBuyins') ? number('totalBuyins') : undefined,
          openingBlinds: entryBlinds('openingBlinds', blinds[0], initial.blinds?.[0]),
          closingBlinds: entryBlinds('closingBlinds', cutoffLevel, originalCutoff),
          closingAfterBreak: Boolean(raw.closingAfterBreak),
        };
        const previousGuarantee = initial.guarantee || initial.prizeGuarantee || '';
        const guarantee = amount('guarantee',previousGuarantee);
        const pool = amount('pool',initial.pool);
        const timingChanged = date !== initial.date || lateEntry !== initial.lateEntry || String(closingLevel) !== String(initial.buyins?.closingLevel ?? '')
          || buyins.closingBlinds !== (initial.buyins?.closingBlinds ?? '') || buyins.closingAfterBreak !== Boolean(initial.buyins?.closingAfterBreak);
        const endChanged = endDate !== previousEnd.date || endTime !== previousEnd.time;
        const scheduleChanged = date !== initial.date || time !== initial.time || lateEntry !== initial.lateEntry;
        updated = {...updated, currency, date, time, lateEntry, endDate, endTime,
          pool: pool && /\bGTD\b/i.test(initial.pool) && !/\bGTD\b/i.test(pool) ? pool+' GTD' : pool, title: copy('title'),
          venue: venue('venue', 'name'), address: venue('address', 'address'), info: copy('info'), rules: copy('rules'), note: copy('note'),
          status: initial.status, preRegistration: initial.status === 'cancelled' ? initial.preRegistration : Boolean(raw.preRegistration), overlay: amount('overlay',initial.overlay),
          averageStack: value('averageStack'), totalChips: value('totalChips'), buyins, prizes, blinds};
        if (timingChanged) delete updated.lateEntryLabel;
        if (scheduleChanged || endChanged) delete updated.sourceStatus;
        if (buyins.cost !== initial.buyins?.cost) delete updated.buyinLabel;
        if (guarantee !== previousGuarantee) {
          updated.guarantee = guarantee ? guarantee+' GTD' : '';
          updated.prizeGuarantee = guarantee;
        } else if (initial.prizeGuarantee && money.parse(initial.prizeGuarantee).currency !== currency) {
          updated.prizeGuarantee = money.format(money.parse(initial.prizeGuarantee).amount,currency);
        }
        if (!blindRows.length && !firstError) firstError = form.querySelector('[data-editor="add-blind"]');
      }
      if (firstError) {
        showErrors(form, firstError);
        return null;
      }
      if (type !== 'club' && updated.cover !== initial.cover) delete updated.imageAlt;
      return RiverRichText.collect(form,updated);
    }

    function bind(form, dialog, initial, type) {
      form.addEventListener('input', () => form.querySelector('.editor-errors')?.remove());
      refreshAudience(form);
      bindDeadline(form, initial);
      if (type === 'club') bindClubSlides(form, dialog, initial);
      else bindCoverUpload(form, dialog);
      if (type === 'cash') updateSeatStepper(form);
      const keys = Object.fromEntries(['blind', 'prize', 'detail'].map((kind) => [kind, form.querySelectorAll(`[data-editor-${kind}]`).length]));
      form.addEventListener('click', (event) => {
        const shortcut = event.target.closest('[data-editor-jump]');
        if (shortcut) {
          const section = form.querySelector(`[data-editor-section="${shortcut.dataset.editorJump}"]`);
          if (section.matches('details')) section.open = true;
          const bar = shortcut.closest('.editor-section-links');
          section.style.scrollMarginBlockStart = getComputedStyle(bar).position === 'sticky' ? bar.offsetHeight + 'px' : '0px';
          section.querySelector('h3').focus({preventScroll: true});
          section.scrollIntoView({block: 'start'});
        }
        const step = event.target.closest('[data-editor-step]');
        if (step && !step.disabled && capability('operate', initial)) {
          const {seated, total} = form.elements;
          const proposed = Number(seated.value) + Number(step.dataset.editorStep);
          seated.value = Math.max(0, Math.min(Number(total.value), proposed));
          errorAt(form, 'seated');
          updateSeatStepper(form);
        }
        const remove = event.target.closest('[data-editor-remove]');
        if (remove && !remove.disabled) {
          const row = remove.closest('.editor-repeat-row');
          const neighbor = row.nextElementSibling || row.previousElementSibling;
          const focus = neighbor?.querySelector('input') || row.closest('.editor-section').querySelector('[data-editor^="add-"]');
          row.remove();
          form.querySelector('.editor-errors')?.remove();
          markSectionErrors(form);
          focus?.focus();
        }
        const add = event.target.closest('[data-editor^="add-"]');
        if (add && !add.disabled) {
          const kind = add.dataset.editor.slice(4);
          const list = form.querySelector(`[data-editor-rows="${kind}"]`);
          const last = list.lastElementChild?.querySelector('input[type="number"]');
          const next = (Number(last?.value) || 0) + 1;
          const defaults = {prize: {place: next, amount: ''}, blind: {level: next, sb: '', bb: '', ante: 0, minutes: 15}, detail: {}};
          const value = defaults[kind];
          list.insertAdjacentHTML('beforeend', rowFields(kind, value, keys[kind]++));
          if (kind === 'prize') syncUnits(form);
          form.querySelector(`[data-editor-repeat-error="${kind}"]`).hidden = true;
          list.lastElementChild?.querySelector('input')?.focus();
        }
      });
      form.addEventListener('beforeinput',event => {
        const field = event.target;
        if (!field.hasAttribute('data-money')) return;
        if (event.data && /\D/.test(event.data) && event.cancelable) {
          event.preventDefault();
          errorAt(form,field.name,numericError);
        }
      });
      form.addEventListener('input', ({target}) => {
        if (target.hasAttribute('data-money')) {
          if (/\D/.test(target.value)) {
            target.value = target.dataset.lastAmount ?? target.defaultValue;
            errorAt(form,target.name,numericError);
            return;
          }
          target.dataset.lastAmount = target.value;
        }
        if (target.name) errorAt(form, target.name);
        if (type === 'cash' && ['seated', 'total'].includes(target.name)) {
          const fieldName = form.elements.seated.disabled ? 'total' : 'seated';
          errorAt(form, fieldName, checkSeats(form));
          updateSeatStepper(form);
        }
      });
      form.addEventListener('change', ({target}) => {
        if (target.name === 'currency') syncUnits(form);
        if (target.name === 'audience') refreshAudience(form);
        if (type === 'player' && ['table', 'seat'].includes(target.name)) {
          if (target.name === 'table') {
            const seats = seatOptions(initial, target.value);
            const current = form.elements.seat.value;
            const free = seats.some(([number,, blocked]) => String(number) === current && !blocked);
            optionsAt(form.elements.seat, seats, free ? current : '');
          }
          errorAt(form, 'seat', collision(form, initial));
        }

      });
    }


    function permitsCashUpdate(previous, record, mode) {
      if (!Number.isInteger(record.seated) || record.seated < 0 || !Number.isInteger(record.total) ||
          record.total < 1 || record.seated > record.total || !['scheduled','open','closed'].includes(record.status)) return false;
      if (!previous) return capability('operate', record) || (record.seated === 0 && record.status === 'scheduled');
      const canOperate = capability('operate', previous) && capability('operate', record);
      if (!canOperate && (record.seated !== previous.seated || record.status !== previous.status)) return false;
      if (!cashQuick(mode)) return true;
      const allowed = mode === 'operate' ? ['seated','status','sourceStatus'] : ['seated'];
      if (mode === 'seats' && capability('configure', previous)) allowed.push('total');
      return Object.keys({...previous,...record}).every((key) => allowed.includes(key) || Object.is(previous[key], record[key]));
    }

    async function persist(type, record, actions, {create = false, mode = '', expected, termsApproved = false} = {}) {
      if (!canUseMode(type, record, mode)) return false;
      if (type === 'cash' && create && cashQuick(mode)) return false;
      if (type === 'club' && create) return false;
      if (type !== 'club' && !app.data.clubs.some(club => club.id === record.clubId)) return false;
      const key = records[type];
      const current = app.data[key];
      const logs = app.data.logs.slice();
      const index = current.findIndex((entry) => entry.id === record.id);
      const previous = current[index];
      if ((index < 0) !== create || (expected && previous !== expected)) return false;
      if (historicalRecord(type, previous)) {
        app.toast(historicalNotice);
        return false;
      }
      if (previous && !canWrite(type, previous, mode)) return false;
      if (type === 'cash' && !permitsCashUpdate(previous, record, mode)) return false;
      if (type === 'tournament' && previous) {
        if (record.status !== previous.status) return false;
        if ((liveTermsLocked(previous) || liveTermsLocked(record)) && changedTerms(previous, record)) return false;
        if (needsTermConfirmation(type, previous, record)) {
          if (!termsApproved) return false;
          actions = [...actions,'updateTerms'];
        }
      }
      app.data[key] = index < 0 ? [record, ...current] : current.map((entry, position) => position === index ? record : entry);
      try {
        const subject = record.title ?? record.name;
        for (const action of actions) app.log(action, record.clubId, subject);
        await app.save({type,record,created:index < 0});
      } catch (error) {
        app.data[key] = current;
        app.data.logs = logs;
        app.toast(l.saveError);
        return false;
      }
      return true;
    }

    function action(type, id, operation, edited) {
      if (!app.canEdit(type)) return;
      const current = app.data[records[type]]?.find((entry) => entry.id === id);
      if (!current) return;
      const record = edited ?? current;
      if (historicalRecord(type, current) || historicalRecord(type, record)) {
        app.toast(historicalNotice);
        return;
      }
      if (!canWrite(type, current) || !canWrite(type, record)) return;
      const currentEditor = document.querySelector('dialog[open] [data-river-editor]');
      const fromDrawer = currentEditor?.dataset.recordId === id;
      const itemName = app.l(record.title);
      let patch;
      let title;
      let description;
      let actionLabel;
      let result;
      if (operation === 'publish' && ['tournament','cash','content'].includes(type) && record.kind !== 'notification' && record.publication !== 'published') {
        title = t('確認發布', '确认发布', 'Confirm publication');
        description = t(`發布「${itemName}」後，玩家可在俱樂部頁看到這項內容。`, `发布“${itemName}”后，玩家可在俱乐部页面看到这项内容。`, `Publish “${itemName}” to make it visible on the club page.`);
        actionLabel = l.publish;
        result = t('已發布，玩家端列表已更新。', '已发布，玩家端列表已更新。', 'Published. The player listing is up to date.');
        patch = {publication: 'published'};
      } else if (operation === 'unpublish' && ['tournament','cash','content'].includes(type) && record.publication === 'published' && record.status !== 'cancelled') {
        title = t('確認下架', '确认下架', 'Confirm unpublishing');
        description = t(`下架「${itemName}」後，俱樂部的玩家端列表會移除此內容。`, `下架“${itemName}”后，俱乐部的玩家端列表会移除此内容。`, `Unpublish “${itemName}” to remove it from the player listing.`);
        actionLabel = l.unpublish;
        result = t('已下架。', '已下架。', 'Unpublished.');
        patch = {publication: type === 'content' ? 'unpublished' : 'draft'};
      } else if (operation === 'send' && record.kind === 'notification' && record.publication !== 'sent') {
        const session = record.audience === 'event' ? eventFor(record.eventId) : null;
        if (record.audience === 'event' && !canNotify(session,record.clubId)) {
          open(type, id);
          app.toast(t('原場次已無法使用，請重新選擇通知對象。', '原场次已无法使用，请重新选择通知对象。', 'The original session is unavailable. Choose a new audience.'));
          return;
        }
        const club = app.data.clubs.find((item) => item.id === record.clubId);
        const count = app.data.players.filter((player) => player.clubId === record.clubId && (!session || player.eventId === session.id)).length;
        const audience = session ? app.l(session.title) : app.l(club?.name);
        title = t('確認送出通知', '确认发送通知', 'Confirm notification');
        description = t(`「${itemName}」將送出給「${audience}」的 ${count} 位玩家。`, `“${itemName}”将发送给“${audience}”的 ${count} 位玩家。`, `Send “${itemName}” to ${count} ${count === 1 ? 'player' : 'players'} in ${audience}?`);
        actionLabel = l.send;
        result = deliveryMessage(count);
        patch = {publication: 'sent', sentCount: count, sentAt: new Date().toISOString()};
      } else {
        return;
      }
      const termsApproved = needsTermConfirmation(type, current, record);
      if (termsApproved) description += t(' 此操作也會儲存金額或賽制的變更。',
        ' 此操作也会保存金额或赛制的变更。', ' This also saves changes to amounts or tournament terms.');
      const confirmation = app.confirm({title, text: description, action: actionLabel, danger: operation === 'unpublish'}, async () => {
        if (!await persist(type, {...record, ...patch}, [operation], {expected: current, termsApproved})) return;
        if (fromDrawer || operation === 'send') open(type, id);
        app.toast(result);
      });
      if (operation === 'send') {
        confirmation.querySelector('.confirm-actions').insertAdjacentHTML('beforebegin',
          `<div class="editor-notification-body"><strong>${e(l.body)}</strong><p>${e(app.l(record.body))}</p></div>`);
      }
    }

    function readonlySummary(type, item) {
      const facts = pairs => `<dl class="editor-facts">${pairs.map(([caption, value]) =>
        `<div><dt>${e(caption)}</dt><dd>${e(value === '' || value == null ? '—' : value)}</dd></div>`).join('')}</dl>`;
      const table = (caption, labels, rows) => rows?.length ? section(caption,
        `<table class="editor-values"><thead><tr>${labels.map(name => `<th scope="col">${e(name)}</th>`).join('')}</tr></thead>
          <tbody>${rows.map(row => `<tr>${row.map(value => `<td>${e(value ?? '—')}</td>`).join('')}</tr>`).join('')}</tbody></table>`,
        '', {collapsible:true}) : '';
      const prose = (caption, key, collapsed = true) => {
        const text = app.l(item[key]);
        return text ? section(caption, RiverRichText.render(item, key, text)
          || `<p class="editor-prose">${e(text)}</p>`, '', {collapsible:collapsed}) : '';
      };
      if (type === 'player') {
        const event = eventFor(item.eventId);
        return facts([[l.player,item.name], ['ID',item.id], [l.session,app.l(event?.title)],
          [l.date, event ? `${event.date} ${event.time}` : ''], [l.table,item.table], [l.seat,item.seat]]);
      }
      if (type === 'content') {
        const target = item.audience === 'event' ? app.l(eventFor(item.eventId)?.title) : t('全部玩家','全部玩家','All players');
        return facts([[l.date, item.date], [l.category, app.categoryOptions().find(([id]) => id === item.category)?.[1]],
          [l.audience,target], [l.notification,deliveryMessage(item.sentCount ?? 0)]]) + prose(l.body,'body',false);
      }
      if (type === 'club') return facts([[l.name,app.l(item.name)], [l.region,app.l(item.region)], [l.address,app.l(item.address)], [l.phone,item.phone]]);
      const venue = facts([[l.venue,app.l(item.venue)], [l.address, app.l(item.address)]]);
      const entry = [t('預先登記','预先登记','Pre-registration'),item.publication === 'published' && app.registrationOpen(item)
        ? t('開放中','开放中','Open') : t('未開放','未开放','Closed')];
      if (type === 'cash') {
        return facts([[l.openingDate, `${item.date} ${item.time}`], entry, [l.blinds,item.blinds], [l.range,item.buyin],
          [l.seated,item.seated], [l.total,item.total]]) + venue + prose(l.note,'note');
      }
      const cutoff = cutoffFields(item);
      const end = app.endFields(item);
      const buyin = item.buyins || {};
      const formatted = value => {
        const {amount,currency} = money.parse(value,item.currency || 'HKD');
        return amount ? money.format(amount,currency) : value;
      };
      const schedule = facts([[l.startTime,`${item.date} ${item.time}`], [l.lateTime,`${cutoff.date} ${cutoff.time}`],
        [l.endTime,`${end.date} ${end.time}`], entry, [l.buyins,formatted(buyin.cost)], [l.pool,formatted(item.pool)], [l.chips,buyin.chips],
        [l.reentries,buyin.reentries]]);
      const extra = facts([[l.contribution,formatted(buyin.prizePool)], [l.fee,formatted(buyin.fee)], [l.openingBlinds,buyin.openingBlinds],
        [l.closingLevel,buyin.closingLevel], [l.closingBlinds,buyin.closingBlinds], [l.totalBuyins,buyin.total],
        [l.closingAfterBreak,buyin.closingAfterBreak ? t('是','是','Yes') : t('否','否','No')], [currencyLabel,item.currency],
        [l.guarantee,formatted(item.guarantee || item.prizeGuarantee)], [l.overlay,formatted(item.overlay)], [l.averageStack,item.averageStack], [l.totalChips,item.totalChips]]);
      return schedule + table(l.structure,[l.level,l.sb,l.bb,l.ante,l.minutes],item.blinds?.map(row =>
        [row.level,row.sb,row.bb,row.ante,row.minutes])) +
        table(l.prizes,[l.place,l.amount],item.prizes?.map(row => [row.place,formatted(row.amount)])) +
        section(t('費用與賽事數據','费用与赛事数据','Fees and statistics'),extra,'',{collapsible:true}) +
        section(l.venue, venue, '', {collapsible:true}) + prose(l.info,'info') + prose(l.rules,'rules') + prose(l.note,'note');
    }

    function open(type, id = '', mode = '') {
      if (!app.canEdit(type) || (type === 'club' && id !== RiverData.clubId)) return;
      const source = app.data[records[type]]?.find((entry) => entry.id === id);
      if (id && !source) return;
      if (type === 'cash' && !source && cashQuick(mode)) return;
      const historical = historicalRecord(type, source);
      const duplicating = ['tournament','cash'].includes(type) && mode === 'duplicate';
      if (duplicating && (!source || !canWrite(type, source, mode))) return;
      const working = duplicating ? (type === 'cash' ? duplicateCash(app,source) : duplicateTournament(app,source))
        : source ?? template(app,type,mode);
      const readonly = !canWrite(type, working, mode);
      if ((!source || duplicating) && readonly) return;
      const initial = readonly ? source : working;
      if (!initial) return;
      const name = type === 'content' ? contentType(initial.kind === 'notification') : l[type];
      const itemName = app.l(initial.title ?? initial.name);
      const newRecord = !initial.id;
      const headings = {
        tournament: () => tournamentFields(initial),
        cash: () => cashFields(initial, mode),
        club: () => clubFields(initial),
        player: () => playerFields(initial),
        content: () => contentFields(initial),
      };
      if (!headings[type]) return;

      let heading = newRecord ? t(`新增${name}`, `新增${name}`, `New ${name.toLowerCase()}`) : t(`編輯${name}`, `编辑${name}`, `Edit ${name.toLowerCase()}`);
      if (duplicating) heading = type === 'cash' ? t('複製現金桌場次','复制现金桌场次','Duplicate cash session')
        : t('複製賽事', '复制赛事', 'Duplicate tournament');
      if (type === 'club' && !app.can('manage',initial.id)) heading = app.status('editClubSlides');
      if (mode === 'seats') heading = t('更新座位', '更新座位', 'Update seats');
      if (mode === 'operate') heading = t('現金桌營運', '现金桌运营', 'Cash table operations');
      if (type === 'player') heading = initial.status === 'checkedIn' ? l.changeSeat : l.checkIn;
      if (initial.publication === 'sent') heading = t('通知送出結果', '通知发送结果', 'Notification result');
      if (historical) heading = type === 'player' ? t('報到紀錄', '签到记录', 'Check-in record')
        : app.eventStatus(source) === 'cancelled' ? t('已取消賽事詳情', '已取消赛事详情', 'Cancelled tournament details')
          : t('歷史賽事詳情', '历史赛事详情', 'Tournament history details');
      else if (readonly && initial.publication !== 'sent') heading = t(`查看${name}`, `查看${name}`, `View ${name.toLowerCase()}`);
      const subtitle = [
        itemName,
        duplicating ? t(`原場次 ${source.date} ${source.time}`, `原场次 ${source.date} ${source.time}`, `Original session ${source.date} ${source.time}`) : '',
        !newRecord && !historical && ['tournament','cash'].includes(type) ? app.status(app.eventStatus(initial)) : '',
        !newRecord && initial.publication ? app.status(initial.publication) : '',
      ].filter(Boolean).join('  ·  ');
      const lifecycle = ['tournament','cash','content'].includes(type) && !cashQuick(mode);
      const lockTerms = type === 'tournament' && !readonly && liveTermsLocked(initial);
      const notice = historical ? historicalNotice
        : readonly && initial.publication !== 'sent' ? roleNotice
          : lockTerms ? liveNotice
            : type === 'cash' && !capability('operate', initial) ? cashConfigureNotice : '';
      if (readonly) {
        const dialog = app.drawer({
          title:heading, subtitle,
          body:`<div class="editor-form editor-summary">
            ${notice ? `<p class="editor-record-info editor-history-notice">${e(notice)}</p>` : ''}
            ${readonlySummary(type,initial)}</div>`,
          footer:button('close',l.close), wide:type === 'tournament',
        });
        dialog.querySelector('[data-editor="close"]').addEventListener('click',app.closeDrawer);
        return;
      }
      const saveLabel = type === 'player' && initial.status !== 'checkedIn' ? l.checkIn
        : lifecycle && (!initial.id || initial.publication === 'draft') ? l.draft : l.save;
      let actions = button('close', l.close);
      if (!newRecord && lifecycle && !(initial.status === 'cancelled' && initial.publication === 'published')) {
        if (initial.kind === 'notification') {
          if (initial.publication !== 'sent') actions += button('send', l.send, 'ghost', 'send');
        } else if (initial.publication === 'published') {
          actions += button('unpublish', l.unpublish);
        } else {
          actions += button('publish', l.publish, 'ghost');
        }
      }
      const requiredNotice = t('標有 * 的欄位必填。', '标有 * 的字段为必填项。', 'Fields marked * are required.');
      actions += `<button class="btn primary" type="submit" form="river-editor-form" data-editor-save>${e(saveLabel)}</button>`;
      const dialog = app.drawer({
        title: heading, subtitle,
        body: `<form id="river-editor-form" class="editor-form" data-river-editor data-record-id="${e(initial.id || '')}" data-editor-mode="${e(mode)}" novalidate>
          ${notice ? `<p class="editor-record-info editor-history-notice">${e(notice)}</p>` : ''}
          ${type === 'player' || type === 'club' && !app.can('manage',initial.id) ? '' : `<p class="editor-help editor-required-note">${e(requiredNotice)}</p>`}
          ${headings[type]()}
        </form>`,
        footer: actions, wide: type === 'tournament',
      });
      const form = dialog.querySelector('[data-river-editor]');
      if (lockTerms) {
        for (const input of form.elements) {
          if (termField(input.name)) {
            input.disabled = true;
            input.closest('.editor-field')?.classList.add('editor-locked-field');
          }
        }
        for (const control of form.querySelectorAll('[data-editor-section="buyins"] button, [data-editor-section="blinds"] button, [data-editor-section="prizes"] button')) {
          control.disabled = true;
        }
      }
      RiverRichText.bind(form,initial,app);
      syncUnits(form);
      bind(form, dialog, initial, type);
      const snapshot = () => new URLSearchParams(new FormData(form)).toString();
      const baseline = snapshot();
      const termsOf = (serialized) => JSON.stringify([...new URLSearchParams(serialized)].filter(([name]) => termField(name)));
      const originalTerms = type === 'tournament' ? termsOf(baseline) : '';
      function readEdits(current) {
        const record = formValues(form, type, current, mode);
        if (record && type === 'tournament' && !newRecord && termsOf(snapshot()) === originalTerms) preserveTerms(record, current);
        return record;
      }
      for (const control of dialog.querySelectorAll('.drawer-footer [data-editor]')) {
        const operation = control.dataset.editor;
        control.addEventListener('click', () => {
          if (operation === 'close') {
            app.closeDrawer();
            return;
          }
          const current = currentForEdit();
          if (!current) return;
          const dirty = snapshot() !== baseline || newRecord;
          const edited = dirty ? readEdits(current) : undefined;
          if (dirty && !edited) return;
          action(type, initial.id, operation, edited);
        });
      }
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        saveForm();
      });

      function currentForEdit() {
        if (!source) return canWrite(type, initial, mode) ? initial : null;
        const current = app.data[records[type]].find(item => item.id === source.id);
        if (!current || !canWrite(type, current, mode)) {
          if (current) open(type,source.id,'view');
          return null;
        }
        return duplicating && current ? initial : current;
      }

      async function saveForm() {
        if (form.dataset.uploading || form.dataset.saving) return false;
        const current = currentForEdit();
        if (!current) return false;
        const updated = readEdits(current);
        if (!updated) return false;
        const logs = [];
        const playerChange = type === 'player' && (String(updated.table) !== String(initial.table) || String(updated.seat) !== String(initial.seat));
        if (type === 'player' && initial.status !== 'checkedIn') logs.push('checkIn');
        if (playerChange || (type === 'cash' && !newRecord && (updated.seated !== initial.seated || updated.total !== initial.total))) logs.push('seat');
        const expected = newRecord ? undefined : current;
        async function write(termsApproved = false) {
          if (!form.isConnected || !dialog.open || form.dataset.saving) return false;
          form.dataset.saving = 'true';
          const saved = await persist(type, updated, logs, {create: newRecord, mode, expected, termsApproved});
          delete form.dataset.saving;
          if (!saved || !form.isConnected || !dialog.open) return false;
          if (type === 'player') {
            app.closeDrawer();
          } else {
            open(type, updated.id, cashQuick(mode) ? mode : '');
          }
          let status = lifecycle && updated.publication === 'draft' ? l.draftSaved : l.saved;
          if (logs.includes('checkIn')) status = t('報到已確認。', '签到已确认。', 'Player checked in.');
          else if (logs.includes('seat')) status = t('座位已更新。', '座位已更新。', 'Seats updated.');
          app.toast(status);
          return true;
        }
        if (!newRecord && needsTermConfirmation(type, current, updated)) {
          app.confirm({
            title:t('確認更改賽事金額或賽制', '确认更改赛事金额或赛制', 'Confirm tournament terms changes'),
            text:t('你已修改賽事時間、金額或賽制。請在儲存前確認變更。', '你已修改赛事时间、金额或赛制。请在保存前确认变更。', 'You changed the tournament timing, amounts, or terms. Review these changes before saving.'),
            action:t('確認儲存', '确认保存', 'Confirm save'),
          }, () => write(true));
          return false;
        }
        return write();
      }
    }
    return {open, action};
  }

  window.RiverEditors = {
    validSlide,
    open(app, type, id, mode) {
      editor(app).open(type, id, mode);
    },
    action(app, type, id, operation) {
      editor(app).action(type, id, operation);
    },
  };
})();
