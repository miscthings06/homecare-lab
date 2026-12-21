import test from 'node:test';
import assert from 'node:assert/strict';
import {categories} from '../src/data/appliances.mjs';
import {compare,matches} from '../src/lib/appliance-cost.mjs';
import {readFileSync,existsSync} from 'node:fs';

test('eight comparisons have distinct products and official pages',()=>{
  assert.equal(categories.length,8);
  const ids=new Set();
  for(const c of categories){
    assert.equal(c.models.length,5);
    assert.notEqual(c.models[0].brand,c.models[1].brand);
    for(const m of c.models){
      ids.add(m.id);
      for(const link of [m.photo,m.purchase]) assert.match(link,/^https:\/\/(?:www\.)?(?:(cuckoo|lge|novita)\.co\.kr|samsung\.com\/sec|ikea\.com\/kr\/ko|smartcara\.com)\//);
      assert.ok(m.buy>0&&((m.monthly===null&&m.term===null)||(m.monthly>0&&m.term>=36)));
    }
    if(existsSync('dist/sitemap-0.xml')){
      const html=readFileSync('dist/calculator/'+c.slug+'/index.html','utf8');
      for(const m of c.models) assert.ok(html.includes(m.id));
      assert.equal(html.match(/data-zoom="/g).length,5);
    }
  }
  assert.equal(ids.size,40);
});
test('costs stop at term and unknown inputs prevent verdict',()=>{
  const m={monthly:10000,term:48,buy:500000};
  assert.deepEqual(compare(m,6),{rent:480000,purchase:500000,complete:false,delta:null});
  for(const fields of [{monthly:null},{term:null},{monthly:NaN,term:NaN}]){
    const missing=compare({...m,annual:0,extra:0,rentalExtra:0,...fields},3);
    assert.deepEqual(missing,{rent:null,purchase:500000,complete:false,delta:null});
  }
  const all={...m,annual:10000,extra:0,rentalExtra:50000};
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
