import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { products } from '../src/data/water-products.mjs';
import { priceReviews, getPriceReview, priceReviewAttemptedAt } from '../src/data/water-price-reviews.mjs';
const read = path => readFileSync(path, 'utf8');
const today = '2026-12-01T12:00:00+09:00';

test('successful price checks and blocked rechecks retain different dates', () => {
  assert.equal(priceReviewAttemptedAt, '2026-12-01');
  assert.deepEqual(Object.keys(priceReviews).sort(), products.map(p => p.id).sort());
  for (const p of products) {
    const r = getPriceReview(p.id, today);
    assert.ok(r.note.length > 20);
    assert.equal(r.checkedAt, p.brand === '쿠쿠' ? '2026-10-21' : '2026-12-01');
    assert.equal(r.needsReview, p.brand === '쿠쿠');
  }
  assert.equal(getPriceReview('coway-icon3', '2027-01-02T00:00:00+09:00').needsReview, true);
  assert.equal(getPriceReview('coway-icon3', '2026-11-30T00:00:00+09:00').needsReview, true);
  assert.throws(() => getPriceReview('missing-model'));
  const unavailable = products[0].careEvidence.items.find(item => item.available === false);
  assert.equal(unavailable.checkedAt, '2026-10-21');
  assert.equal(unavailable.price, 160000);
});

test('2026 voucher correction preserves original publication and removes unsupported guidance', () => {
  const html = read('src/pages/jeolryak/energy-voucher.astro');
  for (const value of ['295,200', '407,500', '532,700', '701,300', '2026년 6월 15일~12월 31일', '2027년 5월 31일', 'publishDate="2026년 5월 25일"', '정정·검토 기록']) assert.ok(html.includes(value), value);
  for (const removed of ['약 309,000원', 'energy-voucher-amount.svg', '신청 기간 — 하절기·동절기 각각 신청 필요', '심사 기간은 보통 2~4주']) assert.ok(!html.includes(removed), removed);
  const hub = read('src/pages/jeolryak/index.astro');
  assert.ok(!hub.includes('연간 30~50만원'));
  assert.ok(!hub.includes('기초수급자·차상위계층 가구'));
});

test('cost guides use explicitly fictional arithmetic and scoped primary evidence', () => {
  const air = read('src/pages/rental/gonggi-rental.astro');
  for (const value of ['가상 예시', '680,000원', '960,000원', '280,000원', '공식', '미확인']) assert.ok(air.includes(value), value);
  assert.equal(500000 + 60000 * 3, 680000);
  assert.equal(20000 * 48 - 680000, 280000);
  const clean = read('src/pages/cheongso/aircon-cheongso.astro');
  assert.ok(clean.includes('가상'));
  assert.ok(clean.includes('samsungsvc.co.kr'));
  assert.ok(clean.includes('lge.co.kr'));
  assert.ok(!clean.includes('aircon-cheongso-cost.svg'));
  const filter = read('src/pages/rental/jeongsugi-filter-rental.astro');
  assert.ok(filter.includes('산출 중단'));
  assert.ok(!filter.includes('1,500,000원'));
});

test('reviewed output keeps historic warnings, official links and disabled ad disclosures', { skip: !existsSync('dist/index.html') }, () => {
  const tool = read('dist/calculator/water-purifier/index.html');
  assert.ok(tool.includes('현재 필터 가격 재확인 필요'));
  assert.ok(tool.includes('2026-12-01 가격 확인'));
  assert.ok(tool.includes('2026-10-21 가격 확인 · 현재 조건 재확인 필요'));
  assert.ok(/id="price-stale"[^>]*>/.test(tool));
  assert.ok(!/id="price-stale"[^>]*hidden/.test(tool), 'historic-price warning must survive without JavaScript');
  for (const path of ['about', 'affiliate-disclosure', 'privacy']) {
    const html = read(`dist/${path}/index.html`);
    assert.ok(html.includes('광고 코드를 비활성화'), path);
    assert.ok(!html.includes('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js'), path);
  }
  const article = read('dist/jeolryak/energy-voucher/index.html');
  assert.equal((article.match(/<h1[\s>]/g) || []).length, 1);
  assert.ok(article.includes('홈케어랩 편집'));
});
