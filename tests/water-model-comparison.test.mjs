import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { products } from '../src/data/water-products.mjs';
import { waterSpecs } from '../src/data/water-specs.mjs';
import { swipeStep } from '../src/lib/purifier-swipe.mjs';
import { getPriceReview } from '../src/data/water-price-reviews.mjs';
import { compareRecordedModel, modelFields, unconfirmedExitLabel } from '../src/lib/water-model-comparison.mjs';
const model = id => products.find(item => item.id === id);
const keys = product => modelFields(product).map(item => item.key);

test('gallery ignores taps and vertical drags, and supports both directions', () => {
  assert.equal(swipeStep(5, 3), 0);
  assert.equal(swipeStep(-50, 70), 0);
  assert.equal(swipeStep(-80, 15), 1);
  assert.equal(swipeStep(85, -8), -1);
});

test('side-by-side comparison covers each priced variant, photo and both horizons', {skip: !existsSync('dist/index.html')}, () => {
  const html = readFileSync('dist/calculator/water-purifier/index.html','utf8');
  assert.deepEqual(Object.keys(waterSpecs).sort(), products.map(p => p.id).sort());
  assert.equal(new Set(Object.values(waterSpecs).map(p => p.photo)).size, 5);
  assert.ok(html.includes('id="model-compare"'));
  for (const p of products) {
    const spec = waterSpecs[p.id];
    assert.ok(html.includes('data-choice="' + p.id + '"'));
    assert.ok(html.includes('href="' + spec.photo + '"'));
    assert.ok(html.includes('data-illustration="' + p.id + '"'));
    assert.ok(html.includes('data-zoom="' + p.id + '"'));
    assert.ok(html.includes('data-slide="' + p.id + '"'));
    assert.ok(html.includes('href="#drawing-' + p.id + '"'));
    assert.ok(html.includes('href="' + spec.photo + '" target="_blank"'));
    assert.equal(spec.size.length, 3);
    assert.ok(spec.size.every(n => Number.isInteger(n) && n > 0));
    for (const key of ['36rent','36buy','72rent','72buy']) {
      assert.ok(html.includes('data-col="' + p.id + '" data-cost="' + key + '"'));
    }
  }
});

test('partial amounts distinguish unknowns from zero and balance at the stated threshold', () => {
  const coway = model('coway-icon3');
  const [three, six] = compareRecordedModel(coway);
  assert.equal(three.gap, -496400);
  assert.equal(six.gap, 544000);
  assert.equal(three.difference, null);
  assert.equal(three.buyBase, 1310000);
  assert.equal(three.rentPending, '해지비');
  assert.equal(compareRecordedModel(coway, {annual:120000,exit36:736400})[0].difference, 0);
  assert.equal(compareRecordedModel(coway, {annual:120000,exit72:56000})[1].difference, 0);
  assert.equal(compareRecordedModel(model('skmagic-jac104'))[0].gap, null);
  assert.equal(compareRecordedModel(model('cuckoo-ts011ws'))[0].gap, null);
  assert.equal(compareRecordedModel(model('cuckoo-ts011ws'))[1].gap, -633700);
});

test('cleaning guides show scoped public prices and linked sources', {skip: !existsSync('dist/index.html')}, () => {
  for (const [slug,source,amount] of [
    ['sofa-cheongso','ontume.com/services/fabric-sofa-cleaning','38,000원'],
    ['hood-biyong','www.homedr.co.kr/price','99,000원'],
    ['wonroom-ipju-cheongso','www.seroclean.com/69','253,000원'],
  ]) {
    const html = readFileSync('dist/cheongso/'+slug+'/index.html','utf8');
    for (const token of ['id="price-case"',source,amount,'2026년 12월 20일 확인','전국 평균이나 현장 확정 견적이 아닙니다']) assert.ok(html.includes(token), slug+token);
  }
});

