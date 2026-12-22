import {test} from 'node:test';
import assert from 'node:assert/strict';
import {alternate,dealer} from '../scripts/prices/cuckoo.mjs';
import {backupPrice} from '../scripts/prices/extra.mjs';
import {retailPrice} from '../scripts/prices/retail.mjs';
import {canTryRetail} from '../scripts/prices/read.mjs';
test('gateway failures allow retail lookup but product mismatches do not',()=>{
 assert.ok(canTryRetail('http-504'));
 for(const reason of ['availability','model','contract',undefined])assert.equal(canTryRetail(reason),false);
});
test('retail fallback excludes coupons, conflicting totals and unrelated SKUs',()=>{
 const m={brand:'삼성전자',id:'AX100DB900UDD'};
 const text='삼성 BESPOKE 큐브 공기청정기 AX100DB900UDD 총 상품금액 981,000 원 구매하기 장바구니 할인 · 혜택 모두보기 팝업 닫기 정상가 1,599,000원 즉시할인 618,000원 할인가 981,000원';
 assert.equal(retailPrice(m,'buy',{text}).price,1599000);
 for(const bad of [text.replace('618','6180'),text.replace(m.id,'AX100DB900UD'),text+' 판매종료'])assert.ok(retailPrice(m,'buy',{text:bad}).error);
 const dish={brand:'쿠쿠',id:'CDW-BS1410BDGE'};
 const listing='CDW-BS1410BDGE | 온누리핫딜 그레이 CDW-BS1410BDGE 핫딜가 768,800원 소비자가 1,190,000원 35 % 수량 1 담기 구매하기';
 const result=retailPrice(dish,'buy',{text:listing});
 assert.equal(result.price,1190000);
 assert.equal(check(1590000,result),'threshold');
});
test('signature mattress compares two matching service-free tables',()=>{
 const m={brand:'코웨이 비렉스',id:'CMQ-SP01S',term:108};
 const text='모델명 CMQ-SP01S 월 렌탈료 46,900원 렌탈료 베이직케어 5년 66,900원 렌탈료 서비스프리 5년 64,900원 → 62,900원 7년 54,900원 → 52,900원 9년 48,900원 → 46,900원 제휴카드할인 사이즈 1,500 X 2,000 X 370 mm';
 const read=t=>retailPrice(m,'monthly',{text:t},{offers:[{months:108,care:'퀸 · 서비스프리',listed:48900,monthly:46900}]});
 assert.equal(read(text).price,48900);
 assert.ok(read(text.replace('48,900','47,900')).error);
 assert.ok(read(text.replace('서비스프리','스페셜체인지')).error);
});
test('backup prices isolate the exact product, price basis and service plan',()=>{
 const m={id:'The Flender mini',brand:'미닉스'};
 const name='미닉스 음식물처리기 더 플렌더 mini 건조 분쇄';
 const text='미닉스(MINIX) '+name+' - 29CM '+name+' 찜하기 499,000원 40 % 299,000 원';
 assert.equal(backupPrice(m,'buy',{text}).price,499000);
 for(const bad of ['품절 '+text,text.replace('mini','MAX'),text.replace('40 %','10 %'),text+' 품절'])assert.ok(backupPrice(m,'buy',{text:bad}).error);
 const bed={brand:'코웨이 비렉스',id:'CMQ-SP01S',term:108};
 const table='코웨이 시그니처 매트리스(퀸) CMQ-SP01S | 정상가 12월 특별 할인가 제휴카드 적용가 약정만족도 9년약정_서비스프리 해당없음 10만원(면제) 면제 48,900 원 48,900 원 22,900 원';
 assert.equal(backupPrice(bed,'monthly',{text:table}).price,48900);
 assert.ok(backupPrice(bed,'monthly',{text:table.replace('9년','7년')}).error);
 const samsung={brand:'삼성전자',id:'DF18CB8600ERA1'};
 const card={id:samsung.id,text:'기준가 1,605,400 원 구매하기'};
 const read=s=>parse(samsung,'buy',{text:'',samsung:s});
 assert.equal(read([{...card,id:'other'},card]).price,1605400);
 assert.ok(read([card,card]).error);
 assert.ok(read([{...card,text:'혜택가 100만원 구매하기'}]).error);
});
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
 assert.ok(read('monthly').error);
 const page='쿠쿠 | 왜더내 모델 CMS-J310BR 이 금액 약정 월 요금 의무 기간 총 렌탈료 소유권 6년 약정 48,900 원 3,520,800 원 6년 뒤 고객 소유 렌탈 등록비 관리는 어떻게 받나요? 방문관리 방문 관리 6년 약정 월 48,900 원';
 assert.equal(dealer(m,'monthly',{text:page,html:page}).price,48900);
 const monthly=dealer(m,'monthly',{text:page.replace('방문관리','자가관리'),html:page});
 assert.equal(monthly.error,'contract');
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
