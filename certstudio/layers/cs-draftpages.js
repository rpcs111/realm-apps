/* cs-draftpages.js - Cert Studio: draft pages, plain heading, info@ shown (16 Dec 2026).
   Held copy only. Not live. Needs a gate and the owner's named yes before it goes anywhere.
   A layer on top of the page: no protected file is touched, the saved draft format is unchanged,
   no Delete, Clear, bin or cross control is added (the page picker closes with Done). */
(function () {
  'use strict';
  if (window.__csDraftPages) return;
  var API = window.__csDraftPages = { ready: false };
  var INFO = 'info@realmpcs.com', OLD = 'Andrew Barlas';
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
  function label(i) { var n = pname(i); return 'Page ' + (i + 1) + ' of ' + count() + (n ? ' \u00B7 ' + n : ''); }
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
  bPrev.addEventListener('click', function () { if (idx() > 0) go(idx() - 1); });
  bNext.addEventListener('click', function () { if (idx() < count() - 1) go(idx() + 1); });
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
    var bw = bar.offsetWidth || 200, bh = bar.offsetHeight || 54;
    var l = Math.max(sr.left, 0), rt = Math.min(sr.right, innerWidth);
    var left = Math.round(Math.min(Math.max(l + (rt - l) / 2 - bw / 2, 4), innerWidth - bw - 4));
    var top = r.bottom + 8; if (top + bh > innerHeight - 6) top = innerHeight - bh - 8;
    bar.style.left = left + 'px'; bar.style.top = Math.round(top) + 'px';
  }
  var lastKey = '';
  function sync(force) {
    var n = count(), i = idx();
    var on = n > 1 && onPlan() && !sheetOpen();
    de.classList.toggle('csPgOn', on);
    var key = [on, n, i, pname(i), innerWidth, innerHeight].join('|');
    if (!force && key === lastKey) { if (on) place(); return; }
    lastKey = key;
    bLbl.textContent = label(i);
    bPrev.setAttribute('aria-disabled', i <= 0 ? 'true' : 'false');
    bNext.setAttribute('aria-disabled', i >= n - 1 ? 'true' : 'false');
    if (on) place();
  }
  API.sync = sync;

  /* ---------- a draft opened: land on the plan, pages ready ---------- */
  var lastS = null, lastPages = null;
  function say(t) { note.textContent = t; note.style.display = 'block'; clearTimeout(say.t); say.t = setTimeout(function () { note.style.display = 'none'; }, 2600); }
  function opened() {
    var s = St(); if (!s) return;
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
    var c = Ct();
    if (c && c.tested === OLD) { c.tested = INFO; var ti = $('cTested'); if (ti && ti.value === OLD) ti.value = INFO; try { if (typeof cPreview === 'function') cPreview(); } catch (e) {} try { if (typeof draw === 'function') draw(); } catch (e) {} }
    var ti2 = $('cTested'); if (ti2 && ti2.value === OLD) ti2.value = INFO;
    qa('#cTestedBy .chip').forEach(function (ch) { if (ch.dataset.v === OLD) { ch.dataset.v = INFO; ch.textContent = INFO; } });
    var sb = $('appShellBar');
    if (sb && !$('csInfoAcct')) { var a = mk('span', 'csInfoAcct', INFO); a.title = 'Account: ' + INFO; var mic = $('micChatBtn'); if (mic && mic.parentNode === sb) sb.insertBefore(a, mic); else sb.appendChild(a); }
    ['rs', 'am'].forEach(function (id) {
      var box = $(id); if (!box || !shown(box)) return; var p = q('.p', box) || box;
      if (!q('.csAcctLine', p)) { var l = mk('div', null, 'Account: ' + INFO); l.className = 'csAcctLine'; var h = q('h2,h3,b', p); p.insertBefore(l, p.firstChild ? p.firstChild.nextSibling : null); }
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
  function redoHooks() {
    var rb = $('redoBtn'), fi = $('rdFile');
    if (rb && !rb.__csOne) {
      rb.__csOne = true;
      rb.addEventListener('click', function (e) {
        redoArmed = Date.now();
        /* the tap itself opens the file picker (live page); the gated page runs its own Redo reader */
        if (e.isTrusted && fi && $('rdModal') && !$('rdxPickMsg')) { try { fi.click(); } catch (x) {} }
      }, true);
    }
    var fd = $('rdFound'), ap = $('rdApply');
    if (fd && ap && !fd.__csOne) {
      fd.__csOne = true;
      new MutationObserver(function () {
        if (fd.hidden || !redoArmed || Date.now() - redoArmed > 180000) return;
        redoArmed = 0;
        setTimeout(function () { redoAt = Date.now(); ap.click(); setTimeout(landCert, 150); setTimeout(landCert, 700); }, 60);
      }).observe(fd, { attributes: true, attributeFilter: ['hidden'] });
    }
  }
  function landCert() {
    var m = $('rdModal'); if (m) m.classList.remove('on');
    var tc = $('tabCert'); if (tc && !tc.classList.contains('active')) { tc.click(); try { if (!tc.classList.contains('active') && typeof showTab === 'function') showTab(true); } catch (x) {} }
    window.scrollTo(0, 0);
    if (!landCert.t || Date.now() - landCert.t > 2000) { landCert.t = Date.now(); say('Re-cert started. Type straight into the certificate.'); }
    sync(true);
  }
  API.redoHooks = redoHooks;

  function boot() {
    if (!$('c')) { setTimeout(boot, 200); return; }
    document.body.appendChild(bar); document.body.appendChild(pick); document.body.appendChild(note);
    words(); account(); banner(); redoHooks(); watch();
    try { var wt = 0; new MutationObserver(function () { if (wt) return; wt = setTimeout(function () { wt = 0; words(); }, 0); }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-label', 'title', 'placeholder'] }); } catch (e) {}
    setInterval(function () { watch(); }, 350);
    setInterval(function () { words(); account(); banner(); redoHooks(); }, 700);
    addEventListener('resize', function () { sync(true); });
    document.addEventListener('click', function () { setTimeout(function () { sync(false); }, 30); }, true);
    API.ready = true;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
