import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cowayPrice,cowaySource} from '../scripts/prices/coway.mjs';
import {assess} from '../scripts/prices/rules.mjs';

test('Coway: select two-month visits, not self-care, shorter terms or card discounts',()=>{
 const m={brand:'코웨이',id:'AP-2026B',term:72};
 const page='모델명 AP-2026B 색상 화이트 적용면적 66 ㎡ 2개월 3년 31,900원 5년 29,400원 6년 27,900원 7년 26,400원 4개월 3년 29,900원 자가관리 6년 23,900원 제휴카드할인 7,400원 일시불가 850,000원 점검주기 1회 / 2개월 / 4개월';
 const fee=text=>cowayPrice(m,'monthly',{text});
 assert.equal(fee(page).price,27900);
 assert.equal(cowayPrice(m,'buy',{text:page}).price,850000);
 assert.ok(fee(page.replace('2026B','2026BE')).error);
 assert.ok(fee(page.replace('2개월','4개월')).error);
 assert.equal(cowaySource({...m,id:'AP-4025D'},'monthly'),undefined);
});

test('Coway water: require six-color table, correct variant, free care and introductory period together',()=>{
 const m={brand:'코웨이',id:'CHP-7211N_V2/GR',term:84,water:true,promoMonths:12,promo:10000,monthly:27900,buy:1260000};
 const page='냉온정수기 혜택 설치/등록비 면제 모델명 CHP-7211N_V2(6컬러) 색상 화이트 / 실버 / 그레이 / 핑크 / 블루 / 베이지 필터 월 렌탈료 27,900원 렌탈료 6년, 7년 12개월간 렌탈료 1만원 방문관리 7년 30,900원 렌탈료 자가관리 3년 34,900원 5년 31,900원 6년 29,900원 7년 27,900원 제휴카드할인 12,900원 일시불가 일시불 1년 무상 하트서비스 제공 1,260,000원 타사보상 점검주기 방문관리(4개월), 자가관리(6개월 택배배송)';
 const read=text=>assess(m,{buy:cowayPrice(m,'buy',{text}),monthly:cowayPrice(m,'monthly',{text})});
 assert.ok(Object.values(read(page)).every(v=>v.accepted&&v.before===v.observed));
 for(const [a,b] of [['_V2',''],['그레이','블랙'],['12개월간','6개월간'],['1년 무상','유상'],['1,260,000','1,512,000']])
   assert.ok(Object.values(read(page.replace(a,b))).every(v=>!v.accepted));
});

test('Queen mattress discounts are reference only',()=>{
 const m={brand:'코웨이 비렉스',id:'CMQ-SP01S',term:108};
 const text='푹신함(소프트) 모델명 퀸 시그니처 매트리스 (CMQ-SP01S) 서비스프리 기준 가격표 약정기간 렌탈료 제휴카드가 9년 48,900원 46,900원 26,900원 7년';
 const result=cowayPrice(m,'monthly',{text});
 assert.equal(result.price,undefined);
 assert.equal(result.offers[0].monthly,46900);
 assert.equal(cowayPrice(m,'monthly',{text:text.replace('퀸','킹')}).error,'model');
});