test('LG immediately compares the 6-year maturity and asks only for the 3-year exit fee', () => {
  const lg = model('lg-wd520awb');
  assert.deepEqual(keys(lg), ['exit36']);
  const [three, six] = compareRecordedModel(lg);
  assert.equal(three.accrued, 866400);
  assert.equal(three.rent, null);
  assert.ok(three.missing.includes('해지 추가비용'));
  assert.equal(three.buy, 1590000);
  assert.equal(three.equalExitFee, 723600);
  assert.equal(six.rent, 1906800);
  assert.equal(six.buy, 2184000);
  assert.equal(six.difference, -277200);
  assert.equal(compareRecordedModel(lg, { exit36: 100000 })[0].rent, 966400);
  assert.equal(compareRecordedModel(lg, { exit36: three.equalExitFee - 1 })[0].difference, -1);
  assert.equal(compareRecordedModel(lg, { exit36: three.equalExitFee })[0].difference, 0);
  assert.equal(compareRecordedModel(lg, { exit36: three.equalExitFee + 1 })[0].difference, 1);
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

test('model-first calculator builds without changing the AdSense verification tag', {skip: !existsSync('dist/index.html')}, () => {
  const calculator = readFileSync('dist/calculator/water-purifier/index.html','utf8');
  assert.ok(calculator.indexOf('id="model-picker"') < calculator.indexOf('id="water-form"'));
  assert.equal((calculator.match(/data-model-pick="/g) || []).length, products.length);
  assert.match(calculator, /name="google-adsense-account" content="ca-pub-6351448423579853"/);
});

test('official model guide publishes the same amounts, links directly to LG, and exposes the checklist', {skip: !existsSync('dist/index.html')}, () => {
  const guide = readFileSync('dist/rental/rental-vs-purchase/index.html', 'utf8');
  const calculator = readFileSync('dist/calculator/water-purifier/index.html', 'utf8');
  assert.match(guide, /href="\/calculator\/water-purifier\/\?model=lg-wd520awb#model-picker"/);
  assert.match(calculator, /data-model-pick="lg-wd520awb"/);
  assert.match(guide, /id="quote-checklist"/);
  assert.match(guide, /id="quote-script"[^>]*readonly/);
  const review = getPriceReview('lg-wd520awb');
  assert.ok(guide.includes(review.comparisonBasis));
  assert.ok(calculator.includes(review.comparisonBasis));
  assert.ok(guide.includes(review.availability));
  assert.ok(calculator.includes(review.availability));
  assert.ok(guide.includes(unconfirmedExitLabel));
  const chart = guide.split('id="water-cost-chart"')[1].split('</figure>')[0];
  assert.ok(chart.includes(unconfirmedExitLabel));
  assert.ok(chart.includes('866,400원 + 해지비'));
  assert.ok(chart.includes('723,600원') && chart.includes('277,200원'));
  assert.ok(chart.includes('?model=lg-wd520awb#model-picker'));
  assert.ok(guide.indexOf('id="water-cost-chart"') < guide.indexOf('LG WD520AWB · 6년 구독 계약 기준'));
  for (const amount of ['866,400원', '1,590,000원', '723,600원', '1,906,800원', '2,184,000원', '277,200원', '496,800원']) {
    assert.ok(guide.includes(amount), amount);
  }
});

test('LG care and product rates have the same verification date', () => {
  const review = getPriceReview('lg-wd520awb', '2026-12-20T12:00:00+09:00');
  assert.equal(review.checkedAt, '2026-12-20');
  assert.equal(model('lg-wd520awb').careCheckedAt, review.checkedAt);
  assert.match(review.note, /16,500/);
  assert.equal(review.needsReview, false);
  assert.equal(getPriceReview('lg-wd520awb', '2027-01-21').needsReview, true);
});

test('homepage hero links straight to the official case without altering AdSense verification', {skip: !existsSync('dist/index.html')}, () => {
  const home = readFileSync('dist/index.html', 'utf8');
  const guide = readFileSync('dist/rental/rental-vs-purchase/index.html', 'utf8');
  const hero = home.slice(home.indexOf('<section class="home-intro'), home.indexOf('<section class="editorial-section'));
  assert.match(hero, /href="\/rental\/rental-vs-purchase\/#section-2"[^>]*>정수기 3년·6년 비교 사례/);
  for (const page of [home, guide]) assert.match(page, /name="google-adsense-account" content="ca-pub-6351448423579853"/);
});
