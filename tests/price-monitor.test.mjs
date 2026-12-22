import {test} from 'node:test';
import assert from 'node:assert/strict';
import {alternate,dealer} from '../scripts/prices/cuckoo.mjs';
test('Cuckoo requires selected SKU, matching term, ownership, total and self-care fee',()=>{
 const m={brand:'쿠쿠',id:'AC-11L10FEW(S)',term:60};
 const page='쿠쿠 | 왜더내 모델 AC-11L10FEW(S) 이 금액 약정 월 요금 의무 기간 총 렌탈료 소유권 5년 약정 20,900 원 1,254,000 원 5년 뒤 고객 소유 렌탈 등록비 100,000원 관리는 어떻게 받나요? 자가관리 방문없음(자가관리) 5년 약정 월 20,900 원';
 const read=(text,x=m)=>dealer(x,'monthly',{html:text,text});
 assert.equal(read(page).price,20900);
 for(const text of [page.replace('1,254','1,240'),page.replace('5년 뒤','6년 뒤'),page.replace('(S)',''),page.replace('자가관리','방문관리'),page.replace('월 20,900','월 18,900')])assert.ok(read(text).error);
 assert.ok(read(page,{...m,term:48}).error);
 assert.equal(alternate(m,'buy'),undefined);
 const water=read(page.replace(m.id,'CP-TS011WS(S)').replaceAll('5년','6년').replace('1,254,000','1,504,800'),{...m,id:'CP-TS011WS(S)',water:true,term:72});
 assert.equal(water.error,'dealer-only');
 assert.equal(water.price,undefined);
});
test('Cuckoo seller discounts and promotional rentals never replace list prices',()=>{
 const m={brand:'쿠쿠',id:'CMS-J310BR',term:72,monthly:48900};
 const data={goods_code:'G043405',vendors:[{brand_name:'쿠쿠',briefing:'일시불 : 2,490,000원 렌탈료 총합 : 6년계약',slots:[{months:72,period:'의무72',con:'계약72개월',price:38900,mtype:'visit',promo:'12개월반값'}]}]};
 const html='<p class="cmp-modelno"><span>모델명</span> <b>CMS-J310BR</b></p>\nvar CMP = '+JSON.stringify(data)+';';
 const read=(field,h=html)=>dealer(m,field,{html:h,text:'쿠쿠'});
 assert.equal(read('buy').price,2490000);
 assert.ok(read('buy',html.replace('G043405','G043404')).error);
 const monthly=read('monthly');
 assert.equal(monthly.offers[0].monthly,38900);
 assert.equal(assess(m,{monthly}).monthly.accepted,false);
 const robot={brand:'쿠쿠',id:'CRVC-CAC1620W'};
 const listing='<title>[쿠쿠] 로봇 CRVC-CAC1620W | WSTORE</title><div class="item_cost">1,650,000원</div><strong class="item_price 4">1,332,900원</strong>';
 assert.equal(dealer(robot,'buy',{html:listing,text:'쿠쿠'}).price,1650000);
 assert.ok(dealer(robot,'buy',{html:listing,text:'전시상품'}).error);
});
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
