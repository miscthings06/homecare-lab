import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { transform } from '@astrojs/compiler';
import { transformSync } from 'esbuild';
import { products } from '../src/data/water-products.mjs';
import { summarizeProduct, summaryMoney } from '../src/lib/water-brand-summary.mjs';
import { summarizeSelfCare } from '../src/lib/water-self-care.mjs';

const sources = {
  brand: readFileSync(new URL('../src/components/WaterBrandTable.astro', import.meta.url), 'utf8'),
  self: readFileSync(new URL('../src/components/WaterSelfCareTable.astro', import.meta.url), 'utf8'),
};

test('both responsive comparisons compile without Astro errors', async () => {
  for (const [name, source] of Object.entries(sources)) {
    const result = await transform(source, { filename: `${name}.astro` });
    assert.deepEqual(result.diagnostics.filter(item => item.severity === 1), []);
  }
});

test('mobile cards reuse one accessible table instead of duplicating models and IDs', () => {
  const ids = [];
  for (const [kind, source] of Object.entries(sources)) {
    assert.equal((source.match(/<table\b/g) || []).length, 1);
    assert.equal((source.match(/data-(?:summary|self)-product=\{/g) || []).length, 1);
    for (const role of ['table', 'rowgroup', 'row', 'columnheader', 'rowheader', 'cell']) {
      assert.ok(source.includes(`role="${role}"`), `${kind}: missing ${role}`);
    }
    const prefix = kind === 'brand' ? 'brand' : 'self';
    assert.ok(source.includes(`headers={\`${prefix}-model-\${product.id} ${prefix}-col-`));
    assert.match(source, /class="mobile-label" aria-hidden="true"/);
    assert.match(source, /role="region" aria-label="[^"]+" tabindex="0"/);
    const mobile = source.slice(source.indexOf('@media(max-width:760px)'));
    assert.match(mobile, /table\{[^}]*min-width:0/);
    assert.match(mobile, /grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
    assert.match(mobile, /grid-template-areas:'model model' 'rental total'/);
    assert.match(mobile, /thead\{[^}]*clip-path:inset\(50%\)/);
    assert.doesNotMatch(mobile, /thead\{[^}]*display:none/);
    assert.match(mobile, /td strong\{white-space:normal/);
    ids.push(...[...source.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]));
    ids.push(...products.map(product => `${prefix}-model-${product.id}`));
  }
  assert.equal(ids.length, new Set(ids).size, 'both components must have unique IDs');
});

test('collapsed evidence retains historical prices and visible uncertainty warnings', () => {
  assert.match(sources.brand, /<details class="care-evidence">/);
  assert.match(sources.brand, /summaryMoney\(item.price\)/);
  assert.match(sources.brand, /현재 판매 중 아님 \/ 과거 가격/);
  assert.match(sources.brand, /<small class="care-warning">판매 중이 아닌 필터 포함/);
  assert.match(sources.brand, /data-summary-field="purchaseNote"/);
  assert.match(sources.self, /data-self-field="assumption">\{result.assumption\}<\/small><details>/);
  assert.match(sources.self, /현재 구입|대체 필터와 현재 단가/);
  assert.match(sources.self, /예상 비용/);
  assert.match(sources.self, /남은 약정·중도해지비는 별도/);
});

class Element {
  constructor() {
    this.value = '72';
    this.checked = true;
    this.textContent = '';
    this.dataset = {};
    this.listeners = new Map();
    this.classes = new Set();
    this.classList = { toggle: (name, enabled) => enabled ? this.classes.add(name) : this.classes.delete(name) };
  }
  addEventListener(type, callback) {
    const callbacks = this.listeners.get(type) || [];
    callbacks.push(callback);
    this.listeners.set(type, callbacks);
  }
  dispatchEvent(event) {
    for (const callback of this.listeners.get(event.type) || []) callback(event);
    return true;
  }
}

function createHarness() {
  const ids = new Map(['brand-months', 'self-care-months', 'self-care-free-year', 'brand-table-period', 'brand-summary-status', 'self-care-period', 'self-care-status'].map(id => [id, new Element()]));
  const rows = new Map();
  for (const [kind, source] of Object.entries(sources)) {
    const attribute = kind === 'brand' ? 'summary' : 'self';
    const fields = [...source.matchAll(new RegExp(`data-${attribute}-field="([^"]+)"`, 'g'))].map(match => match[1]);
    assert.equal(fields.length, new Set(fields).size, `${kind}: each updated field must occur once`);
    for (const product of products) {
      const row = new Element();
      row.fields = Object.fromEntries(fields.map(field => {
        const cell = new Element();
        cell.dataset[`${attribute}Field`] = field;
        return [field, cell];
      }));
      row.parts = Object.fromEntries(['.care-badge', '.badge', '.total-cell'].map(selector => [selector, new Element()]));
      row.querySelectorAll = selector => selector === `[data-${attribute}-field]` ? Object.values(row.fields) : [];
      row.querySelector = selector => row.parts[selector];
      rows.set(`[data-${attribute}-product="${product.id}"]`, row);
    }
  }
  const buttons = products.map(product => {
    const button = new Element();
    button.dataset.summaryLoad = product.id;
    return button;
  });
  const document = new Element();
  document.querySelector = selector => selector.startsWith('#') ? ids.get(selector.slice(1)) : rows.get(selector);
  document.getElementById = id => ids.get(id);
  document.querySelectorAll = selector => selector === '[data-summary-load]' ? buttons : [];
  class FakeEvent { constructor(type) { this.type = type; } }
  class FakeCustomEvent extends FakeEvent { constructor(type, options) { super(type); this.detail = options.detail; } }
  for (const source of Object.values(sources)) {
    const script = source.match(/<script>([\s\S]*?)<\/script>/)[1].replace(/^\s*import .*?;\s*$/gm, '');
    const compiled = transformSync(script, { loader: 'ts', format: 'iife' }).code;
    runInNewContext(compiled, { document, products, summarizeProduct, summarizeSelfCare, summaryMoney, Event: FakeEvent, CustomEvent: FakeCustomEvent });
  }
  return { ids, rows, buttons, document };
}

test('every period updates the single desktop/mobile DOM and preserves unknown totals', () => {
  const { ids, rows } = createHarness();
  for (const months of [12, 36, 60, 72, 84, 120]) {
    ids.get('brand-months').value = String(months);
    ids.get('brand-months').dispatchEvent({ type: 'change' });
    assert.equal(ids.get('self-care-months').value, String(months));
    assert.equal(ids.get('brand-table-period').textContent, `${months}개월`);
    assert.equal(ids.get('self-care-period').textContent, `${months}개월`);
    for (const product of products) {
      const official = summarizeProduct(product, months);
      const self = summarizeSelfCare(product, months, true);
      const brandRow = rows.get(`[data-summary-product="${product.id}"]`);
      const selfRow = rows.get(`[data-self-product="${product.id}"]`);
      for (const [field, expected] of Object.entries({ months: String(months), rental: summaryMoney(official.rental), purchaseTotal: summaryMoney(official.purchaseTotal), care: official.care === null ? '기간 합계 미확인' : summaryMoney(official.care), careStatus: official.careStatus, careNote: official.careNote, purchaseNote: official.purchaseNote, rentalNote: official.rentalNote, contractNote: official.contractNote })) {
        assert.equal(brandRow.fields[field].textContent, expected, `${product.id}/${months}/${field}`);
      }
      for (const [field, expected] of Object.entries({ months: String(months), rental: summaryMoney(self.rental), care: summaryMoney(self.care), total: summaryMoney(self.total), rentalNote: self.rentalNote, assumption: self.assumption, contractNote: official.contractNote, formula: self.formula || '계산 근거 부족' })) {
        assert.equal(selfRow.fields[field].textContent, expected, `${product.id}/${months}/${field}`);
      }
      assert.equal(brandRow.classes.has('care-unknown'), official.care === null);
      assert.equal(selfRow.classes.has('care-unknown'), self.care === null);
      assert.equal(selfRow.parts['.badge'].textContent, self.status);
      assert.equal(selfRow.parts['.badge'].classes.has('estimated'), self.estimated);
      assert.equal(selfRow.parts['.total-cell'].classes.has('estimate'), self.estimated);
    }
  }
});

test('self-care period selector syncs back and free-year changes do not alter official totals', () => {
  const { ids, rows } = createHarness();
  ids.get('self-care-months').value = '36';
  ids.get('self-care-months').dispatchEvent({ type: 'change' });
  assert.equal(ids.get('brand-months').value, '36');
  assert.equal(ids.get('brand-table-period').textContent, '36개월');
  const officialBefore = products.map(product => rows.get(`[data-summary-product="${product.id}"]`).fields.purchaseTotal.textContent);
  for (const checked of [false, true]) {
    ids.get('self-care-free-year').checked = checked;
    ids.get('self-care-free-year').dispatchEvent({ type: 'change' });
    for (const product of products) {
      const expected = summarizeSelfCare(product, 36, checked);
      const row = rows.get(`[data-self-product="${product.id}"]`);
      assert.equal(row.fields.total.textContent, summaryMoney(expected.total));
      assert.equal(row.fields.assumption.textContent, expected.assumption);
    }
    assert.deepEqual(products.map(product => rows.get(`[data-summary-product="${product.id}"]`).fields.purchaseTotal.textContent), officialBefore);
  }
});

test('each model offers the agreed quote-panel selection event', () => {
  const { buttons, document } = createHarness();
  const selected = [];
  document.addEventListener('water:select-product', event => selected.push(event.detail.productId));
  for (const button of buttons) button.dispatchEvent({ type: 'click' });
  assert.deepEqual(selected, products.map(product => product.id));
});
