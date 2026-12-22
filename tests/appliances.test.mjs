import test from 'node:test';
import assert from 'node:assert/strict';
import {categories} from '../src/data/appliances.mjs';
import {alternate} from '../scripts/prices/cuckoo.mjs';
import {cowaySource} from '../scripts/prices/coway.mjs';
import {backupSource} from '../scripts/prices/extra.mjs';
import {retailSource} from '../scripts/prices/retail.mjs';
import {compare,matches} from '../src/lib/appliance-cost.mjs';
import {readFileSync,existsSync} from 'node:fs';

test('eight comparisons have distinct products and documented sources',()=>{
  assert.equal(categories.length,8);
  const ids=new Set();
  for(const c of categories){
    const expected={air:5,bidet:4,robot:5,food:4,mattress:4,chair:5,styler:2,dish:4};
    for(const brand of new Set(c.models.map(m=>m.brand))){
      assert.ok([2,3].includes(c.models.filter(m=>m.brand===brand).length));
    }
    assert.equal(new Set(c.models.map(m=>m.brand)).size,expected[c.slug]);
    assert.notEqual(c.models[0].brand,c.models[1].brand);
    for(const m of c.models){
      ids.add(m.id);
      if(m.monthlySource){
        assert.ok(m.monthlySourceLabel&&m.monthlyDate);
        const backup=m.monthlySource===retailSource(m,'monthly')?retailSource(m,'monthly'):backupSource(m,'monthly');
        assert.equal(m.monthlySource,backup??cowaySource(m,'monthly')??alternate(m,'monthly'));
        if(!backup)assert.equal(new URL(m.monthlySource).hostname,m.id==='AP-2026B'?'www.cowayrental.net':'xn--220bu3cu10a.store');
      }
      for(const link of [m.photo,m.purchase]) {
        if(m.buySourceLabel&&link===m.purchase){
          if(link===backupSource(m,'buy')||link===retailSource(m,'buy')){
            assert.ok(m.buyDate&&(!m.source||m.source===m.buySourceLabel));
            continue;
          }
          assert.ok(m.buyDate&&m.photo!==link);
          assert.equal(link,cowaySource(m,'buy')??alternate(m,'buy'));
          assert.ok(['CBT-IS1031RW','CMS-J310BR','CRVC-BAC1010TNW','CRVC-CAC1620W','AP-2026B','AP-4025D','BA52-A','BAS37-D','CMQ-SP01S','CMQ-ST01EH'].includes(m.id));
          continue;
        }
        if(m.source && link===m.purchase){
          const url=new URL(link);
          assert.equal(url.protocol,'https:');
          assert.ok(['www.e-himart.co.kr','www.gsshop.com','prod.danawa.com','www.11st.co.kr','store.ohou.se'].includes(url.hostname));
          continue;
        }
        assert.match(link,/^https:\/\/(?:www\.)?(?:(cuckoo|lge|novita|bodyfriend|ceragemmall)\.co\.kr|samsung\.com\/sec|ikea\.com\/kr\/ko|smartcara\.com|(?:coway|(?:qr\.)?skmagic|kr\.roborock|ecovacs|(?:m\.)?reencle|kyowonwells|cozyma)\.com|minix\.life)\//);
      }
      assert.ok((m.buy===null||m.buy>0)&&((m.monthly===null&&m.term===null)||(m.monthly>0&&m.term>=36)));
    }
    if(existsSync('dist/sitemap-0.xml')){
      const html=readFileSync('dist/calculator/'+c.slug+'/index.html','utf8');
      for(const m of c.models) assert.ok(html.includes(m.id));
      assert.equal(html.match(/data-zoom="/g).length,c.models.length);
    }
  }
  assert.equal(ids.size,76);
});
test('all six refreshed listings carry dated prices into the comparison',()=>{
  const items=categories.flatMap(c=>c.models).filter(m=>m.source);
  assert.equal(items.length,6);
  for(const c of categories.filter(c=>['dish','robot'].includes(c.slug))){
    const file='dist/calculator/'+c.slug+'/index.html';
    for(const m of c.models){
      assert.ok(m.buy>0);
      if(!m.source)continue;
      assert.equal(m.priceChecked,'2026-12-22');
      assert.equal(compare(m,6).purchase,m.buy);
      if(!existsSync(file))continue;
      const card=readFileSync(file,'utf8').split('<article ').find(s=>s.includes(m.id+'</small>'));
      for(const value of [m.source,m.buyDate??m.priceChecked,m.buy.toLocaleString('ko-KR'),m.purchase.split('&')[0]])assert.ok(card?.includes(value),m.id+' '+value);
    }
  }
});
test('costs stop at term and unknown inputs prevent verdict',()=>{
  const m={monthly:10000,term:48,buy:500000};
  assert.deepEqual(compare(m,6),{rent:480000,purchase:500000,complete:false,delta:null});
  for(const fields of [{monthly:null},{term:null},{monthly:NaN,term:NaN}]){
    const missing=compare({...m,annual:0,extra:0,rentalExtra:0,...fields},3);
    assert.deepEqual(missing,{rent:null,purchase:500000,complete:false,delta:null});
  }
  const all={...m,annual:10000,extra:0,rentalExtra:50000};
  for(const buy of [null,NaN,undefined]){
    assert.deepEqual(compare({...all,buy},3),{rent:410000,purchase:null,complete:false,delta:null});
    assert.ok(!matches({buy},Infinity));
  }
  assert.equal(compare(all,3).delta,-120000);
  assert.equal(compare(all,6).delta,-30000);
  assert.equal(compare({...all,term:84},6).rent,770000);
});
test('area and price bounds are inclusive',()=>{
  const m={area:11,buy:329000};
  assert.ok(matches(m,329000,11));
  assert.ok(!matches(m,0,11));
  assert.ok(!matches(m,329000,12));
});
