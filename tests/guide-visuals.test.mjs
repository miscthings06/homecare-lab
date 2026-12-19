import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { basename } from 'node:path';

const read = file => readFileSync(file, 'utf8');
const visuals = JSON.parse(read('src/data/guide-visuals.json'));
const articles = readdirSync('src/pages', {recursive:true})
  .filter(file => file.endsWith('.astro') && read('src/pages/' + file).includes('<ArticleToc'));

test('guide visuals cover each article and target existing sections', () => {
  assert.equal(articles.length, Object.keys(visuals).length);
  const component = read('src/components/GuideVisual.astro');
  for (const file of articles) {
    const visual = visuals[basename(file, '.astro')];
    assert.ok(visual && ['flow', 'group'].includes(visual.kind), file);
    assert.equal(visual.items.length, 3);
    for (const {target, icon, label, note} of visual.items) {
      assert.ok(read('src/pages/' + file).includes('id="' + target + '"'), file);
      assert.ok(component.includes('  ' + icon + ': '), icon);
      assert.ok(label && note);
    }
  }
});

test('static guide diagrams include their captions, labels and accessible links', {skip: !existsSync('dist/index.html')}, () => {
  for (const file of articles) {
    const html = read('dist/' + file.replace('.astro', '/index.html'));
    const {title, items} = visuals[basename(file, '.astro')];
    const diagram = html.match(/<figure class="guide-visual[^"]*"[^>]*>(.*?)<\/figure>/s)?.[1];
    assert.ok(diagram?.includes(title), file);
    assert.equal(diagram.match(/<svg /g)?.length, 3);
    for (const {target, label, note} of items) {
      assert.ok(diagram.includes('href="#' + target + '"') && diagram.includes(label) && diagram.includes(note), file);
    }
  }
});
