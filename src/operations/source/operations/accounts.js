(() => {
  'use strict';

  function defaults(roles) {
    return Object.entries(roles).map(([role,{name,account,initials}]) => ({
      id:role,account,initials,role,enabled:true,
      name:{'zh-Hant':name[0],'zh-Hans':name[1],en:name[2]}
    }));
  }
  const validRole = role => ['manager','staff','editor'].includes(role);
  const canManage = actor => actor?.enabled && actor.role === 'manager';
  const available = user => user?.enabled && validRole(user.role);

  // Preserve only a legacy operator's actual studio grant, never another venue's role.
  function studioAccount(entry) {
    const {clubIds = [], clubRoles, ...user} = entry;
    if (!clubIds.includes('*')) {
      if (!clubIds.includes(RiverData.clubId)) return null;
      user.role = clubRoles?.[RiverData.clubId] ?? entry.role;
    }
    return validRole(user.role) ? user : null;
  }
  function initials(name) {
    const parts = name.trim().split(/\s+/u);
    return (parts.length > 1 ? parts[0][0] + parts.at(-1)[0] : Array.from(parts[0]).slice(0,2).join('')).toUpperCase();
  }

  async function credential(password,salt = crypto.getRandomValues(new Uint8Array(16))) {
    const key = await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
    const bits = await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:120000},key,256);
    return {salt:[...salt],hash:btoa(String.fromCharCode(...new Uint8Array(bits)))};
  }
  async function verify(user,password,defaultPassword) {
    if (!user) return false;
    if (!user.credential) return ['manager','staff','editor'].includes(user.id) && password === defaultPassword;
    const result = await credential(password,new Uint8Array(user.credential.salt));
    return user.credential.hash === result.hash;
  }

  function open(app,actor,user,roles,exists,commit) {
    if (!canManage(actor,user)) return;
    const {t,l,esc:e,status:s,icon} = app;
    const self = user?.id === actor.id;
    const allowedRoles = Object.keys(roles).filter(validRole);
    const locked = self ? ' disabled' : '';
    const mark = '<span class="required-mark" aria-hidden="true">*</span>';
    const error = key => `<small class="field-error" id="account-err-${key}" aria-live="polite" hidden></small>`;
    const input = (name,title,value,extra = '') => `<div class="field editor-field">
      <label for="account-${name}">${e(title)}${mark}</label>
      <input id="account-${name}" name="${name}" value="${e(value)}" required aria-describedby="account-err-${name}" ${extra}>
      ${error(name)}</div>`;
    const roleOptions = allowedRoles.map(key =>
      `<option value="${e(key)}"${key === (user?.role || 'staff') ? ' selected' : ''}>${e(s(key))}</option>`
    ).join('');
    const passwordHelp = user ? t('留空則保留原密碼','留空则保留原密码','Leave blank to keep the current password')
      : t('至少 6 個字元','至少 6 个字符','At least 6 characters');
    const body = `<form id="account-form" class="editor-form" novalidate autocomplete="off">
      <div class="editor-errors" tabindex="-1" role="alert" hidden></div>
      <section class="editor-section form-grid">
        <h3 class="form-wide">${icon('user')}${t('帳號資料','账号信息','Account details')}</h3>
        ${input('name',s('displayName'),l(user?.name),'maxlength="48"')}
        ${input('account',s('username'),user?.account,'maxlength="64" autocapitalize="none" spellcheck="false"')}
        <div class="field editor-field form-wide">
          <label for="account-password">${user ? t('新密碼','新密码','New password') : s('password')}${user ? '' : mark}</label>
          <div class="account-password"><input type="password" name="password" id="account-password" autocomplete="new-password"
            maxlength="128" aria-describedby="account-password-help account-err-password"${user ? '' : ' required'}>
            <button type="button" class="icon-btn" data-reveal aria-pressed="false" aria-label="${t('顯示密碼','显示密码','Show password')}">${icon('eye')}</button></div>
          <p class="editor-help" id="account-password-help">${e(passwordHelp)}</p>
          ${error('password')}
        </div>
        <div class="field editor-field form-wide">
          <label for="account-role">${s('roleLabel')}${mark}</label>
          <select id="account-role" name="role" aria-describedby="account-err-role" required${locked}>${roleOptions}</select>
          ${error('role')}
          ${self ? `<p class="editor-help">${t('無法變更自己的角色。','无法更改自己的角色。','You cannot change your own role.')}</p>` : ''}
        </div>
        <details class="form-wide editor-disclosure account-permissions">
          <summary>${t('查看角色權限','查看角色权限','View role permissions')}${icon('down')}</summary>
          <div class="permission-summary" aria-live="polite"></div>
        </details>
      </section>
    </form>`;
    const drawer = app.drawer({title:s(user ? 'editAccount' : 'newAccount'),body,
      footer:`<button type="button" class="btn ghost" data-dismiss>${t('取消','取消','Cancel')}</button>
        <button class="btn primary" type="submit" form="account-form">${icon('save')}${user ? t('儲存變更','保存更改','Save changes') : t('建立帳號','创建账号','Create account')}</button>`});
    const form = drawer.querySelector('#account-form');
    const save = drawer.querySelector('button[form=account-form]');
    const {account,name,password,role:roleSelect} = form.elements;
    const reveal = form.querySelector('[data-reveal]');
    const summary = form.querySelector('.editor-errors');
    const fields = {name,account,password,role:roleSelect};
    function summarizeErrors() {
      const invalid = Object.values(fields).filter(field => field.getAttribute('aria-invalid') === 'true');
      summary.hidden = !invalid.length;
      summary.replaceChildren();
      if (!invalid.length) return;
      const title = document.createElement('strong');
      title.textContent = t('請修正以下欄位','请修正以下字段','Check the following fields');
      summary.append(title);
      for (const field of invalid) {
        const link = document.createElement('button');
        link.type = 'button';
        link.textContent = field.labels[0].firstChild.textContent;
        link.addEventListener('click',() => field.focus());
        summary.append(link);
      }
    }
    const permissionLines = {
      manager: [
        t('管理俱樂部設定、帳號與權限，查看操作紀錄。','管理俱乐部设置、账号与权限，查看操作记录。','Manage club settings, accounts and permissions, and view activity logs.'),
        t('管理賽事、現金桌、報到、籌碼訂單、新聞與通知，查看館內庫存和轉移紀錄。','管理赛事、现金桌、签到、筹码订单、新闻与通知，查看馆内库存和转移记录。','Manage tournaments, cash tables, check-in, chip orders, news, and notifications. View chip inventory and transfers.'),
      ],
      staff: [
        t('查看賽事與歷史，調整排定、進行或結束狀態，開關現金桌與更新入座。','查看赛事与历史，调整排定、进行或结束状态，开关现金桌与更新入座。','View tournaments and history, change tournament operating status, and open, close, or update cash table occupancy.'),
        t('辦理報到和換座、收款與發放籌碼、取消未付款訂單。','办理签到和换座、收款与发放筹码、取消未付款订单。','Check players in, change seats, collect payment, issue chips, and cancel unpaid orders.'),
      ],
      editor: [
        t('新增、複製及編輯賽事，設定買入、獎池與盲注，並發布或下架。','新增、复制及编辑赛事，设置买入、奖池与盲注，并发布或下架。','Create, duplicate, and edit tournaments, set buy-ins, prizes, and blinds, and publish or unpublish.'),
        t('編輯封面投影片與連結、設定現金桌、管理新聞與通知。','编辑封面幻灯片与链接、设置现金桌、管理新闻与通知。','Edit cover slides and links, configure cash tables, and manage news and notifications.'),
      ],
    };
    drawer.querySelector('[data-dismiss]').addEventListener('click',app.closeDrawer);
    reveal.addEventListener('click',() => {
      const visible = password.type === 'password';
      password.type = visible ? 'text' : 'password';
      reveal.setAttribute('aria-pressed',String(visible));
      reveal.setAttribute('aria-label',visible ? t('隱藏密碼','隐藏密码','Hide password') : t('顯示密碼','显示密码','Show password'));
    });
    function permissions() {
      const lines = permissionLines[roleSelect.value] ?? [];
      form.querySelector('.permission-summary').innerHTML =
        '<ul>'+lines.map(line => '<li>'+e(line)+'</li>').join('')+'</ul>';
    }
    permissions();
    function validate(key) {
      let message = '';
      const login = account.value.trim().toLowerCase();
      if (key === 'name' && !name.value.trim()) message = t('請輸入姓名。','请输入姓名。','Enter a name.');
      if (key === 'account') {
        if (!login || /\s/.test(login)) message = t('請輸入不含空格的登入帳號。','请输入不含空格的登录账号。','Enter a username without spaces.');
        else if (exists(login,user?.id)) message = t('此登入帳號已存在。','此登录账号已存在。','This username is already in use.');
      }
      if (key === 'password' && (!user || password.value) && password.value.trim().length < 6)
        message = t('密碼至少需要 6 個字元。','密码至少需要 6 个字符。','Enter at least 6 characters.');
      if (key === 'role' && !self && !allowedRoles.includes(roleSelect.value))
        message = t('請選擇角色。','请选择角色。','Choose a role.');
      if (key === 'password') {
        if (!user && !password.value) message = t('請輸入密碼。','请输入密码。','Enter a password.');
        form.querySelector('#account-password-help').hidden = Boolean(message);
      }
      const hint = form.querySelector('#account-err-'+key);
      hint.textContent = message;
      hint.hidden = !message;
      const changed = (fields[key].getAttribute('aria-invalid') === 'true') !== Boolean(message);
      fields[key].setAttribute('aria-invalid',String(Boolean(message)));
      if (changed && !summary.hidden) summarizeErrors();
      return !message;
    }
    roleSelect.addEventListener('change',() => {
      form.querySelector('.account-permissions').open = true;
      validate('role');
      permissions();
    });
    form.addEventListener('focusout',({target}) => {
      if ([account,name,password].includes(target)) validate(target.name);
    });
    form.addEventListener('input',({target}) => {
      if ([account,name,password].includes(target) && target.getAttribute('aria-invalid') === 'true') validate(target.name);
    });
    form.addEventListener('submit',async event => {
      event.preventDefault();
      if (save.disabled || !canManage(actor,user)) return;
      const invalid = Object.keys(fields).filter(key => !validate(key));
      if (invalid.length) {
        if (invalid.length > 1) {
          summarizeErrors();
          summary.focus();
        } else {
          summary.hidden = true;
          fields[invalid[0]].focus();
        }
        return;
      }
      const display = name.value.trim();
      const sameDisplay = user && display === l(user.name);
      const record = {...user,id:user?.id || app.uid(),account:account.value.trim().toLowerCase(),
        name:sameDisplay ? user.name : display,initials:sameDisplay ? user.initials : initials(display),enabled:user?.enabled ?? true};
      record.role = self ? user.role : roleSelect.value;
      const savedLabel = [...save.childNodes];
      save.disabled = true;
      save.setAttribute('aria-busy','true');
      save.textContent = t('儲存中…','保存中…','Saving…');
      try {
        if (password.value) record.credential = await credential(password.value);
        if (!form.isConnected || !drawer.open) return;
        if (!await commit(record)) {
          app.toast(t('未能儲存帳號，請重新確認資料。','未能保存账号，请重新确认信息。','Unable to save the account. Check the details.'));
          return;
        }
        app.closeDrawer();
        app.toast(t(user ? '已更新帳號 ' : '已建立帳號 ',user ? '已更新账号 ' : '已创建账号 ',user ? 'Account updated · ' : 'Account created · ')+record.account);
      } catch {
        app.toast(t('無法儲存帳號，請使用支援安全連線的瀏覽器再試。','无法保存账号，请使用支持安全连接的浏览器重试。','Could not save the account. Try again in a browser with a secure connection.'));
      } finally {
        save.replaceChildren(...savedLabel);
        save.removeAttribute('aria-busy');
        save.disabled = false;
      }
    });
  }

  window.RiverAccounts = {defaults,studioAccount,canManage,available,verify,open};
})();
