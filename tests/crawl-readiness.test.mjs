import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const origin = 'https://www.homecare-lab.co.kr';
const built = { skip: !existsSync('dist/sitemap-0.xml') };

test('robots permits content and noindex discovery without a UTF-8 BOM', () => {
  const bytes = readFileSync('public/robots.txt');
  assert.notDeepEqual([...bytes.subarray(0, 3)], [0xef, 0xbb, 0xbf]);
  const robots = bytes.toString('utf8');
  assert.match(robots, /^User-agent: \*\r?\nAllow: \/\r?\n/);
  assert.doesNotMatch(robots, /^Disallow:/m);
  assert.ok(robots.includes(`Sitemap: ${origin}/sitemap-index.xml`));
});

test('ads.txt retains the configured seller without duplicate or malformed records', () => {
  const records = readFileSync('public/ads.txt', 'utf8').trim().split(/\r?\n/).filter(line => line && !line.startsWith('#'));
  assert.deepEqual(records, ['google.com, pub-6351448423579853, DIRECT, f08c47fec0942fa0']);
});

test('sitemap contains every indexable built page and excludes noindex pages', built, () => {
  const urls = [...readFileSync('dist/sitemap-0.xml', 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
  assert.equal(new Set(urls).size, urls.length);
  const expected = [];
  for (const file of readdirSync('dist', { recursive: true }).filter(file => file.endsWith('.html'))) {
    const html = readFileSync(join('dist', file), 'utf8');
    const canonical = html.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/)?.[1];
    assert.ok(canonical?.startsWith(origin + '/'), file);
    const noindex = /<meta\b[^>]*name="robots"[^>]*content="[^"]*\bnoindex\b/.test(html);
    if (noindex) assert.ok(!urls.includes(canonical), `${file}: noindex in sitemap`);
    else expected.push(canonical);
  }
  assert.deepEqual([...urls].sort(), expected.sort());
});

test('sitemap dates reflect substantive guide and calculator changes, not deployment time', built, () => {
  const xml = readFileSync('dist/sitemap-0.xml', 'utf8');
  const dates = new Map([...xml.matchAll(/<url><loc>([^<]+)<\/loc><lastmod>(.*?)<\/lastmod>/g)]
    .map(([, url, date]) => [new URL(url).pathname, date.slice(0, 10)]));
  assert.equal(dates.get('/calculator/water-purifier/'), '2026-12-21');
  for (const path of ['/rental/rental-vs-purchase/', '/bumonim-homecare/']) {
    assert.equal(dates.get(path), '2026-12-20', path);
  }
  assert.equal(dates.get('/about/'), '2026-12-21');
  assert.ok(!dates.has('/calculator/'));
});

test('error template remains explicitly noindex and omits active Google ads', built, () => {
  const html = readFileSync('dist/404.html', 'utf8');
  assert.ok(html.includes('content="noindex, follow"'));
  assert.ok(!html.includes('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js'));
  assert.ok(html.includes('href="/"'));
});
