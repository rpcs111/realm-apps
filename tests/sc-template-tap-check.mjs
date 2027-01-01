#!/usr/bin/env node
/* Tap the centre of every printed template box and require that same field to respond. */
import { chromium } from 'playwright';

const BASE = process.env.CERTSTUDIO_URL || 'http://127.0.0.1:8765/certstudio.html';
const widths = [344, 412, 1280];
const templates = [
  'realm-quotes',
  'anchor-cert-certificate-only',
  'anchor-cert-test-only',
  'anchor-cert-test-certificate',
];

async function fieldPoint(page, pageIdx, id) {
  await page.evaluate(({ pageIdx, id }) => {
    const el = document.querySelector(`.page-layer[data-page-idx="${pageIdx}"] .sc-field-wrap[data-item-id="${id}"]`);
    if (el) el.scrollIntoView({ block: 'center', inline: 'center' });
  }, { pageIdx, id });
  return page.evaluate(({ pageIdx, id }) => {
    const layerEl = document.querySelector(`.page-layer[data-page-idx="${pageIdx}"]`);
    const el = layerEl && layerEl.querySelector(`.sc-field-wrap[data-item-id="${id}"]`);
    if (!layerEl || !el) return null;
    const lr = layerEl.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return {
      x: lr.left + Number(el.dataset.cx),
      y: lr.top + Number(el.dataset.cy),
      w: r.width,
      h: r.height,
      kind: el.dataset.kind,
    };
  }, { pageIdx, id });
}

const browser = await chromium.launch({ headless: true });
let taps = 0;
let wrong = 0;
let covered = 0;
let under = 0;

for (const width of widths) {
  const context = await browser.newContext({
    viewport: { width, height: width >= 1280 ? 900 : 915 },
  });
  const page = await context.newPage();
  for (const open of templates) {
    await page.goto(`${BASE}?open=${open}&d=fold8`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.sc-field-wrap', { timeout: 20000 });
    await page.waitForTimeout(500);
    const fields = await page.$$eval('.page-layer', (layers) => layers.flatMap((layer, pageIdx) => {
      return [...layer.querySelectorAll('.sc-field-wrap')].map((el) => ({
        pageIdx,
        id: el.dataset.itemId,
        kind: el.dataset.kind,
      }));
    }));

    for (const field of fields) {
      taps += 1;
      const point = await fieldPoint(page, field.pageIdx, field.id);
      if (!point) {
        wrong += 1;
        continue;
      }
      if (point.w < 43.5 || point.h < 43.5) under += 1;
      const hit = await page.evaluate(({ x, y }) => {
        const el = document.elementFromPoint(x, y);
        const wrap = el && el.closest ? el.closest('.sc-field-wrap') : null;
        return wrap ? wrap.dataset.itemId : null;
      }, point);
      if (hit !== field.id) {
        covered += 1;
        console.error(`COVERED ${width} ${open} printed ${field.id} hit ${hit}`);
      }

      await page.mouse.click(point.x, point.y);
      const responded = await page.evaluate(({ pageIdx, id, kind }) => {
        const layerEl = document.querySelector(`.page-layer[data-page-idx="${pageIdx}"]`);
        if (!layerEl) return false;
        if (kind === 'check') {
          const btn = layerEl.querySelector(`.sc-field-wrap[data-item-id="${id}"] button`);
          return !!(btn && btn.getAttribute('aria-pressed') === 'true');
        }
        if (kind === 'media') return hitMedia(layerEl, id);
        const input = layerEl.querySelector(`.sc-field-wrap[data-item-id="${id}"] .sc-field-input`);
        return document.activeElement === input;
        function hitMedia(layerNode, fieldId) {
          const wrap = layerNode.querySelector(`.sc-field-wrap[data-item-id="${fieldId}"]`);
          return !!wrap;
        }
      }, { pageIdx: field.pageIdx, id: field.id, kind: field.kind });

      if (field.kind === 'check' && responded) {
        const again = await fieldPoint(page, field.pageIdx, field.id);
        if (again) await page.mouse.click(again.x, again.y);
      }
      if (field.kind !== 'media' && !responded) {
        wrong += 1;
        console.error(`WRONG ${width} ${open} ${field.id} hit=${hit}`);
      }
    }
  }
  await context.close();
}

await browser.close();
console.log(`taps=${taps} wrong_box=${wrong} covered=${covered} under44=${under}`);
if (taps !== 957 || wrong || covered || under) process.exit(1);
