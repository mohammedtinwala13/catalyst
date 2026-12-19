/*
 * CATALYST application core: shared shell, UI helpers, route guards and the auth pages.
 * Pages live in app-pages.js and register themselves on `CatalystApp.pages`.
 */
(function () {
  'use strict';

  const store = window.CatalystStore;
  const seed = window.CatalystSeed;
  const App = (window.CatalystApp = { pages: {}, ui: {}, util: {} });

  /* ------------------------------------------------------------------ utilities */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const qs = () => new URLSearchParams(location.search);
  const fmtDate = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); };
  const initials = (name) => String(name || '?').trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + 's'}`;
  const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dashboardFor = (u) => (u.role === 'founder' ? 'founder-dashboard.html' : (u.role === 'investor' ? 'investor-dashboard.html' : 'student-dashboard.html'));
  const safeNext = (next) => (/^[a-z0-9-]+\.html(\?[^#\s]*)?$/i.test(next || '') && !/^(login|register)\.html/i.test(next) ? next : '');
  const currentFile = () => (location.pathname.split('/').pop() || 'index.html');
  Object.assign(App.util, { $, $$, esc, qs, fmtDate, initials, plural, prefersReducedMotion, dashboardFor });

  /* ------------------------------------------------------------------ theme */
  function applyTheme() {
    const page = document.body.dataset.page;
    const pref = localStorage.getItem('catalyst-theme') || 'system';
    const sys = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    const theme = pref === 'system' ? sys : pref;
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#f4faff' : '#080a10');
  }
  App.applyTheme = applyTheme;

  /* ------------------------------------------------------------------ toast + dialogs */
  function toast(message, type = 'info') {
    let region = $('.toast-region');
    if (!region) { region = document.createElement('div'); region.className = 'toast-region'; region.setAttribute('role', 'status'); region.setAttribute('aria-live', 'polite'); document.body.append(region); }
    const t = document.createElement('div');
    t.className = 'toast toast--' + type;
    t.innerHTML = `<span class="toast-text">${esc(message)}</span><button type="button" class="toast-close" aria-label="Dismiss message">×</button>`;
    region.append(t);
    const remove = () => t.remove();
    $('button', t).addEventListener('click', remove);
    setTimeout(remove, type === 'error' ? 9000 : 5500);
  }

  function openDialog({ title, body, wide = false, onOpen }) {
    return new Promise((resolve) => {
      const opener = document.activeElement;
      const dlg = document.createElement('dialog');
      dlg.className = 'cx-dialog' + (wide ? ' cx-dialog--wide' : '');
      dlg.setAttribute('aria-labelledby', 'dlg-title');
      dlg.innerHTML = `<div class="cx-dialog-head"><h2 id="dlg-title">${esc(title)}</h2><button type="button" class="icon-btn" data-close aria-label="Close dialog">×</button></div><div class="cx-dialog-body">${body}</div>`;
      document.body.append(dlg);
      const close = (value) => { if (dlg.open) dlg.close(); dlg.remove(); if (opener && opener.focus) opener.focus(); resolve(value); };
      dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(undefined); });
      dlg.addEventListener('click', (e) => { if (e.target === dlg) close(undefined); });
      $('[data-close]', dlg).addEventListener('click', () => close(undefined));
      dlg.showModal();
      if (onOpen) onOpen(dlg, close);
    });
  }
  function confirmDialog({ title, message, confirmLabel = 'Confirm', danger = false }) {
    return openDialog({
      title,
      body: `<p>${esc(message)}</p><div class="form-actions"><button type="button" class="btn secondary" data-no>Cancel</button><button type="button" class="btn ${danger ? 'danger' : ''}" data-yes>${esc(confirmLabel)}</button></div>`,
      onOpen: (dlg, close) => { $('[data-no]', dlg).addEventListener('click', () => close(false)); $('[data-yes]', dlg).addEventListener('click', () => close(true)); $('[data-no]', dlg).focus(); }
    }).then((v) => v === true);
  }
  Object.assign(App.ui, { toast, openDialog, confirmDialog });

  /* ------------------------------------------------------------------ forms */
  function field({ id, name = id, label, type = 'text', value = '', required = false, help = '', options, autocomplete, placeholder = '', rows, maxlength, minlength, inputmode, full = false, attrs = '', plain = false }) {
    const fid = 'f-' + id, hid = fid + '-help', eid = fid + '-err';
    const described = `${help ? hid + ' ' : ''}${eid}`;
    let control;
    const common = `id="${fid}" name="${name}" aria-describedby="${described}" ${required ? 'required' : ''} ${autocomplete ? `autocomplete="${autocomplete}"` : ''} ${attrs}`;
    if (options) {
      control = `<select ${common}>${options.map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${String(v) === String(value) ? 'selected' : ''}>${esc(l)}</option>`; }).join('')}</select>`;
    } else if (type === 'textarea') {
      control = `<textarea ${common} rows="${rows || 4}" ${maxlength ? `maxlength="${maxlength}"` : ''} placeholder="${esc(placeholder)}">${esc(value)}</textarea>`;
    } else if (type === 'password') {
      control = `<div class="pw"><input ${common} type="password" ${minlength ? `minlength="${minlength}"` : ''} value="${esc(value)}"><button type="button" class="pw-toggle" aria-pressed="false" aria-controls="${fid}">Show</button></div>`;
    } else {
      control = `<input ${common} type="${type}" value="${esc(value)}" placeholder="${esc(placeholder)}" ${maxlength ? `maxlength="${maxlength}"` : ''} ${inputmode ? `inputmode="${inputmode}"` : ''}>`;
    }
    return `<div class="field${full ? ' full' : ''}" data-field="${name}"><label for="${fid}">${esc(label)}${required ? '<span class="req" aria-hidden="true"> *</span>' : (plain ? '' : ' <span class="opt">(optional)</span>')}</label>${control}${help ? `<p class="field-help" id="${hid}">${esc(help)}</p>` : ''}<p class="field-error" id="${eid}" hidden></p></div>`;
  }
  const checkbox = ({ id, name = id, label, checked = false, required = false, help = '' }) =>
    `<div class="field check" data-field="${name}"><label class="check-row" for="f-${id}"><input type="checkbox" id="f-${id}" name="${name}" ${checked ? 'checked' : ''} ${required ? 'required' : ''} aria-describedby="f-${id}-err ${help ? `f-${id}-help` : ''}"><span>${label}</span></label>${help ? `<p class="field-help" id="f-${id}-help">${esc(help)}</p>` : ''}<p class="field-error" id="f-${id}-err" hidden></p></div>`;

  function setFieldError(form, name, message) {
    const wrap = $(`[data-field="${name}"]`, form);
    if (!wrap) return false;
    const input = $('input,select,textarea', wrap), err = $('.field-error', wrap);
    if (input) input.setAttribute('aria-invalid', 'true');
    if (err) { err.textContent = message; err.hidden = false; }
    return true;
  }
  function clearErrors(form) {
    $$('[aria-invalid]', form).forEach((i) => i.removeAttribute('aria-invalid'));
    $$('.field-error', form).forEach((e) => { e.hidden = true; e.textContent = ''; });
    const s = $('.form-status', form); if (s) { s.hidden = true; s.textContent = ''; s.className = 'form-status'; }
  }
  function formStatus(form, message, kind = 'error') {
    const s = $('.form-status', form); if (!s) return toast(message, kind);
    s.textContent = message; s.className = 'form-status form-status--' + kind; s.hidden = false; s.setAttribute('role', kind === 'error' ? 'alert' : 'status');
  }
  /** rules: { fieldName: (value, data) => 'error message' | '' }. Returns data or null (and focuses the first problem). */
  function validate(form, rules) {
    clearErrors(form);
    const data = {};
    new FormData(form).forEach((v, k) => { data[k] = typeof v === 'string' ? v.trim() : v; });
    $$('input[type=checkbox]', form).forEach((c) => { if (!c.disabled) data[c.name] = c.checked; });
    let first = null;
    Object.entries(rules).forEach(([name, rule]) => {
      const wrap = $(`[data-field="${name}"]`, form);
      if (!wrap || wrap.hidden || wrap.closest('[hidden]')) return;
      const message = rule(data[name], data);
      if (message) { setFieldError(form, name, message); first = first || $('input,select,textarea', wrap); }
    });
    if (first) { first.focus(); formStatus(form, 'Please fix the highlighted fields and try again.'); return null; }
    return data;
  }
  function handleSubmitError(form, err) {
    if (err && err.field && setFieldError(form, err.field, err.message)) { $(`[data-field="${err.field}"] input, [data-field="${err.field}"] select, [data-field="${err.field}"] textarea`, form)?.focus(); formStatus(form, err.message); return; }
    formStatus(form, err && err.message ? err.message : 'Something went wrong. Please try again.');
  }
  function busy(btn, on, label) {
    if (!btn) return;
    if (on) { btn.dataset.label = btn.textContent; btn.textContent = label || 'Working…'; btn.disabled = true; btn.setAttribute('aria-busy', 'true'); }
    else { btn.textContent = btn.dataset.label || btn.textContent; btn.disabled = false; btn.removeAttribute('aria-busy'); }
  }
  const V = {
    required: (m) => (v) => (v ? '' : m),
    email: (v) => (!v ? 'Enter your email address.' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Enter a valid email, like name@example.com.'),
    min: (n, m) => (v) => ((v || '').length >= n ? '' : m),
    url: (v) => { if (!v) return ''; try { const u = new URL(v); return /^https?:$/.test(u.protocol) ? '' : 'Enter a full link starting with https://'; } catch { return 'Enter a full link starting with https://'; } },
    checked: (m) => (v) => (v ? '' : m)
  };
  function bindPasswordToggles(root) {
    $$('.pw-toggle', root).forEach((b) => b.addEventListener('click', () => {
      const input = document.getElementById(b.getAttribute('aria-controls'));
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password'; b.textContent = show ? 'Hide' : 'Show'; b.setAttribute('aria-pressed', String(show));
    }));
  }
  Object.assign(App.ui, { field, checkbox, validate, clearErrors, formStatus, handleSubmitError, busy, V, setFieldError, bindPasswordToggles });

  /* ------------------------------------------------------------------ shared components */
  const STATUS_ICON = { Submitted: '●', 'In review': '◔', Shortlisted: '★', Accepted: '✓', 'Not selected': '✕', Withdrawn: '–' };
  const statusChip = (s) => `<span class="status status--${String(s).toLowerCase().replace(/\s+/g, '-')}"><span aria-hidden="true">${STATUS_ICON[s] || '•'}</span> ${esc(s)}</span>`;
  const emptyState = (title, text, action = '') => `<div class="empty"><h3>${esc(title)}</h3><p>${esc(text)}</p>${action}</div>`;
  const errorState = (message) => `<div class="empty empty--error" role="alert"><h3>We couldn’t load this</h3><p>${esc(message)}</p><button type="button" class="btn secondary" data-retry>Try again</button></div>`;
  const skeleton = () => `<div class="container section" aria-busy="true"><p class="sr-only" role="status">Loading…</p><div class="skeleton skeleton--title"></div><div class="skeleton skeleton--line"></div><div class="skeleton-grid"><div class="skeleton skeleton--card"></div><div class="skeleton skeleton--card"></div><div class="skeleton skeleton--card"></div></div></div>`;
  const pageHead = ({ eyebrow, title, lede = '', actions = '' }) => `<header class="page-head"><div class="container page-head-inner"><div>${eyebrow ? `<p class="eyebrow">${esc(eyebrow)}</p>` : ''}<h1>${title}</h1>${lede ? `<p class="lede">${lede}</p>` : ''}</div>${actions ? `<div class="page-head-actions">${actions}</div>` : ''}</div></header>`;
  const sampleNote = (text) => `<p class="notice notice--sample">${esc(text)}</p>`;
  const localNotice = () => (store.mode === 'local' ? `<p class="notice notice--local"><strong>Local prototype.</strong> No authentication service is connected, so accounts and applications live only in this browser and are not shared with anyone else. Don’t reuse a password you rely on elsewhere.</p>` : '');
  Object.assign(App.ui, { statusChip, emptyState, errorState, skeleton, pageHead, sampleNote, localNotice });

  /* ------------------------------------------------------------------ shell */
  const NAV = {
    guest: [['Startups', 'startups.html'], ['Opportunities', 'opportunities.html'], ['How it works', 'how-it-works.html'], ['About', 'about.html'], ['Join now', 'register.html']],
    student: [['Dashboard', 'student-dashboard.html'], ['Startups', 'startups.html'], ['Opportunities', 'opportunities.html'], ['Applications', 'applications.html']],
    founder: [['Dashboard', 'founder-dashboard.html'], ['My startup', 'my-startup.html'], ['Opportunities', 'manage-opportunities.html'], ['Applicants', 'applicants.html'], ['Discover', 'startups.html']],
    investor: [['Dashboard', 'investor-dashboard.html'], ['Startups', 'startups.html'], ['How it works', 'how-it-works.html']]
  };
  const bellSvg = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M12 3a6 6 0 0 0-6 6v3.6L4.4 16a1 1 0 0 0 .9 1.5h13.4a1 1 0 0 0 .9-1.5L18 12.6V9a6 6 0 0 0-6-6Zm-2 16a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function logoMark() {
    // The supplied master artwork is a square file with generous margins; the crop only hides empty space (the artwork is not redrawn or recoloured).
    return '<span class="logo-symbol"><img src="assets/icons/catalyst-mark.svg" alt="" width="64" height="48" decoding="async"></span>';
  }
  function logoWordmark() { return '<span class="wordmark-crop" aria-hidden="true"><img src="assets/brand/catalyst-wordmark.svg" alt="" width="920" height="180" decoding="async"></span>'; }
  function header(def) {
    const u = store.user, home = document.body.dataset.page === 'home';
    const links = NAV[u ? u.role : 'guest'];
    const active = def && def.nav ? def.nav : currentFile();
    const navHtml = links.map(([n, href]) => `<a href="${href}" ${href === active ? 'aria-current="page"' : ''}>${n}</a>`).join('');
    const guestActions = `<a class="btn quiet" href="login.html">Log in</a>`;
    const userActions = u ? `<a class="icon-btn bell" href="notifications.html" aria-label="Notifications" data-bell>${bellSvg}<span class="badge" data-bell-count hidden></span></a>
      <div class="account"><button type="button" class="account-btn" aria-expanded="false" aria-controls="account-menu"><span class="avatar" aria-hidden="true">${esc(initials(u.name))}</span><span class="account-name">${esc(u.name.split(' ')[0])}</span><span class="caret" aria-hidden="true">▾</span></button>
      <div id="account-menu" class="account-menu" hidden><p class="account-meta"><strong>${esc(u.name)}</strong><span>${u.role[0].toUpperCase() + u.role.slice(1)} account</span></p><a href="profile.html">Profile &amp; settings</a><a href="notifications.html">Notifications</a><button type="button" data-logout>Log out</button></div></div>` : '';
    return `<a class="skip-link" href="#main">Skip to main content</a>
    <header class="site-header${home ? ' is-home' : ''}"><div class="container nav-inner">
      <a class="brand" href="index.html" aria-label="CATALYST home">${logoMark()}${logoWordmark()}</a>
      <nav id="site-nav" class="nav-links" aria-label="Main">${navHtml}${u ? '' : `<span class="nav-guest-actions">${guestActions}</span>`}</nav>
      <div class="nav-actions"><button type="button" class="icon-btn theme-toggle" aria-label="Switch to light mode" aria-pressed="false"><span aria-hidden="true">☼</span></button>${u ? userActions : `<span class="desktop-only">${guestActions}</span>`}<button class="icon-btn hamburger" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Open menu"><span aria-hidden="true">☰</span></button></div>
    </div></header>`;
  }
  function footer() {
    const u = store.user;
    const account = u ? `<a href="${dashboardFor(u)}">Dashboard</a><a href="profile.html">Profile &amp; settings</a>` : `<a href="login.html">Log in</a><a href="register.html?role=student">Join as a student</a><a href="register.html?role=founder">Join as a founder</a><a href="register.html?role=investor">Join as an investor</a>`;
    return `<footer class="site-footer"><div class="container"><div class="footer-grid">
      <div><a class="brand" href="index.html" aria-label="CATALYST home">${logoMark()}${logoWordmark()}</a><p class="footer-blurb">A connected place for students, founders and investors to meet the people, teams and opportunities that help ideas move.</p></div>
      <div><p class="footer-title">Explore</p><a href="startups.html">Startups</a><a href="opportunities.html">Opportunities</a><a href="how-it-works.html">How it works</a></div>
      <div><p class="footer-title">Account</p>${account}</div>
      <div><p class="footer-title">CATALYST</p><a href="about.html">About</a><a href="contact.html">Contact</a><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a></div>
    </div><div class="copyright"><span>© ${new Date().getFullYear()} CATALYST. Connect. Build. Scale.</span><span>Startups, people and roles shown are fictional prototype examples.</span></div></div></footer><div class="toast-region" role="status" aria-live="polite"></div>`;
  }

  function bindShell() {
    const menu = $('.hamburger'), nav = $('#site-nav');
    const themeButton = $('.theme-toggle'), syncThemeButton = () => {
      const light = document.documentElement.dataset.theme === 'light';
      if (!themeButton) return;
      themeButton.setAttribute('aria-label', `Switch to ${light ? 'dark' : 'light'} mode`);
      themeButton.setAttribute('aria-pressed', String(light));
      themeButton.firstElementChild.textContent = light ? '☾' : '☼';
    };
    syncThemeButton();
    const setMenu = (open) => { if (!menu) return; menu.setAttribute('aria-expanded', String(open)); menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); menu.firstElementChild.textContent = open ? '×' : '☰'; nav.classList.toggle('open', open); };
    menu?.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
    const acct = $('.account-btn'), acctMenu = $('#account-menu');
    const setAcct = (open) => { if (!acct) return; acct.setAttribute('aria-expanded', String(open)); acctMenu.hidden = !open; };
    acct?.addEventListener('click', (e) => { e.stopPropagation(); setAcct(acct.getAttribute('aria-expanded') !== 'true'); if (acct.getAttribute('aria-expanded') === 'true') $('a,button', acctMenu).focus(); });
    document.addEventListener('click', (e) => { if (acct && !acct.parentElement.contains(e.target)) setAcct(false); if (menu && !nav.contains(e.target) && !menu.contains(e.target)) setMenu(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (acct?.getAttribute('aria-expanded') === 'true') { setAcct(false); acct.focus(); }
      if (menu?.getAttribute('aria-expanded') === 'true') { setMenu(false); menu.focus(); }
    });
    $('[data-logout]')?.addEventListener('click', async () => { await store.logout(); sessionStorage.setItem('catalyst-flash', 'You’ve been logged out.'); location.assign('login.html'); });
    themeButton?.addEventListener('click', (e) => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem('catalyst-theme', next); applyTheme();
      syncThemeButton();
      toast(`${next === 'dark' ? 'Dark' : 'Light'} theme on.`);
    });
    $$('a[href^="#"]').forEach((a) => a.addEventListener('click', () => setMenu(false)));
    if (store.user) store.listNotifications().then((ns) => {
      const n = ns.filter((x) => !x.read).length, bell = $('[data-bell]'), badge = $('[data-bell-count]');
      if (bell && badge) { badge.textContent = n > 9 ? '9+' : String(n); badge.hidden = !n; bell.setAttribute('aria-label', n ? `Notifications, ${n} unread` : 'Notifications'); }
    }).catch(() => {});
  }
  App.refreshBell = () => store.user && store.listNotifications().then((ns) => {
    const n = ns.filter((x) => !x.read).length, bell = $('[data-bell]'), badge = $('[data-bell-count]');
    if (bell && badge) { badge.textContent = n > 9 ? '9+' : String(n); badge.hidden = !n; bell.setAttribute('aria-label', n ? `Notifications, ${n} unread` : 'Notifications'); }
  }).catch(() => {});

  /* ------------------------------------------------------------------ boot */
  function guard(def) {
    const u = store.user, access = def.access || 'public';
    if (access === 'guest' && u) return dashboardFor(u);
    if (['auth', 'student', 'founder'].includes(access)) {
      if (!u) return 'login.html?next=' + encodeURIComponent(currentFile() + location.search);
      if ((access === 'student' || access === 'founder') && u.role !== access) { sessionStorage.setItem('catalyst-flash', `That page is for ${access} accounts.`); return dashboardFor(u); }
    }
    return '';
  }

  async function boot(legacy) {
    const page = document.body.dataset.page || 'home';
    applyTheme();
    await store.ready();
    const def = App.pages[page];
    const legacyContent = !def && legacy ? legacy.render(page) : null;
    if (def) {
      const redirect = guard(def);
      if (redirect) { location.replace(redirect); return; }
    }
    document.body.innerHTML = `<div id="app">${header(def)}<main id="main" tabindex="-1">${def ? '' : legacyContent}</main>${footer()}</div>`;
    const main = $('#main');
    document.title = `${def ? def.title : (legacy && legacy.titles[page]) || 'CATALYST'} — CATALYST`;
    bindShell();
    const flash = sessionStorage.getItem('catalyst-flash');
    if (flash) { sessionStorage.removeItem('catalyst-flash'); toast(flash); }
    if (store.initError) main.insertAdjacentHTML('afterbegin', `<div class="container section">${errorState(store.initError.message)}</div>`);

    if (!def) { legacy.bind(); document.dispatchEvent(new CustomEvent('catalyst:ready', { detail: { page } })); return; }
    const run = async () => {
      if (!def.instant) main.innerHTML = skeleton();
      try {
        main.innerHTML = await def.render();
        if (!def.instant) main.classList.add('page-enter');
        def.bind && (await def.bind(main));
        if (def.title) $$('h1', main)[0]?.setAttribute('tabindex', '-1');
        document.dispatchEvent(new CustomEvent('catalyst:ready', { detail: { page } }));
      } catch (err) {
        main.innerHTML = `<div class="container section">${errorState(err && err.message ? err.message : 'Something went wrong.')}</div>`;
        $('[data-retry]', main)?.addEventListener('click', run);
      }
    };
    await run();
  }
  App.boot = boot;
  App.header = header; App.footer = footer;

  /* ------------------------------------------------------------------ auth pages */
  App.pages.login = {
    title: 'Log in', access: 'guest', nav: 'login.html',
    render: async () => {
      const next = qs().get('next') || '';
      return `<section class="container auth-layout"><div class="auth-aside"><p class="eyebrow">Welcome back</p><h1>Pick up where you left off.</h1><p>Log in to see your dashboard, track applications and review notifications.</p></div>
      <div class="card auth-card"><h2>Log in to CATALYST</h2>
      <form id="login-form" novalidate><div class="form-grid one">
        ${field({ id: 'email', label: 'Email', type: 'email', required: true, autocomplete: 'email', full: true })}
        ${field({ id: 'password', label: 'Password', type: 'password', required: true, autocomplete: 'current-password', full: true })}
      </div><input type="hidden" name="next" value="${esc(next)}"><p class="form-status" hidden></p><div class="form-actions"><button class="btn" type="submit">Log in</button></div></form>
      <p class="auth-switch">New to CATALYST? <a class="text-link" href="register.html">Create an account</a></p>${localNotice()}</div></section>`;
    },
    bind: (root) => {
      const form = $('#login-form', root); bindPasswordToggles(root);
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = validate(form, { email: V.email, password: V.required('Enter your password.') });
        if (!data) return;
        const btn = $('button[type=submit]', form); busy(btn, true, 'Logging in…');
        try {
          const u = await store.login(data.email, data.password);
          const next = safeNext(data.next);
          location.assign(next || dashboardFor(u));
        } catch (err) { busy(btn, false); handleSubmitError(form, err); $('#f-password', form)?.focus(); }
      });
    }
  };

  App.pages.register = {
    title: 'Create your account', access: 'guest', nav: 'register.html',
    render: async () => {
      let role = qs().get('role'); if (!['student', 'founder', 'investor'].includes(role)) role = 'student';
      const s = role === 'student', f = role === 'founder', i = role === 'investor';
      const intro = { student: ['Find the startups and roles that fit you.', 'Create a student profile to browse startups, apply to internships and co-founder opportunities, and track every application.'], founder: ['Find the people who help your startup move.', 'Create your founder profile and startup page, post internships or co-founder opportunities, and review the people who apply.'], investor: ['Meet the startups shaping what comes next.', 'Create an investor profile to explore early-stage startups and share the sectors and stages you care about.'] }[role];
      return `<section class="container auth-layout"><div class="auth-aside"><p class="eyebrow">Join CATALYST</p><h1 data-aside-title>${intro[0]}</h1><p data-aside-text>${intro[1]}</p></div>
      <div class="card auth-card"><h2>Create your account</h2>
      <form id="register-form" novalidate>
        <fieldset class="segmented"><legend>I am a…</legend>
          <label><input type="radio" name="role" value="student" ${s ? 'checked' : ''}><span>Student</span></label>
          <label><input type="radio" name="role" value="founder" ${f ? 'checked' : ''}><span>Founder</span></label>
          <label><input type="radio" name="role" value="investor" ${i ? 'checked' : ''}><span>Investor</span></label>
        </fieldset>
        <div class="form-grid">
          ${field({ id: 'name', label: 'Full name', required: true, autocomplete: 'name' })}
          ${field({ id: 'email', label: 'Email', type: 'email', required: true, autocomplete: 'email', help: 'Used to log in. It is never shown on your public profile.' })}
          ${field({ id: 'city', label: 'City', required: true, autocomplete: 'address-level2' })}
          <div class="role-group" data-for="student" ${!s ? 'hidden' : ''}>
            ${field({ id: 'college', label: 'College or university', required: true, attrs: s ? '' : 'disabled' })}
            ${field({ id: 'focus', label: 'What are you studying?', required: true, placeholder: 'e.g. Data science, Design', attrs: s ? '' : 'disabled' })}
            ${field({ id: 'skills', label: 'Skills', placeholder: 'Figma, Python, Research', help: 'Separate skills with commas.', full: true, attrs: s ? '' : 'disabled' })}
          </div>
          <div class="role-group" data-for="founder" ${!f ? 'hidden' : ''}>
            ${field({ id: 'startupName', label: 'Startup name', required: true, attrs: f ? '' : 'disabled' })}
            ${field({ id: 'roleTitle', label: 'Your role', placeholder: 'Founder, Co-founder…', attrs: f ? '' : 'disabled' })}
            ${field({ id: 'industry', label: 'Industry', required: true, options: [['', 'Choose an industry'], ...seed.industries], attrs: f ? '' : 'disabled' })}
            ${field({ id: 'stage', label: 'Stage', required: true, options: [['', 'Choose a stage'], ...seed.stages], attrs: f ? '' : 'disabled' })}
            ${field({ id: 'startupDesc', label: 'What does your startup do?', required: true, type: 'textarea', rows: 2, maxlength: 160, help: 'One sentence, up to 160 characters.', full: true, attrs: f ? '' : 'disabled' })}
          </div>
          <div class="role-group" data-for="investor" ${!i ? 'hidden' : ''}>
            ${field({ id: 'investorType', label: 'Investor type', required: true, options: [['', 'Choose a type'], ['angel', 'Angel investor'], ['fund', 'Investment fund'], ['venture', 'Venture capital'], ['other', 'Other']], attrs: i ? '' : 'disabled' })}
            ${field({ id: 'investorFocus', label: 'Investment focus', required: true, options: [['', 'Choose a sector'], ...seed.industries], attrs: i ? '' : 'disabled' })}
            ${field({ id: 'investorStage', label: 'Preferred startup stage', required: true, options: [['', 'Choose a stage'], ...seed.stages], attrs: i ? '' : 'disabled' })}
            ${field({ id: 'investorNote', label: 'What are you looking to invest in?', placeholder: 'Share a little about your investment interests', type: 'textarea', rows: 2, maxlength: 240, full: true, attrs: i ? '' : 'disabled' })}
          </div>
          ${field({ id: 'password', label: 'Password', type: 'password', required: true, autocomplete: 'new-password', minlength: 8, help: 'At least 8 characters.', full: true })}
          ${checkbox({ id: 'terms', label: 'I agree to the <a href="terms.html" target="_blank" rel="noopener">Terms</a> and <a href="privacy.html" target="_blank" rel="noopener">Privacy Policy</a>.', required: true })}
        </div>
        <p class="form-status" hidden></p>
        <div class="form-actions"><button class="btn" type="submit" data-submit>Create ${role} account</button></div>
      </form>
      <p class="auth-switch">Already have an account? <a class="text-link" href="login.html">Log in</a></p>${localNotice()}</div></section>`;
    },
    bind: (root) => {
      const form = $('#register-form', root); bindPasswordToggles(root);
      const copy = { student: ['Find the startups and roles that fit you.', 'Create a student profile to browse startups, apply to internships and co-founder opportunities, and track every application.'], founder: ['Find the people who help your startup move.', 'Create your founder profile and startup page, post internships or co-founder opportunities, and review the people who apply.'], investor: ['Meet the startups shaping what comes next.', 'Create an investor profile to explore early-stage startups and share the sectors and stages you care about.'] };
      const setRole = (role) => {
        $$('.role-group', form).forEach((g) => { const on = g.dataset.for === role; g.hidden = !on; $$('input,select,textarea', g).forEach((i) => { i.disabled = !on; }); });
        $('[data-aside-title]', root).textContent = copy[role][0]; $('[data-aside-text]', root).textContent = copy[role][1];
        $('[data-submit]', form).textContent = `Create ${role} account`;
        const url = new URL(location.href); url.searchParams.set('role', role); history.replaceState({}, '', url);
        clearErrors(form);
      };
      $$('input[name=role]', form).forEach((r) => r.addEventListener('change', () => setRole(r.value)));
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const role = form.elements.role.value;
        const rules = {
          name: V.min(2, 'Enter your full name.'), email: V.email, city: V.required('Enter your city.'),
          password: V.min(8, 'Use a password with at least 8 characters.'), terms: V.checked('Please accept the Terms and Privacy Policy to continue.')
        };
        if (role === 'student') Object.assign(rules, { college: V.required('Enter your college or university.'), focus: V.required('Tell us what you are studying.') });
        else if (role === 'founder') Object.assign(rules, { startupName: V.required('Enter your startup name.'), industry: V.required('Choose an industry.'), stage: V.required('Choose a stage.'), startupDesc: V.min(10, 'Describe your startup in one sentence (at least 10 characters).') });
        else Object.assign(rules, { investorType: V.required('Choose your investor type.'), investorFocus: V.required('Choose an investment focus.'), investorStage: V.required('Choose a preferred startup stage.') });
        const data = validate(form, rules); if (!data) return;
        const btn = $('[data-submit]', form); busy(btn, true, 'Creating account…');
        try {
          const u = await store.register(data);
          sessionStorage.setItem('catalyst-flash', `Welcome to CATALYST, ${u.name.split(' ')[0]}.`);
          location.assign(dashboardFor(u));
        } catch (err) { busy(btn, false); handleSubmitError(form, err); }
      });
    }
  };

})();
