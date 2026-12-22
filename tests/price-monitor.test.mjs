import {test} from 'node:test';
import assert from 'node:assert/strict';
import {assess,check,parse,lgPlan,minixPrice,minixList} from '../scripts/prices/rules.mjs';
test('LG subscription requires the same plan, care, period and model',()=>{
 const radio=(k,v)=>'<input id="subscription-'+k+'-'+v+'" name="subscription-'+k+'" type="radio" checked="" value="'+v+'"/>';
 const html='<title>LG | B94AHB | 청소기</title>'+radio('contract-term','72')+radio('care-type','007')+radio('care-cycle','12');
 const read=h=>parse({brand:'LG전자',id:'B94AHB',term:72},'monthly',{text:'B94AHB 월 구독료 39,900원',plan:lgPlan(h)});
 assert.equal(read(html).price,39900);
 for(const h of [html.replaceAll('72','60'),html.replaceAll('007','003'),html.replaceAll('12','06'),html.replace('B94AHB','B94AHB2'),html+radio('contract-term','60')])assert.ok(read(h).error);
});
test('Minix official list isolates one product and reconciles consumer price',()=>{
 const card='<li id="anchorBoxId_436" data-custom="759000">상품명 : 미닉스 음식물 처리기 더 플렌더 MAX 소비자가 : 759,000원 판매가 : 509,000원</li>';
 const read=h=>minixPrice('The Flender MAX',h);
 assert.deepEqual(read(card+card.replace('436','652').replace('MAX','mini')),{price:759000,source:minixList});
 for(const h of [card+card,card.replace('436','652'),card.replace('MAX','mini'),card.replace('759000','509000'),card+'품절'])assert.ok(read(h).error);
});
test('same-sized bedding on the IKEA page cannot replace the mattress',()=>{
 const text='504.700.60 150x200 cm ￦ 259,000 가격 ￦ 259000 상품평: 4.2 150x200 cm ￦ 23,900 가격 ￦ 23900';
 assert.equal(parse({id:'504.700.60',brand:'이케아'},'buy',{text}).price,259000);
});
test('threshold includes both boundaries; rejected observations are never a new baseline',()=>{
 for(const price of [80000,120000,200000])assert.equal(check(100000,{price}),'threshold');
 for(const price of [80001,119999,100000])assert.equal(check(100000,{price}),null);
 for(const price of [0,-1,NaN,null,Infinity,2.5])assert.equal(check(100000,{price}),'invalid');
 const model={buy:100000,monthly:20000};
 const readings={buy:{price:101000},monthly:{error:'timeout'}};
 assert.equal(assess(model,readings).buy.accepted,true);
 assert.equal(assess({...model,water:true},readings).buy.accepted,false);
});
test('do not substitute promotions, competing models or inconsistent prices',()=>{
 const model={id:'SC-S0201',brand:'스마트카라'};
 const read=text=>parse(model,'buy',{text});
 assert.equal(read('SC-S0201 소비자가 649,000원 판매가 379,000원').price,649000);
 assert.ok(read('SC-S0202 소비자가 649,000원').error);
 assert.ok(read('SC-S0201 판매가 379,000원').error);
 assert.ok(read('SC-S0201 소비자가 649,000원 소비자가 790,000원').error);
});
test('rental term and promotional schedule must reconcile',()=>{
 const m={brand:'SK매직',id:'WPUIAC506SNS',term:72,water:true};
 const text='WPUIAC506SNS 기준 구독료 월 69,900 원 총 72개월 (의무사용 72개월) 총 구독료 : 3,425,400원 납부금액 1~12회차 25,950원 이후 60회차 51,900원';
 assert.deepEqual(parse(m,'monthly',{text}),{price:51900,promo:25950});
 assert.ok(parse({...m,term:84},'monthly',{text}).error);
 assert.ok(parse(m,'monthly',{text:text.replace('3,425,400','3,425,401')}).error);
});
