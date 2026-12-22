import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { plainHeading } from '../src/lib/article-navigation.mjs';
import { blogPosting, EDITORIAL_BYLINE } from '../src/lib/article-schema.mjs';

const domain = 'https://www.homecare-lab.co.kr';
const root = 'dist';
const built = { skip: !existsSync(`${root}/index.html`) };
const entries = ['cheongso', 'rental', 'isa-junbi', 'jeolryak'].flatMap(category =>
  readdirSync(`src/pages/${category}`).filter(name => name.endsWith('.astro') && name !== 'index.astro')
    .map(name => `${category}/${name.slice(0, -6)}`))
  .concat(['homeservice-biyong', 'bumonim-homecare']);
const read = path => readFileSync(path, 'utf8');
const schemas = html => Array.from(html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g))
  .flatMap(match => JSON.parse(match[1]));

test('publication date validation does not fall back to the review date or invent a time', () => {
  const canonical = `${domain}/sample/`;
  const start = '<h1>원래 &amp; 제목</h1><ArticleInfoCard reviewDate="2026년 12월 9일"';
  assert.equal(blogPosting({source: `${start} />`, canonical}), null);
  assert.equal(blogPosting({source: `${start} publishDate="2026년 2월 30일" />`, canonical}), null);
  const data = blogPosting({source: `${start} publishDate="2026년 6월 3일" />`, canonical});
  assert.equal(data.headline, '원래 & 제목');
  assert.equal(data.datePublished, '2026-06-03');
  assert.equal(data.author.name, EDITORIAL_BYLINE);
  assert.ok(!Object.hasOwn(data, 'dateModified'));
});

test('all 64 article pages expose publication and byline matching the rendered content', built, () => {
  assert.equal(entries.length, 64);
  for (const entry of entries) {
    const html = read(`${root}/${entry}/index.html`);
    const [data, ...duplicates] = schemas(html).filter(item => item['@type'] === 'BlogPosting');
    assert.ok(data && !duplicates.length, entry);
    const displayed = html.match(/발행 (\d{4})년 (\d{1,2})월 (\d{1,2})일/);
    assert.ok(displayed, entry);
    assert.equal(data.datePublished, displayed.slice(1, 4).map(part => part.padStart(2, '0')).join('-'), entry);
    assert.equal(data.headline, plainHeading(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)[1]), entry);
    assert.equal(data.author.name, plainHeading(html.match(/<strong[^>]*>작성자<\/strong>([^<]+)/)[1]), entry);
    assert.equal(data.author.url, `${domain}/about/`, entry);
    assert.equal(data.mainEntityOfPage, `${domain}/${entry}/`, entry);
    assert.ok(!Object.hasOwn(data, 'dateModified'), entry);
    assert.ok(html.includes('name="google-adsense-account" content="ca-pub-6351448423579853"'), entry);
  }
  for (const path of ['index.html', 'about/index.html', 'rental/index.html', 'guides/index.html', 'calculator/water-purifier/index.html', '404.html']) {
    assert.ok(!schemas(read(`${root}/${path}`)).some(item => item['@type'] === 'BlogPosting'), path);
  }
});

test('home uses smaller WebP copies while articles retain their original photo covers', built, () => {
  const home = read('dist/index.html');
  const hub = read('dist/guides/index.html');
  const images = [
    ['rental', 'rental-vs-purchase'], ['cheongso', 'aircon-cheongso'], ['isa-junbi', 'pojang-isa'],
    ['rental','geondogi-rental'], ['cheongso','mattress-cheongso'], ['jeolryak','jesiugi-jeongi'],
  ];
  const homeCovers = Array.from(home.matchAll(/<a class="cover-link"[^>]*><img[^>]*src="([^"]+)"/g), m => m[1]);
  assert.deepEqual(homeCovers, images.map(([, name]) => `/images/covers/${name}-home.webp`));
  for (const [category, name] of images) {
    const original = `/images/covers/${name}.jpg`, reduced = `/images/covers/${name}-home.webp`;
    const webp = readFileSync(`${root}${reduced}`);
    assert.equal(webp.toString('ascii', 8, 12), 'WEBP');
    assert.ok(webp.length < 0.4 * statSync(`${root}${original}`).size, name);
    const detail = read(`dist/${category}/${name}/index.html`);
    assert.ok(detail.includes(`property="og:image" content="${domain}${original}?`), name);
    assert.ok(!hub.includes(reduced), name);
    assert.ok(!detail.includes(reduced) && !hub.includes(original), name);
  }
});
