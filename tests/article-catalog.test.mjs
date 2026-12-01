import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { buildArticleCatalog, articleTopics } from '../src/lib/article-catalog.mjs';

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
  assert.match(source,/글 읽기/);
});
