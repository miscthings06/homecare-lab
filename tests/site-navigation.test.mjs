import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
const audit = JSON.parse(readFileSync('docs/content-audit-2026-10-21.json', 'utf8'));
const revisions = JSON.parse(readFileSync('docs/content-revisions-2026-10-21.json', 'utf8'));
const december = JSON.parse(readFileSync('docs/content-revisions-2026-12-01.json', 'utf8'));
const fullReview = JSON.parse(readFileSync('docs/content-revisions-2026-12-02.json', 'utf8'));
const latestRevisions = new Map([...revisions.articles, ...december.articles, ...fullReview.articles].map(article => [article.path, article]));
const layoutReview = JSON.parse(readFileSync('docs/content-layout-revisions-2026-12-02.json', 'utf8'));
const latestLayout = new Map(layoutReview.articles.map(article=>[article.path,article]));
const editorialReview = JSON.parse(readFileSync('docs/content-editorial-revisions-2026-12-09.json', 'utf8'));
const latestEditorial = new Map(editorialReview.articles.map(article=>[article.path,article]));
const publicationRestoration = JSON.parse(readFileSync('docs/article-publication-restoration-2026-12-09.json', 'utf8'));
const waterGuideRevision = JSON.parse(readFileSync('docs/water-duration-guide-revision-2026-12-11.json', 'utf8'));
const officialCaseRevision = JSON.parse(readFileSync('docs/water-official-case-revision-2026-12-16.json', 'utf8'));
const caseDisplayRevision = JSON.parse(readFileSync('docs/water-case-display-revision.json', 'utf8'));
const chartRevision = JSON.parse(readFileSync('docs/water-cost-chart-revision.json', 'utf8'));
const revisedPublication = new Map([[chartRevision.path, chartRevision]]);
const chartUpdates = JSON.parse(readFileSync('docs/guide-chart-revisions.json', 'utf8'));
for (const update of chartUpdates) {
  const previous = latestEditorial.get(update.path) ?? latestLayout.get(update.path) ?? latestRevisions.get(update.path);
  assert.equal(update.previousSourceSha256, previous.sourceSha256, update.path);
  revisedPublication.set(update.path, { ...latestLayout.get(update.path), ...update });
}
const checklistUpdates = JSON.parse(readFileSync('docs/guide-checklist-revisions.json', 'utf8'));
const thumbnailUpdates = JSON.parse(readFileSync('docs/guide-thumbnail-revisions.json', 'utf8'));
const priceUpdates = JSON.parse(readFileSync('docs/cleaning-price-revisions.json', 'utf8'));
const depthUpdates = JSON.parse(readFileSync('docs/guide-depth-revisions.json', 'utf8'));
const sourceUpdates = JSON.parse(readFileSync('docs/guide-source-revisions-2026-12-20.json', 'utf8'));
for (const update of [...checklistUpdates, ...thumbnailUpdates, ...priceUpdates, ...depthUpdates, ...sourceUpdates]) {
  const previous = revisedPublication.get(update.path) ?? latestEditorial.get(update.path) ?? latestLayout.get(update.path) ?? latestRevisions.get(update.path);
  if (previous) assert.equal(update.previousSourceSha256, previous.sourceSha256, update.path);
  const dates = revisedPublication.get(update.path) ?? latestLayout.get(update.path);
  revisedPublication.set(update.path, { ...dates, ...update });
}
const built = { skip: !existsSync('dist/index.html') };
test('all guide checklists have a working shortcut and checkable items', built, () => {
  assert.equal(new Set(checklistUpdates.map(item => item.path)).size, 64);
  for (const {path} of checklistUpdates) {
    const {sourceSha256} = revisedPublication.get(path);
    const source = readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
    assert.equal(createHash('sha256').update(source).digest('hex'), sourceSha256, path);
    const html = readFileSync(path.replace('src/pages/', 'dist/').replace('.astro','/index.html'), 'utf8');
    assert.ok(html.includes('href="#guide-check"') && html.includes('id="guide-check"'), path);
    assert.ok(html.includes('type="checkbox"') && html.includes('선택 초기화'), path);
  }
});
test('home exposes calculation and articles, while calculator retains both comparison tables', built, () => {
  const home = readFileSync('dist/index.html', 'utf8');
  for (const id of ['water-form', 'brand-comparison', 'self-care-comparison']) assert.ok(!home.includes(`id="${id}"`));
  assert.ok(home.includes('href="/calculator/water-purifier/#model-picker"'));
  assert.ok(home.includes('href="/calculator/water-purifier/#model-compare"'));
  assert.ok(home.includes('href="/guides/"'));
  assert.equal(new Set([...home.matchAll(/data-device="([^"]+)"/g)].map(m=>m[1])).size,9);
  for(const link of ['/calculator/#ipju','/calculator/#jeongi','#appliances','#calculators'])assert.ok(home.includes('href="'+link+'"'));
  assert.ok(home.includes('84개 모델')&&home.includes('home-appliances.webp'));
  assert.equal((home.match(/<h1[\s>]/g) || []).length, 1);
  const tool = readFileSync('dist/calculator/water-purifier/index.html', 'utf8');
  for (const id of ['water-form', 'brand-comparison', 'self-care-comparison']) assert.ok(tool.includes(`id="${id}"`));
});
test('hub and navigation expose four direct destinations with valid internal links', built, () => {
  for (const path of ['index.html', 'guides/index.html', 'about/index.html', 'calculator/water-purifier/index.html', ...audit.articles.map(a=>`${a.url.slice(1)}index.html`)]) {
    const html = readFileSync(resolve('dist', path), 'utf8');
    const nav = html.match(/<nav class="[^"]*\bcat-nav\b[^"]*"[^>]*>([\s\S]*?)<\/nav>/)[1];
    assert.equal((nav.match(/<a\s/g) || []).length, 4, path);
    for (const target of ['/#appliances', '/calculator/', '/guides/', '/about/']) assert.ok(nav.includes(`href="${target}"`));
  }
  for (const path of ['index.html', 'guides/index.html', 'about/index.html']) {
    const html = readFileSync(resolve('dist', path), 'utf8');
    for (const [, link] of html.matchAll(/href="(\/[^"]*)"/g)) {
      const [pathPart, anchor] = link.split('#');
      const clean = pathPart.split('?')[0];
      const target = resolve('dist', `.${clean.endsWith('/') ? `${clean}index.html` : clean}`);
      assert.ok(existsSync(target), `missing internal target ${link}`);
      if (anchor) assert.ok(readFileSync(target, 'utf8').includes(`id="${anchor}"`), `missing anchor ${link}`);
    }
  }
  const hub = readFileSync('dist/guides/index.html', 'utf8');
  for (const category of ['cheongso', 'rental', 'isa-junbi', 'jeolryak']) assert.ok(hub.includes(`href="/${category}/"`));
  for (const article of ['/homeservice-biyong/', '/bumonim-homecare/']) assert.ok(hub.includes(`href="${article}"`));
});
test('all 62 URLs, dates and indexing choices remain; content and layout revisions are recorded separately', built, () => {
  assert.equal(audit.articles.length, 62);
  assert.equal(revisions.articles.length, 4);
  assert.equal(new Set(revisions.articles.map(a => a.path)).size, 4);
  assert.equal(december.articles.length, 4);
  assert.equal(new Set(december.articles.map(a => a.path)).size, 4);
  assert.equal(fullReview.articles.length, 55);
  assert.equal(new Set(fullReview.articles.map(a => a.path)).size, 55);
  assert.equal(latestRevisions.size, 62);
  assert.equal(latestLayout.size, 62);
  assert.equal(latestEditorial.size, editorialReview.articles.length);
  assert.equal(waterGuideRevision.path, publicationRestoration.path);
  assert.equal(waterGuideRevision.previousSourceSha256, publicationRestoration.sourceSha256);
  assert.equal(waterGuideRevision.publishDate, publicationRestoration.publishDate);
  assert.equal(waterGuideRevision.publishTime, publicationRestoration.publishTime);
  assert.equal(officialCaseRevision.path, waterGuideRevision.path);
  assert.equal(officialCaseRevision.previousSourceSha256, waterGuideRevision.sourceSha256);
  assert.equal(officialCaseRevision.publishDate, waterGuideRevision.publishDate);
  assert.equal(officialCaseRevision.publishTime, waterGuideRevision.publishTime);
  assert.equal(caseDisplayRevision.path, officialCaseRevision.path);
  assert.equal(chartRevision.previousSourceSha256, caseDisplayRevision.sourceSha256);
  for (const field of ['path','publishDate','publishTime','reviewDate']) assert.equal(chartRevision[field], caseDisplayRevision[field]);
  assert.equal(caseDisplayRevision.previousSourceSha256, officialCaseRevision.sourceSha256);
  for (const field of ['publishDate', 'publishTime', 'reviewDate']) assert.equal(caseDisplayRevision[field], officialCaseRevision[field]);
  for (const editorial of latestEditorial.values()) {
    const previous = latestLayout.get(editorial.path);
    if (previous) assert.equal(editorial.previousSourceSha256, previous.sourceSha256, editorial.path);
    const restored = editorial.path === publicationRestoration.path ? publicationRestoration : null;
    if (restored) assert.equal(restored.previousSourceSha256, editorial.sourceSha256, editorial.path);
    const source = readFileSync(editorial.path, 'utf8');
    assert.equal(createHash('sha256').update(source.replace(/\r\n/g, '\n')).digest('hex'), revisedPublication.get(editorial.path)?.sourceSha256 ?? restored?.sourceSha256 ?? editorial.sourceSha256, editorial.path);
  }
  for (const layout of latestLayout.values()) {
    assert.equal(layout.previousSourceSha256,latestRevisions.get(layout.path).sourceSha256,layout.path);
    const source=readFileSync(layout.path,'utf8');
    const dates = revisedPublication.get(layout.path) ?? (layout.path === publicationRestoration.path ? publicationRestoration : layout);
    for (const key of ['publishDate','publishTime','reviewDate']) assert.equal(source.match(new RegExp(`${key}="([^"]+)"`))?.[1]??null,dates[key],layout.path+' '+key);
  }
  for (const revised of fullReview.articles) {
    const source = readFileSync(revised.path, 'utf8');
    const dates = revisedPublication.get(revised.path) ?? (revised.path === publicationRestoration.path ? publicationRestoration : revised);
    assert.equal(source.match(/publishDate="([^"]+)"/)?.[1] ?? null, dates.publishDate, revised.path);
    assert.equal(source.match(/publishTime="([^"]+)"/)?.[1] ?? null, dates.publishTime, revised.path);
  }
  for (const revision of latestRevisions.values()) assert.ok(audit.articles.some(a => a.path === revision.path));
  for (const article of audit.articles) {
    const source = readFileSync(article.path, 'utf8');
    const reviewed = latestRevisions.get(article.path);
    const expected = revisedPublication.get(article.path) ?? (article.path === publicationRestoration.path ? publicationRestoration : latestEditorial.get(article.path));
    assert.equal(createHash('sha256').update(source.replace(/\r\n/g, '\n')).digest('hex'), expected?.sourceSha256 ?? latestLayout.get(article.path)?.sourceSha256 ?? reviewed?.sourceSha256 ?? article.sourceSha256, article.path);
    const output = resolve('dist', `.${article.url}index.html`);
    assert.ok(existsSync(output), article.url);
    const html = readFileSync(output, 'utf8');
    assert.equal(html.includes('content="noindex, follow"'), article.existingNoindex, article.url);
    const hubPage = readFileSync('dist/guides/index.html', 'utf8');
    assert.ok(hubPage.includes(`href="${article.url}"`), `article missing from guide hub: ${article.url}`);
  }
});
