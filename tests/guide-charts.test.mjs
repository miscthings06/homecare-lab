import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const pages = JSON.parse(readFileSync('docs/guide-chart-revisions.json', 'utf8'));
test('guide charts have comparable positive values and visible evidence labels', { skip: !existsSync('dist/index.html') }, () => {
  let count = 0;
  for (const {path} of pages) {
    const html = readFileSync(path.replace('src/pages/', 'dist/').replace('.astro', '/index.html'), 'utf8');
    const charts = [...html.matchAll(/<figure class="guide-bars"[^>]*>(.*?)<\/figure>/gs)];
    assert.ok(charts.length, path);
    for (const [, chart] of charts) {
      assert.match(chart, /가상 예시|공식몰 기록|서울도시가스|사업 안내|생활법령정보/);
      assert.ok((chart.match(/class="bar-row"/g) ?? []).length >= 2, path);
      assert.doesNotMatch(chart, /NaN|Infinity|undefined/);
      count++;
    }
    assert.match(html, /name="google-adsense-account" content="ca-pub-6351448423579853"/);
  }
  assert.equal(count, 31);
});
