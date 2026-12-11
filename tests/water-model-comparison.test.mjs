import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { products } from '../src/data/water-products.mjs';
import { compareRecordedModel, modelFields } from '../src/lib/water-model-comparison.mjs';
const model = id => products.find(item => item.id === id);
const keys = product => modelFields(product).map(item => item.key);

test('LG immediately compares the 6-year maturity and asks only for the 3-year exit fee', () => {
  const lg = model('lg-wd520awb');
  assert.deepEqual(keys(lg), ['exit36']);
  const [three, six] = compareRecordedModel(lg);
  assert.equal(three.accrued, 866400);
  assert.equal(three.rent, null);
  assert.equal(three.buy, 1590000);
  assert.equal(six.rent, 1906800);
  assert.equal(six.buy, 2184000);
  assert.equal(six.difference, -277200);
  assert.equal(compareRecordedModel(lg, { exit36: 100000 })[0].rent, 966400);
});

test('unconfirmed purchase price and care never become zero; early-exit fees stay separate', () => {
  const sk = model('skmagic-jac104');
  assert.deepEqual(keys(sk), ['purchase','annual','exit36','exit72']);
  const [three, six] = compareRecordedModel(sk, { purchase: 900000, annual: 120000, exit36: 0 });
  assert.equal(three.buy, 1260000);
  assert.equal(three.rent, three.accrued);
  assert.equal(six.rent, null);
  assert.equal(compareRecordedModel(sk, { purchase: -1 })[0].buy, null);
  assert.equal(compareRecordedModel(sk)[0].buy, null);
});

test('Cuckoo waiver is not extrapolated, and Coway initial free care stays included', () => {
  const cuckoo = model('cuckoo-ts011ws');
  assert.equal(compareRecordedModel(cuckoo)[0].accrued, null);
  assert.equal(compareRecordedModel(cuckoo)[1].rent, 1266300);
  assert.ok(keys(cuckoo).includes('accrued36'));
  const coway = model('coway-icon3');
  assert.equal(compareRecordedModel(coway, { annual: 120000 })[0].buy, 1550000);
});

test('model-first calculator and five distinct category thumbnails build with existing photos', {skip: !existsSync('dist/index.html')}, () => {
  const calculator = readFileSync('dist/calculator/water-purifier/index.html','utf8');
  assert.ok(calculator.indexOf('id="model-picker"') < calculator.indexOf('id="water-form"'));
  assert.equal((calculator.match(/data-model-pick="/g) || []).length, products.length);
  assert.match(calculator, /name="google-adsense-account" content="ca-pub-6351448423579853"/);
  const guides = readFileSync('dist/guides/index.html','utf8');
  const icons = [...guides.matchAll(/<a class="article-thumb category-art"[^>]*>.*?<path d="([^"]+)"/gs)];
  assert.equal(icons.length, 47);
  assert.equal(new Set(icons.map(item => item[1])).size, 5);
  assert.equal((guides.match(/>AI 이미지<\/span>/g) || []).length, 17);
});
