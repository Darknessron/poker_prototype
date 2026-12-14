(() => {
  'use strict';

  function defaults(roles) {
    return Object.entries(roles).map(([role,{name,account,initials}]) => ({
      id:role,account,initials,role,enabled:true,clubIds:['*'],clubRoles:{},
      name:{'zh-Hant':name[0],'zh-Hans':name[1],en:name[2]}
    }));
  }
  const globalAccess = user => user?.clubIds.includes('*') === true;
  const includes = (user,id) => globalAccess(user) || user?.clubIds.includes(id) === true;
  const validRole = role => ['manager','staff','editor'].includes(role);
  const globalManager = user => globalAccess(user) && user.role === 'manager';
  function roleAt(user,id) {
    if (!includes(user,id)) return null;
    // Existing accounts had one role for every checked club.
    const role = globalAccess(user) ? user.role : user.clubRoles?.[id] ?? user.role;
    return validRole(role) ? role : null;
  }
  function assignedRoles(user) {
    return [...new Set(user.clubIds.map(id => roleAt(user,id)))];
  }
  function canManage(actor,user) {
    if (!actor?.enabled) return false;
    if (globalManager(actor)) return true;
    if (!assignedRoles(actor).includes('manager')) return false;
    if (!user || user.id === actor.id) return true;
    return !globalAccess(user) && user.clubIds.length === 1 &&
      roleAt(actor,user.clubIds[0]) === 'manager' && !assignedRoles(user).includes('manager');
  }
  // Each local manager operates in one club. A uniform non-manager role can filter
  // all assigned clubs together without combining capabilities from different roles.
  function context(user,data,preferred) {
    if (!user || globalAccess(user)) return {scope:user,club:'',role:user?.role || null};
    const ids = user.clubIds.filter(id => data.clubs.some(club => club.id === id) && roleAt(user,id));
    const roles = new Set(ids.map(id => roleAt(user,id)));
    const separate = ids.length > 1 && (roles.size > 1 || roles.has('manager'));
    const active = ids.includes(preferred) ? preferred : ids[0];
    return {
      scope:{clubIds:separate ? [active] : ids},
      club:separate ? active : '',
      role:active ? roleAt(user,active) : null
    };
  }
  const available = (user,data) => user?.enabled && (globalAccess(user) || data.clubs.some(club => includes(user,club.id)));

  // A club picker only narrows this view. Clearing filters cannot change an account's grants.
  const keys = ['clubs','tournaments','cash','players','contents','orders','logs'];
  const owned = (user,key,row) => includes(user,key === 'clubs' ? row.id : row.clubId);
  function view(data,user) {
    if (globalAccess(user)) return data;
    const result = Object.fromEntries(keys.map(key => [key,data[key].filter(row => owned(user,key,row))]));
    // Account changes can span several clubs. Each branch sees only its own grants.
    result.logs = data.logs.flatMap(row => {
      if (!row.clubIds) return owned(user,'logs',row) ? [row] : [];
      const clubIds = row.clubIds.filter(id => includes(user,id));
      if (!clubIds.length) return [];
      return [{...row,clubId:clubIds[0],clubIds,
        accountRoles:row.accountRoles?.filter(grant => clubIds.includes(grant.id))}];
    });
    return result;
  }
  function merge(data,visible,user) {
    if (!user || visible === data) return;
    for (const key of keys) {
      if (key === 'logs') {
        // Append new entries without replacing the original multi-club audit records.
        const ids = new Set(data.logs.map(log => log.id));
        const added = visible.logs.filter(row => !ids.has(row.id) && owned(user,key,row));
        if (added.length) data.logs = [...added,...data.logs];
        continue;
      }
      const updates = new Map(visible[key].filter(row => owned(user,key,row)).map(row => [row.id,row]));
      const rows = [];
      for (const row of data[key]) {
        if (!owned(user,key,row)) rows.push(row);
        else if (updates.has(row.id)) {
          rows.push(updates.get(row.id));
          updates.delete(row.id);
        }
      }
      data[key] = [...updates.values(),...rows];
    }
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
    const canGrantGlobal = globalManager(actor);
    const clubs = app.data.clubs.filter(club => canGrantGlobal || roleAt(actor,club.id) === 'manager');
    const all = globalAccess(user);
    const allowedRoles = ['manager','staff','editor'].filter(key => Object.hasOwn(roles,key) && (canGrantGlobal || key !== 'manager'));
    const roleLabel = (key, global = false) => key !== 'manager' ? s(key) : global
      ? t('全館主管','全馆主管','All-clubs manager') : t('分館主管','分馆主管','Club manager');
    const locked = self ? ' disabled' : '';
    const mark = '<span class="required-mark" aria-hidden="true">*</span>';
    const error = key => `<small class="field-error" id="account-err-${key}" aria-live="polite" hidden></small>`;
    const input = (name,title,value,extra = '') => `<div class="field editor-field">
      <label for="account-${name}">${e(title)}${mark}</label>
      <input id="account-${name}" name="${name}" value="${e(value)}" required aria-describedby="account-err-${name}" ${extra}>
      ${error(name)}</div>`;
    const roleOptions = (value, global = false) => {
      const options = self && !allowedRoles.includes(value) ? [value,...allowedRoles] : allowedRoles;
      return options.map(key => `<option value="${e(key)}"${key === value ? ' selected' : ''}>${e(roleLabel(key,global))}</option>`).join('');
    };
    const clubBox = (name,id,title,checked,help = '') => `<label class="access-choice">
      <input type="checkbox" name="${name}" value="${e(id)}" aria-describedby="account-err-clubIds"${checked ? ' checked' : ''}${locked}>
      <span>${e(title)}${help ? `<small>${e(help)}</small>` : ''}</span></label>`;
    const allMode = canGrantGlobal ? `<div class="access-mode${all ? ' is-selected' : ''}" data-account-all-mode>
      ${clubBox('allClubs','*',t('全館統一角色','全馆统一角色','One role for all clubs'),all,
        t('適用於現有及日後新增的俱樂部。','适用于现有及今后新增的俱乐部。','Applies to current and future clubs.'))}
      <div class="access-unified" data-account-unified${all ? '' : ' hidden'}>
        <div class="field editor-field"><label for="account-role">${e(s('roleLabel'))}${mark}</label>
          <select id="account-role" name="role" aria-describedby="account-err-role" required${locked}>${roleOptions(user?.role || 'staff',true)}</select></div>
        ${self ? '' : `<button type="button" class="btn ghost" data-account-use-per-club>${e(t('改用分館設定','改用分馆设置','Set roles by club'))}</button>`}
      </div></div>` : '';
    const choices = clubs.map((club,index) => {
      const role = roleAt(user,club.id) || 'staff';
      const checked = all || user?.clubIds.includes(club.id);
      return `<div class="access-club-row" data-account-club-row>
        ${clubBox('clubIds',club.id,l(club.name),checked)}
        <div class="field editor-field access-club-role"${checked ? '' : ' hidden'}>
          <label for="account-club-role-${index}"><span class="sr-only">${e(l(club.name))} </span>${e(s('roleLabel'))}${mark}</label>
          <select id="account-club-role-${index}" data-club-role="${e(club.id)}" required aria-describedby="account-err-role"${locked}>${roleOptions(role)}</select>
        </div>
      </div>`;
    }).join('');
    const passwordHelp = user ? t('留空則保留原密碼','留空则保留原密码','Leave blank to keep the current password')
      : t('至少 6 個字元','至少 6 个字符','At least 6 characters');
    const body = `<form id="account-form" class="editor-form" novalidate autocomplete="off">
      <section class="editor-section form-grid">
        <h3 class="form-wide">${icon('user')}${t('帳號資料','账号信息','Account details')}</h3>
        ${input('name',s('displayName'),l(user?.name),'maxlength="48"')}
        ${input('account',s('username'),user?.account,'maxlength="64" autocapitalize="none" spellcheck="false"')}
        <div class="field editor-field form-wide">
          <label for="account-password">${user ? t('新密碼','新密码','New password') : s('password')}${user ? '' : mark}</label>
          <div class="account-password"><input type="password" name="password" id="account-password" autocomplete="new-password"
            placeholder="${e(passwordHelp)}" maxlength="128" aria-describedby="account-err-password"${user ? '' : ' required'}>
            <button type="button" class="icon-btn" data-reveal aria-pressed="false" aria-label="${t('顯示密碼','显示密码','Show password')}">${icon('eye')}</button></div>
          ${error('password')}
        </div>
      </section>
      <section class="editor-section form-grid">
        <h3 class="form-wide">${icon('building')}${t('俱樂部與權限','俱乐部与权限','Club access and permissions')}</h3>
        ${self ? `<p class="editor-help form-wide">${t('目前登入的帳號無法變更自己的角色及所屬俱樂部。','当前登录的账号无法更改自己的角色及所属俱乐部。','You cannot change your own role or club access.')}</p>` : ''}
        <fieldset class="access-checks form-wide"><legend>${s('memberClubs')}${mark}</legend>
          ${allMode}
          <div class="access-options" data-account-per-club${all && canGrantGlobal ? ' hidden' : ''}>${choices}</div>
          ${error('clubIds')}${error('role')}
        </fieldset>
        <div class="permission-summary form-wide" aria-live="polite" hidden></div>
      </section>
    </form>`;
    const drawer = app.drawer({title:s(user ? 'editAccount' : 'newAccount'),body,
      footer:`<button type="button" class="btn ghost" data-dismiss>${t('取消','取消','Cancel')}</button>
        <button class="btn primary" type="submit" form="account-form">${icon('save')}${user ? t('儲存變更','保存更改','Save changes') : t('建立帳號','创建账号','Create account')}</button>`});
    const form = drawer.querySelector('#account-form');
    const save = drawer.querySelector('button[form=account-form]');
    const {account,name,password,allClubs,role:roleSelect} = form.elements;
    const boxes = [...form.querySelectorAll('input[name=clubIds]')];
    const roleByClub = new Map([...form.querySelectorAll('[data-club-role]')].map(control => [control.dataset.clubRole,control]));
    const availableRoles = [roleSelect,...roleByClub.values()].filter(Boolean);
    const namesByClub = new Map(clubs.map(club => [club.id,l(club.name)]));
    const outside = canGrantGlobal ? [] : (user?.clubIds || []).filter(id => id !== '*' && !roleByClub.has(id));
    const reveal = form.querySelector('[data-reveal]');
    const chosenClubs = () => boxes.filter(box => box.checked).map(box => box.value);
    const roleControls = () => allClubs?.checked ? [roleSelect] : chosenClubs().map(id => roleByClub.get(id));
    const permissionLines = {
      globalManager: [
        t('跨館管理賽事、現金桌、報到、籌碼訂單、新聞與通知。','跨馆管理赛事、现金桌、签到、筹码订单、新闻与通知。','Manage tournaments, cash tables, check-in, chip orders, news, and notifications across clubs.'),
        t('增刪俱樂部、授權主管與一般帳號。','增删俱乐部、授权主管与普通账号。','Add and delete clubs, and assign manager and standard accounts.'),
      ],
      manager: [
        t('管理該館賽事及現金桌設定、報到、籌碼訂單、新聞與通知。','管理该馆赛事及现金桌设置、签到、筹码订单、新闻与通知。','Manage tournament and cash table settings, check-in, chip orders, news, and notifications at the assigned club.'),
        t('管理該館一般帳號、調整進行中賽事設定、取消賽事或刪除無登記草稿。','管理该馆普通账号、调整进行中赛事设置、取消赛事或删除无登记草稿。','Manage standard accounts, edit live tournament settings, cancel tournaments, and delete drafts without registrations.'),
      ],
      staff: [
        t('查看賽事與歷史，調整排定、進行或結束狀態，開關現金桌與更新入座。','查看赛事与历史，调整排定、进行或结束状态，开关现金桌与更新入座。','View tournaments and history, change tournament operating status, and open, close, or update cash table occupancy.'),
        t('辦理報到和換座、收款與發放籌碼、取消未付款訂單。','办理签到和换座、收款与发放筹码、取消未付款订单。','Check players in, change seats, collect payment, issue chips, and cancel unpaid orders.'),
      ],
      editor: [
        t('新增、複製及編輯賽事，設定買入、獎池與盲注，並發布或下架。','新增、复制及编辑赛事，设置买入、奖池与盲注，并发布或下架。','Create, duplicate, and edit tournaments, set buy-ins, prizes, and blinds, and publish or unpublish.'),
        t('編輯所屬俱樂部的封面投影片與連結，設定現金桌，管理新聞與通知。','编辑所属俱乐部的封面幻灯片与链接，设置现金桌，管理新闻与通知。','Edit cover slides and links for assigned clubs, configure cash tables, and manage news and notifications.'),
      ],
    };
    const names = new Intl.ListFormat(app.lang || 'zh-Hant',{style:'short',type:'conjunction'});
    drawer.querySelector('[data-dismiss]').addEventListener('click',app.closeDrawer);
    reveal.addEventListener('click',() => {
      const visible = password.type === 'password';
      password.type = visible ? 'text' : 'password';
      reveal.setAttribute('aria-pressed',String(visible));
      reveal.setAttribute('aria-label',visible ? t('隱藏密碼','隐藏密码','Hide password') : t('顯示密碼','显示密码','Show password'));
    });
    form.querySelector('[data-account-use-per-club]')?.addEventListener('click',() => {
      allClubs.checked = false;
      allClubs.dispatchEvent(new Event('change',{bubbles:true}));
      boxes[0]?.focus();
    });
    function permissions() {
      const summary = form.querySelector('.permission-summary');
      const global = Boolean(allClubs?.checked);
      const groups = new Map();
      if (global) groups.set(roleSelect.value,[s('allClubs')]);
      else for (const id of chosenClubs()) {
        const key = roleByClub.get(id).value;
        if (!groups.has(key)) groups.set(key,[]);
        groups.get(key).push(namesByClub.get(id));
      }
      const items = [...groups].map(([key, scope]) => {
        const lines = permissionLines[global && key === 'manager' ? 'globalManager' : key];
        if (!lines) return '';
        return `<section class="permission-role" data-permission-role="${e(key)}">
          <div class="permission-heading"><strong>${e(roleLabel(key,global))}</strong><span>${e(names.format(scope))}</span></div>
          <ul>${lines.map(line => `<li>${e(line)}</li>`).join('')}</ul></section>`;
      }).join('');
      summary.hidden = !items;
      summary.innerHTML = items ? `<h4>${e(t('權限摘要','权限摘要','Permission summary'))}</h4><div>${items}</div>` : '';
    }
    function updateScope() {
      const global = Boolean(allClubs?.checked);
      if (allClubs) {
        form.querySelector('[data-account-all-mode]').classList.toggle('is-selected',global);
        form.querySelector('[data-account-unified]').hidden = !global;
        roleSelect.disabled = self || !global;
      }
      form.querySelector('[data-account-per-club]').hidden = global;
      for (const box of boxes) {
        box.disabled = self || global;
        const select = roleByClub.get(box.value);
        select.disabled = self || global || !box.checked;
        select.closest('.access-club-role').hidden = !box.checked;
      }
      permissions();
    }
    updateScope();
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
      if (key === 'clubIds' && !self && !allClubs?.checked && !chosenClubs().length && !outside.length)
        message = t('請至少勾選一間俱樂部。','请至少勾选一家俱乐部。','Select at least one club.');
      const invalidRoles = key === 'role' && !self ? roleControls().filter(control => !allowedRoles.includes(control.value)) : [];
      if (invalidRoles.length)
        message = t('請為每個選取的範圍指定角色。','请为每个选中的范围指定角色。','Choose a role for every selected scope.');
      const hint = form.querySelector('#account-err-'+key);
      hint.textContent = message;
      hint.hidden = !message;
      const controls = key === 'clubIds' ? [allClubs,...boxes].filter(Boolean) : key === 'role' ? availableRoles : [form.elements[key]];
      controls.forEach(control => control.setAttribute('aria-invalid',String(key === 'role' ? invalidRoles.includes(control) : Boolean(message))));
      return !message;
    }
    form.addEventListener('change',({target}) => {
      if (self || ![allClubs,...boxes,...availableRoles].includes(target)) return;
      if (target === allClubs && !allClubs.checked) {
        for (const box of boxes) {
          box.checked = true;
          roleByClub.get(box.value).value = roleSelect.value;
        }
      }
      updateScope();
      validate('clubIds');
      validate('role');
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
      const invalid = ['name','account','password','clubIds','role'].filter(key => !validate(key));
      if (invalid.length) {
        form.querySelector('[aria-invalid=true]')?.focus();
        return;
      }
      const display = name.value.trim();
      const sameDisplay = user && display === l(user.name);
      const record = {...user,id:user?.id || app.uid(),account:account.value.trim().toLowerCase(),
        name:sameDisplay ? user.name : display,initials:sameDisplay ? user.initials : initials(display),enabled:user?.enabled ?? true};
      if (!self && allClubs?.checked) {
        Object.assign(record,{clubIds:['*'],role:roleSelect.value,clubRoles:{}});
      } else if (!self) {
        const clubIds = [...chosenClubs(),...outside];
        const clubRoles = Object.fromEntries(clubIds.map(id => [id,roleByClub.get(id)?.value || roleAt(user,id)]));
        Object.assign(record,{clubIds,role:clubRoles[clubIds[0]],clubRoles});
      }
      save.disabled = true;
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
      } finally { save.disabled = false; }
    });
  }

  window.RiverAccounts = {defaults,globalAccess,globalManager,includes,roleAt,assignedRoles,context,canManage,available,view,merge,verify,open};
})();
