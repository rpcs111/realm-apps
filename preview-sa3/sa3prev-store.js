/* preview-sa3 storage guard (Builder · Ara, 16 Dec 2026).
   Every localStorage / sessionStorage key and IndexedDB name this page uses gets the prefix "sa3prev_",
   so the preview never writes the live Cert Studio keys. Live keys are only READ, once, to copy a
   job into the preview prefix. Sample data loads ONLY when the URL has ?sample=1. */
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

  function parse(v) { try { var o = JSON.parse(v); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } }
  function hasPlan(S) {
    if (!S || typeof S !== 'object') return false;
    if (S.aerial) return true;
    return (S.pages || []).some(function (p) { return p && p.aerial; });
  }
  function jobOfKeys(keys) {
    /* keys = a job's stored localStorage values */
    if (!keys || typeof keys !== 'object') return null;
    var S = parse(keys['realm-stamper']); if (!S || !hasPlan(S)) return null;
    return { S: S, C: parse(keys['realm-cert']) };
  }
  function putJob(j) {
    try {
      gSet.call(LS, P + 'realm-stamper', JSON.stringify(j.S));
      if (j.C) gSet.call(LS, P + 'realm-cert', JSON.stringify(j.C));
      found = true;
    } catch (e) {}
  }
  function liveKeys() {
    var o = {};
    for (var i = 0; i < rawLen(LS); i++) { var k = gKey.call(LS, i); if (k && k.indexOf(P) !== 0) o[k] = gGet.call(LS, k); }
    return o;
  }
  function readParked(done) {
    /* read-only look at the live jobs store; never creates it */
    var out = {}, q;
    try { q = window.__sa3prevOpenRaw('cs-jobs'); } catch (e) { done(out); return; }
    q.onerror = function () { done(out); };
    q.onupgradeneeded = function () { try { q.transaction.abort(); } catch (e) {} };
    q.onsuccess = function () {
      var db = q.result;
      if (!db.objectStoreNames.length) { db.close(); done(out); return; }
      var st = db.transaction(db.objectStoreNames[0], 'readonly').objectStore(db.objectStoreNames[0]);
      var rk = st.getAllKeys(), rv = st.getAll();
      rv.onsuccess = function () {
        var ks = rk.result || [], vs = rv.result || [];
        for (var i = 0; i < vs.length; i++) out[String(ks[i])] = vs[i];
        db.close(); done(out);
      };
      rv.onerror = function () { db.close(); done(out); };
    };
  }
  function pickJob(done) {
    /* the highlighted (active) live job if there is one, else the most recent live job that has a plan image */
    var lk = liveKeys(), R = parse(lk['cs-jobs-v1']) || {};
    var jobs = R.jobs && typeof R.jobs === 'object' ? R.jobs : {};
    var active = R.active && R.active !== '__closed' && jobs[R.active] ? R.active : null;
    readParked(function (parked) {
      function jobFor(k) {
        if (k === active) { var j = jobOfKeys(lk); if (j) return j; }
        var p = parked[k];
        return p && p.keys ? jobOfKeys(p.keys) : null;
      }
      if (active) { var ja = jobFor(active); if (ja) { putJob(ja); done(); return; } }
      if (!R.jobs) { var jc = jobOfKeys(lk); if (jc) { putJob(jc); done(); return; } }
      var best = null, bestAt = -1;
      Object.keys(jobs).forEach(function (k) {
        var j = jobFor(k); if (!j) return;
        var m = jobs[k] || {}, at = Math.max(+m.savedAt || 0, +m.openedAt || 0, +(parked[k] && parked[k].at) || 0);
        if (at > bestAt) { bestAt = at; best = j; }
      });
      if (best) putJob(best);
      done();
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
      if (!sample && !gGet.call(LS, P + 'realm-stamper')) banner("Open the job's draft from Drafts");
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else setTimeout(go, 0);
  }

  if (sample) {
    if (!started) { loadSample(); gSet.call(LS, P + '__sa3prev_started', '1'); }
    showLater();
  } else if (!started) {
    var fin = false;
    var finishPick = function () {
      if (fin) return; fin = true;
      gSet.call(LS, P + '__sa3prev_started', '1');
      if (found) { location.reload(); return; }
      showLater();
    };
    try { pickJob(finishPick); } catch (e) { finishPick(); }
    /* if IndexedDB never answers, still show the plain step */
    setTimeout(function () { if (!gGet.call(LS, P + '__sa3prev_started')) finishPick(); }, 2500);
  } else {
    showLater();
  }
})();
