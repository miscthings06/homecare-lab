import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { buildArticleCatalog, articleTopics, latestPublished } from '../src/lib/article-catalog.mjs';

const sources = Object.fromEntries(['cheongso','rental','isa-junbi','jeolryak'].flatMap(category=>fs.readdirSync(`src/pages/${category}`).filter(name=>name.endsWith('.astro')).map(name=>[`./${category}/${name}`,fs.readFileSync(`src/pages/${category}/${name}`,'utf8')])).concat(['homeservice-biyong','bumonim-homecare'].map(name=>[`./${name}.astro`,fs.readFileSync(`src/pages/${name}.astro`,'utf8')])));

test('article catalog includes all 64 articles, using original headlines, summaries and dates',()=>{
  const articles=buildArticleCatalog(sources);
  assert.equal(articles.length,64);
  assert.equal(new Set(articles.map(a=>a.href)).size,64);
  assert.equal(articles.filter(a=>a.category==='/general/').length,2);
  assert.equal(articles.filter(a=>a.category==='/rental/').length,17);
  for(const article of articles){
    assert.ok(article.href.startsWith('/')&&article.href.endsWith('/'));
    assert.ok(article.title.length>5);
    assert.ok(article.excerpt.length>20&&article.excerpt.length<=170);
    assert.match(article.reviewIso,/^\d{4}-\d{2}-\d{2}$/);
    assert.ok(articleTopics.some(topic=>topic.key===article.category));
    assert.ok(!/<[^>]+>/.test(article.title+article.excerpt));
    if(article.cover)assert.ok(fs.existsSync(`public${article.cover}`),article.cover);
  }
});

test('catalog strips markup and decodes entities without fabricating missing dates',()=>{
  const [entry]=buildArticleCatalog({'./rental/example.astro':'<Layout description="Backup" cover="/images/example.jpg"><h1>렌탈 &amp; <strong>구매</strong></h1><p class="article-lead">A &lt; B</p><h2>필터 비용</h2></Layout>'});
  assert.equal(entry.title,'렌탈 & 구매');
  assert.equal(entry.excerpt,'A < B');
  assert.equal(entry.reviewIso,'');
  assert.equal(entry.cover,'/images/example.jpg');
  assert.ok(entry.searchText.includes('필터 비용'));
});

test('guide hub serves its entire list before JavaScript, without folded article lists',()=>{
  const source=fs.readFileSync('src/pages/guides.astro','utf8');
  assert.match(source,/<section id="guide-results"[^>]*>/);
  assert.doesNotMatch(source,/<section id="guide-results"[^>]*\bhidden/);
  assert.doesNotMatch(source,/<details/);
  assert.match(source,/data-guide-category/);
  assert.match(source,/<h3><a href=\{article\.href\}>\{article\.title\}<\/a><\/h3>/);
});

test('featured photos stay distinct and the archive pairs 25 photos with 39 fallback icons', {skip: !fs.existsSync('dist/guides/index.html')}, () => {
  const page = fs.readFileSync('dist/guides/index.html', 'utf8');
  const feature = page.slice(page.indexOf('id="guide-featured-title"'), page.indexOf('id="guide-results"'));
  const list = page.match(/<ul id="guide-article-list"[^>]*>[\s\S]*?<\/ul>/)?.[0];
  assert.ok(list);
  assert.equal((feature.match(/>AI 이미지<\/span>/g) || []).length, 6);
  assert.equal((feature.match(/class="updated-label"[^>]*>업데이트/g) || []).length, 3);
  const featuredPaths = [...feature.matchAll(/data-featured-guide="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(featuredPaths).size, 6);
  const home = fs.readFileSync('dist/index.html', 'utf8');
  const homePhotos = [...home.matchAll(/class="cover-link" href="([^"]+)"/g)].map(match => match[1]);
  assert.equal(homePhotos.length, 6);
  for (const href of homePhotos) assert.ok(!featuredPaths.includes(href));
  for (const href of featuredPaths) assert.ok(list.includes(`data-guide-path="${href}"`));
  assert.equal((list.match(/data-guide-path="/g) || []).length, 64);
  assert.equal((list.match(/class="row-icon"/g) || []).length, 39);
  assert.equal(new Set([...list.matchAll(/<path d="([^"]+)"/g)].map(match => match[1])).size, 5);
  const photos = [...list.matchAll(/<img[^>]+src="([^"]+-thumb.webp)"[^>]*loading="lazy"/g)].map(m => m[1]);
  assert.equal(new Set(photos).size, 25);
  assert.equal((list.match(/>AI 이미지<\/span>/g) || []).length, 25);
  for (const src of photos) assert.ok(fs.statSync('public'+src).size < 20000, src);
  assert.ok(page.includes('name="google-adsense-account" content="ca-pub-6351448423579853"'));
});

test('archive and all four category indexes share original publication ordering', {skip: !fs.existsSync('dist/guides/index.html')}, () => {
  const sorted = latestPublished(buildArticleCatalog(sources));
  assert.ok(sorted.every((article, i) => !i || sorted[i - 1].publishIso >= article.publishIso));
  const page = fs.readFileSync('dist/guides/index.html', 'utf8');
  assert.deepEqual([...page.matchAll(/data-guide-path="([^"]+)"/g)].map(m => m[1]), sorted.map(a => a.href));
  for (const topic of articleTopics.filter(t => t.key !== '/general/')) {
    const built = fs.readFileSync(`dist${topic.key}index.html`, 'utf8');
    assert.match(built, /발행일 최신순/);
    for (const item of sorted.filter(a => a.category === topic.key && a.cover)) {
      assert.ok(built.includes(item.cover.replace(/\.jpg$/, '-thumb.webp')), item.href);
    }
    assert.deepEqual([...built.matchAll(/data-latest-guide="([^"]+)"/g)].map(m => m[1]),
      sorted.filter(article => article.category === topic.key).map(a => a.href));
  }
});
