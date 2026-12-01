import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createArticlePrintController } from '../src/lib/article-print.mjs';

test('printing opens source and answer details temporarily, preserving the original reading state', () => {
  const details = [{ open: false }, { open: true }, { open: false }];
  const article = { querySelectorAll(selector) { assert.equal(selector, 'details'); return details; } };
  const printing = createArticlePrintController(article);
  printing.restore();
  printing.prepare();
  assert.deepEqual(details.map(item => item.open), [true, true, true]);
  printing.prepare();
  printing.restore();
  assert.deepEqual(details.map(item => item.open), [false, true, false]);
  details[0].open = true;
  printing.prepare();
  printing.restore();
  assert.deepEqual(details.map(item => item.open), [true, true, false]);
});

test('article print is progressive enhancement and keeps article evidence in unclipped print tables', () => {
  const source = readFileSync('src/components/ArticleToc.astro', 'utf8');
  assert.match(source, /<button[^>]*data-article-print[^>]*hidden/);
  assert.match(source, /beforeprint/);
  assert.match(source, /afterprint/);
  assert.match(source, /window\.print\(\)/);
  const styles = readFileSync('src/styles/global.css', 'utf8');
  assert.match(styles, /@media print/);
  assert.match(styles, /details::details-content/);
  assert.match(styles, /content-visibility: visible/);
  assert.match(styles, /table-layout: fixed/);
  assert.match(styles, /attr\(href\)/);
  assert.ok(!source.includes('localStorage'));
  assert.match(source, /<figure class="article-support-cover">/);
  assert.match(source, /<figcaption>AI로 만든 주제 이미지 · 실제 시공·제품 사진이 아닙니다\.<\/figcaption>/);
});
