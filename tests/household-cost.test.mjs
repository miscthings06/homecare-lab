import test from 'node:test';
import assert from 'node:assert/strict';
import { sumQuote, estimateEnergy } from '../src/lib/household-cost.mjs';
test('quote subtotal needs explicit amounts, with unconfirmed scope kept provisional', () => {
  assert.deepEqual(sumQuote({base:200000,extras:50000,visit:20000,discount:0}),{subtotal:270000,complete:false});
  assert.equal(sumQuote({base:260000,extras:0,visit:0,discount:0,complete:true}).complete,true);
  for (const invalid of ['',null,undefined,NaN,Infinity,-1,0.5,100000001]) assert.throws(()=>sumQuote({base:invalid,extras:0,visit:0,discount:0}));
  assert.throws(()=>sumQuote({base:10,extras:0,visit:0,discount:11}));
});
test('energy arithmetic does not invent a tariff or annual projection', () => {
  assert.deepEqual(estimateEnergy({mode:'power',watts:100,hours:5,days:30,rate:''}),{kwh:15,assumedCost:null});
  assert.deepEqual(estimateEnergy({mode:'measured',kwh:15,rate:200}),{kwh:15,assumedCost:3000});
  assert.deepEqual(estimateEnergy({mode:'measured',kwh:0,rate:0}),{kwh:0,assumedCost:0});
  for (const hours of [25,-1,'',Infinity]) assert.throws(()=>estimateEnergy({mode:'power',watts:100,hours,days:30}));
  for (const days of [0,32,1.5]) assert.throws(()=>estimateEnergy({mode:'power',watts:100,hours:5,days}));
  assert.throws(()=>estimateEnergy({mode:'measured',kwh:''}));
  assert.throws(()=>estimateEnergy({mode:'bad',kwh:1}));
});
