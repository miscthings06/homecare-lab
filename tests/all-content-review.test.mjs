import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
const read = p => readFileSync(p,'utf8');
const built={skip:!existsSync('dist/index.html')};
test('corrected moving advice and fictional arithmetic remain explicit',()=>{
  const waste=read('src/pages/isa-junbi/pye-gajeon.astro');
  for(const value of ['31인치','30인치','고객 동행','철거와 수거는 다른']) assert.ok(waste.includes(value),value);
  assert.ok(!waste.includes('기사가 직접 집 안까지 들어와 가져가지는 않습니다'));
  const gas=read('src/pages/isa-junbi/dosigas.astro');
  assert.ok(gas.includes('당일 예약이 불가')); assert.ok(gas.includes('서울시 주택용'));
  const admin=read('src/pages/isa-junbi/isa-checklist.astro');
  assert.ok(admin.includes('주택의 인도와 주민등록')); assert.ok(admin.includes('다음 날'));
  assert.equal(30000*36+40000,1120000); assert.equal(35000*36+40000+200000-300000,1200000);
  for(const value of ['1,120,000원','1,200,000원','80,000원','가상']) assert.ok(read('src/pages/isa-junbi/internet-sinyu-vs-isa.astro').includes(value));
});
test('arithmetic tools and editorial lists no longer claim invented market evidence',()=>{
  const tool=read('src/pages/calculator/index.astro');
  for(const removed of ['수도권 기준 시장 평균','typeBonus','data-watt=','약 185원','월 추가 전기요금 약']) assert.ok(!tool.includes(removed),removed);
  for(const value of ['시세나 실제 전기요금 청구액을 예측','잠정 소계','단가 미입력','id="ipju"','id="rental"','id="jeongi"']) assert.ok(tool.includes(value),value);
  const sidebar=read('src/components/Sidebar.astro');
  assert.ok(!sidebar.includes('popularTime')); assert.ok(!sidebar.includes('실시간'));
  assert.ok(sidebar.includes('조회수 순위가 아닙니다'));
});
test('every built page has one heading, unique IDs and existing internal resources',built,()=>{
  const walk=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(x=>x.isDirectory()?walk(resolve(dir,x.name)):[resolve(dir,x.name)]);
  const pages=walk(resolve('dist')).filter(p=>p.endsWith('.html'));
  assert.equal(pages.length,90); // Includes two noindex newsletter previews.
  for(const file of pages){
    const html=read(file);
    assert.equal((html.match(/<h1[\s>]/g)||[]).length,1,file);
    const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(new Set(ids).size,ids.length,file);
    assert.ok(!html.includes('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js'),file);
    for(const [,link]of html.matchAll(/(?:href|src)="(\/(?!\/)[^"]*)"/g)){
      const [clean]=link.split(/[?#]/);
      const target=resolve('dist',`.${clean.endsWith('/')?clean+'index.html':clean}`);
      assert.ok(existsSync(target),`${file}: missing ${link}`);
      const anchor=link.includes('#')?link.split('#')[1]:'';
      if(anchor&&target.endsWith('.html')) assert.ok(read(target).includes(`id="${decodeURIComponent(anchor)}"`),`${file}: missing anchor ${link}`);
    }
  }
});
