/* Cert Studio simplify layer (15 Dec 2026). Held copy only, not live.
   Moves where things sit; never changes the certificate, the stamps or the saved data.
   1. Hides the top clutter: the open-jobs tab row, the "You can check" line, the why-not notes and the "Switch to info@" line.
   2. A thin 68px black column on the Z Fold (open) and desktop with small blue icons: Plan, Cert, Drafts, Site, Aerial, Stamps.
      Each opens its part in place. Below them, the four anchor stamps.
   3. The page itself never scrolls at those sizes; the plan sits next to the column.
   4. Stamps can be dragged from the thin column (or the stamp panel) straight onto the plan, by touch or mouse.
      Tap a stamp, then tap the plan, still works the same as before.
   The drop uses the page's own stamp code (the same press a tap on the plan makes), so a dropped stamp is identical to a tapped one. */
(function () {
  'use strict';
  if (window.__csSimplify) return;
  var API = window.__csSimplify = { ready: false, drops: 0 };
  var RAIL_MQ = '(min-width:600px)';
  function $(id) { return document.getElementById(id); }
  function q(s, r) { return (r || document).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function mk(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  /* ---------- styles ---------- */
  var css = mk('style'); css.id = 'csSimplifyCss';
  css.textContent = [
    /* 1. top clutter: hidden, not removed (the code that builds them still runs) */
    '#csTabs,#asTip,.as-why,.cs-why,.cs-whynot,.cs-swl,.rz-w,#csAcct:has(#csSwitch){display:none!important}',
    'html.csNoClutter #csAcct.csHasSwitch{display:none!important}',
    /* 2. thin column */
    '#csRail{display:none}',
    'html.csRailOn,html.csRailOn body{height:100%;height:100dvh;overflow:hidden;margin:0}',
    'html.csRailOn body{padding-left:68px!important;box-sizing:border-box}',
    'html.csRailOn{padding-bottom:0!important}',
    'html.csRailOn #csRail{display:flex;flex-direction:column;align-items:center;gap:4px;position:fixed;left:0;top:0;bottom:0;width:68px;box-sizing:border-box;padding:6px 0 10px;background:#000;border-right:1px solid #1c2430;overflow-y:auto;overflow-x:hidden;z-index:60;scrollbar-width:none;overscroll-behavior:contain}',
    '#csRail::-webkit-scrollbar{display:none}',
    '#csRail button{all:unset;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;flex:none;width:56px;min-height:48px;padding:4px 2px;border-radius:12px;border:1px solid #1e2a3a;background:#05070a;color:#93c5fd;font:600 10px/1.1 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;text-align:center;cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}',
    '#csRail button svg{width:22px;height:22px;stroke:#3b82f6;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}',
    '#csRail button:hover{border-color:#2f4a6e}',
    '#csRail button.on{border-color:#3b82f6;background:#0b1626;color:#dbeafe}',
    '#csRail button:focus-visible{outline:2px solid #60a5fa;outline-offset:1px}',
    '#csRail .csrSep{flex:none;width:40px;height:1px;background:#1c2430;margin:4px 0}',
    '#csRail .csrStamp{touch-action:pan-y;-webkit-user-drag:none}',
    '#csRail .csrDot{display:block;width:22px;height:22px;border-radius:50%;border:2px solid #fff;box-sizing:border-box}',
    '#csRail .csrStamp.on{border-color:#22c55e}',
    /* the plan area takes the rest of the screen; nothing pushes the page taller than the screen */
    'html.csRailOn .app:not(.csPlanFit){height:calc(100dvh - var(--csTop,0px))!important;min-height:0!important;overflow:hidden!important;grid-template-columns:minmax(0,1fr)!important}',
    'html.csRailOn .app:not(.csPlanFit)>.main{height:calc(100dvh - var(--csTop,0px));min-height:0;min-width:0;overflow-y:auto;overscroll-behavior:contain}',
    'html.csRailOn .app>aside.side:not(.certrail):not(.csFly){display:none!important}',
    'html.csRailOn .app:not(.csPlanFit) .stage #c{max-width:min(100%,var(--csCMaxW,100%))!important}',
    /* Site / Aerial open in place, beside the column */
    'html.csRailOn .app>aside.side.csFly{display:block!important;position:fixed!important;left:68px!important;top:0!important;bottom:0!important;height:auto!important;width:min(330px,calc(100vw - 68px))!important;max-height:none!important;overflow-y:auto!important;z-index:58!important;box-sizing:border-box;padding-top:0!important;border-right:1px solid #1c2430;box-shadow:8px 0 24px rgba(0,0,0,.55);overscroll-behavior:contain}',
    '#csFlyHd{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 -12px 8px;padding:6px 12px;background:#000;border-bottom:1px solid #1c2430}',
    '#csFlyHd b{color:#93c5fd;font:700 14px/1.2 system-ui,sans-serif}',
    '#csFlyHd button{all:unset;box-sizing:border-box;min-height:44px;min-width:64px;padding:0 14px;display:inline-flex;align-items:center;justify-content:center;border-radius:12px;border:1px solid #3b82f6;color:#dbeafe;background:#0b1626;font:700 14px/1 system-ui,sans-serif;cursor:pointer}',
    'aside.side:not(.csFly) #csFlyHd{display:none}',
    '#symBar.csFlash{outline:2px solid #3b82f6;outline-offset:-2px}',
    /* 4. drag ghost */
    '#csDragGhost{position:fixed;left:0;top:0;z-index:2147483000;pointer-events:none;width:44px;height:44px;margin:-22px 0 0 -22px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(11,22,38,.85);border:2px solid #3b82f6;box-shadow:0 4px 14px rgba(0,0,0,.5)}',
    '#csDragGhost img{width:30px;height:30px;object-fit:contain}',
    '#csDragGhost .csrDot,#csDragGhost .dot{display:block;width:26px;height:26px;border-radius:50%;border:2px solid #fff;box-sizing:border-box}',
    '#sbRow button.sb{touch-action:pan-y}',
    '#sbRow button.sb img,#csRail img{-webkit-user-drag:none}'
  ].join('\n');
  (document.head || document.documentElement).appendChild(css);
  document.documentElement.classList.add('csNoClutter');

  /* ---------- 1. clutter: also mark the account line when it is the Switch to info@ line (for browsers without :has) ---------- */
  function markClutter() {
    var a = $('csAcct'); if (a) a.classList.toggle('csHasSwitch', !!a.querySelector('#csSwitch'));
  }

  /* ---------- icons ---------- */
  var ICON = {
    plan: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 9v12"/></svg>',
    cert: '<svg viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
    drafts: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/></svg>',
    site: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    aerial: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/></svg>',
    stamps: '<svg viewBox="0 0 24 24"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/></svg>'
  };
  var NAV = [['plan', 'Plan', 'Anchor plan'], ['cert', 'Cert', 'Certificate'], ['drafts', 'Drafts', 'Drafts'], ['site', 'Site', 'Site details'], ['aerial', 'Aerial', 'Aerial photo'], ['stamps', 'Stamps', 'All stamps and edit tools']];

  var rail = null, flyHd = null, flyWhat = '', stampsOn = false;
  function side() { return q('.app > aside.side:not(.certrail)') || q('aside.side'); }
  function tabActive(id) { var t = $(id); return !!(t && t.classList.contains('active')); }
  function press(el) { if (el) el.click(); }

  function closeFly() {
    var s = side(); if (s) s.classList.remove('csFly'); flyWhat = ''; sync();
  }
  function openFly(what) {
    var s = side(); if (!s) return;
    if (flyWhat === what && s.classList.contains('csFly')) { closeFly(); return; }
    if (!flyHd) {
      flyHd = mk('div'); flyHd.id = 'csFlyHd';
      flyHd.appendChild(mk('b'));
      var d = mk('button', null, 'Done'); d.type = 'button'; d.setAttribute('aria-label', 'Done, back to the plan');
      d.addEventListener('click', closeFly); flyHd.appendChild(d);
    }
    if (flyHd.parentNode !== s) s.insertBefore(flyHd, s.firstChild);
    flyHd.firstChild.textContent = what === 'site' ? 'Site' : 'Aerial';
    s.classList.add('csFly'); flyWhat = what;
    var anchor = what === 'site' ? $('site') : ($('drop') || $('pick'));
    var sec = anchor; while (sec && sec.parentElement && sec.parentElement !== s) sec = sec.parentElement;
    s.scrollTop = 0;
    if (sec && sec.parentElement === s) s.scrollTop = Math.max(0, sec.offsetTop - flyHd.offsetHeight - 6);
    sync();
  }
  function fitPlan() { var f = $('sbFit'); if (f) f.click(); }
  function go(what) {
    stampsOn = what === 'stamps';
    if (what === 'site' || what === 'aerial') { openFly(what); return; }
    closeFly();
    if (what === 'plan') { if (!tabActive('tabPlan')) press($('tabPlan')); fitPlan(); var sb = $('symBar'); if (sb) sb.scrollTop = 0; }
    else if (what === 'cert') { if (!tabActive('tabCert')) press($('tabCert')); }
    else if (what === 'drafts') { if ($('tabDrafts')) { if (!tabActive('tabDrafts')) press($('tabDrafts')); } else press($('rsb')); }
    else if (what === 'stamps') {
      if (!tabActive('tabPlan')) press($('tabPlan'));
      var bar = $('symBar'), row = $('sbRow');
      if (bar && row) {
        var off = row.offsetTop - bar.offsetTop; bar.scrollTop = Math.max(0, off - 4);
        bar.classList.add('csFlash'); setTimeout(function () { bar.classList.remove('csFlash'); }, 900);
      }
    }
    setTimeout(sync, 60);
  }

  function anchors() { var s = side(); return s ? qa('[data-anchor]', s) : qa('[data-anchor]'); }
  function buildRail() {
    if (rail || !q('.app')) return;
    rail = mk('nav'); rail.id = 'csRail'; rail.setAttribute('aria-label', 'Cert Studio parts');
    NAV.forEach(function (n) {
      var b = mk('button'); b.type = 'button'; b.dataset.go = n[0]; b.title = n[2]; b.setAttribute('aria-label', n[2]);
      b.innerHTML = ICON[n[0]] + '<span>' + n[1] + '</span>';
      b.addEventListener('click', function () { go(n[0]); });
      rail.appendChild(b);
    });
    document.body.appendChild(rail);
    addStamps();
  }
  function addStamps() {
    if (!rail || rail.querySelector('.csrStamp')) return;
    var list = anchors(); if (!list.length) return;
    rail.appendChild(mk('div', 'csrSep'));
    list.forEach(function (o) {
      var dot = o.querySelector('.dot'), bg = dot ? (dot.style.background || getComputedStyle(dot).backgroundColor) : '#3b82f6';
      var name = (o.textContent || '').replace(/^\s*\d+/, '').trim().split(/\s+/)[0] || 'Stamp';
      var b = mk('button', 'csrStamp'); b.type = 'button'; b.dataset.anchor = o.dataset.anchor;
      b.title = name + ': tap then tap the plan, or drag onto the plan'; b.setAttribute('aria-label', name + ' stamp');
      b.innerHTML = '<span class="csrDot" style="background:' + bg + '"></span><span>' + name + '</span>';
      b.__orig = o;
      b.addEventListener('click', function () { o.click(); sync(); });
      rail.appendChild(b);
    });
  }
  function sync() {
    if (!rail) return;
    var cur = tabActive('tabCert') ? 'cert' : tabActive('tabDrafts') ? 'drafts' : 'plan';
    qa('button[data-go]', rail).forEach(function (b) {
      var g = b.dataset.go, on = flyWhat ? g === flyWhat : (stampsOn && cur === 'plan') ? g === 'stamps' : g === cur;
      b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    qa('.csrStamp', rail).forEach(function (b) { b.classList.toggle('on', !!(b.__orig && b.__orig.classList.contains('active'))); });
  }

  /* ---------- 3. fit: the column is on at Z Fold (open) and desktop widths ---------- */
  var mq = window.matchMedia ? window.matchMedia(RAIL_MQ) : null;
  function applyRail() {
    var on = !!(mq && mq.matches && rail);
    var was = document.documentElement.classList.contains('csRailOn');
    document.documentElement.classList.toggle('csRailOn', on);
    if (!on && flyWhat) closeFly();
    var app = q('.app');
    if (app) {
      app.style.setProperty('--csTop', '0px');
      var t = on ? Math.max(0, Math.round(app.getBoundingClientRect().top + (window.scrollY || 0))) : 0;
      app.style.setProperty('--csTop', t + 'px');
    }
    capPlan(on);
    if (on !== was) { try { window.scrollTo(0, 0); } catch (e) {} setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 0); }
  }

  /* the whole plan stays on screen at desktop sizes: its width is capped so its height fits the plan area */
  function capPlan(on) {
    var root = document.documentElement, c = $('c'), st = q('.stage');
    if (!on || !c || !st || !c.width || !c.height) { root.style.removeProperty('--csCMaxW'); return; }
    var cs = getComputedStyle(st), h = st.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 2;
    if (h > 80) root.style.setProperty('--csCMaxW', Math.floor(h * c.width / c.height) + 'px'); else root.style.removeProperty('--csCMaxW');
  }
  var roStage = null;
  function watchStage() {
    var st = q('.stage'); if (roStage || !st || !window.ResizeObserver) return;
    roStage = new ResizeObserver(function () { capPlan(document.documentElement.classList.contains('csRailOn')); }); roStage.observe(st);
  }

  /* ---------- 4. drag a stamp onto the plan ---------- */
  var dragS = null, swallowUntil = 0, ghost = null;
  function sourceOf(t) { return t && t.closest ? t.closest('#csRail .csrStamp, #sbRow button.sb') : null; }
  function canvasAt(x, y) {
    var cv = $('c'); if (!cv) return null;
    var r = cv.getBoundingClientRect(); if (x < r.left || x > r.right || y < r.top || y > r.bottom) return null;
    var top = document.elementFromPoint(x, y); return top === cv ? cv : null;
  }
  function showGhost(src, x, y) {
    if (!ghost) { ghost = mk('div'); ghost.id = 'csDragGhost'; ghost.setAttribute('aria-hidden', 'true'); }
    var im = src.querySelector('img'), dot = src.querySelector('.csrDot,.dot');
    ghost.innerHTML = '';
    if (im) { var i2 = mk('img'); i2.alt = ''; i2.src = im.src; ghost.appendChild(i2); }
    else if (dot) { var d2 = mk('span', 'csrDot'); d2.style.background = dot.style.background || getComputedStyle(dot).backgroundColor; ghost.appendChild(d2); }
    document.body.appendChild(ghost); moveGhost(x, y);
  }
  function moveGhost(x, y) { if (ghost) ghost.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }
  function hideGhost() { if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost); }
  function pick(src) { if (src.__orig) src.__orig.click(); else src.click(); }
  function dropAt(src, x, y) {
    var cv = canvasAt(x, y); if (!cv) return false;
    pick(src);                                   // the same tool a tap on the stamp picks
    var o = { bubbles: true, cancelable: true, view: window, clientX: x, clientY: y, screenX: x, screenY: y, button: 0, buttons: 1 };
    cv.dispatchEvent(new MouseEvent('mousedown', o)); // the same press a tap on the plan makes
    o.buttons = 0; window.dispatchEvent(new MouseEvent('mouseup', o));
    API.drops++; sync(); return true;
  }
  function endDrag() {
    if (!dragS) return;
    try { if (dragS.src.hasPointerCapture && dragS.src.hasPointerCapture(dragS.id)) dragS.src.releasePointerCapture(dragS.id); } catch (e) {}
    hideGhost(); dragS = null;
  }
  document.addEventListener('pointerdown', function (e) {
    if (e.button > 0 || dragS) return;
    var src = sourceOf(e.target); if (!src) return;
    dragS = { src: src, id: e.pointerId, x0: e.clientX, y0: e.clientY, on: false, type: e.pointerType };
  }, true);
  document.addEventListener('pointermove', function (e) {
    if (!dragS || e.pointerId !== dragS.id) return;
    var dx = e.clientX - dragS.x0, dy = e.clientY - dragS.y0;
    if (!dragS.on) {
      var far = Math.hypot(dx, dy) > 8;
      if (!far) return;
      if (dragS.type !== 'mouse' && Math.abs(dx) < Math.abs(dy)) { endDrag(); return; } // a vertical swipe scrolls the column
      dragS.on = true;
      try { dragS.src.setPointerCapture(dragS.id); } catch (x) {}
      showGhost(dragS.src, e.clientX, e.clientY);
    }
    e.preventDefault(); moveGhost(e.clientX, e.clientY);
  }, { capture: true, passive: false });
  document.addEventListener('pointerup', function (e) {
    if (!dragS || e.pointerId !== dragS.id) return;
    var s = dragS, was = s.on; hideGhost();
    if (was) { e.preventDefault(); dropAt(s.src, e.clientX, e.clientY); swallowUntil = Date.now() + 500; }
    endDrag();
  }, true);
  document.addEventListener('pointercancel', function (e) { if (dragS && e.pointerId === dragS.id) endDrag(); }, true);
  document.addEventListener('click', function (e) {          // the click a browser sends after a drag is not a tap
    if (swallowUntil && Date.now() < swallowUntil && sourceOf(e.target)) { swallowUntil = 0; e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  document.addEventListener('dragstart', function (e) { if (sourceOf(e.target)) e.preventDefault(); }, true);

  /* ---------- start ---------- */
  var tries = 0;
  function init() {
    markClutter();
    buildRail(); addStamps(); applyRail(); watchStage(); sync();
    if ((!rail || !rail.querySelector('.csrStamp')) && tries++ < 40) { setTimeout(init, 250); return; }
    API.ready = true;
  }
  if (mq) { if (mq.addEventListener) mq.addEventListener('change', applyRail); else if (mq.addListener) mq.addListener(applyRail); }
  window.addEventListener('resize', function () { if (rail) applyRail(); });
  document.addEventListener('click', function (e) {
    if (e.target && e.target.closest && e.target.closest('.tabs, #rsb, #csTopExtra')) { stampsOn = false; setTimeout(sync, 60); }
  }, true);
  try { new MutationObserver(markClutter).observe(document.body, { childList: true }); } catch (e) {}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
