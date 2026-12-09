import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const read = path => readFileSync(path, 'utf8');
const built = { skip: !existsSync('dist/index.html') };
const review = JSON.parse(read('docs/content-editorial-revisions-2026-12-09.json'));

test('about states its purpose first, preserves the comparison anchor and has four native FAQs', built, () => {
  const page = read('dist/about/index.html');
  const purpose = page.indexOf('견적에 무엇이 포함되고 실제로 얼마를 내는지');
  assert.ok(purpose > page.indexOf('<h1') && purpose < page.indexOf('id="comparison-method"'));
  const faq = page.slice(page.indexOf('id="about-faq"'), page.indexOf('</section>', page.indexOf('id="about-faq"')));
  assert.equal((faq.match(/<details\b/g) || []).length, 4);
  assert.equal((faq.match(/<summary\b[^>]*>/g) || []).length, 4);
  assert.match(faq, /href="\/affiliate-disclosure\/"/);
  assert.match(faq, /href="\/contact\/"/);
  assert.doesNotMatch(page, /"@type":"FAQPage"/);
  assert.match(read('dist/index.html'), /href="\/about\/#comparison-method"/);
});

test('focused questions retain their heading anchors and immediately answer with conditions', built, () => {
  for (const [path, anchor, question, answer] of [
    ['jeongsugi-filter-rental', 'section-1', '자가관리 렌탈이면 필터를 따로 사야 하나요?', '계약에 필터 배송이 포함돼 있다면'],
    ['rental-haejibiyong', 'section-3', '위약금만 내면 계약이 끝나나요?', '위약금이 최종 청구액인 것은 아닙니다'],
  ]) {
    const page = read(`dist/rental/${path}/index.html`);
    assert.ok(page.includes(`href="#${anchor}"`));
    const body = page.match(new RegExp(`<h2 id="${anchor}"[^>]*>[^<]*</h2>\\s*<p[^>]*>.*?</p>`))?.[0];
    assert.ok(body?.includes(question) && body.includes(answer), path);
  }
});

test('related reading is an independent second-level section in revised articles', built, () => {
  for (const { path, change } of review.articles) {
    if (change !== 'related-heading') continue;
    const output = path.replace(/^src\/pages\//, 'dist/').replace(/\.astro$/, '/index.html');
    assert.match(read(output), /<div class="related-posts"[^>]*>\s*<h2\b[^>]*class="related-heading"/, path);
  }
});
