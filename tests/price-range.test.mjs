import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {categories} from '../src/data/appliances.mjs';
import {comparisonProducts} from '../src/data/water-range.mjs';
import {compareRecordedModel} from '../src/lib/water-model-comparison.mjs';
import {notes} from '../src/data/upgrade-notes.mjs';

test('all range cards have matching advice, gallery assets and quotes',()=>{
 for(const {slug,models} of [...categories,{slug:'water',models:comparisonProducts}]){
   for(const b of new Set(models.map(m=>m.brand))){
     assert.ok(notes[slug][b]);
     assert.ok([2,3].includes(models.filter(m=>m.brand===b).length));
   }
   const file='dist/calculator/'+(slug==='water'?'water-purifier':slug)+'/index.html';
   if(!existsSync(file)) continue;
   const html=readFileSync(file,'utf8');
   for(const token of ['data-model-card','data-choice="','data-zoom="','id="drawing-',slug==='water'?'<fieldset data-col=':'<details data-id=']){
     assert.equal(html.split(token).length-1,models.length,slug+' '+token);
   }
 }
});
test('ice model rental terms and unverified costs',()=>{
 const totals={'sk-ice':3425400,'lg-ice':3736800,'cuckoo-ice':2152800};
 for(const [id,total] of Object.entries(totals)){
   const [early,end]=compareRecordedModel(comparisonProducts.find(p=>p.id===id));
   assert.equal(early.rent,null);
   assert.equal(end.rent,total);
   assert.equal(end.buy,null);
   assert.equal(end.difference,null);
 }
});
