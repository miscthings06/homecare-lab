import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const built = {skip: !existsSync('dist/index.html')};
const read = path => readFileSync('dist/'+path+'index.html', 'utf8');
test('homepage and both letters link to the same hosted form and both previews',built,()=>{
  const previews = ['newsletter/compare/', 'newsletter/deals/'];
  for (const path of ['', ...previews]) {
    const html = read(path);
    const section = html.match(/<section [^>]*id="newsletter"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(section, path);
    assert.ok(section.includes('href="https://page.stibee.com/subscriptions/539314"'));
    assert.doesNotMatch(section, /<form|<input|준비 중/);
    for(const link of previews) assert.ok(section.includes('href="/'+link+'"'));
    if(path) assert.match(html, /name="robots" content="noindex, follow"/);
  }
  assert.match(read(previews[0]), /2026\.12\.27/);
  assert.match(read(previews[1]), /실제 판매 가격이나 할인 행사가 아닙니다/);
});
