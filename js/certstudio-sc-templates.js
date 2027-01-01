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
    el.dataset.vx = String(item.x);
    el.dataset.vy = String(item.y);
    el.dataset.vw = String(item.w || 20);
    el.dataset.vh = String(item.h || 4);

    var visual = document.createElement('div');
    visual.className = 'sc-field-visual';
    visual.style.left = '0';
    visual.style.top = '0';
    visual.style.width = '100%';
    visual.style.height = '100%';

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
      btn.style.position = 'absolute';
      btn.style.inset = '0';
      tick.style.position = 'absolute';
      tick.style.left = '0';
      tick.style.top = '0';
      btn.appendChild(tick);
      el.appendChild(btn);
      el.appendChild(visual);
      visual.style.pointerEvents = 'none';
      return;
    }

    if (item.kind === 'media') {
      var mediaBtn = document.createElement('button');
      mediaBtn.type = 'button';
      mediaBtn.className = 'sc-media-hit';
      mediaBtn.setAttribute('aria-label', item.label || 'Add photo');
      mediaBtn.style.position = 'absolute';
      mediaBtn.style.inset = '0';
      if (item.src) {
        var img = document.createElement('img');
        img.src = item.src;
        img.alt = '';
        visual.appendChild(img);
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
      el.appendChild(visual);
      return;
    }

    if (item.phX != null) {
      var cover = document.createElement('div');
      cover.className = 'sc-ph-cover';
      cover.style.left = (((item.phX - item.x) / (item.w || 1)) * 100) + '%';
      cover.style.top = (((item.phY - item.y) / (item.h || 1)) * 100) + '%';
      cover.style.width = (((item.phW || 12) / (item.w || 1)) * 100) + '%';
      cover.style.height = (((item.phH || 3) / (item.h || 1)) * 100) + '%';
      visual.appendChild(cover);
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
    visual.appendChild(input);
    el.appendChild(visual);
    el.addEventListener('pointerdown', function (e) {
      if (e.target === input) return;
      e.stopPropagation();
      input.focus();
    });
  }

  function basePageWidth() {
    var scroll = document.getElementById('pagesScroll');
    var w = scroll ? scroll.clientWidth - 20 : 320;
    return Math.max(220, Math.min(820, w));
  }

  function fieldMetrics(layer, W, H) {
    return Array.prototype.slice.call(layer.querySelectorAll('.sc-field-wrap')).map(function (el) {
      var vx = Number(el.dataset.vx) / 100 * W;
      var vy = Number(el.dataset.vy) / 100 * H;
      var vw = Number(el.dataset.vw) / 100 * W;
      var vh = Number(el.dataset.vh) / 100 * H;
      return { el: el, vx: vx, vy: vy, vw: vw, vh: vh, cx: vx + vw / 2, cy: vy + vh / 2 };
    });
  }

  function zoomForFields(items, W, H) {
    var scale = 1;
    items.forEach(function (item) {
      if (item.vw > 0) scale = Math.max(scale, 44 / item.vw);
      if (item.vh > 0) scale = Math.max(scale, 44 / item.vh);
    });
    for (var i = 0; i < items.length; i++) {
      for (var j = i + 1; j < items.length; j++) {
        var dx = items[i].cx - items[j].cx;
        var dy = items[i].cy - items[j].cy;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > 0) scale = Math.max(scale, 44 / dist);
      }
    }
    return scale;
  }

  function layoutTapTargets(layer) {
    if (!layer) return;
    var stage = layer.parentElement;
    var wrap = stage && stage.parentElement;
    if (!stage || !wrap) return;
    var baseW = basePageWidth();
    var baseH = baseW * 841.89 / 595.276;
    var probe = fieldMetrics(layer, baseW, baseH);
    if (!probe.length) return;
    var scale = zoomForFields(probe, baseW, baseH);
    var W = Math.ceil(baseW * scale);
    wrap.style.width = W + 'px';
    stage.style.width = W + 'px';
    var H = layer.clientHeight || Math.ceil(baseH * scale);
    W = layer.clientWidth || W;
    var items = fieldMetrics(layer, W, H);
    items.forEach(function (item) {
      var hitW = Math.max(44, item.vw);
      var hitH = Math.max(44, item.vh);
      var left = item.cx - hitW / 2;
      var top = item.cy - hitH / 2;
      left = Math.max(0, Math.min(left, W - hitW));
      top = Math.max(0, Math.min(top, H - hitH));
      item.el.style.left = left + 'px';
      item.el.style.top = top + 'px';
      item.el.style.width = hitW + 'px';
      item.el.style.height = hitH + 'px';
      item.el.dataset.cx = String(item.cx);
      item.el.dataset.cy = String(item.cy);
      var visual = item.el.querySelector('.sc-field-visual');
      if (visual) {
        visual.style.left = (item.vx - left) + 'px';
        visual.style.top = (item.vy - top) + 'px';
        visual.style.width = Math.max(item.vw, 8) + 'px';
        visual.style.height = Math.max(item.vh, 8) + 'px';
      }
      var tick = item.el.querySelector('.sc-check-tick');
      if (tick) {
        tick.style.left = (item.vx - left) + 'px';
        tick.style.top = (item.vy - top) + 'px';
      }
      var input = item.el.querySelector('.sc-field-input');
      if (input) {
        input.style.minHeight = '44px';
        input.style.height = '100%';
      }
    });
    bindNearestTap(layer);
  }

  function nearestField(layer, clientX, clientY) {
    var rect = layer.getBoundingClientRect();
    var x = clientX - rect.left;
    var y = clientY - rect.top;
    var best = null;
    var bestDist = Infinity;
    Array.prototype.forEach.call(layer.querySelectorAll('.sc-field-wrap'), function (el) {
      var cx = Number(el.dataset.cx);
      var cy = Number(el.dataset.cy);
      var dx = x - cx;
      var dy = y - cy;
      var dist = dx * dx + dy * dy;
      if (dist < bestDist) {
        bestDist = dist;
        best = el;
      }
    });
    return best;
  }

  function bindNearestTap(layer) {
    if (layer.dataset.nearestTap === '1') return;
    layer.dataset.nearestTap = '1';
    layer.addEventListener('click', function (e) {
      if (layer.dataset.resolving === '1') return;
      if (!layer.querySelector('.sc-field-wrap')) return;
      var field = nearestField(layer, e.clientX, e.clientY);
      if (!field) return;
      var rect = layer.getBoundingClientRect();
      var dx = (e.clientX - rect.left) - Number(field.dataset.cx);
      var dy = (e.clientY - rect.top) - Number(field.dataset.cy);
      if (Math.sqrt(dx * dx + dy * dy) > 22) return;
      var kind = field.dataset.kind;
      if (kind === 'check' || kind === 'media') {
        var btn = field.querySelector('button');
        if (!btn) return;
        e.preventDefault();
        e.stopPropagation();
        layer.dataset.resolving = '1';
        btn.click();
        layer.dataset.resolving = '0';
        return;
      }
      var input = field.querySelector('.sc-field-input');
      if (input) input.focus();
    }, true);
  }

  function layoutAllTapTargets() {
    document.querySelectorAll('.page-layer').forEach(function (layer) {
      layoutTapTargets(layer);
    });
  }

  window.addEventListener('resize', function () {
    layoutAllTapTargets();
  });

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
    layoutTapTargets: layoutTapTargets,
    drawScField: drawScField
  };
})();
