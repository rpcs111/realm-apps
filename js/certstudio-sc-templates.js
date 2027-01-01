/* SafetyCulture blank templates for Cert Studio.
   Seeds page images + tap-to-type fields into the existing IndexedDB library. */
(function () {
  'use strict';

  var DB_NAME = 'RealmCertStudioAcrobat';
  var STORE = 'certs';
  var MANIFEST_URL = 'plan-assets/sc-templates/manifest.json';
  var TICK_KEY = 'certstudio_sc_template_ticks';
  var REV = 3;

  var OTHER_TEMPLATES = [
    'Inspection Report',
    'Height Safety System Inspection and Recertification',
    'Working at Heights Inspection',
    'Safety Pack',
    'Safety Walk Checklist',
    'Take 5 Safety Checklist',
    'Working at Heights SWMS Template',
    'RPCS-FORM-01 Toolbox Talk / OHS Meeting Record',
    'Toolbox Talk Discussion',
    'RPCS-FORM-03 Vehicle Inspection Checklist',
    'RPCS-FORM-05 Employee Training Log',
    'RPCS-FORM-06 Employee Qualification Register',
    'RPCS-FORM-07 Rope Log',
    'Incident / Injury Report Form',
    'Expense Claim Form'
  ];

  function openDB() {
    return new Promise(function (resolve, reject) {
      var req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }

  function dbGetAll() {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, 'readonly');
        var req = tx.objectStore(STORE).getAll();
        req.onsuccess = function () { resolve(req.result || []); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }

  function dbPut(cert) {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).put(cert);
        tx.oncomplete = function () { resolve(); };
        tx.onerror = function () { reject(tx.error); };
      });
    });
  }

  function fieldsToItems(fields) {
    return (fields || []).map(function (f) {
      return {
        id: f.id,
        type: 'sc_field',
        kind: f.kind || 'text',
        label: f.label || '',
        x: f.x,
        y: f.y,
        w: f.w,
        h: f.h,
        phX: f.phX,
        phY: f.phY,
        phW: f.phW,
        phH: f.phH,
        boxX: f.boxX,
        boxY: f.boxY,
        boxW: f.boxW,
        boxH: f.boxH,
        text: '',
        checked: false,
        src: ''
      };
    });
  }

  function certFromTemplate(t) {
    var pages = (t.pageAssets || []).map(function (p) {
      return {
        id: p.id,
        label: p.label,
        src: p.src,
        items: fieldsToItems(p.fields)
      };
    });
    return {
      id: t.id,
      name: t.title,
      subtitle: 'SafetyCulture template • ' + pages.length + ' pages',
      seed: true,
      scTemplate: true,
      rev: REV,
      order: 0.2,
      updatedAt: Date.now(),
      pages: pages
    };
  }

  async function loadManifest() {
    var res = await fetch(MANIFEST_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error('Template list missing');
    var raw = await res.json();
    return Array.isArray(raw) ? raw : (raw.templates || []);
  }

  async function ensureScTemplates() {
    var templates = await loadManifest();
    var existing = await dbGetAll();
    var byId = {};
    existing.forEach(function (c) { byId[c.id] = c; });
    for (var i = 0; i < templates.length; i++) {
      var t = templates[i];
      if (!t || !t.id || !t.pageAssets) continue;
      var seed = certFromTemplate(t);
      var ex = byId[t.id];
      if (!ex) {
        await dbPut(seed);
        continue;
      }
      if ((ex.rev || 0) < REV || !(ex.pages && ex.pages.length)) {
        if (ex.userEdited) {
          seed.userEdited = true;
          seed.updatedAt = ex.updatedAt || seed.updatedAt;
          var oldById = {};
          (ex.pages || []).forEach(function (pg) {
            (pg.items || []).forEach(function (it) { oldById[it.id] = it; });
          });
          seed.pages.forEach(function (pg) {
            (pg.items || []).forEach(function (it) {
              var prev = oldById[it.id];
              if (!prev) return;
              it.text = prev.text || '';
              it.checked = !!prev.checked;
              it.src = prev.src || '';
            });
          });
        }
        await dbPut(seed);
      }
    }
    return templates;
  }

  function readTicks() {
    try {
      return JSON.parse(localStorage.getItem(TICK_KEY) || '{}') || {};
    } catch (e) {
      return {};
    }
  }

  function writeTicks(ticks) {
    try { localStorage.setItem(TICK_KEY, JSON.stringify(ticks)); } catch (e) {}
  }

  function renderChecklist() {
    var host = document.getElementById('scTemplateChecklist');
    if (!host) return;
    var ticks = readTicks();
    host.innerHTML = '';
    OTHER_TEMPLATES.forEach(function (name) {
      var row = document.createElement('label');
      row.className = 'sc-check-row';
      var box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = !!ticks[name];
      box.addEventListener('change', function () {
        ticks[name] = box.checked;
        writeTicks(ticks);
      });
      var span = document.createElement('span');
      span.textContent = name;
      row.appendChild(box);
      row.appendChild(span);
      host.appendChild(row);
    });
  }

  function fieldFilled(item) {
    if (!item) return false;
    if (item.kind === 'check') return !!item.checked;
    if (item.kind === 'media') return !!item.src;
    return !!(item.text && String(item.text).trim());
  }

  function renderScField(el, layer, pageIdx, item, api) {
    el.className = 'sc-field-wrap' + (fieldFilled(item) ? ' filled' : '');
    el.style.left = item.x + '%';
    el.style.top = item.y + '%';
    el.style.width = (item.w || 20) + '%';
    el.style.height = (item.h || 4) + '%';
    el.style.transform = 'none';
    el.style.position = 'absolute';
    el.dataset.kind = item.kind || 'text';

    if (item.kind === 'check') {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sc-check-hit' + (item.checked ? ' on' : '');
      btn.setAttribute('aria-label', item.label || 'Tick');
      btn.setAttribute('aria-pressed', item.checked ? 'true' : 'false');
      var tick = document.createElement('span');
      tick.className = 'sc-check-tick';
      tick.textContent = item.checked ? '✓' : '';
      btn.appendChild(tick);
      btn.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        api.pushUndo();
        item.checked = !item.checked;
        api.renderPageItems(pageIdx);
        api.scheduleSave();
      });
      el.appendChild(btn);
      return;
    }

    if (item.kind === 'media') {
      var mediaBtn = document.createElement('button');
      mediaBtn.type = 'button';
      mediaBtn.className = 'sc-media-hit';
      mediaBtn.setAttribute('aria-label', item.label || 'Add photo');
      if (item.src) {
        var img = document.createElement('img');
        img.src = item.src;
        img.alt = '';
        mediaBtn.appendChild(img);
      }
      mediaBtn.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
      mediaBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        api.pickMedia(function (dataUrl) {
          api.pushUndo();
          item.src = dataUrl;
          api.renderPageItems(pageIdx);
          api.scheduleSave();
        });
      });
      el.appendChild(mediaBtn);
      return;
    }

    if (item.phX != null) {
      var cover = document.createElement('div');
      cover.className = 'sc-ph-cover';
      cover.style.left = (((item.phX - item.x) / (item.w || 1)) * 100) + '%';
      cover.style.top = (((item.phY - item.y) / (item.h || 1)) * 100) + '%';
      cover.style.width = (((item.phW || 12) / (item.w || 1)) * 100) + '%';
      cover.style.height = (((item.phH || 3) / (item.h || 1)) * 100) + '%';
      el.appendChild(cover);
    }

    var input = document.createElement(item.kind === 'date' ? 'input' : 'textarea');
    if (item.kind === 'date') input.type = 'text';
    input.className = 'sc-field-input';
    input.value = item.text || '';
    input.placeholder = '';
    input.setAttribute('aria-label', item.label || 'Answer');
    input.autocomplete = 'off';
    input.spellcheck = false;
    var started = false;
    input.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    input.addEventListener('focus', function () {
      el.classList.add('editing');
      started = false;
    });
    input.addEventListener('input', function () {
      if (!started) {
        api.pushUndo();
        started = true;
      }
      item.text = input.value;
      el.classList.toggle('filled', !!(item.text && item.text.trim()));
      api.scheduleSave();
    });
    input.addEventListener('blur', function () {
      el.classList.remove('editing');
      item.text = input.value;
      api.scheduleSave();
    });
    el.appendChild(input);
  }

  async function drawScField(ctx, it, cw, ch) {
    if (it.kind === 'check') {
      if (!it.checked) return;
      var bx = ((it.boxX != null ? it.boxX : it.x) / 100) * cw;
      var by = ((it.boxY != null ? it.boxY : it.y) / 100) * ch;
      var bw = ((it.boxW || 2.7) / 100) * cw;
      var bh = ((it.boxH || 1.9) / 100) * ch;
      ctx.save();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = Math.max(1.6, cw / 420);
      ctx.beginPath();
      ctx.moveTo(bx + bw * 0.18, by + bh * 0.52);
      ctx.lineTo(bx + bw * 0.42, by + bh * 0.78);
      ctx.lineTo(bx + bw * 0.86, by + bh * 0.22);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (it.kind === 'media' && it.src) {
      var img = await apiLoadImg(it.src);
      var mx = (it.x / 100) * cw;
      var my = (it.y / 100) * ch;
      var mw = ((it.w || 20) / 100) * cw;
      var mh = ((it.h || 10) / 100) * ch;
      ctx.drawImage(img, mx, my, mw, mh);
      return;
    }

    var text = String(it.text || '').trim();
    if (!text) return;
    if (it.phX != null) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(
        (it.phX / 100) * cw,
        (it.phY / 100) * ch,
        ((it.phW || 12) / 100) * cw,
        ((it.phH || 3) / 100) * ch
      );
    }
    var x = (it.x / 100) * cw + 6;
    var y = (it.y / 100) * ch + 4;
    var maxW = ((it.w || 20) / 100) * cw - 12;
    var fs = Math.max(11, Math.round(cw / 58));
    ctx.fillStyle = '#111827';
    ctx.font = '600 ' + fs + 'px "Liberation Sans", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    var lines = text.split('\n');
    var lh = fs * 1.25;
    for (var i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], x, y + i * lh, maxW);
    }
  }

  function apiLoadImg(src) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { reject(new Error('Failed to load image')); };
      img.src = src;
    });
  }

  window.CertStudioScTemplates = {
    ensure: ensureScTemplates,
    renderChecklist: renderChecklist,
    renderScField: renderScField,
    drawScField: drawScField
  };
})();
