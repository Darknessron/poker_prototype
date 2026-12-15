(() => {
  'use strict';

  const labels = {
    toolbar: ['文字格式','文字格式','Text formatting'],
    bold: ['粗體','粗体','Bold'], italic: ['斜體','斜体','Italic'], underline: ['底線','下划线','Underline'],
    heading: ['小標題','小标题','Heading'],
    insertUnorderedList: ['項目符號清單','项目符号列表','Bulleted list'],
    insertOrderedList: ['編號清單','编号列表','Numbered list'],
    createLink: ['插入或編輯連結','插入或编辑链接','Insert or edit link'],
    removeFormat: ['清除格式','清除格式','Clear formatting'],
    undo: ['復原','撤销','Undo'], redo: ['重做','重做','Redo'],
    url: ['連結網址','链接网址','Link URL'], apply: ['套用','应用','Apply'],
    unlink: ['移除連結','移除链接','Remove link'], cancel: ['取消','取消','Cancel'],
    invalid: ['請輸入完整的 HTTP 或 HTTPS 網址。','请输入完整的 HTTP 或 HTTPS 网址。','Enter a full HTTP or HTTPS URL.'],
    placeholder: ['輸入內容…','输入内容…','Write here…'],
  };
  const paths = {
    bold:'M6 4h7a4 4 0 0 1 0 8H6zm0 8h8a4 4 0 0 1 0 8H6z',
    italic:'M11 4h8M5 20h8M15 4 9 20',
    underline:'M5 4v6a7 7 0 0 0 14 0V4M4 21h16',
    heading:'M4 5v14M15 5v14M4 12h11M19 14l2-1v6',
    insertUnorderedList:'M9 6h12M9 12h12M9 18h12M3 6h.9M3 12h.9M3 18h.9',
    insertOrderedList:'M10 6h11M10 12h11M10 18h11M3 5l2-1v5m-2 0h4M3 15a2 2 0 1 1 4 0c0 1-4 4-4 4h4',
    createLink:'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7',
    removeFormat:'M4 6V4h16v2M12 4 8 20M5 20h6M15 14l6 6m0-6-6 6',
    undo:'M9 5 4 10l5 5M4 10h10a6 6 0 0 1 6 6v3',
    redo:'M15 5l5 5-5 5m5-5H10a6 6 0 0 0-6 6v3',
  };
  const groups = [['heading','bold','italic','underline'],['insertUnorderedList','insertOrderedList'],['createLink','removeFormat'],['undo','redo']];
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safeUrl = href => {
    if (!/^https?:\/\/[^/]/i.test(href) || /[\s\\\u0000-\u001f\u007f]/.test(href)) return false;
    try {
      const url = new URL(href);
      return Boolean(url.hostname && !url.username && !url.password);
    } catch { return false; }
  };
  const plain = value => escape(value).replace(/\r?\n/g,'<br>');
  const aliases = {B:'strong', STRONG:'strong', I:'em', EM:'em', U:'u', A:'a', BR:'br',
    P:'p', DIV:'div', H1:'h3', H2:'h3', H3:'h3', H4:'h3', UL:'ul', OL:'ol', LI:'li'};
  const blocks = new Set(['p','div','h3','ul','ol','li']);
  const omit = new Set(['SCRIPT','STYLE','IFRAME','OBJECT','EMBED','TEMPLATE','SVG','MATH','NOSCRIPT','FORM','BUTTON','TEXTAREA','SELECT']);

  // Rebuild only supported markup. Never insert clipboard or stored HTML directly.
  function serialize(root, encode = escape) {
    function children(parent, depth) {
      let text = '', html = '', lastBlock = false;
      for (const child of parent.childNodes) {
        if (child.nodeType === Node.TEXT_NODE) {
          const value = child.data.replace(/\u00a0/g,' ').replace(/[\u200b\ufeff]/g,'');
          if (!value) continue;
          if (lastBlock && text) text += '\n';
          lastBlock = false;
          html += encode(value);
          text += value;
          continue;
        }
        if (child.nodeType !== Node.ELEMENT_NODE || omit.has(child.tagName) || depth > 32) continue;
        const tag = aliases[child.tagName];
        if (tag === 'br') {
          html += '<br>';
          if (parent.childNodes.length !== 1) text += '\n';
          lastBlock = false;
          continue;
        }
        const part = children(child, depth + 1);
        if (!part.html && !blocks.has(tag)) continue;
        if ((blocks.has(tag) || lastBlock) && html) text += '\n';
        lastBlock = blocks.has(tag);
        text += part.text;
        let inner = part.html;
        if (tag === 'a') {
          const url = (child.getAttribute('href') || '').trim();
          if (safeUrl(url)) inner = '<a href="'+escape(url)+'" target="_blank" rel="noopener noreferrer">'+inner+'</a>';
        } else if (tag) {
          inner = '<'+tag+'>'+inner+'</'+tag+'>';
        } else if (child.tagName === 'SPAN') {
          const style = child.style;
          if (style.fontWeight === 'bold' || Number(style.fontWeight) >= 600) inner = '<strong>'+inner+'</strong>';
          if (style.fontStyle === 'italic') inner = '<em>'+inner+'</em>';
          if (style.textDecorationLine.includes('underline')) inner = '<u>'+inner+'</u>';
        }
        html += inner;
      }
      return {text, html};
    }
    const result = children(root,0);
    result.text = result.text.trim();
    if (!result.text) result.html = '';
    return result;
  }

  function parse(source, encode) {
    const template = document.createElement('template');
    template.innerHTML = source;
    return serialize(template.content, encode);
  }

  function render(record, name, text, encode = escape) {
    const html = record.richText?.[name];
    if (typeof html !== 'string' || !html) return '';
    const result = parse(html, encode);
    // Legacy translations may contain different text from the edited language.
    if (!result.html || result.text !== String(text).trim()) return '';
    return '<div class="rich-copy">'+result.html+'</div>';
  }

  function field(app, name, caption, value, {required, disabled, wide, placeholder, help, limit, prefix = ''} = {}) {
    const e = app.esc;
    const id = prefix+name;
    const error = prefix+'error-'+name;
    const hint = placeholder || app.t(...labels.placeholder);
    return `<div class="field editor-field rich-field${wide ? ' form-wide' : ''}" data-field="${name}" data-rich-field="${name}">
      <span class="field-label" id="rich-label-${id}">${e(caption)}${required ? ' <span class="required-mark">*</span>' : ''}</span>
      <input type="hidden" id="${id}" name="${name}" value="${e(value)}" ${required ? 'required' : ''} ${disabled ? 'disabled' : ''}>
      <div class="rich-box">
        <div role="textbox" aria-multiline="true" aria-labelledby="rich-label-${id}" aria-describedby="${error}"
          aria-required="${Boolean(required)}" aria-placeholder="${e(hint)}" data-rich-editor class="rich-area rich-copy" dir="auto"></div>
        ${limit ? `<small class="rich-count" data-rich-limit="${limit}"></small>` : ''}
      </div>
      ${help ? `<small class="editor-help">${e(help)}</small>` : ''}
      <small class="field-error editor-error" id="${error}" aria-live="polite" hidden></small>
    </div>`;
  }

  function toolbar(t, name) {
    const controls = groups.map(group => '<span class="rich-group">'+group.map(command =>
      `<button type="button" data-rich-command="${command}" tabindex="${command === 'heading' ? '0' : '-1'}" aria-label="${t(command)}" title="${t(command)}">
        <svg viewBox="0 0 24 24" aria-hidden="true" class="ico" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[command]}"/></svg>
      </button>`).join('')+'</span>').join('');
    return `<div class="rich-tools" role="toolbar" aria-label="${t('toolbar')}">${controls}</div>
      <div class="rich-link" hidden>
        <label for="rich-url-${name}">${t('url')}</label>
        <input type="url" id="rich-url-${name}" data-rich-url aria-describedby="rich-url-error-${name}" autocomplete="off" placeholder="https://">
        <button type="button" data-rich-apply>${t('apply')}</button>
        <button type="button" data-rich-unlink>${t('unlink')}</button>
        <button type="button" data-rich-cancel>${t('cancel')}</button>
        <small class="field-error" id="rich-url-error-${name}" role="alert" hidden>${t('invalid')}</small>
      </div>`;
  }

  function bind(form, record, app) {
    const t = key => app.t(...labels[key]);
    for (const field of form.querySelectorAll('[data-rich-field]')) {
      const name = field.dataset.richField;
      const control = form.elements[name];
      const area = field.querySelector('[data-rich-editor]');
      const count = field.querySelector('[data-rich-limit]');
      const saved = record?.richText?.[name];
      const rich = saved && typeof saved === 'string' && parse(saved);
      const valid = rich && rich.text === control.value.trim();
      area.innerHTML = valid ? rich.html : plain(control.value);
      area.dataset.empty = String(!control.value.trim());
      if (control.matches(':disabled')) {
        area.setAttribute('aria-readonly','true');
        area.tabIndex = 0;
        field.classList.add('rich-readonly');
        continue;
      }
      area.contentEditable = 'true';
      const meta = document.createElement('input');
      meta.type = 'hidden';
      meta.name = 'rich:'+name;
      meta.value = valid ? rich.html : '';
      field.append(meta);
      area.insertAdjacentHTML('beforebegin',toolbar(t,name));
      const tools = field.querySelector('.rich-tools');
      const buttons = [...tools.querySelectorAll('button')];
      const panel = field.querySelector('.rich-link');
      const url = panel.querySelector('[data-rich-url]');
      const invalid = panel.querySelector('.field-error');
      const linkButton = tools.querySelector('[data-rich-command="createLink"]');
      linkButton.setAttribute('aria-expanded','false');
      const selection = () => window.getSelection();
      let range = null;

      function remember() {
        const sel = selection();
        if (sel?.rangeCount && area.contains(sel.anchorNode) && area.contains(sel.focusNode)) {
          range = sel.getRangeAt(0).cloneRange();
        }
      }
      function restore() {
        const savedRange = range?.cloneRange();
        area.focus({preventScroll:true});
        if (!savedRange || !area.contains(savedRange.commonAncestorContainer)) return;
        const sel = selection();
        sel.removeAllRanges();
        sel.addRange(savedRange);
        range = savedRange;
      }
      function activeLink() {
        const node = range?.startContainer;
        const link = (node?.nodeType === 1 ? node : node?.parentElement)?.closest('a');
        return link && area.contains(link) ? link : null;
      }
      function indicators() {
        remember();
        for (const button of buttons) {
          const command = button.dataset.richCommand;
          if (['undo','redo','removeFormat'].includes(command)) continue;
          const active = command === 'heading' ? document.queryCommandValue('formatBlock') === 'h3' :
            command === 'createLink' ? Boolean(activeLink()) : document.queryCommandState(command);
          button.setAttribute('aria-pressed',String(Boolean(active)));
        }
      }
      function updateCount() {
        if (!count) return;
        const max = Number(count.dataset.richLimit);
        const length = control.value.length;
        const message = length > max ? app.t(`最多可輸入 ${max} 個字。`,`最多可输入 ${max} 个字。`,`Use up to ${max} characters.`) : '';
        count.textContent = length + ' / ' + max;
        const error = field.querySelector('.editor-error');
        error.hidden = !message;
        error.textContent = message;
        area.setAttribute('aria-invalid',String(Boolean(message)));
      }
      function sync() {
        const value = serialize(area);
        control.value = value.text;
        meta.value = value.html;
        area.dataset.empty = String(!value.text);
        control.dispatchEvent(new Event('input',{bubbles:true}));
        updateCount();
        indicators();
      }

      // Use native editing transactions for keyboard shortcuts, IME and browser undo/redo.
      function exec(command, value = null) {
        document.execCommand(command, false, value);
      }
      function closeLink() {
        panel.hidden = true;
        linkButton.setAttribute('aria-expanded','false');
        invalid.hidden = true;
        url.removeAttribute('aria-invalid');
        restore();
      }
      function showLink() {
        if (!panel.hidden) return closeLink();
        remember();
        restore();
        remember();
        const link = activeLink();
        if (link) range.selectNodeContents(link);
        url.value = link?.getAttribute('href') || '';
        panel.querySelector('[data-rich-unlink]').hidden = !link;
        panel.hidden = false;
        linkButton.setAttribute('aria-expanded','true');
        url.focus();
        url.select();
      }
      function applyLink() {
        const href = url.value.trim();
        if (!safeUrl(href)) {
          url.setAttribute('aria-invalid','true');
          invalid.hidden = false;
          url.focus();
          return;
        }
        const link = activeLink();
        closeLink();
        if (link || !selection().isCollapsed) exec('createLink', href);
        else exec('insertHTML', '<a href="'+escape(href)+'">'+escape(href)+'</a>');
        sync();
      }
      function run(command) {
        if (command === 'createLink') return showLink();
        if (!panel.hidden) closeLink();
        else restore();
        if (command === 'heading') {
          exec('formatBlock', document.queryCommandValue('formatBlock') === 'h3' ? 'p' : 'h3');
        } else if (command === 'removeFormat') {
          exec('unlink');
          exec('removeFormat');
          if (document.queryCommandValue('formatBlock') === 'h3') exec('formatBlock','p');
          for (const list of ['insertOrderedList','insertUnorderedList']) {
            if (document.queryCommandState(list)) exec(list);
          }
        } else exec(command);
        sync();
      }
      field.querySelector('.field-label').addEventListener('click', () => area.focus());
      area.addEventListener('focus',indicators);
      area.addEventListener('blur',() => { if (panel.hidden) remember(); });
      area.addEventListener('keyup',indicators);
      area.addEventListener('pointerup',indicators);
      area.addEventListener('input',sync);
      area.addEventListener('click',event => { if (event.target.closest('a')) event.preventDefault(); });
      area.addEventListener('keydown',event => {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
          event.preventDefault();
          showLink();
        }
      });
      area.addEventListener('drop',event => event.preventDefault());
      area.addEventListener('paste',event => {
        event.preventDefault();
        const data = event.clipboardData;
        if (!data) return;
        const html = data.getData('text/html');
        if (html) exec('insertHTML',parse(html).html);
        else exec('insertText',data.getData('text/plain'));
      });
      tools.addEventListener('mousedown',event => {
        if (event.target.closest('button')) { remember(); event.preventDefault(); }
      });
      tools.addEventListener('click',event => {
        const button = event.target.closest('[data-rich-command]');
        if (button) run(button.dataset.richCommand);
      });
      tools.addEventListener('keydown',event => {
        const offset = {ArrowLeft:-1, ArrowRight:1, Home:0, End:0}[event.key];
        if (offset == null) return;
        event.preventDefault();
        const index = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length-1 :
          (buttons.indexOf(event.target) + offset + buttons.length) % buttons.length;
        buttons.forEach((btn,i) => {btn.tabIndex = i === index ? 0 : -1;});
        buttons[index].focus();
      });
      panel.addEventListener('click',event => {
        if (event.target.closest('[data-rich-apply]')) applyLink();
        if (event.target.closest('[data-rich-cancel]')) closeLink();
        if (event.target.closest('[data-rich-unlink]')) { closeLink(); exec('unlink'); sync(); }
      });
      panel.addEventListener('keydown',event => {
        if (event.key === 'Escape' || (event.key === 'Enter' && event.target === url)) {
          event.preventDefault();
          if (event.key === 'Escape') closeLink();
          else applyLink();
        }
      });
      url.addEventListener('input',() => { invalid.hidden = true; url.removeAttribute('aria-invalid'); });
      updateCount();
    }
  }

  function collect(form, record) {
    const richText = {...record.richText};
    for (const control of form.querySelectorAll('[name^="rich:"]')) {
      const key = control.name.slice(5);
      if (control.value) richText[key] = control.value;
      else delete richText[key];
    }
    if (Object.keys(richText).length) record.richText = richText;
    else delete record.richText;
    return record;
  }

  window.RiverRichText = {field, bind, collect, render};
})();
