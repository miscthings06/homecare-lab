import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

test('home featured cards use equal columns and shared content rows without a special lead card', () => {
  const source = readFileSync('src/pages/index.astro', 'utf8');
  assert.match(source, /\.featured-grid\{[^}]*grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
  assert.doesNotMatch(source, /featured-main/);
  assert.match(source, /@media\(min-width:651px\)\{\s*@supports\(grid-template-rows:subgrid\)/);
  assert.match(source, /\.featured-card\{[^}]*grid-template-rows:subgrid;grid-row:span 5/);
  assert.match(source, /\.featured-content\{[^}]*grid-template-rows:subgrid;grid-row:span 4/);
  assert.match(source, /@media\(max-width:650px\)[\s\S]*?\.featured-grid\{grid-template-columns:1fr/);
  for (const [, rule] of source.matchAll(/\.featured-card h3\{([^}]*)\}/g)) {
    assert.doesNotMatch(rule, /(?:line-clamp|overflow:hidden|(?:^|;)height:)/);
  }
});

test('home preserves all three photo cards, dates and article destinations', { skip: !existsSync('dist/index.html') }, () => {
  const html = readFileSync('dist/index.html', 'utf8');
  const cards = [...html.matchAll(/<article\b[^>]*data-home-article[^>]*>[\s\S]*?<\/article>/g)].map(match => match[0]);
  assert.equal(cards.length, 3);
  for (const card of cards) {
    assert.match(card, /class="featured-card"/);
    assert.match(card, /class="image-label"[^>]*>AI 이미지/);
    assert.match(card, /class="article-date"/);
    assert.match(card, /class="article-read"/);
    assert.equal(new Set([...card.matchAll(/href="([^"]+)"/g)].map(match => match[1])).size, 1);
  }
});
