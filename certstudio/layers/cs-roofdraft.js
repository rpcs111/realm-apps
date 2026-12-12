/* Cert Studio roof drafts layer (12 Dec 2026).
   1. Drafts is one simple step: a big Save-now button with a plain saved line, and every row opens with one tap.
   2. Opening a draft from anywhere (Drafts tab, Start list, Amend) lands straight on the Anchor plan, whole plan fitted,
      sheets closed, tabs and Amend one tap away. View only: it never changes the draft data format.
   Adds no Delete / Clear / bin / x control. Edits no protected file: it sits on top as its own script. */
(function () {
  'use strict';
  if (window.__roofDraft) return;
  var RD = window.__roofDraft = { lands: 0, last: null };
  function $(id) { return document.getElementById(id); }
  function app() { return document.querySelector('.app'); }
  function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  function same(a, b) { a = norm(a); b = norm(b); return !!a && !!b && (a === b || a.indexOf(b) === 0 || b.indexOf(a) === 0); }
  function siteNow() { var s = $('site'); return s ? String(s.value || '').trim() : ''; }
  function hm(t) { try { return new Date(t).toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } }

  var css =
    '#rdHead{max-width:46rem;margin:0 0 14px;display:flex;flex-direction:column;gap:8px}' +
    '#rdSave{min-height:52px;min-width:44px;width:100%;border:0;border-radius:10px;background:#22c55e;color:#06210f;font:700 17px/1.2 system-ui,sans-serif;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '#rdSave[aria-disabled="true"]{background:#2C3A3C;color:#98A8A5}' +
    '.rd-line{margin:0;font-size:14px;line-height:1.4;color:var(--muted,#98A8A5)}' +
    '.rd-line b{color:var(--ink,#E6ECEA)}' +
    '#draftsPane .drafts-row{min-height:60px;padding:12px 14px}' +
    '#draftsPane .drafts-row .rd-go{font-size:13px;color:#4ade80;font-weight:600}' +
    '#rdToast{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:40;max-width:min(92vw,520px);' +
      'padding:10px 14px;border-radius:10px;background:rgba(10,18,16,.94);color:#E6ECEA;border:1px solid #22c55e;font:14px/1.35 system-ui,sans-serif;' +
      'pointer-events:none;opacity:0;transition:opacity .25s}' +
    '#rdToast.on{opacity:1}';

  /* ---------- 1. Drafts: one simple step ---------- */
  function head() {
    var pane = $('draftsPane'); if (!pane) return;
    var lead = pane.querySelector('.drafts-lead');
    if (lead) lead.textContent = 'Tap a site to open it straight on the anchor plan.';
    var h = $('rdHead');
    if (!h) {
      h = document.createElement('div'); h.id = 'rdHead';
      h.innerHTML = '<button type="button" id="rdSave"></button><p class="rd-line" id="rdSaved"></p><p class="rd-line" id="rdCheck"></p>';
      var list = pane.querySelector('.drafts-list');
      pane.insertBefore(h, list || null);
      $('rdSave').addEventListener('click', saveNow);
    }
    var site = siteNow(), b = $('rdSave');
    b.textContent = site ? '\uD83D\uDCBE Save this draft now' : '\uD83D\uDCBE Save draft';
    b.setAttribute('aria-disabled', site ? 'false' : 'true');
    if (!site) {
      $('rdSaved').textContent = 'Why not: there is no site address yet. Type the address on the anchor plan first \u2014 drafts are filed under it.';
      $('rdCheck').textContent = '';
    } else {
      $('rdSaved').innerHTML = '';
      $('rdSaved').appendChild(document.createTextNode(RD.savedAt ? 'Saved on this device at ' + hm(RD.savedAt) + ': ' : 'Auto-save is on for '));
      var bb = document.createElement('b'); bb.textContent = site; $('rdSaved').appendChild(bb);
      $('rdCheck').textContent = 'You can check this: it is the row below marked Last edited, newest first.';
    }
  }
  function saveNow() {
    if (!siteNow()) { head(); return; }
    try { if (window.csDrafts && csDrafts.upsert) csDrafts.upsert(); RD.savedAt = Date.now(); } catch (e) { RD.savedAt = 0; }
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
    var heads = document.querySelectorAll('b');
    var ids = ['am'];
    ids.forEach(function (id) {
      var box = $(id); if (!box || getComputedStyle(box).display === 'none') return;
      var bs = box.querySelectorAll('button');
      for (var i = 0; i < bs.length; i++) if ((bs[i].textContent || '').trim() === 'Close') { bs[i].click(); return; }
    });
    for (var j = 0; j < heads.length; j++) {
      if ((heads[j].textContent || '') !== 'Cert Studio - start here') continue;
      var row = heads[j].parentNode, bs2 = row ? row.querySelectorAll('button') : [];
      for (var k = 0; k < bs2.length; k++) if ((bs2[k].textContent || '').trim() === 'Close' && bs2[k].offsetParent) { bs2[k].click(); break; }
    }
  }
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
  function land(site) {
    closeSheets();
    try { if (window.csDrafts && csDrafts.show && app() && app().classList.contains('draftsmode')) csDrafts.show(false); } catch (e) {}
    try { if (typeof showMerge === 'function') showMerge(false); } catch (e) {}
    var tp = $('tabPlan'); if (tp && !tp.classList.contains('active')) tp.click();
    fit();
    requestAnimationFrame(fit); setTimeout(fit, 350); setTimeout(fit, 900);
    RD.lands++; RD.last = { site: site || siteNow(), at: Date.now() };
    toast('Opened ' + (site || siteNow() || 'the draft') + ' on the anchor plan. Tap \u270E Amend to change anything.');
  }
  RD.land = land;
  /* wait until the app has really swapped the job in, then land */
  function waitThenLand(site) {
    var n = 0; clearInterval(RD.iv);
    RD.iv = setInterval(function () {
      n++;
      var err = document.querySelector('#draftsPane .drafts-error:not([hidden])');
      if (err && err.textContent) { clearInterval(RD.iv); return; }
      var a = app(), inDrafts = a && a.classList.contains('draftsmode');
      if ((!inDrafts && same(siteNow(), site)) || n > 66) { clearInterval(RD.iv); if (n <= 66) land(site); }
    }, 150);
  }

  function onClick(e) {
    var t = e.target && e.target.closest ? e.target : null; if (!t) return;
    var row = t.closest('#draftsPane .drafts-row');
    if (row) { var s = (row.querySelector('.drafts-site') || {}).textContent || ''; waitThenLand(s); return; }
    /* Start list "Open draft" and Amend's "Open": open it directly (one tap) with the same loader the Drafts tab uses,
       not through the Amend sheet two-step, so the address, plan and certificate all swap together */
    var b = t.closest('button'), bt = b ? (b.textContent || '').trim() : '';
    if (b && (bt === 'Open draft' || bt === 'Open') && b.closest('.r')) {
      var nm = ((b.closest('.r').querySelector('b') || {}).textContent || '').replace(/^DRAFT\s*\u00B7\s*/i, '').replace(/\.json$/i, '');
      var jobs = []; try { jobs = (window.csDrafts && csDrafts.list) ? csDrafts.list() : []; } catch (x) {}
      for (var i = 0; i < jobs.length; i++) {
        if (same(jobs[i].site, nm) && (jobs[i].data || jobs[i].driveId)) {
          e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
          closeSheets();
          try { csDrafts.open(jobs[i]); } catch (x2) {}
          waitThenLand(jobs[i].site);
          return;
        }
      }
    }
  }

  /* Amend's own "Open an incomplete cert" path: when it reports the draft is open, land on the plan */
  function watchAmend() {
    var am = $('am'); if (!am || am.__rdw) return !!am; am.__rdw = true;
    new MutationObserver(function () {
      var m = am.querySelector('.msg'), txt = '';
      var ms = am.querySelectorAll('.msg'); for (var i = 0; i < ms.length; i++) if (/^Opened the draft for /.test(ms[i].textContent)) txt = ms[i].textContent;
      if (txt && txt !== RD.amMsg && getComputedStyle(am).display !== 'none') {
        RD.amMsg = txt;
        var site = txt.replace(/^Opened the draft for /, '').replace(/ \u2014 saved .*$/, '');
        setTimeout(function () { land(site); }, 60);
      } else if (!txt) RD.amMsg = '';
    }).observe(am, { childList: true, subtree: true });
    return true;
  }

  function init() {
    var st = document.createElement('style'); st.id = 'roofDraftCss'; st.textContent = css; document.head.appendChild(st);
    document.addEventListener('click', onClick, true);
    var tries = 0;
    (function go() {
      var pane = $('draftsPane'), ok = watchAmend();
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
      var td = $('tabDrafts'); if (td && !td.__rd) { td.__rd = true; td.addEventListener('click', function () { setTimeout(decorate, 0); }); }
      if ((!pane || !ok) && tries++ < 150) setTimeout(go, 200);
    })();
    /* the Drafts pane may be created on first open */
    var td2 = $('tabDrafts'); if (td2) td2.addEventListener('click', function () { setTimeout(function () { var p = $('draftsPane'); if (p && !p.__rdo) { p.__rdo = true; var l = p.querySelector('.drafts-list'); if (l) new MutationObserver(decorate).observe(l, { childList: true }); } decorate(); }, 0); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
