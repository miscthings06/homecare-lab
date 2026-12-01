import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {articleHref,articleOutline,contextualArticles,plainHeading} from '../src/lib/article-navigation.mjs';

test('article headings decode text safely and quick links target actual sections',()=>{
  assert.equal(plainHeading(' <b>렌탈</b> &amp; 구매 &#215; &#x33; '),'렌탈 & 구매 × 3');
  assert.equal(articleHref('../pages/rental/example.astro'),'/rental/example/');
  const source='<h2 id="cost">비용 &amp; 조건</h2><table></table><h2 id="check">확인할 것</h2><ul><li>질문</li></ul>';
  const outline=articleOutline(source);
  assert.deepEqual(outline.headings.map(h=>h.id),['cost','check']);
  assert.equal(outline.firstTable.id,'cost');
  assert.equal(outline.firstChecklist.id,'check');
});

test('contextual suggestions exclude current, already-linked and unrelated categories',()=>{
  const sources={
    '../pages/rental/main.astro':'<h1>정수기 필터 비교</h1><a href="/rental/linked/">다른 글</a>',
    '../pages/rental/linked.astro':'<h1>정수기 필터 비용</h1>',
    '../pages/rental/one.astro':'<h1>정수기 필터 교체</h1>',
    '../pages/rental/two.astro':'<h1>가전 관리</h1>',
    '../pages/rental/index.astro':'<h1>가전렌탈</h1>',
    '../pages/cheongso/one.astro':'<h1>정수기 필터 청소</h1>',
  };
  assert.deepEqual(contextualArticles(sources,'/rental/main/',1).map(a=>a.href),['/rental/one/']);
  assert.equal(contextualArticles(sources,'/missing/',3).length,0);
});

test('all articles lead with title and content before folded evidence, with static working outlines',{skip:!existsSync('dist/index.html')},()=>{
  const audit=JSON.parse(readFileSync('docs/content-audit-2026-10-21.json','utf8'));
  const articles=[...audit.articles,...['homeservice-biyong','bumonim-homecare'].map(name=>({path:`src/pages/${name}.astro`,url:`/${name}/`}))];
  for(const article of articles){
    const source=readFileSync(article.path,'utf8');
    const html=readFileSync('dist'+article.url+'index.html','utf8');
    const h1=source.indexOf('<h1');
    const lead=source.indexOf('class="article-lead"');
    assert.ok(h1>=0&&lead>h1,article.path);
    const card=source.indexOf('<ArticleInfoCard');
    if(card>=0)assert.ok(card>lead,article.path+' evidence before lead');
    assert.ok(html.includes('href="#main-content"')&&html.includes('id="main-content"'));
    assert.ok(!html.includes('class="article-col has-cover"'));
    const outline=articleOutline(source);
    if(outline.headings.length>=3){
      assert.ok(html.includes('aria-label="이 글의 목차"'),article.path);
      for(const heading of outline.headings)assert.ok(html.includes(`href="#${heading.id}"`)&&html.includes(`id="${heading.id}"`),article.path+' '+heading.id);
    }
    if(card>=0)assert.ok(html.includes('class="ai-details"'));
  }
});

test('FAQ and no-JS calculator controls do not depend on click-only or native form submission',()=>{
  const cleaning=readFileSync('src/pages/cheongso/index.astro','utf8');
  assert.ok(cleaning.includes('<details class="faq-item">'));
  assert.ok(cleaning.includes('<summary class="faq-q">'));
  assert.ok(!cleaning.includes('<div class="faq-q">'));
  const water=readFileSync('src/components/WaterComparison.astro','utf8');
  assert.match(water,/<button[^>]*id="water-calc-btn"[^>]*disabled/);
  assert.match(water,/<button[^>]*id="water-quick-calc"[^>]*disabled/);
  const legacy=readFileSync('src/pages/calculator/index.astro','utf8');
  for(const id of ['ipju-calc-btn','jeongi-calc-btn'])assert.match(legacy,new RegExp(`<button[^>]*id="${id}"[^>]*disabled`));
});
