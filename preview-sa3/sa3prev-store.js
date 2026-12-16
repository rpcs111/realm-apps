/* preview-sa3 storage guard (Builder · Ara, 16 Dec 2026).
   Every localStorage / sessionStorage key and IndexedDB name this page uses gets the prefix "sa3prev_",
   so the preview never writes the live Cert Studio keys. Live keys are only READ, once, to copy a
   Rutherford job into the preview prefix. Sample data loads ONLY when the URL has ?sample=1. */
(function () {
  'use strict';
  var P = 'sa3prev_';
  var SP = Storage.prototype;
  var gGet = SP.getItem, gSet = SP.setItem, gRem = SP.removeItem, gKey = SP.key, gClear = SP.clear;
  var LS = window.localStorage, SS = window.sessionStorage;
  function mine(t) { return t === LS || t === SS; }
  var LEN = Object.getOwnPropertyDescriptor(SP, 'length');
  function rawLen(t) { return LEN && LEN.get ? LEN.get.call(t) : 0; }
  function ownKeys(t) { var a = []; for (var i = 0; i < rawLen(t); i++) { var k = gKey.call(t, i); if (k && k.indexOf(P) === 0) a.push(k); } return a; }
  SP.getItem = function (k) { k = String(k); return gGet.call(this, mine(this) ? P + k : k); };
  SP.setItem = function (k, v) { k = String(k); return gSet.call(this, mine(this) ? P + k : k, v); };
  SP.removeItem = function (k) { k = String(k); return gRem.call(this, mine(this) ? P + k : k); };
  SP.key = function (i) {
    if (!mine(this)) return gKey.call(this, i);
    var a = ownKeys(this); i = Number(i); return i >= 0 && i < a.length ? a[i].slice(P.length) : null;
  };
  SP.clear = function () { if (!mine(this)) return gClear.call(this); ownKeys(this).forEach(function (k) { gRem.call(this, k); }, this); };
  try {
    var d = LEN;
    if (d && d.get) Object.defineProperty(SP, 'length', { configurable: true, enumerable: d.enumerable, get: function () { return mine(this) ? ownKeys(this).length : d.get.call(this); } });
  } catch (e) {}

  /* IndexedDB: names get the prefix */
  try {
    var IDB = window.indexedDB, oOpen = IDB.open.bind(IDB);
    IDB.open = function (n, v) { n = P + n; return v === undefined ? oOpen(n) : oOpen(n, v); };
    if (IDB.deleteDatabase) { var oDel = IDB.deleteDatabase.bind(IDB); IDB.deleteDatabase = function (n) { return oDel(P + n); }; }
    window.__sa3prevOpenRaw = oOpen;
  } catch (e) {}

  /* service worker: the preview does not register or share the live app's cache */
  try { if (navigator.serviceWorker) navigator.serviceWorker.register = function () { return Promise.reject(new Error('preview: no service worker')); }; } catch (e) {}

  var qs = new URLSearchParams(location.search);
  var sample = qs.get('sample') === '1';
  var started = gGet.call(LS, P + '__sa3prev_started');
  var found = false;

  function looksRutherford(s) { return typeof s === 'string' && /rutherford/i.test(s); }
  function jobFrom(v) {
    /* returns {S, C} if v holds a job whose address text mentions Rutherford */
    try {
      var o = JSON.parse(v);
      if (!o || typeof o !== 'object') return null;
      var D = o.data && typeof o.data === 'object' ? o.data : o;
      if (D.S && typeof D.S === 'object' && (looksRutherford(D.S.site) || looksRutherford(o.addr) || looksRutherford(D.C && D.C.site))) return { S: D.S, C: D.C || null };
      if (looksRutherford(o.site)) return { S: o, C: null };
    } catch (e) {}
    return null;
  }
  function putJob(j) {
    try {
      gSet.call(LS, P + 'realm-stamper', JSON.stringify(j.S));
      if (j.C) gSet.call(LS, P + 'realm-cert', JSON.stringify(j.C));
      found = true;
    } catch (e) {}
  }
  function scanLiveLS() {
    var certC = null;
    for (var i = 0; i < rawLen(LS) && !found; i++) {
      var k = gKey.call(LS, i); if (!k || k.indexOf(P) === 0) continue;
      var v = gGet.call(LS, k); if (!looksRutherford(v)) continue;
      var j = jobFrom(v); if (!j) continue;
      if (!j.C && k === 'realm-stamper') { try { certC = JSON.parse(gGet.call(LS, 'realm-cert') || 'null'); } catch (e) {} j.C = certC; }
      putJob(j);
    }
  }
  function scanLiveIDB(done) {
    var names = ['cs-jobs'], left = names.length;
    names.forEach(function (n) {
      var q; try { q = window.__sa3prevOpenRaw(n); } catch (e) { if (!--left) done(); return; }
      q.onerror = function () { if (!--left) done(); };
      q.onupgradeneeded = function () { try { q.transaction.abort(); } catch (e) {} }; /* never create a live db */
      q.onsuccess = function () {
        var db = q.result, stores = Array.prototype.slice.call(db.objectStoreNames);
        if (!stores.length) { db.close(); if (!--left) done(); return; }
        var t = db.transaction(stores, 'readonly'), pend = stores.length;
        stores.forEach(function (s) {
          var r = t.objectStore(s).getAll();
          r.onsuccess = function () {
            (r.result || []).forEach(function (rec) {
              if (found) return;
              var txt = ''; try { txt = JSON.stringify(rec); } catch (e) {}
              if (!looksRutherford(txt)) return;
              var cands = [rec, rec && rec.snap, rec && rec.data, rec && rec.job];
              if (rec && rec.keys) cands.push(rec.keys);
              cands.forEach(function (c) {
                if (found || !c || typeof c !== 'object') return;
                if (c.S) { var j = jobFrom(JSON.stringify(c)); if (j) putJob(j); return; }
                if (c['realm-stamper']) { var j2 = jobFrom(c['realm-stamper']); if (j2) { if (!j2.C && c['realm-cert']) { try { j2.C = JSON.parse(c['realm-cert']); } catch (e) {} } putJob(j2); } return; }
                var j3 = jobFrom(JSON.stringify(c)); if (j3) putJob(j3);
              });
            });
            if (!--pend) { db.close(); if (!--left) done(); }
          };
          r.onerror = function () { if (!--pend) { db.close(); if (!--left) done(); } };
        });
      };
    });
  }

  function samplePlan() {
    /* generic made-up plan drawn by code: no photo, no client data */
    var c = document.createElement('canvas'); c.width = 1600; c.height = 1000; var x = c.getContext('2d');
    x.fillStyle = '#d9dccf'; x.fillRect(0, 0, 1600, 1000);
    x.fillStyle = '#b9bdb0'; x.fillRect(0, 820, 1600, 180);
    x.fillStyle = '#c9c3b4'; x.fillRect(300, 180, 1000, 560);
    x.strokeStyle = '#6d6a60'; x.lineWidth = 6; x.strokeRect(300, 180, 1000, 560);
    x.fillStyle = '#a7b8c4'; for (var i = 0; i < 6; i++) x.fillRect(380 + i * 150, 260, 90, 380);
    x.fillStyle = '#444'; x.font = 'bold 44px sans-serif'; x.fillText('SAMPLE PLAN - not a real site', 380, 140);
    x.font = '32px sans-serif'; x.fillText('Street (sample)', 700, 930);
    [[330, 210], [1270, 210], [330, 710], [1270, 710]].forEach(function (p, n) {
      x.beginPath(); x.arc(p[0], p[1], 26, 0, Math.PI * 2); x.fillStyle = '#e23b3b'; x.fill();
      x.fillStyle = '#fff'; x.font = 'bold 30px sans-serif'; x.fillText(String(n + 1), p[0] - 9, p[1] + 11);
    });
    return c.toDataURL('image/png');
  }
  function loadSample() {
    var S = { site: '1 Sample Street, Testville VIC 3000', aerial: samplePlan(), items: [], ovl: [], locked: true, pi: 0 };
    S.pages = []; S.pi = 0;
    var C = { client: 'Sample Client Pty Ltd', site: '1 Sample Street, Testville VIC 3000' };
    try { gSet.call(LS, P + 'realm-stamper', JSON.stringify(S)); gSet.call(LS, P + 'realm-cert', JSON.stringify(C)); } catch (e) {}
  }

  function banner(text) {
    var b = document.createElement('div'); b.id = 'sa3prevNote';
    b.setAttribute('style', 'position:fixed;left:8px;right:8px;top:8px;z-index:2147483647;background:#fff8d6;color:#222;border:2px solid #b58900;border-radius:10px;padding:12px 14px;font:600 16px/1.3 system-ui,sans-serif;text-align:center');
    b.textContent = text;
    (document.body || document.documentElement).appendChild(b);
    b.addEventListener('click', function () { b.style.display = 'none'; });
  }
  function tag() {
    var t = document.createElement('div'); t.id = 'sa3prevTag';
    t.setAttribute('style', 'position:fixed;right:6px;bottom:6px;z-index:2147483646;background:#1d4ed8;color:#fff;border-radius:8px;padding:3px 8px;font:700 12px system-ui,sans-serif;pointer-events:none;opacity:.85');
    t.textContent = sample ? 'PREVIEW · sample' : 'PREVIEW';
    (document.body || document.documentElement).appendChild(t);
  }

  function showLater() {
    var go = function () {
      tag();
      if (!sample && !gGet.call(LS, P + 'realm-stamper')) banner('Open the Rutherford draft from Drafts');
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else setTimeout(go, 0);
  }

  if (sample) {
    if (!started) { loadSample(); gSet.call(LS, P + '__sa3prev_started', '1'); }
    showLater();
  } else if (!started) {
    scanLiveLS();
    if (found) { gSet.call(LS, P + '__sa3prev_started', '1'); showLater(); }
    else {
      scanLiveIDB(function () {
        gSet.call(LS, P + '__sa3prev_started', '1');
        if (found) { location.reload(); return; }
        showLater();
      });
      /* if IndexedDB never answers, still show the plain step */
      setTimeout(function () { if (!gGet.call(LS, P + '__sa3prev_started')) { gSet.call(LS, P + '__sa3prev_started', '1'); showLater(); } }, 2500);
    }
  } else {
    showLater();
  }
})();
