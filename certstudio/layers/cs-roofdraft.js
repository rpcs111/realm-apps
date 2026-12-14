/* Cert Studio roof drafts layer (12 Dec 2026).
   1. Drafts is one simple step: a big Save-now button with a plain saved line, and every row opens with one tap.
   2. Opening a draft from anywhere (Drafts tab, Start list, Amend) lands straight on the Anchor plan, whole plan fitted,
      sheets closed, tabs, Amend and Fit view one tap away. View only: it never changes the draft data format.
   Start list and Amend open the Drive copy the row names (exact file, same as the app always did), never a guess by address.
   Adds no Delete / Clear / bin / x control. Edits no protected file: it sits on top as its own script. */
(function () {
  'use strict';
  if (window.__roofDraft) return;
  var RD = window.__roofDraft = { lands: 0, last: null };
  function $(id) { return document.getElementById(id); }
  function app() { return document.querySelector('.app'); }
  function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  /* exact match only (after tidying case, spaces and punctuation): "10 Smith St" never matches "10 Smith St, Rear Block" */
  function same(a, b) { a = norm(a); b = norm(b); return !!a && a === b; }
  function siteNow() { var s = $('site'); return s ? String(s.value || '').trim() : ''; }
  function hm(t) { try { return new Date(t).toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } }
  function shortScreen() { return window.innerHeight <= 480; }

  var css =
    '#rdHead{max-width:46rem;margin:0 0 14px;display:flex;flex-direction:column;gap:8px}' +
    '#rdHead.rd-below{margin:14px 0 0}' +
    '#rdSave{min-height:52px;min-width:44px;width:100%;border:0;border-radius:10px;background:#22c55e;color:#06210f;font:700 17px/1.2 system-ui,sans-serif;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '#rdSave[aria-disabled="true"]{background:#2C3A3C;color:#98A8A5}' +
    '.rd-line{margin:0;font-size:14px;line-height:1.4;color:var(--muted,#98A8A5)}' +
    '.rd-line b{color:var(--ink,#E6ECEA)}' +
    '#draftsPane .drafts-row{min-height:60px;padding:12px 14px}' +
    '#draftsPane .drafts-row .rd-go{font-size:13px;color:#4ade80;font-weight:600}' +
    /* short screens (roof, phone on its side): the list comes first, Save sits just under it */
    '@media (max-height:480px){#draftsPane .drafts-lead{display:none}#draftsPane .drafts-head{font-size:20px;margin:0 0 6px}#draftsPane.on{padding-top:8px}}' +
    '#rdFit{min-height:44px;min-width:52px;padding:0 12px;border:1px solid #22c55e;border-radius:22px;background:transparent;color:#4ade80;font:600 15px/1 system-ui,sans-serif;cursor:pointer;white-space:nowrap;-webkit-tap-highlight-color:transparent}' +
    /* Fit is a plan control: shown on the Anchor plan tab only, so the Drafts and Certificate top bars keep their rows */
    '.app.draftsmode #rdFit,.app.certmode #rdFit,.app.mergemode #rdFit{display:none}' +
    '#rdToast{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:40;max-width:min(92vw,520px);' +
      'padding:10px 14px;border-radius:10px;background:rgba(10,18,16,.94);color:#E6ECEA;border:1px solid #22c55e;font:14px/1.35 system-ui,sans-serif;' +
      'pointer-events:none;opacity:0;transition:opacity .25s}' +
    '#rdToast.on{opacity:1}';

  /* ---------- 1. Drafts: one simple step ---------- */
  function placeHead(h, pane) {
    var list = pane.querySelector('.drafts-list');
    if (!list) return;
    if (shortScreen()) { if (list.nextSibling !== h) pane.insertBefore(h, list.nextSibling); h.classList.add('rd-below'); }
    else { if (h.nextSibling !== list) pane.insertBefore(h, list); h.classList.remove('rd-below'); }
  }
  function head() {
    var pane = $('draftsPane'); if (!pane) return;
    var lead = pane.querySelector('.drafts-lead');
    if (lead) lead.textContent = 'Tap a site to open it straight on the anchor plan.';
    var h = $('rdHead');
    if (!h) {
      h = document.createElement('div'); h.id = 'rdHead';
      h.innerHTML = '<button type="button" id="rdSave"></button><p class="rd-line" id="rdSaved"></p><p class="rd-line" id="rdCheck"></p>';
      pane.appendChild(h);
      h.querySelector('#rdSave').addEventListener('click', saveNow);
    }
    placeHead(h, pane);
    var site = siteNow(), b = $('rdSave');
    b.textContent = site ? '\uD83D\uDCBE Save this draft now' : '\uD83D\uDCBE Save draft';
    b.setAttribute('aria-disabled', site ? 'false' : 'true');
    var res = RD.result && same(RD.result.site, site) ? RD.result : null;
    if (!site) {
      $('rdSaved').textContent = 'Why not: there is no site address yet. Type the address on the anchor plan first \u2014 drafts are filed under it.';
      $('rdCheck').textContent = '';
    } else if (res && !res.ok) {
      $('rdSaved').textContent = res.why;
      $('rdCheck').textContent = '';
    } else if (res && res.ok) {
      $('rdSaved').innerHTML = '';
      $('rdSaved').appendChild(document.createTextNode('Saved on this device at ' + hm(res.at) + ': '));
      var bs = document.createElement('b'); bs.textContent = site; $('rdSaved').appendChild(bs);
      $('rdCheck').textContent = shortScreen() ? 'You can check this: it is the row above marked Last edited, newest first.' : 'You can check this: it is the row below marked Last edited, newest first.';
    } else {
      $('rdSaved').innerHTML = '';
      $('rdSaved').appendChild(document.createTextNode('Auto-save is on for '));
      var bb = document.createElement('b'); bb.textContent = site; $('rdSaved').appendChild(bb);
      $('rdCheck').textContent = 'You can check this: after a change, press Save and the row marked Last edited, newest first, moves to the top.';
    }
  }
  /* ---- Save, with a read-back: it only says "Saved" after the stored job really is newer and really is the top row ---- */
  function storeJobs() {
    try { var o = JSON.parse(localStorage.getItem((window.csDrafts && csDrafts.storeKey) || 'realm-draft-jobs') || 'null'); return o && Array.isArray(o.jobs) ? o.jobs : (Array.isArray(o) ? o : []); } catch (e) { return []; }
  }
  function findJob(jobs, site) {
    var key = ''; try { key = csDrafts.jobKey(site); } catch (e) {}
    for (var i = 0; i < jobs.length; i++) { var j = jobs[i]; if (j && ((key && j.id === key) || same(j.site, site))) return j; }
    return null;
  }
  function topJob(jobs) {
    var best = null;
    for (var i = 0; i < jobs.length; i++) {
      var j = jobs[i]; if (!j || !(j.site || j.name)) continue;
      try { if (csDrafts.isFinal && csDrafts.isFinal(j)) continue; } catch (e) {}
      if (!best || (+j.updatedAt || 0) > (+best.updatedAt || 0)) best = j;
    }
    return best;
  }
  /* "Changed" is decided by comparing the whole job now (site, plan, stamps, rotation, aerial, certificate fields)
     with a copy taken when it landed, so typing, buttons and Speak all count and Fit view / tab changes do not.
     Times that move by themselves (updatedAt, savedAt) are left out. */
  function jobSig() {
    try {
      var sn = window.csRedo && csRedo.snapLive ? csRedo.snapLive() : null; if (!sn) return null;
      var t = JSON.stringify(sn, function (k, v) { return (k === 'updatedAt' || k === 'savedAt' || k === 'builtAt') ? undefined : v; });
      var h1 = 5381, h2 = 52711;
      for (var i = 0; i < t.length; i++) { var c = t.charCodeAt(i); h1 = ((h1 * 33) ^ c) | 0; h2 = ((h2 * 31) + c) | 0; }
      return (h1 >>> 0).toString(16) + '-' + (h2 >>> 0).toString(16) + '-' + t.length;
    } catch (e) { return null; }
  }
  function rebase() { RD.base = jobSig(); RD.dirty = false; }
  /* a person touched something (typed, changed, tapped the plan, pressed a plan button) */
  function markDirty(e) { if (e && e.isTrusted && !(e.target && e.target.closest && e.target.closest('#draftsPane, #rdToast'))) { RD.dirty = true; RD.acted = true; } }
  function isChanged() {
    var now = jobSig();
    if (RD.base == null || now == null) return !!RD.dirty; /* no copy to compare with: fall back to what the person did */
    return now !== RD.base;
  }
  function saveNow() {
    var site = siteNow();
    if (!site) { head(); return; }
    var why = '';
    var before = findJob(storeJobs(), site), beforeAt = before ? (+before.updatedAt || 0) : 0;
    if (!isChanged()) {
      why = 'Why not: nothing changed since this draft opened, so nothing new was saved.';
    } else {
      var R = null, oldConf = '', threw = false, proto = null, origSet = null;
      try { R = csRedo.state; oldConf = R.conflictKey || ''; R.conflictKey = ''; } catch (e) {}
      try {
        proto = Object.getPrototypeOf(localStorage); origSet = proto.setItem;
        proto.setItem = function () { try { return origSet.apply(this, arguments); } catch (e) { threw = true; throw e; } };
      } catch (e) { proto = null; }
      try { if (window.csDrafts && csDrafts.upsert) csDrafts.upsert(); } catch (e) {}
      try { if (proto && origSet) proto.setItem = origSet; } catch (e) {}
      var guard = ''; try { guard = R ? (R.conflictKey || '') : ''; if (R && !guard) R.conflictKey = oldConf; } catch (e) {}
      var jobs = storeJobs(), after = findJob(jobs, site), top = topJob(jobs);
      var up = after && (+after.updatedAt || 0) > beforeAt;
      if (up && top === after) { RD.result = { ok: true, site: site, at: +after.updatedAt }; rebase(); }
      else if (!up && (threw || !guard)) why = 'Why not: could not save on this device \u2014 storage refused the write. Nothing was saved.';
      else if (up) why = 'Why not: this change was stored, but another job on this device has a later saved time, so this one is not the top row yet. Nothing more was saved.';
      else why = 'Why not: this device kept a different saved copy of this job, so your change was not written and nothing was saved. Open the draft again from Start / list, make the change and save.';
    }
    if (why) RD.result = { ok: false, site: site, why: why };
    try { if (window.csDrafts && csDrafts.show) csDrafts.show(true); } catch (e) {}
    decorate();
  }
  function decorate() {
    head();
    var rows = document.querySelectorAll('#draftsPane .drafts-row');
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].querySelector('.rd-go')) continue;
      var g = document.createElement('span'); g.className = 'rd-go'; g.textContent = 'Open on the anchor plan \u203A';
      rows[i].appendChild(g);
      rows[i].setAttribute('aria-label', 'Open ' + ((rows[i].querySelector('.drafts-site') || {}).textContent || 'draft') + ' on the anchor plan');
    }
  }

  /* ---------- 2. Land straight on the Anchor plan ---------- */
  function closeSheets() {
    var am = $('am');
    if (am && getComputedStyle(am).display !== 'none') {
      var bs = am.querySelectorAll('button');
      for (var i = 0; i < bs.length; i++) if ((bs[i].textContent || '').trim() === 'Close') { bs[i].click(); break; }
    }
    var heads = document.querySelectorAll('b');
    for (var j = 0; j < heads.length; j++) {
      if ((heads[j].textContent || '') !== 'Cert Studio - start here') continue;
      var row = heads[j].parentNode, bs2 = row ? row.querySelectorAll('button') : [];
      for (var k = 0; k < bs2.length; k++) if ((bs2[k].textContent || '').trim() === 'Close' && bs2[k].offsetParent) { bs2[k].click(); break; }
    }
  }
  /* view only: the same reset the side panel's Fit view uses (never the aerial's "Fit to frame", which moves the aerial) */
  function fit() {
    try { var v = window.__symLayer && window.__symLayer.view; if (v && v.reset) v.reset(); } catch (e) {}
    var st = document.querySelector('.stage'); if (st) { st.scrollTop = 0; st.scrollLeft = 0; }
    window.scrollTo(0, 0);
  }
  function toast(msg) {
    var t = $('rdToast');
    if (!t) { t = document.createElement('div'); t.id = 'rdToast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('on');
    clearTimeout(RD.tt); RD.tt = setTimeout(function () { t.classList.remove('on'); }, 4200);
  }
  /* run our own clicks (Fit view, switching to the plan tab, closing sheets) without counting them as the person acting */
  function synth(fn) { var was = RD._synth; RD._synth = true; try { return fn(); } finally { RD._synth = was; } }
  function acted(e) {
    if (RD._synth || !RD.rt) return;
    if (e && e.target && e.target.closest && e.target.closest('#rdToast')) return;
    RD.acted = true; clearTimeout(RD.rt); RD.rt = 0;
  }
  function toPlan() {
    try { if (window.csDrafts && csDrafts.show && app() && app().classList.contains('draftsmode')) csDrafts.show(false); } catch (e) {}
    try { if (typeof showMerge === 'function') showMerge(false); } catch (e) {}
    var tp = $('tabPlan'); if (tp && !tp.classList.contains('active')) tp.click();
  }
  function land(site) {
    synth(function () { closeSheets(); toPlan(); });
    fit();
    requestAnimationFrame(fit); setTimeout(fit, 350); setTimeout(fit, 900);
    RD.lands++; RD.last = { site: site || siteNow(), at: Date.now() };
    RD.result = null; RD.acted = false; rebase();
    /* let the app finish tidying the opened job, then take the copy again unless the person has already started changing it */
    clearTimeout(RD.rt);
    RD.rt = setTimeout(function () { RD.rt = 0; if (!RD.acted) rebase(); }, 900);
    toast('Opened ' + (siteNow() || site || 'the draft') + ' on the anchor plan. \u270E Amend to change, \u2922 Fit to see it all.');
  }
  RD.land = land;
  /* wait until the app has really swapped the job in, then land */
  /* The app's own write guard treats a Drafts-row tap as "loading a saved job" (not an edit) and lets the loaded copy be
     kept. Start list / Amend opens are the same kind of load, so tell the guard the same way, for exactly as long as the load runs. */
  function loading(on) { try { if (window.csRedo && csRedo.state) csRedo.state.loading = !!on; } catch (e) {} }
  function waitThenLand(site, pre) {
    var n = 0; clearInterval(RD.iv);
    RD.iv = setInterval(function () {
      n++;
      var err = document.querySelector('#draftsPane .drafts-error:not([hidden])');
      if (err && err.textContent) { clearInterval(RD.iv); loading(false); return; }
      var a = app(), inDrafts = a && a.classList.contains('draftsmode'), now = siteNow();
      var swapped = same(now, site) || (pre != null && now && now !== pre);
      if ((!inDrafts && swapped) || n > 80) { clearInterval(RD.iv); setTimeout(function () { loading(false); }, 400); if (n <= 80) land(site); }
    }, 150);
  }

  /* Start list "Open draft" and Amend "Open": the row names one Drive file. Open exactly that file (by its Drive id,
     the n-th file of that exact name when names repeat) with the same loader the Drafts tab uses. */
  function rowName(r) { return ((r.querySelector('b') || {}).textContent || ''); }
  function openByName(b, nm) {
    var box = b.closest('.r').parentNode, rs = box ? box.querySelectorAll('.r') : [], nth = 0;
    for (var i = 0; i < rs.length; i++) { if (rs[i] === b.closest('.r')) break; if (rowName(rs[i]) === nm) nth++; }
    var pre = siteNow();
    var fallback = function () { RD.bypass = true; try { b.click(); } finally { RD.bypass = false; } };
    var site = nm.replace(/^DRAFT\s*\u00B7\s*/i, '').replace(/\.json$/i, '');
    toast('Opening ' + site + '\u2026');
    try {
      google.script.run.withSuccessHandler(function (a) {
        var hit = null, k = 0;
        (Array.isArray(a) ? a : []).forEach(function (x) { if (x && String(x.name || '') === nm) { if (k === nth && !hit) hit = x; k++; } });
        if (!hit || !hit.id || !(window.csDrafts && csDrafts.open)) { fallback(); return; }
        closeSheets();
        loading(true);
        try { csDrafts.open({ id: hit.id, driveId: hit.id, site: site, updatedAt: hit.at || 0 }); } catch (e) { loading(false); fallback(); return; }
        /* the app's open() clears the flag as soon as it returns, but a Drive copy arrives a moment later: hold it until it has landed */
        loading(true);
        waitThenLand(site, pre);
      }).withFailureHandler(fallback).amendDraftList();
    } catch (e) { fallback(); }
  }

  function onClick(e) {
    if (RD.bypass) return;
    var t = e.target && e.target.closest ? e.target : null; if (!t) return;
    var row = t.closest('#draftsPane .drafts-row');
    if (row) { var s = (row.querySelector('.drafts-site') || {}).textContent || ''; waitThenLand(s, null); return; }
    var b = t.closest('button'), bt = b ? (b.textContent || '').trim() : '';
    if (b && (bt === 'Open draft' || bt === 'Open') && b.closest('.r')) {
      var nm = rowName(b.closest('.r'));
      if (!nm || !(window.google && google.script && google.script.run)) return;
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      openByName(b, nm);
    }
  }

  /* fallback only: when Amend's own open reports the draft is open, land on the plan */
  function watchAmend() {
    var am = $('am'); if (!am || am.__rdw) return !!am; am.__rdw = true;
    new MutationObserver(function () {
      var txt = '';
      var ms = am.querySelectorAll('.msg'); for (var i = 0; i < ms.length; i++) if (/^Opened the draft for /.test(ms[i].textContent)) txt = ms[i].textContent;
      if (txt && txt !== RD.amMsg && getComputedStyle(am).display !== 'none') {
        RD.amMsg = txt;
        var site = txt.replace(/^Opened the draft for /, '').replace(/ \u2014 saved .*$/, '');
        setTimeout(function () { land(site); }, 60);
      } else if (!txt) RD.amMsg = '';
    }).observe(am, { childList: true, subtree: true });
    return true;
  }

  /* Fit view in the top bar next to Start / list: always on screen, one tap, view only */
  function fitButton() {
    if ($('rdFit')) return true;
    var rsb = $('rsb'); if (!rsb || !rsb.parentNode) return false;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'rdFit'; b.textContent = '\u2922 Fit';
    b.title = 'Fit view: the whole plan on the screen'; b.setAttribute('aria-label', 'Fit view');
    b.addEventListener('click', function () { synth(function () { toPlan(); fit(); requestAnimationFrame(fit); }); });
    rsb.parentNode.insertBefore(b, rsb.nextSibling);
    return true;
  }

  function init() {
    var st = document.createElement('style'); st.id = 'roofDraftCss'; st.textContent = css; document.head.appendChild(st);
    document.addEventListener('click', onClick, true);
    ['click', 'pointerdown', 'touchstart', 'keydown', 'input', 'change'].forEach(function (ev) { document.addEventListener(ev, acted, true); });
    ['input', 'change'].forEach(function (ev) { document.addEventListener(ev, markDirty, true); });
    document.addEventListener('pointerup', function (e) { if (e.target && e.target.id === 'c') markDirty(e); }, true);
    window.addEventListener('resize', function () { var h = $('rdHead'), p = $('draftsPane'); if (h && p) head(); });
    (function first() { var n = 0; (function t() { if (RD.acted) return; if (window.csRedo && csRedo.snapLive && n++ > 8) return rebase(); setTimeout(t, 400); })(); })();
    var tries = 0;
    (function go() {
      var pane = $('draftsPane'), ok = watchAmend(), fb = fitButton();
      if (window.csDrafts && csDrafts.show && !RD.wrapped) {
        RD.wrapped = true;
        var orig = csDrafts.show;
        csDrafts.show = function (on) { var r = orig.apply(this, arguments); if (on) decorate(); return r; };
      }
      if (pane && !pane.__rdo) {
        pane.__rdo = true;
        var list = pane.querySelector('.drafts-list');
        if (list) new MutationObserver(function () { decorate(); }).observe(list, { childList: true });
        decorate();
      }
      if ((!pane || !ok || !fb) && tries++ < 150) setTimeout(go, 200);
    })();
    var td2 = $('tabDrafts'); if (td2) td2.addEventListener('click', function () { setTimeout(function () { var p = $('draftsPane'); if (p && !p.__rdo) { p.__rdo = true; var l = p.querySelector('.drafts-list'); if (l) new MutationObserver(decorate).observe(l, { childList: true }); } decorate(); }, 0); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
