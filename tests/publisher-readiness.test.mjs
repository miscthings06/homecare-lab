import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { ANALYTICS_KEY, PREFERENCE_AGE_MS, readAnalyticsPreference, analyticsPreference, measurementUrl } from '../src/lib/analytics-preference.mjs';
const now = 1800000000000;
const built = { skip: !existsSync('dist/index.html') };

test('analytics remains opt-in for missing, malformed, expired or future consent records', () => {
  for (const raw of [null, '', '{}', '{', JSON.stringify({choice:'allow'}), JSON.stringify({version:1,choice:'unknown',updatedAt:now})]) assert.equal(readAnalyticsPreference(raw, now), null);
  for (const choice of ['allow','deny']) {
    const record=analyticsPreference(choice,now);
    assert.equal(readAnalyticsPreference(JSON.stringify(record),now+1).choice,choice);
    assert.equal(readAnalyticsPreference(JSON.stringify(record),now+PREFERENCE_AGE_MS),null);
    assert.equal(readAnalyticsPreference(JSON.stringify(record),now-1),null);
  }
  assert.throws(()=>analyticsPreference('yes'));
  assert.equal(ANALYTICS_KEY,'homecare-analytics-consent');
});

test('analytics page locations omit query values and fragments', () => {
  assert.equal(measurementUrl('https://www.homecare-lab.co.kr/calculator/?sample=123#quote-panel'),'https://www.homecare-lab.co.kr/calculator/');
  for(const value of ['', 'invalid', 'javascript:alert(1)'])assert.equal(measurementUrl(value),'');
});

test('verification metadata does not turn on advertising or unconditional analytics', built, () => {
  for(const path of ['index.html','guides/index.html','privacy/index.html','calculator/water-purifier/index.html']){
    const html=readFileSync('dist/'+path,'utf8');
    assert.ok(html.includes('name="google-adsense-account" content="ca-pub-6351448423579853"'));
    assert.doesNotMatch(html,/<script[^>]+src="https:\/\/(?:www\.googletagmanager\.com|pagead2\.googlesyndication\.com)/);
    assert.ok(html.includes('id="analytics-preferences"'));
    for(const id of ['analytics-allow','analytics-deny'])assert.match(html,new RegExp(`<button[^>]*id="${id}"[^>]*disabled`));
  }
});

test('raster social image type matches its actual filename', built, () => {
  const article=readFileSync('dist/rental/jeongsugi-rental/index.html','utf8');
  assert.ok(article.includes('content="image/jpeg"'));
  assert.ok(readFileSync('dist/index.html','utf8').includes('content="image/png"'));
});
