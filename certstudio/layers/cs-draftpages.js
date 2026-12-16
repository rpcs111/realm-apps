/* cs-draftpages.js - Cert Studio: draft pages, plain heading, info@ shown (16 Dec 2026).
   Held copy only. Not live. Needs a gate and the owner's named yes before it goes anywhere.
   A layer on top of the page: no protected file is touched, the saved draft format is unchanged,
   no Delete, Clear, bin or cross control is added (the page picker closes with Done). */
(function () {
  'use strict';
  if (window.__csDraftPages) return;
  var API = window.__csDraftPages = { ready: false };
  var INFO = 'info@realmpcs.com';
  function $(i) { return document.getElementById(i); }
  function q(s, r) { return (r || document).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function mk(t, id, txt) { var e = document.createElement(t); if (id) e.id = id; if (txt != null) e.textContent = txt; return e; }
  function St() { try { return typeof S !== 'undefined' ? S : null; } catch (e) { return null; } }
  function Ct() { try { return typeof C !== 'undefined' ? C : null; } catch (e) { return null; } }
  function shown(e) { if (!e) return false; var cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return false; var r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; }
  var de = document.documentElement;

  var css = mk('style', 'csDraftPagesCss');
  css.textContent = [
    '#csPgBar{position:fixed;z-index:50;display:none;align-items:center;gap:6px;padding:4px;border-radius:26px;background:#0d1114;border:1px solid #2a3a44;box-shadow:0 4px 14px rgba(0,0,0,.45);font:600 14px system-ui,sans-serif;color:#e8f4ff}',
    'html.csPgOn #csPgBar{display:flex}',
    '#csPgBar button{min-width:44px;min-height:44px;box-sizing:border-box;border:1px solid #2f6f9a;background:#10202c;color:#e8f4ff;border-radius:22px;font:600 15px system-ui,sans-serif;cursor:pointer;padding:0 12px;touch-action:manipulation}',
    '#csPgBar button[aria-disabled="true"]{opacity:.35;cursor:default}',
    '#csPgLbl{max-width:46vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    'html.csPgOn .top #pgPrev,html.csPgOn .top #pgNext,html.csPgOn .top #pgLbl,html.csPgOn #symBar .sbnav{display:none!important}',
    '#csPgPick{position:fixed;inset:0;z-index:99990;background:rgba(0,0,0,.5);display:none}',
    '#csPgPick.on{display:block}',
    '#csPgPick .p{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(420px,92vw);max-height:80vh;overflow:auto;box-sizing:border-box;background:#0d1114;border:1px solid #2a3a44;border-radius:14px;padding:12px;color:#e8f4ff;font:14px system-ui,sans-serif}',
    '#csPgPick .hd{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}',
    '#csPgPick .hd b{font-size:16px}',
    '#csPgPick button{min-height:44px;min-width:44px;box-sizing:border-box;border:1px solid #2f6f9a;background:#10202c;color:#e8f4ff;border-radius:10px;font:600 15px system-ui,sans-serif;cursor:pointer;padding:0 14px}',
    '#csPgPick .row{display:block;width:100%;text-align:left;margin:6px 0 0}',
    '#csPgPick .row.cur{background:#1f6fa8;border-color:#4fa3e0}',
    '#csPgNote{position:fixed;left:50%;transform:translateX(-50%);bottom:84px;z-index:99995;pointer-events:none;background:#0d1114;color:#e8f4ff;border:1px solid #2f6f9a;border-radius:10px;padding:9px 14px;font:600 14px system-ui,sans-serif;max-width:90vw;display:none}',
    '#csInfoAcct{margin-left:auto;align-self:center;font:600 13px system-ui,sans-serif;color:#9fc3dc;white-space:nowrap;padding:0 10px}',
    '@media (max-width:599px){#csInfoAcct{display:none}}',
    '#csAcct>:not(.cs-note){display:none!important}',
    '#csAcct:has(.cs-note:empty),#csAcct:not(:has(.cs-note)){display:none!important}',
    '.csNoSignIn{display:none!important}',
    'html body button.amx{display:none!important}',
    '#am .csChkOff{display:none!important}',
    'html body #certPane .iaudtitle button.amx{display:inline-flex!important}',
    'html body #certPane .iaudtitle button.amx{min-height:44px!important;min-width:44px!important;box-sizing:border-box!important;align-items:center!important;justify-content:center!important}',
    '#cSysMsg.csDrvOff{display:none!important}',
    '@media (max-width:599px){html.csPgOn #certPane,html.csPgOn #certPane .main,html.csPgOn body{padding-bottom:110px!important;scroll-padding-bottom:110px!important}}',
    'html.csRedoPick #redoPane{visibility:hidden!important;pointer-events:none!important}',
    '.csBkRow{border-left:5px solid #2e7d32}',
    '.csBkRow button{min-height:44px}',
    '.csAcctLine{font:600 13px system-ui,sans-serif;color:#2e5d7a;margin:4px 0 8px}'
  ].join('\n');
  document.head.appendChild(css);

  /* ---------- page bar ---------- */
  var bar = mk('div', 'csPgBar'); bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Pages of this job');
  var bPrev = mk('button', 'csPgPrev', '\u25C0'); bPrev.type = 'button'; bPrev.setAttribute('aria-label', 'Previous page');
  var bLbl = mk('button', 'csPgLbl', 'Page 1 of 1'); bLbl.type = 'button'; bLbl.setAttribute('aria-label', 'Pick a page');
  var bNext = mk('button', 'csPgNext', '\u25B6'); bNext.type = 'button'; bNext.setAttribute('aria-label', 'Next page');
  bar.appendChild(bPrev); bar.appendChild(bLbl); bar.appendChild(bNext);
  var pick = mk('div', 'csPgPick'); var pp = mk('div'); pp.className = 'p'; pick.appendChild(pp);
  var note = mk('div', 'csPgNote');

  function count() { var s = St(); return s && s.pages ? Math.max(1, s.pages.length) : 1; }
  function idx() { var s = St(); return s ? Math.max(0, Math.min(count() - 1, s.pi || 0)) : 0; }
  function pname(i) { var s = St(); var o = s && s.pages && s.pages[i]; var n = i === idx() ? (s && s.name) : (o && o.name); return String(n || '').trim(); }
  function total() { return count() + (redoJob ? 1 : 0); }
  function label(i) { var n = pname(i); return 'Page ' + (i + 1) + ' of ' + total() + (n ? ' \u00B7 ' + n : ''); }
  function go(i) {
    var s = St(); if (!s || !s.pages) return false;
    var n = s.pages.length; i = Math.max(0, Math.min(n - 1, i));
    if (i === (s.pi || 0)) { sync(true); return true; }
    if (typeof pageSnap === 'function' && typeof pageApply === 'function') {
      pageSnap(); try { if (typeof save === 'function') save(); } catch (e) {}
      pageApply(i); try { if (typeof save === 'function') save(); } catch (e) {}
    } else {
      var guard = 40; while ((s.pi || 0) !== i && guard--) { var b = i < (s.pi || 0) ? $('pgPrev') : $('pgNext'); if (!b) break; b.click(); }
    }
    sync(true); return (St().pi || 0) === i;
  }
  API.go = go; API.count = count; API.index = idx;
  bPrev.addEventListener('click', function () { if (onCert()) { goPlanPage(count() - 1); return; } if (idx() > 0) go(idx() - 1); });
  bNext.addEventListener('click', function () { if (onCert()) return; if (idx() < count() - 1) go(idx() + 1); else if (redoJob) goCert(); });
  bLbl.addEventListener('click', openPick);

  function openPick() {
    pp.innerHTML = '';
    var hd = mk('div'); hd.className = 'hd'; hd.appendChild(mk('b', null, 'Pages of this job'));
    var done = mk('button', 'csPgDone', 'Done'); done.type = 'button'; done.addEventListener('click', closePick); hd.appendChild(done);
    pp.appendChild(hd);
    for (var i = 0; i < count(); i++) (function (i) {
      var b = mk('button', null, (i + 1) + '  ' + (pname(i) || 'Page ' + (i + 1))); b.type = 'button'; b.className = 'row' + (i === idx() ? ' cur' : '');
      b.setAttribute('data-page', String(i));
      b.addEventListener('click', function () { go(i); closePick(); });
      pp.appendChild(b);
    })(i);
    if (redoJob) {
      var bc = mk('button', null, (count() + 1) + '  Certificate'); bc.type = 'button'; bc.className = 'row' + (onCert() ? ' cur' : '');
      bc.setAttribute('data-page', 'cert');
      bc.addEventListener('click', function () { goCert(); closePick(); });
      pp.appendChild(bc);
    }
    pick.classList.add('on');
  }
  function closePick() { pick.classList.remove('on'); }
  pick.addEventListener('click', function (e) { if (e.target === pick) closePick(); });

  function onPlan() { var t = $('tabPlan'); return !t || t.classList.contains('active'); }
  function sheetOpen() {
    var am = $('am'), rs = $('rs'), side = q('.app > aside.side:not(.certrail)');
    return (am && shown(am)) || (rs && shown(rs)) || pick.classList.contains('on') || de.classList.contains('csStampsOpen') || !!(side && side.classList.contains('csFly'));
  }
  function place() {
    var c = $('c'); if (!c) return;
    var r = c.getBoundingClientRect(), st = q('.stage') || c.parentElement, sr = st.getBoundingClientRect();
    if (sr.width < 10) sr = { left: 0, right: innerWidth };
    var bw = bar.offsetWidth || 200, bh = bar.offsetHeight || 54;
    var l = Math.max(sr.left, 0), rt = Math.min(sr.right, innerWidth);
    var railEl = $('csRail'); if (railEl && shown(railEl)) l = Math.max(l, railEl.getBoundingClientRect().right + 4);
    if (onCert()) { var cp = $('certPane') || q('.main'); if (cp && shown(cp)) { var cr = cp.getBoundingClientRect(); l = Math.max(l, cr.left); rt = Math.min(rt, cr.right); } }
    var left = Math.round(Math.min(Math.max(l + (rt - l) / 2 - bw / 2, l, 4), innerWidth - bw - 4));
    var top = onCert() ? innerHeight - bh - 8 : r.bottom + 8; if (top + bh > innerHeight - 6) top = innerHeight - bh - 8;
    bar.style.left = left + 'px'; bar.style.top = Math.round(top) + 'px';
  }
  var lastKey = '';
  function sync(force) {
    var n = count(), i = idx();
    var cert = onCert() && redoJob;
    var on = (n > 1 || redoJob) && (onPlan() || cert) && !sheetOpen();
    de.classList.toggle('csPgOn', on);
    var key = [on, n, i, pname(i), innerWidth, innerHeight, cert, redoJob].join('|');
    if (!force && key === lastKey) { if (on) place(); return; }
    lastKey = key;
    bLbl.textContent = cert ? 'Certificate \u00B7 page ' + total() + ' of ' + total() : label(i);
    bPrev.setAttribute('aria-disabled', (!cert && i <= 0) ? 'true' : 'false');
    bNext.setAttribute('aria-disabled', (cert || (i >= n - 1 && !redoJob)) ? 'true' : 'false');
    if (on) place();
  }
  API.sync = sync;

  /* ---------- a draft opened: land on the plan, pages ready ---------- */
  var lastS = null, lastPages = null;
  function say(t) { note.textContent = t; note.style.display = 'block'; clearTimeout(say.t); say.t = setTimeout(function () { note.style.display = 'none'; }, 2600); }
  function opened() {
    var s = St(); if (!s) return;
    if (redoJob && Date.now() - redoAt > 1500) redoJob = false;
    var am = $('am');
    if (am && shown(am)) {
      var m = q('.msg', am);
      if (m && /^Opened the draft for/.test(m.textContent || '')) {
        var cl = qa('button', am).filter(function (b) { return (b.textContent || '').trim() === 'Close'; })[0];
        if (cl) cl.click();
      }
    }
    var tp = $('tabPlan'); if (tp && !tp.classList.contains('active') && s.site && Date.now() - redoAt > 4000) tp.click();
    account();
    if (s.site && count() > 1) say('Opened ' + s.site + ' \u00B7 ' + count() + ' pages. Use \u25C0 \u25B6 or tap the page name.');
    sync(true);
  }
  function watch() {
    var s = St();
    if (s && (s !== lastS || s.pages !== lastPages)) {
      var first = lastS === null; lastS = s; lastPages = s.pages;
      if (!first) setTimeout(opened, 60); else account();
    }
    sync(false);
  }

  /* ---------- account shown as info@, never a person's name ---------- */
  function account() {
    var sb = $('appShellBar');
    if (sb && !$('csInfoAcct')) { var a = mk('span', 'csInfoAcct', INFO); a.title = 'Account: ' + INFO; var mic = $('micChatBtn'); if (mic && mic.parentNode === sb) sb.insertBefore(a, mic); else sb.appendChild(a); }
    ['rs', 'am'].forEach(function (id) {
      var box = $(id); if (!box || !shown(box)) return; var p = q('.p', box) || box;
      if (!q('.csAcctLine', p)) { var l = mk('div', null, 'Account: ' + INFO); l.className = 'csAcctLine'; var h = q('h2,h3,b', p); p.insertBefore(l, p.firstChild ? p.firstChild.nextSibling : null); }
    });
  }
  /* ---------- hide the Diary / Gmail / Drive check panel in Amend ---------- */
  function checks() {
    var am = $('am'); if (!am) return;
    qa('h3', am).forEach(function (h) {
      if (!/^In alliance/.test((h.textContent || '').trim()) || h.classList.contains('csChkOff')) return;
      var e = h;
      while (e) { var nx = e.nextElementSibling; e.classList.add('csChkOff'); if (!nx || /^H3$/.test(nx.tagName)) break; e = nx; }
    });
  }

  /* ---------- plain heading: no names of helpers on screen ---------- */
  function words() {
    qa('[aria-label],[title],[placeholder]').forEach(function (e) {
      ['aria-label', 'title', 'placeholder'].forEach(function (k) { var v = e.getAttribute(k); if (v && /\bbots?\b/i.test(v)) e.setAttribute(k, v.replace(/\s*\b(to|for|with)\s+the\s+bots?\b/gi, '').replace(/\s*\bthe\s+bots?\b/gi, '').replace(/\s*\bbots?\b/gi, '').trim() || 'Talk'); });
    });
  }

  /* ---------- no sign-in banner: the app is info@ already ---------- */
  var NOSIGN = /sign-in (for this page |here )?isn\u2019t set up|sign-in for this page isn't set up|until the info@ sign-in is set up|Switch to info@|open the Google version for now|opens the Google version for now|work in the Google version for now/i;
  function banner() {
    qa('#csAcct, .cs-why, [id$="Why"], .msg, small, span, p, div.hint').forEach(function (e) {
      if (e.classList.contains('csNoSignIn') || e.children.length > 3) return;
      var t = e.textContent || ''; if (t.length < 400 && NOSIGN.test(t)) e.classList.add('csNoSignIn');
    });
  }

  /* ---------- Redo cert in one tap: no pop-ups, straight to the editable certificate ---------- */
  var RE_OK = /^(Start the re-cert now\?|Add the old certificate.s details to the CURRENT job\?)/;
  var RE_QUIET = /^The old anchor plan is on the plan as an overlay/;
  var oConfirm = window.confirm, oAlert = window.alert, redoArmed = 0, redoAt = 0;
  window.confirm = function (m) { if (RE_OK.test(String(m || ''))) return true; return oConfirm.apply(window, arguments); };
  window.alert = function (m) { if (RE_QUIET.test(String(m || ''))) return; return oAlert.apply(window, arguments); };
  var redoTapAt = 0;
  /* gated copy: Redo opens its own "Pick the cert" pane first. One tap = the file picker; after the file is read,
     its own reader applies it and shows its Redo pane again - step back out to the editable pages. */
  function gatedAfterPick() {
    var pane = $('redoPane'); if (!pane) return;
    /* gated Redo on its Read step closes its own pane once the file is read: still apply the picked file */
    if (!pane.classList.contains('on') && !(gatedPickTap && Date.now() - gatedPickTap < 600000)) return;
    if (Date.now() - redoTapAt > 600000) return;
    var back = $('rdxExit'); if (back && !shown(back)) back = null;
    var c = Ct();
    if ($('rdApply') && (!(c && c.site) || (gatedPickTap && Date.now() - gatedPickTap < 600000 && !gatedApplied))) { gatedApplied = Date.now();
      /* the file was picked straight into the reader (gated Redo was on its Read step): start the re-cert now */
      redoAt = Date.now(); try { $('rdApply').click(); } catch (x) {}
    }
    back = $('rdxExit');
    if (back) { back.click(); }
    var pz = $('redoPane'); if (pz) pz.style.removeProperty('visibility');
    setTimeout(landCert, 150);
  }
  function redoHooks() {
    var rb = $('redoBtn'), fi = $('rdFile');
    if (!document.__csRedoOne) {
      document.__csRedoOne = true;
      /* window bubble phase: after the page's own Redo handler has opened its Redo window or pane */
      window.addEventListener('click', function (e) {
        var t = e.target && e.target.closest && e.target.closest('#redoBtn'); if (!t) return;
        redoArmed = Date.now();
        if ($('rdxPickMsg')) return; /* gated copy: handled below */
        var fi = $('rdFile');
        if (fi && $('rdModal')) { try { fi.click(); } catch (x) {} }
      }, false);
      /* gated copy: its Redo handler stops the click at the button, so watch in capture and act right after the tap (still inside the tap) */
      window.addEventListener('click', function (e) {
        var t = e.target && e.target.closest && e.target.closest('#redoBtn'); if (!t) return;
        redoArmed = Date.now();
        Promise.resolve().then(function () {
          var pn = $('redoPane'); if (!pn || jobHasReport()) return;
          var pb = $('rdxPdf');
          if (pb && shown(pb)) { redoTapAt = Date.now(); pb.click(); return; }
          /* gated Redo went straight to its Read step (a draft is open): open the picker itself */
          var fi = $('rdFile'); if (fi) { redoTapAt = Date.now(); redoArmed = Date.now(); try { fi.click(); } catch (x) {} }
        });
        setTimeout(function () { var pb = $('rdxPdf'); if (pb && shown(pb) && Date.now() - redoTapAt > 5000) { redoTapAt = Date.now(); pb.click(); } }, 0);
      }, true);
    }
    var fd = $('rdFound'), ap = $('rdApply');
    if (fd && ap && !fd.__csOne) {
      fd.__csOne = true;
      new MutationObserver(function () {
        if (fd.hidden || !redoArmed || Date.now() - redoArmed > 180000) return;
        redoArmed = 0;
        if ($('redoPane')) { setTimeout(gatedAfterPick, 300); setTimeout(gatedAfterPick, 1200); return; }
        setTimeout(function () { redoAt = Date.now(); ap.click(); setTimeout(landCert, 150); setTimeout(landCert, 700); }, 60);
      }).observe(fd, { attributes: true, attributeFilter: ['hidden'] });
    }
  }
  function landCert() {
    var m = $('rdModal'); if (m) m.classList.remove('on');
    var tc = $('tabCert'); if (tc && !tc.classList.contains('active')) { tc.click(); try { if (!tc.classList.contains('active') && typeof showTab === 'function') showTab(true); } catch (x) {} }
    window.scrollTo(0, 0);
    if (!landCert.t || Date.now() - landCert.t > 2000) { landCert.t = Date.now(); say(bkDoneTap && Date.now() - bkDoneTap < 600000 ? 'Previous job saved to Drafts' : 'Re-cert started. Type straight into the certificate.'); }
    sync(true);
  }
  var gatedPickTap = 0, gatedApplied = 0;
  API.redoHooks = redoHooks;
  window.addEventListener('click', function (e) {
    var t = e.target && e.target.closest && e.target.closest('#redoBtn'); if (!t) return;
    bkTap = Date.now();
    if (backupJob()) bkDoneTap = bkTap;
    var pn = $('redoPane') || $('rdxExit') || $('tabDrafts');
    if (pn && !jobHasReport()) {
      setTimeout(function () { var p2 = $('redoPane'); if (p2 && p2.classList.contains('on') && Date.now() - gatedPickTap < 600000) p2.style.setProperty('visibility', 'hidden', 'important'); }, 0);
      de.classList.add('csRedoPick'); pn.style.setProperty('visibility', 'hidden', 'important');
      gatedPickTap = Date.now(); gatedApplied = 0;
      var pb = $('rdxPdf');
      if (!(pb && shown(pb))) { var fi = $('rdFile'); if (fi) { redoTapAt = Date.now(); redoArmed = Date.now(); try { fi.click(); } catch (x) {} } }
    }
  }, true);
  window.addEventListener('focus', function () { setTimeout(function () { var pn = $('redoPane'); if (!pn || !pn.classList.contains('on')) de.classList.remove('csRedoPick'); }, 800); });
  /* the clearing step itself: back up right before resetBoth if the tap did not already */
  function hookReset() {
    try {
      if (typeof resetBoth === 'function' && !resetBoth.__csBk) {
        var o = resetBoth;
        var w = function () { if (!(bkDoneTap && Date.now() - bkDoneTap < 600000)) { backupJob(); } return o.apply(this, arguments); };
        w.__csBk = true; resetBoth = w;
      }
    } catch (e) {}
  }


  /* ---------- Redo cert on a job that already has its old report: one tap opens THAT job's pages ---------- */
  var redoJob = false, redoKeep = null, redoDated = '';
  function jobHasReport() {
    var s = St(); if (!s || !s.site) return false;
    if (s.aerial) return true;
    return (s.pages || []).some(function (p) { return p && p.aerial; });
  }
  function plusYear(d) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); if (!m) return d; return (+m[1] + 1) + '-' + m[2] + '-' + m[3]; }
  function closeRedoUi() {
    var pz = $('redoPane'); if (pz) pz.style.removeProperty('visibility'); de.classList.remove('csRedoPick');
    var m = $('rdModal'); if (m) m.classList.remove('on');
    var pane = $('redoPane'); if (pane && pane.classList.contains('on')) { var x = $('rdxExit'); if (x) x.click(); }
  }
  function useOldPlanImage() {
    /* the old plan came in as an overlay on a blank aerial: make it page 1's plan itself */
    var s = St(); if (!s) return;
    var ov = (s.ovl || []).filter(function (o) { return o && o.src && /^Old cert/.test(o.name || ''); });
    if (!s.aerial && ov.length) {
      var o = ov[ov.length - 1];
      s.ovl = (s.ovl || []).filter(function (x) { return ov.indexOf(x) < 0; });
      try { if (typeof loadAerial === 'function') loadAerial(o.src); else s.aerial = o.src; } catch (e) { s.aerial = o.src; }
      try { pageSnap(); } catch (e) {}
    }
    /* page 1 first */
    if ((s.pages || []).length > 1 || (s.pi || 0) !== 0) { try { if ((s.pi || 0) !== 0) { pageSnap(); pageApply(0); } } catch (e) {} }
  }
  function restoreKept() {
    /* put back the job's own plan if the redo cleared it */
    var s = St(), k = redoKeep; if (!s || !k) return;
    if (!s.site && k.site) s.site = k.site;
    if (!(s.aerial) && k.aerial) { s.aerial = k.aerial; }
    if ((s.pages || []).length <= 1 && k.pages && k.pages.length > 1) { s.pages = k.pages; }
  }
  function landPlan() {
    closeRedoUi();
    restoreKept();
    useOldPlanImage();
    var am = $('am'); if (am && shown(am)) { var cl = qa('button', am).filter(function (b) { return (b.textContent || '').trim() === 'Close'; })[0]; if (cl) cl.click(); }
    var tp = $('tabPlan'); if (tp && !tp.classList.contains('active')) tp.click();
    try { pageSnap(); save(); } catch (e) {}
    try { if (typeof draw === 'function') draw(); } catch (e) {}
    window.scrollTo(0, 0);
    redoAt = Date.now();
    say('Re-cert: page 1 is the old anchor plan. Next goes on to the certificate.');
    sync(true);
  }
  function redoFromJob() {
    var s = St(), c = Ct();
    redoKeep = { site: s.site, aerial: s.aerial, pages: JSON.parse(JSON.stringify(s.pages || [])) };
    if (!redoDated && s.csRedoDated) redoDated = s.csRedoDated;
    redoJob = true; redoAt = Date.now();
    /* dates move on a year from the old report, and stay editable */
    try {
      if (c) {
        var base = c.date || s.date;
        var tag = 'done|' + (redoKeep.site || '');
        if (base && redoDated !== tag) { c.date = plusYear(base); c.conducted = c.date; c.due = plusYear(c.date); s.date = c.date; s.due = c.due; redoDated = tag; try { s.csRedoDated = tag; } catch (e) {} }
        else if (s.csRedoDated) redoDated = s.csRedoDated;
      }
      if (typeof syncUI === 'function') syncUI(); if (typeof cSync === 'function') cSync();
    } catch (e) {}
    landPlan();
    setTimeout(landPlan, 400);
  }
  API.redoFromJob = redoFromJob;
  window.addEventListener('click', function (e) {
    var t = e.target && e.target.closest && e.target.closest('#redoBtn'); if (!t) return;
    if (!jobHasReport()) return;
    e.preventDefault(); e.stopImmediatePropagation();
    redoFromJob();
  }, true);

  /* page bar also runs on to the certificate: plan pages first, then the certificate */
  function onCert() { var t = $('tabCert'); return !!(t && t.classList.contains('active')); }
  function goCert() { var t = $('tabCert'); if (t) t.click(); window.scrollTo(0, 0); sync(true); }
  function goPlanPage(i) { var t = $('tabPlan'); if (t && !t.classList.contains('active')) t.click(); go(i); sync(true); }



  /* ---------- r3 fixes (ELON r2) ---------- */
  /* 1. Before any Redo clears the job, keep the whole current job (all 4 storage keys) as a draft on this phone */
  var BK = 'cs-draftpages-redo-backups-v1', BKKEYS = ['realm-stamper', 'realm-cert', 'cs-jobs-v1', 'realm-resume-v1'];
  var bkTap = 0, bkDoneTap = 0;
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function jobNow() {
    var s = St(), c = Ct();
    var has = !!(s && (s.site || (s.items || []).length || s.aerial || (s.pages || []).some(function (p) { return p && ((p.items || []).length || p.aerial); }))) || !!(c && (c.site || c.client || c.building));
    return has;
  }
  function backups() { try { var a = JSON.parse(lsGet(BK) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function backupJob() {
    if (!jobNow()) return false;
    try { if (typeof save === 'function') save(); } catch (e) {}
    try { if (typeof cSave === 'function') cSave(); } catch (e) {}
    var o = {}; BKKEYS.forEach(function (k) { var v = lsGet(k); if (v != null) o[k] = v; });
    if (!Object.keys(o).length) return false;
    var s = St(), c = Ct();
    var site = (s && s.site) || (c && c.site) || 'Untitled job';
    var a = backups();
    var last = a[a.length - 1];
    if (last && JSON.stringify(last.keys) === JSON.stringify(o)) return true; /* same job already kept */
    a.push({ id: 'bk' + Date.now().toString(36), at: Date.now(), site: site, keys: o });
    try { localStorage.setItem(BK, JSON.stringify(a)); } catch (e) { return false; }
    return true;
  }
  function restoreBackup(id) {
    var b = backups().filter(function (x) { return x.id === id; })[0]; if (!b) return;
    backupJob(); /* keep whatever is open now as well */
    BKKEYS.forEach(function (k) { if (b.keys[k] != null) { try { localStorage.setItem(k, b.keys[k]); } catch (e) {} } });
    try { sessionStorage.setItem('cs-draftpages-restored', b.site || ''); } catch (e) {}
    location.reload();
  }
  function bkLabel(b) { var d = new Date(b.at); return 'DRAFT \u00B7 ' + (b.site || 'Untitled job') + ' \u00B7 saved before Redo ' + d.toLocaleString(); }
  function bkRow(b, gated) {
    var d = mk('div', null, ''); d.className = 'r amb csBkRow'; d.setAttribute('data-bk', b.id);
    var t = mk('b', null, bkLabel(b)); d.appendChild(t);
    var sm = mk('small', null, 'Kept on this phone when Redo started. Opens the whole job as it was.'); d.appendChild(sm);
    var bt = mk('button', null, 'Open draft'); bt.type = 'button';
    bt.addEventListener('click', function () { restoreBackup(b.id); });
    d.appendChild(bt);
    return d;
  }
  function bkInject() {
    var a = backups(); if (!a.length) return;
    /* Start / list sheet: under "Pick up where we left off" */
    var rs = $('rs');
    if (rs && shown(rs)) {
      var p = rs.firstElementChild || rs;
      var hs = qa('h3', rs).filter(function (h) { return /Pick up where we left off/.test(h.textContent || ''); })[0];
      if (hs && !rs.querySelector('.csBkRow')) {
        var anchor = hs;
        a.slice().reverse().forEach(function (b) { var r = bkRow(b); anchor.parentNode.insertBefore(r, anchor.nextSibling); });
      }
    }
    /* gated Drafts pane */
    var dp = $('draftsPane');
    if (dp && shown(dp) && !dp.querySelector('.csBkRow')) {
      var host = dp.querySelector('.drafts-list') || dp;
      a.slice().reverse().forEach(function (b) { host.insertBefore(bkRow(b, true), host.firstChild); });
    }
  }
  function drvLine() {
    var m = $('cSysMsg'); if (!m) return;
    m.classList.toggle('csDrvOff', /Works when you are signed in to Chrome with your Realm Google account/.test(m.textContent || ''));
  }
  function hideChoice() {
    qa('.rdx-choice-line').forEach(function (l) { var box = l.closest('.rdx-choice') || l.parentNode; if (box && !box.classList.contains('csChoiceOff')) { box.classList.add('csChoiceOff'); box.style.display = 'none'; } });
  }

  function boot() {
    if (!$('c')) { setTimeout(boot, 200); return; }
    document.body.appendChild(bar); document.body.appendChild(pick); document.body.appendChild(note);
    words(); account(); banner(); checks(); redoHooks(); hookReset(); drvLine(); bkInject(); watch();
    try { var rs0 = sessionStorage.getItem('cs-draftpages-restored'); if (rs0 !== null) { sessionStorage.removeItem('cs-draftpages-restored'); setTimeout(function () { say('Draft opened: ' + rs0); }, 600); } } catch (e) {}
    try { var wt = 0; new MutationObserver(function () { if (wt) return; wt = setTimeout(function () { wt = 0; words(); }, 0); }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-label', 'title', 'placeholder'] }); } catch (e) {}
    setInterval(function () { watch(); }, 350);
    setInterval(function () { words(); account(); banner(); checks(); redoHooks(); hookReset(); drvLine(); hideChoice(); bkInject(); }, 700);
    addEventListener('resize', function () { sync(true); });
    document.addEventListener('click', function () { setTimeout(function () { sync(false); }, 30); }, true);
    API.ready = true;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
