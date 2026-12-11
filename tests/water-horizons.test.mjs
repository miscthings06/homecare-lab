import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { compareWaterHorizons, guideQuote, guideHorizonOptions } from '../src/lib/water-horizons.mjs';

test('guide compares 36-month termination with 72-month maturity and the result reverses', () => {
  const [three, six] = compareWaterHorizons(guideQuote, guideHorizonOptions);
  assert.deepEqual([three.rent, three.buy, three.remaining, three.exitFee, three.difference], [1166700, 1360000, 36, 180000, -193300]);
  assert.deepEqual([six.rent, six.buy, six.remaining, six.exitFee, six.difference], [2063100, 1720000, 0, null, 343100]);
  assert.equal(three.equalExitFee, 373300);
  const [tie] = compareWaterHorizons(guideQuote, { exitFees: { 36: three.equalExitFee } });
  assert.equal(tie.difference, 0);
});

test('each early exit is independently quoted and the existing single-period fee is not reused', () => {
  const quote = { ...guideQuote, term: 84, exitFee: 100000 };
  const [three, six] = compareWaterHorizons(quote, { exitFees: { 36: 0 } });
  assert.equal(three.exitFee, 0);
  assert.equal(three.rent, 986700);
  assert.equal(six.remaining, 12);
  assert.equal(six.accruedRent, 2063100);
  assert.equal(six.rent, null);
  assert.equal(six.difference, null);
  assert.match(six.reason, /72개월/);
});

test('unknown post-term service, maintenance and discount schedules block final comparison', () => {
  const quote = { ...guideQuote, term: 60, afterAnnual: NaN };
  assert.match(compareWaterHorizons(quote)[1].reason, /계속 이용/);
  assert.match(compareWaterHorizons(quote, { continueAfterTerm: true })[1].reason, /월 요금과 연간 관리비/);
  assert.equal(compareWaterHorizons({ ...quote, afterAnnual: 120000 }, { continueAfterTerm: true })[1].rent, 1824300);
  assert.equal(compareWaterHorizons({ ...guideQuote, purchaseAnnual: null })[0].difference, null);
  assert.match(compareWaterHorizons({ ...guideQuote, rentalTermDiscount: 100000 })[0].reason, /면제 회차/);
  assert.equal(compareWaterHorizons({ ...guideQuote, rentalTermDiscount: 100000 })[1].rent, 1963100);
});

test('card inputs do not affect either duration and unused costs are not required', () => {
  const quote = { ...guideQuote, card: 20000, cardMonths: 99, cardAnnual: 30000, afterAnnual: NaN, afterRental: NaN };
  assert.deepEqual(compareWaterHorizons(quote, guideHorizonOptions), compareWaterHorizons(guideQuote, guideHorizonOptions));
});

test('deployed shape links the guide and calculator both ways and includes a readable static result', { skip: !existsSync('dist/index.html') }, () => {
  const guide = readFileSync('dist/rental/rental-vs-purchase/index.html', 'utf8');
  const calc = readFileSync('dist/calculator/water-purifier/index.html', 'utf8');
  assert.ok(guide.includes('href="/calculator/water-purifier/#guide-example-3-6"'));
  for (const amount of ['1,166,700원', '1,360,000원', '2,063,100원', '1,720,000원', '373,300원']) assert.ok(guide.includes(amount), amount);
  assert.ok(calc.includes('href="/rental/rental-vs-purchase/#section-2"'));
  assert.match(calc, /<button[^>]+id="duration-calculate"[^>]+disabled/);
  assert.match(calc, /data-period="72"/);
  assert.ok(calc.includes('name="google-adsense-account" content="ca-pub-6351448423579853"'));
});
