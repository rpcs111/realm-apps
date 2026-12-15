/* Cert Studio simplify layer (15 Dec 2026). Held copy only, not live.
   Moves where things sit; never changes the certificate, the stamps or the saved data.
   1. Hides the top clutter: the open-jobs tab row, the "You can check" line, the why-not notes and the "Switch to info@" line.
   2. A thin black column with small blue icons: Plan, Cert, Drafts, Site, Aerial, Stamps (68px wide, 52px on the folded phone).
      Each opens its part in place. Below them, the four anchor stamps. On the folded phone the long stamp and tool panel
      stays hidden behind the Stamps icon and opens as a panel with a Done button; Move, Undo and Lock stay in a short row above the plan.
   3. The page itself never scrolls at those sizes; the plan sits next to the column.
   5. One compact row above the plan (title, New cert, Redo, tabs, page arrows) with the rest behind a small "⋯" panel;
      Amend and Start / list move into the thin column, so nothing floats over the plan or takes its width.
   4. Stamps can be dragged from the thin column (or the stamp panel) straight onto the plan, by touch or mouse.
      Tap a stamp, then tap the plan, still works the same as before.
   The drop uses the page's own stamp code (the same press a tap on the plan makes), so a dropped stamp is identical to a tapped one. */
(function () {
  'use strict';
  if (window.__csSimplify) return;
  var API = window.__csSimplify = { ready: false, drops: 0 };
  var COMPACT_MQ = '(max-width:599px)', SYMP_MQ = '(max-width:699px)';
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
    ':root{--csRailW:68px}html.csCompact{--csRailW:52px}',
    'html.csRailOn body{padding-left:var(--csRailW)!important;box-sizing:border-box}',
    'html.csRailOn{padding-bottom:0!important}',
    'html.csRailOn #csRail{display:flex;flex-direction:column;align-items:center;gap:4px;position:fixed;left:0;top:0;bottom:0;width:var(--csRailW);box-sizing:border-box;padding:6px 0 10px;background:#000;border-right:1px solid #1c2430;overflow-y:auto;overflow-x:hidden;z-index:60;scrollbar-width:none;overscroll-behavior:contain}',
    '#csRail::-webkit-scrollbar{display:none}',
    '#csRail button{all:unset;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;flex:none;width:56px;min-height:48px;padding:4px 2px;border-radius:12px;border:1px solid #1e2a3a;background:#05070a;color:#93c5fd;font:600 10px/1.1 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;text-align:center;cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}',
    'html.csCompact #csRail{gap:3px;padding:4px 0 8px}',
    'html.csCompact #csRail button{width:46px;min-height:48px;padding:4px 0}',
    'html.csCompact #csRail .csrSep{width:30px;margin:2px 0}',
    '#csRail button svg{width:22px;height:22px;stroke:#3b82f6;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}',
    '#csRail button:hover{border-color:#2f4a6e}',
    '#csRail button.on{border-color:#3b82f6;background:#0b1626;color:#dbeafe}',
    '#csRail button:focus-visible{outline:2px solid #60a5fa;outline-offset:1px}',
    '#csRail .csrSep{flex:none;width:40px;height:1px;background:#1c2430;margin:4px 0}',
    'html #csRail .csrStamp{touch-action:none!important;-webkit-user-drag:none;-webkit-touch-callout:none;user-select:none}',
    '#csRail .csrDot{display:block;width:22px;height:22px;border-radius:50%;border:2px solid #fff;box-sizing:border-box}',
    '#csRail .csrStamp.on{border-color:#22c55e}',
    /* the plan area takes the rest of the screen; nothing pushes the page taller than the screen */
    'html.csRailOn .app:not(.csPlanFit){height:calc(100dvh - var(--csTop,0px))!important;min-height:0!important;overflow:hidden!important;grid-template-columns:minmax(0,1fr)!important}',
    'html.csRailOn .app:not(.csPlanFit)>.main{height:calc(100dvh - var(--csTop,0px));min-height:0;min-width:0;overflow-y:auto;overscroll-behavior:contain}',
    'html.csRailOn .app>aside.side:not(.certrail):not(.csFly){display:none!important}',
    'html.csRailOn .app:not(.csPlanFit) .stage #c{max-width:min(100%,var(--csCMaxW,100%))!important}',
    /* Site / Aerial open in place, beside the column */
    'html.csRailOn .app>aside.side.csFly{display:block!important;position:fixed!important;left:var(--csRailW)!important;top:0!important;bottom:0!important;height:auto!important;width:min(330px,calc(100vw - var(--csRailW)))!important;max-height:none!important;overflow-y:auto!important;z-index:58!important;box-sizing:border-box;padding-top:0!important;border-right:1px solid #1c2430;box-shadow:8px 0 24px rgba(0,0,0,.55);overscroll-behavior:contain}',
    '#csFlyHd{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 -12px 8px;padding:6px 12px;background:#000;border-bottom:1px solid #1c2430}',
    'html.csCompact #csFlyHd{flex-direction:row-reverse;justify-content:flex-end}',
    '#csFlyHd b{color:#93c5fd;font:700 14px/1.2 system-ui,sans-serif}',
    '#csFlyHd button{all:unset;box-sizing:border-box;min-height:44px;min-width:64px;padding:0 14px;display:inline-flex;align-items:center;justify-content:center;border-radius:12px;border:1px solid #3b82f6;color:#dbeafe;background:#0b1626;font:700 14px/1 system-ui,sans-serif;cursor:pointer}',
    'aside.side:not(.csFly) #csFlyHd{display:none}',
    /* folded phone: the long stamp and tool panel is hidden until the Stamps icon is tapped, then opens as a panel with Done */
    'html.csSymP #symBar{display:none!important}',
    'html.csSymP.csStampsOpen #symBar{display:flex!important;flex-direction:column;position:fixed!important;left:var(--csRailW)!important;top:0!important;bottom:0!important;height:auto!important;max-height:none!important;width:min(250px,calc(100vw - var(--csRailW)))!important;margin:0!important;padding:0 6px 10px!important;border-radius:0!important;background:#000!important;border:0!important;border-right:1px solid #1c2430!important;box-shadow:8px 0 24px rgba(0,0,0,.55);z-index:58!important;overflow-y:auto!important;overflow-x:hidden!important}',
    'html.csSymP.csStampsOpen #symBar .sbgrp{grid-template-columns:1fr 1fr!important}',
    'html.csSymP.csStampsOpen #symBar .sbnav #sbPage{grid-column:1/3}',
    /* 6. every stamp visible with no scroll: the stamp group comes first and sits in a tight grid (4 across in the panel, 3 across in the inline bar); tools follow below */
    'html.csRailOn:not(.csSymP) #symBar:not(.off){display:flex!important;flex-direction:column}',
    'html.csRailOn #symBar>*{flex:none}',
    'html.csRailOn #symBar>#csStampsHd{order:-6}',
    'html.csRailOn #symBar>.sbnav{order:-5}',
    'html.csRailOn #symBar>.sbnav:not(:has(button:not([disabled]))){display:none!important}',
    'html.csRailOn #symBar>#sbSel{order:-4;display:none!important}',
    /* pass 6: the Edit block (Move, Undo, Delete) is back ABOVE the stamps as on the plain page; 26px of air keeps Delete well clear of the first stamp */
    'html.csRailOn #symBar>#sbTools{order:-3;margin-bottom:12px!important}',
    'html.csRailOn #symBar #sbTools>button{min-height:44px!important}',
    'html.csRailOn #symBar>#sbRow{order:-2;display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:4px!important;margin-bottom:6px!important}',
    'html.csSymP.csStampsOpen #symBar>#sbRow{grid-template-columns:repeat(4,minmax(0,1fr))!important}',
    'html.csRailOn #symBar #sbRow>.sbhd{grid-column:1/-1}',
    'html.csRailOn #symBar #sbRow>button.sb{min-width:0!important;width:100%;min-height:46px!important;padding:2px 1px!important;gap:0!important;font-size:9px!important;line-height:1.02!important}',
    'html.csRailOn #symBar #sbRow>button.sb img{width:24px;height:24px}',
    'html.csRailOn #symBar #sbRow>button.sb .dot{width:20px;height:20px}',
    'html.csSymP.csStampsOpen #symBar>.sbnav{grid-template-columns:1fr 1fr!important}',
    /* the live page: Stamps part of the left column, anchors and symbols 4 across, help text out of the way */
    'html.csRailOn aside.side.csFly #lib{grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:4px!important}',
    'html.csRailOn aside.side.csFly #lib>button{min-width:0!important;min-height:52px!important;padding:3px 1px!important;gap:1px!important;font-size:9.5px!important;line-height:1.05!important;display:flex!important;flex-direction:column;align-items:center;justify-content:center;overflow-wrap:anywhere;text-align:center}',
    'html.csRailOn aside.side.csFly #lib>button img,html.csRailOn aside.side.csFly #lib>button svg{width:26px!important;height:26px!important}',
    'html.csRailOn aside.side.csFly .anchors{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:5px!important}',
    'html.csRailOn aside.side.csFly .anchors>button{min-width:0!important;min-height:48px!important;padding:3px 1px!important}',
    'html.csRailOn aside.side.csFly p.csHintOff{display:none!important}',
    'html.csRailOn aside.side.csFly .eyebrow{min-height:44px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
    '#csStampsHd{display:none}',
    'html.csSymP.csStampsOpen #csStampsHd{position:sticky;top:0;z-index:3;display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 -6px 6px;padding:6px 10px;background:#000;border-bottom:1px solid #1c2430}',
    '#csStampsHd b{color:#93c5fd;font:700 14px/1.2 system-ui,sans-serif}',
    '#csStampsHd button{all:unset;box-sizing:border-box;min-height:44px;min-width:64px;padding:0 14px;display:inline-flex;align-items:center;justify-content:center;border-radius:12px;border:1px solid #3b82f6;color:#dbeafe;background:#0b1626;font:700 14px/1 system-ui,sans-serif;cursor:pointer}',
    /* short row: Move, Undo, Lock always reachable */
    '#csQuick{display:none}',
    'html.csQuickOn #csQuick{display:flex;flex:none;gap:6px;align-items:stretch;padding:4px 6px;background:#000;border-bottom:1px solid #1c2430;box-sizing:border-box}',
    '#csQuick button{all:unset;box-sizing:border-box;flex:1 1 0;min-width:44px;min-height:44px;display:flex;align-items:center;justify-content:center;gap:6px;padding:0 6px;border-radius:12px;border:1px solid #1e2a3a;background:#05070a;color:#93c5fd;font:600 13px/1 system-ui,sans-serif;cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}',
    '#csQuick button svg{width:20px;height:20px;stroke:#3b82f6;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}',
    '#csQuick button.on{border-color:#3b82f6;background:#0b1626;color:#dbeafe}',
    '#csQuick button:focus-visible{outline:2px solid #60a5fa;outline-offset:1px}',
    'html.csDragging #symBar,html.csDragging aside.side.csFly{opacity:0!important;pointer-events:none!important}',
    'html aside.side.csFly [data-anchor],html aside.side.csFly #lib>button{touch-action:none!important;-webkit-touch-callout:none;user-select:none}','aside.side.csFly #notePin{touch-action:pan-y}',
    '#symBar.csFlash{outline:2px solid #3b82f6;outline-offset:-2px}',
    /* 5. one compact row; the rest behind ⋯; Amend and Start / list live in the thin column */
    'html.csRailOn body{padding-bottom:0!important}',
    'html.csRailOn .app:not(.csPlanFit) .stage{padding-bottom:12px!important}',
    'html.csRailOn #certPane,html.csRailOn #mergePane{padding-bottom:24px!important}',
    'html.csRailOn #amb,html.csRailOn #rsb{display:none!important}',
    'html.csRowOn .app .top{display:flex!important;flex-wrap:nowrap!important;align-items:center!important;gap:6px!important;padding:4px 6px!important;min-height:0!important;height:auto!important;overflow:hidden!important;row-gap:0!important}',
    '#csRowScroll{display:flex;flex:1 1 auto;min-width:0;align-items:center;gap:6px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;overscroll-behavior-x:contain}',
    '#csRowScroll::-webkit-scrollbar{display:none}',
    '#csRowScroll>*{flex:none!important;margin:0!important}',
    '#csRowScroll .tabs{flex-wrap:nowrap!important}',
    'html.csRowOn .top h1{white-space:nowrap;font-size:18px!important}',
    'html.csCompact.csRowOn .top h1,html.csF1 .top h1{font-size:0!important;gap:0!important}',
    'html.csF2 #newCert,html.csF2 #redoBtn,html.csF5 #newCert,html.csF5 #redoBtn{font-size:0!important;min-height:44px;min-width:44px;box-sizing:border-box;padding:0 12px!important;margin:0!important}',
    'html.csF2 #newCert::before,html.csF2 #redoBtn::before{font-size:14px;font-weight:700;line-height:1;white-space:nowrap}',
    'html.csF2 #newCert::before{content:"\\2728  New \\25BE"}',
    'html.csF2 #redoBtn::before{content:"\\1F501  Redo"}',
    'html.csF5 #newCert::before,html.csF5 #redoBtn::before{font-size:16px;line-height:1;white-space:nowrap}',
    'html.csF5 #newCert::before{content:"\\2728 \\25BE"}',
    'html.csF5 #redoBtn::before{content:"\\1F501"}',
    'html.csF5 #newCert,html.csF5 #redoBtn{padding:0 8px!important}',
    'html.csF6 .top h1{display:none!important}',
    'html.csF7 #csRowScroll .tabs{display:none!important}',
    '#csMoreExtra{display:flex!important;flex-wrap:wrap;gap:6px}',
    '#csMoreExtra:empty{display:none!important}',
    '#csMoreExtra>button{flex:none;min-height:44px}',
    '#csRowEnd{display:flex;flex:none;align-items:center;gap:4px}',
    '#csRowEnd>button{flex:none;min-width:44px;min-height:44px;margin:0!important}',
    '#csRowEnd #csQuick{border:0;padding:0;background:none;gap:4px}',
    '#csRowEnd #csQuick button{flex:none;width:44px;padding:0}',
    '#csRowEnd #csQuick button span{display:none}',
    '#csMoreBtn{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:12px;border:1px solid #1e2a3a;background:#05070a;color:#93c5fd;font:700 20px/1 system-ui,sans-serif;cursor:pointer}',
    '#csMoreBtn.on{border-color:#3b82f6;background:#0b1626;color:#dbeafe}',
    '#csMoreBtn:focus-visible{outline:2px solid #60a5fa;outline-offset:1px}',
    '#csMorePanel{display:none}',
    '#csMorePanel.on{display:block;position:fixed;top:var(--csMoreTop,60px);right:6px;width:min(380px,calc(100vw - var(--csRailW,68px) - 12px));max-height:calc(100dvh - var(--csMoreTop,60px) - 8px);overflow-y:auto;z-index:66;box-sizing:border-box;padding:0 12px 12px;background:#000;border:1px solid #1c2430;border-radius:14px;box-shadow:0 12px 32px rgba(0,0,0,.6);color:#e5e7eb;font:13px/1.35 system-ui,sans-serif}',
    '#csMoreHd{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 -12px 8px;padding:6px 12px;background:#000;border-bottom:1px solid #1c2430}',
    '#csMoreHd b{color:#93c5fd;font:700 14px/1.2 system-ui,sans-serif}',
    '#csMoreHd button{all:unset;box-sizing:border-box;min-height:44px;min-width:64px;padding:0 14px;display:inline-flex;align-items:center;justify-content:center;border-radius:12px;border:1px solid #3b82f6;color:#dbeafe;background:#0b1626;font:700 14px/1 system-ui,sans-serif;cursor:pointer}',
    '#csMoreBody>*{display:flex!important;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 10px!important;position:static!important;max-width:100%}',
    '#csMoreBody>#status,#csMoreBody>#tally,#csMoreBody>.hint{display:block!important;white-space:normal!important;overflow-wrap:anywhere}',
    'html.csRowOn #newMenu{position:fixed!important;top:var(--csMenuTop,60px)!important;left:var(--csMenuLeft,60px)!important;right:auto!important;z-index:70!important;max-width:calc(100vw - var(--csRailW,68px) - 12px)}',
    '#rs .csHideSw{display:none!important}',
    /* 4. drag ghost */
    '#csDragGhost{position:fixed;left:0;top:0;z-index:2147483000;pointer-events:none;width:44px;height:44px;margin:-22px 0 0 -22px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(11,22,38,.85);border:2px solid #3b82f6;box-shadow:0 4px 14px rgba(0,0,0,.5)}',
    '#csDragGhost img{width:30px;height:30px;object-fit:contain}',
    '#csDragGhost .csrDot,#csDragGhost .dot{display:block;width:26px;height:26px;border-radius:50%;border:2px solid #fff;box-sizing:border-box}',
    'html #symBar #sbRow button.sb,html #sbRow button.sb{touch-action:none!important;-webkit-touch-callout:none;user-select:none}',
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

  var rail = null, flyHd = null, flyWhat = '', stampsOn = false, compact = false, quick = null;
  function side() { return q('.app > aside.side:not(.certrail)') || q('aside.side'); }
  function tabActive(id) { var t = $(id); return !!(t && t.classList.contains('active')); }
  function press(el) { if (el) el.click(); }

  function closeFly() {
    var s = side(); if (s) s.classList.remove('csFly'); document.documentElement.classList.remove('csStampsOpen'); flyWhat = ''; sync();
  }
  function openFly(what) {
    var s = side(); if (!s) return;
    if (flyWhat === what && s.classList.contains('csFly')) { closeFly(); return; }
    document.documentElement.classList.remove('csStampsOpen'); closeMore();
    if (!flyHd) {
      flyHd = mk('div'); flyHd.id = 'csFlyHd';
      flyHd.appendChild(mk('b'));
      var d = mk('button', null, 'Done'); d.type = 'button'; d.setAttribute('aria-label', 'Done, back to the plan');
      d.addEventListener('click', closeFly); flyHd.appendChild(d);
    }
    if (flyHd.parentNode !== s) s.insertBefore(flyHd, s.firstChild);
    flyHd.firstChild.textContent = what === 'site' ? 'Site' : what === 'stamps' ? 'Stamps' : 'Aerial';
    s.classList.add('csFly'); flyWhat = what;
    if (what === 'stamps') qa('[data-anchor]', s).slice(0, 1).forEach(function (a) { var sec = a; while (sec && sec.parentElement && sec.parentElement !== s) sec = sec.parentElement; if (sec) qa('p.hint', sec).forEach(function (p) { p.classList.add('csHintOff'); }); });
    var anchor = what === 'site' ? $('site') : what === 'stamps' ? q('[data-anchor]', s) : ($('drop') || $('pick'));
    var sec = anchor; while (sec && sec.parentElement && sec.parentElement !== s) sec = sec.parentElement;
    s.scrollTop = 0;
    if (sec && sec.parentElement === s) s.scrollTop = Math.max(0, sec.offsetTop - flyHd.offsetHeight - 6);
    sync();
  }
  /* the stamp panel: the page's own panel on the folded phone, or the Stamps part of the left column when the page has no panel */
  var stampsHd = null;
  function stampsPanel() {
    if (flyWhat === 'stamps') { closeFly(); return; }
    var bar = $('symBar');
    if (!bar) { openFly('stamps'); return; }
    closeFly();
    if (!stampsHd) {
      stampsHd = mk('div'); stampsHd.id = 'csStampsHd'; stampsHd.appendChild(mk('b', null, 'Stamps'));
      var d = mk('button', null, 'Done'); d.type = 'button'; d.setAttribute('aria-label', 'Done, back to the plan'); d.addEventListener('click', closeFly); stampsHd.appendChild(d);
    }
    if (stampsHd.parentNode !== bar) bar.insertBefore(stampsHd, bar.firstChild);
    document.documentElement.classList.add('csStampsOpen'); flyWhat = 'stamps';
    bar.scrollTop = 0; sync();
  }
  function fitPlan() { var f = $('sbFit'); if (f) f.click(); }
  function go(what) {
    stampsOn = what === 'stamps';
    if (what === 'site' || what === 'aerial') { openFly(what); return; }
    if (what === 'stamps' && (symP || !$('symBar'))) { if (!tabActive('tabPlan')) press($('tabPlan')); stampsPanel(); return; }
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
  var AICON = {
    amend: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
    list: '<svg viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/></svg>'
  };
  /* Amend and Start / list: the page's own buttons, pressed from the thin column instead of floating over the plan */
  function addActions() {
    if (!rail || rail.querySelector('[data-act]')) return;
    var acts = [['amend', 'Amend', 'Amend', 'amb'], ['list', 'List', 'Start / list', 'rsb']].filter(function (a) { return $(a[3]); });
    if (!acts.length) return;
    rail.appendChild(mk('div', 'csrSep'));
    acts.forEach(function (a) {
      var b = mk('button'); b.type = 'button'; b.dataset.act = a[0]; b.title = a[2]; b.setAttribute('aria-label', a[2]);
      b.innerHTML = AICON[a[0]] + '<span>' + a[1] + '</span>';
      b.addEventListener('click', function () { closeFly(); closeMore(); press($(a[3])); });
      rail.appendChild(b);
    });
  }

  /* the start-here sheet: hide its "Switch to info@" line too */
  function hideSwitchText() {
    var rs = $('rs'); if (!rs) return;
    qa('*', rs).forEach(function (e) {
      var own = ''; for (var i = 0; i < e.childNodes.length; i++) if (e.childNodes[i].nodeType === 3) own += e.childNodes[i].nodeValue;
      e.classList.toggle('csHideSw', /Switch to info@/.test(own));
    });
  }
  var rsWatched = false;
  function watchRs() {
    var rs = $('rs'); if (!rs || rsWatched || !window.MutationObserver) return; rsWatched = true;
    hideSwitchText(); new MutationObserver(hideSwitchText).observe(rs, { childList: true, subtree: true, characterData: true });
  }

  /* one compact row: title, New cert, Redo, tabs, page arrows; This run, page name, + Page, Rename, status, counts and the key hint behind ⋯ */
  var rowEnd = null, moreBtn = null, morePanel = null, quickBelow = false, moved = [], fitQueued = false, fitLevel = 0;
  function buildRow() {
    var top = q('.app .top'); if (!top || rowEnd) return;
    var kids = Array.prototype.slice.call(top.children);
    var moreItems = kids.filter(function (e) { return e.matches('.modebar, .pages, #status, #tally, .hint'); });
    if (!moreItems.length) return;                      // this page already folds these away (its own More)
    var scroll = mk('div'); scroll.id = 'csRowScroll';
    kids.forEach(function (e) { if (e.matches('h1, .newwrap, #redoBtn, .tabs')) scroll.appendChild(e); });
    rowEnd = mk('div'); rowEnd.id = 'csRowEnd';
    ['pgPrev', 'pgNext'].forEach(function (id) { var b = $(id); if (b) rowEnd.appendChild(b); });
    moreBtn = mk('button', null, '\u22EF'); moreBtn.id = 'csMoreBtn'; moreBtn.type = 'button'; moreBtn.title = 'More: this run, page name, + Page, Rename, counts';
    moreBtn.setAttribute('aria-label', 'More'); moreBtn.setAttribute('aria-expanded', 'false'); moreBtn.setAttribute('aria-controls', 'csMorePanel');
    moreBtn.addEventListener('click', function () { toggleMore(); });
    rowEnd.appendChild(moreBtn);
    top.insertBefore(scroll, top.firstChild); top.appendChild(rowEnd);
    morePanel = mk('div'); morePanel.id = 'csMorePanel'; morePanel.setAttribute('role', 'dialog'); morePanel.setAttribute('aria-label', 'More');
    var hd = mk('div'); hd.id = 'csMoreHd'; hd.appendChild(mk('b', null, 'More'));
    var dn = mk('button', null, 'Done'); dn.type = 'button'; dn.setAttribute('aria-label', 'Done, back to the plan'); dn.addEventListener('click', closeMore); hd.appendChild(dn);
    var body = mk('div'); body.id = 'csMoreBody';
    var extra = mk('div'); extra.id = 'csMoreExtra'; extra.setAttribute('aria-label', 'More controls'); body.appendChild(extra);   // controls that do not fit the row on a narrow screen
    moreItems.forEach(function (e) { body.appendChild(e); });
    body.addEventListener('click', function (e) { if (e.isTrusted && e.target && e.target.closest && e.target.closest('#csMoreExtra button')) closeMore(); });
    morePanel.appendChild(hd); morePanel.appendChild(body); document.body.appendChild(morePanel);
    document.documentElement.classList.add('csRowOn');
    var nc = $('newCert'), rd = $('redoBtn');
    if (nc) { nc.setAttribute('aria-label', 'New cert'); }
    if (rd) { rd.setAttribute('aria-label', 'Redo cert'); }
    document.addEventListener('click', function (e) { if (e.target && e.target.closest && e.target.closest('.modebar .mb')) setTimeout(scheduleFit, 60); }, true);
    scheduleFit();
    if (nc) nc.addEventListener('click', function () {
      var r = nc.getBoundingClientRect(), rw = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--csRailW')) || 0;
      document.documentElement.style.setProperty('--csMenuTop', Math.round(r.bottom + 4) + 'px');
      document.documentElement.style.setProperty('--csMenuLeft', Math.round(Math.max(rw + 6, Math.min(r.left, innerWidth - 300))) + 'px');
    }, true);
  }
  /* nothing in the row may be cut off: when the row is too narrow, give up the least needed bits one step at a time, then put what still does not fit behind ⋯ */
  function moveToMore(el) {
    var x = $('csMoreExtra'); if (!el || !x) return;
    var ph = document.createComment('cs'); el.parentNode.insertBefore(ph, el); moved.push({ el: el, ph: ph }); x.appendChild(el);
  }
  function restoreMoved() {
    while (moved.length) { var m = moved.pop(); if (m.ph.parentNode) { m.ph.parentNode.insertBefore(m.el, m.ph); m.ph.parentNode.removeChild(m.ph); } }
  }
  function rowFits() {
    var sc = $('csRowScroll'), top = q('.app .top'); if (!sc || !top) return true;
    return sc.scrollWidth <= sc.clientWidth + 0.5 && top.scrollWidth <= top.clientWidth + 0.5;
  }
  function setFit(L) {
    var root = document.documentElement;
    restoreMoved();
    /* 1 logo only, 2 short labels, 3 Merge to ⋯, 4 Move/Undo/Lock on their own row, 5 Plan and Cert tabs to ⋯ (the column has them), 6 icon-only New/Redo, 7 no logo, 8 Redo to ⋯ */
    var cls = { 1: 1, 2: 2, 5: 6, 6: 7, 7: 5 };
    Object.keys(cls).forEach(function (n) { root.classList.toggle('csF' + n, L >= cls[n]); });
    quickBelow = L >= 4; placeQuick();
    if (L >= 3) moveToMore($('tabMerge'));
    if (L >= 5) { moveToMore($('tabCert')); moveToMore($('tabPlan')); }
    if (L >= 8) moveToMore($('redoBtn'));
    fitLevel = L;
  }
  function fitRow() {
    fitQueued = false;
    if (!rowEnd || !document.documentElement.classList.contains('csRowOn')) return;
    var before = fitLevel;
    for (var L = 0; L <= 8; L++) { setFit(L); if (rowFits()) break; }
    if (before !== fitLevel) { var app = q('.app'); if (app) applyRail(); }
  }
  function scheduleFit() { if (fitQueued) return; fitQueued = true; (window.requestAnimationFrame || setTimeout)(fitRow); }
  function closeMore() { if (morePanel) morePanel.classList.remove('on'); if (moreBtn) { moreBtn.classList.remove('on'); moreBtn.setAttribute('aria-expanded', 'false'); } }
  function toggleMore() {
    if (!morePanel) return;
    if (morePanel.classList.contains('on')) { closeMore(); return; }
    closeFly();
    var top = q('.app .top'); document.documentElement.style.setProperty('--csMoreTop', Math.round((top ? top.getBoundingClientRect().bottom : 60) + 4) + 'px');
    morePanel.classList.add('on'); moreBtn.classList.add('on'); moreBtn.setAttribute('aria-expanded', 'true');
  }
  function placeQuick() {
    if (!quick || !rowEnd) return;
    var st = q('.stage');
    if (!compact && !quickBelow) { if (quick.parentNode !== rowEnd) rowEnd.insertBefore(quick, rowEnd.firstChild); }
    else if (st && quick.nextSibling !== st) st.parentNode.insertBefore(quick, st);
  }

  function sync() {
    if (!rail) return;
    var cur = tabActive('tabCert') ? 'cert' : tabActive('tabDrafts') ? 'drafts' : 'plan';
    qa('button[data-go]', rail).forEach(function (b) {
      var g = b.dataset.go, on = flyWhat ? g === flyWhat : (stampsOn && cur === 'plan') ? g === 'stamps' : g === cur;
      b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    qa('.csrStamp', rail).forEach(function (b) { b.classList.toggle('on', !!(b.__orig && b.__orig.classList.contains('active'))); });
    syncQuick();
  }

  /* ---------- short row: Move, Undo, Lock stay reachable while the long panel is tucked away ---------- */
  var QICON = {
    move: '<svg viewBox="0 0 24 24"><path d="M5 3l14 8-6 2-2 6z"/></svg>',
    undo: '<svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'
  };
  function buildQuick() {
    var main = q('.main'), st = q('.stage');
    if (quick || !main || !st || st.parentNode !== main) return;
    quick = mk('div'); quick.id = 'csQuick'; quick.setAttribute('role', 'toolbar'); quick.setAttribute('aria-label', 'Move, Undo and Lock');
    [['move', 'Move', 'Select and move stamps'], ['undo', 'Undo', 'Undo the last change'], ['lock', 'Lock', 'Lock or unlock the aerial']].forEach(function (n) {
      var b = mk('button'); b.type = 'button'; b.dataset.q = n[0]; b.title = n[2]; b.setAttribute('aria-label', n[2]);
      b.innerHTML = QICON[n[0]] + '<span>' + n[1] + '</span>';
      b.addEventListener('click', function () {
        if (n[0] === 'move') { var m = $('select'); if (m) m.click(); else if (typeof window.setTool === 'function') window.setTool('select'); }
        else if (n[0] === 'undo') press($('undo'));
        else press($('lock'));
        setTimeout(sync, 30);
      });
      quick.appendChild(b);
    });
    main.insertBefore(quick, st);
    var lk = $('lock'); if (lk && window.MutationObserver) new MutationObserver(function () { sync(); }).observe(lk, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    var sl = $('select'); if (sl && window.MutationObserver) new MutationObserver(function () { sync(); }).observe(sl, { attributes: true, attributeFilter: ['class'] });
  }
  function syncQuick() {
    if (!quick) return;
    var sl = $('select'), lk = $('lock'), locked = !!(lk && /unlock/i.test(lk.textContent || ''));
    qa('button', quick).forEach(function (b) {
      if (b.dataset.q === 'move') b.classList.toggle('on', !!(sl && sl.classList.contains('active')));
      if (b.dataset.q === 'lock') { b.classList.toggle('on', locked); b.lastChild.textContent = locked ? 'Unlock' : 'Lock'; }
    });
  }

  /* ---------- 3. fit: the column is on at every width; 52px on the folded phone, 68px wider ---------- */
  var mq = window.matchMedia ? window.matchMedia(COMPACT_MQ) : null, mqP = window.matchMedia ? window.matchMedia(SYMP_MQ) : null;
  var symP = false;
  function applyRail() {
    var root = document.documentElement, app = q('.app');
    var on = !!(rail && app);
    var was = root.classList.contains('csRailOn'), wasC = root.classList.contains('csCompact');
    compact = on && (mq ? mq.matches : innerWidth < 600);
    symP = on && !!$('symBar') && (mqP ? mqP.matches : innerWidth < 700);
    root.classList.toggle('csCompact', compact);
    root.classList.toggle('csSymP', symP);
    root.classList.toggle('csRailOn', on);
    root.classList.toggle('csQuickOn', on && !!quick && (compact || symP || !$('symBar')));
    placeQuick();
    if (!on && flyWhat) closeFly();
    if (!symP && flyWhat === 'stamps' && $('symBar') && !(side() && side().classList.contains('csFly'))) closeFly();
    if (app) {
      app.style.setProperty('--csTop', '0px');
      var t = on ? Math.max(0, Math.round(app.getBoundingClientRect().top + (window.scrollY || 0))) : 0;
      app.style.setProperty('--csTop', t + 'px');
    }
    capPlan(on);
    if (rowEnd) scheduleFit();
    if (on !== was || compact !== wasC) { try { window.scrollTo(0, 0); } catch (e) {} setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 0); }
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
    /* the bars above the app can change height (wrapping, late text): keep the app exactly the rest of the screen */
    var app = q('.app'), roTop = new ResizeObserver(function () { applyRail(); });
    qa('body > *').forEach(function (e) { if (e === app || e.id === 'csRail' || e.tagName === 'SCRIPT' || e.tagName === 'STYLE') return; if (app && (e.compareDocumentPosition(app) & 4)) roTop.observe(e); });
  }

  /* ---------- 4. drag a stamp onto the plan ---------- */
  var dragS = null, swallowUntil = 0, touchDrop = null, ghost = null;
  function sourceOf(t) { return t && t.closest ? t.closest('#csRail .csrStamp, #sbRow button.sb, aside.side.csFly [data-anchor], aside.side.csFly #lib > button') : null; }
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
    hideGhost(); dragS = null; document.documentElement.classList.remove('csDragging');
  }
  document.addEventListener('pointerdown', function (e) {
    touchDrop = null;
    if (e.button > 0 || dragS) return;
    var src = sourceOf(e.target); if (!src) return;
    dragS = { src: src, id: e.pointerId, x0: e.clientX, y0: e.clientY, on: false, type: e.pointerType };
    try { src.setPointerCapture(e.pointerId); } catch (x) {}   // a touch that starts on a stamp is always a drag: the pointer stays with the stamp, nothing hands it to a scroll
  }, true);
  document.addEventListener('pointermove', function (e) {
    if (!dragS || e.pointerId !== dragS.id) return;
    var dx = e.clientX - dragS.x0, dy = e.clientY - dragS.y0;
    if (!dragS.on) {
      var far = Math.hypot(dx, dy) > 8;
      if (!far) return;
      dragS.on = true;                       // any direction: up, down, sideways, steep or shallow
      try { dragS.src.setPointerCapture(dragS.id); } catch (x) {}
      showGhost(dragS.src, e.clientX, e.clientY);
      document.documentElement.classList.add('csDragging');   // a panel over the plan steps aside while the stamp is carried
    }
    e.preventDefault(); moveGhost(e.clientX, e.clientY);
  }, { capture: true, passive: false });
  document.addEventListener('pointerup', function (e) {
    if (!dragS || e.pointerId !== dragS.id) return;
    var s = dragS, was = s.on; hideGhost();
    if (was) { e.preventDefault(); var dropped = dropAt(s.src, e.clientX, e.clientY); document.documentElement.classList.remove('csDragging'); swallowUntil = Date.now() + 500; if (s.type !== 'mouse') touchDrop = { x: s.x0, y: s.y0, until: Date.now() + 1500 }; if (dropped && flyWhat === 'stamps') closeFly(); }
    endDrag();
  }, true);
  document.addEventListener('pointercancel', function (e) { if (dragS && e.pointerId === dragS.id) endDrag(); }, true);
  ['mousedown', 'mouseup', 'click'].forEach(function (t) {   // after a short finger drag the browser may also send its own tap mouse events at the START point of the touch: drop only those (trusted, same spot, right after the drop); the drop itself already placed the stamp
    window.addEventListener(t, function (e) {
      if (!touchDrop || !e.isTrusted) return;
      if (Date.now() > touchDrop.until) { touchDrop = null; return; }
      if (Math.hypot(e.clientX - touchDrop.x, e.clientY - touchDrop.y) <= 8) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
  });
  document.addEventListener('click', function (e) {          // the click a browser sends after a drag is not a tap
    if (swallowUntil && Date.now() < swallowUntil && sourceOf(e.target)) { swallowUntil = 0; e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  document.addEventListener('click', function (e) {          // picking a stamp from the panel closes it, so the plan can be tapped
    if (flyWhat === 'stamps' && e.target && e.target.closest && e.target.closest('#sbRow button.sb, aside.side.csFly [data-anchor], aside.side.csFly #lib > button, aside.side.csFly #notePin')) setTimeout(closeFly, 0);
  }, false);
  document.addEventListener('contextmenu', function (e) { if (dragS && dragS.type !== 'mouse' && sourceOf(e.target)) e.preventDefault(); }, true);
  document.addEventListener('dragstart', function (e) { if (sourceOf(e.target)) e.preventDefault(); }, true);

  /* ---------- start ---------- */
  var tries = 0;
  function init() {
    markClutter();
    buildRail(); addStamps(); buildQuick(); buildRow(); watchRs(); applyRail(); watchStage(); sync();
    if ((!rail || !rail.querySelector('.csrStamp')) && tries++ < 40) { setTimeout(init, 250); return; }
    addActions(); API.ready = true;
  }
  if (mq) { if (mq.addEventListener) mq.addEventListener('change', applyRail); else if (mq.addListener) mq.addListener(applyRail); }
  if (mqP) { if (mqP.addEventListener) mqP.addEventListener('change', applyRail); else if (mqP.addListener) mqP.addListener(applyRail); }
  window.addEventListener('resize', function () { if (rail) applyRail(); scheduleFit(); });
  try { if (window.document && document.fonts && document.fonts.ready) document.fonts.ready.then(function () { scheduleFit(); }); } catch (e) {}
  document.addEventListener('click', function (e) {
    if (e.target && e.target.closest && e.target.closest('.tabs, #rsb, #csTopExtra')) { stampsOn = false; setTimeout(sync, 60); }
  }, true);
  try { new MutationObserver(markClutter).observe(document.body, { childList: true }); } catch (e) {}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
