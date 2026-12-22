import {parse} from './rules.mjs';

const listings={
 'MNFD-120 시리즈':[3440983,'미닉스(MINIX) 미닉스 음식물처리기 더 플렌더 PRO 건조 분쇄'],
 'The Flender mini':[4094191,'미닉스(MINIX) 미닉스 음식물처리기 더 플렌더 mini 건조 분쇄'],
 'The Flender MAX':[3661573,'미닉스(MINIX) 미닉스 음식물 처리기 더 플렌더MAX 가정용 분쇄기 건조기'],
 'Qrevo Curv 2 Flow':[3734755,'로보락(ROBOROCK) Qrevo Curv 2 Flow 로봇청소기']
};
const beds={
 'CMQ-ST01EH':'https://www.coway-shop.co.kr/user/product_detail?product_no=202309-1162',
 'CMQ-SP01S':'https://www.coway-store.co.kr/user/product_detail?product_no=202311-1151'
};
export function backupSource({id,brand},field){
 if(field==='monthly'&&brand==='코웨이 비렉스')return beds[id];
 if(field!=='buy')return;
 if(listings[id]?.[1].startsWith(brand+'('))return 'https://www.29cm.co.kr/products/'+listings[id][0];
 if(brand==='로보락'&&id==='S10 MaxV Ultra Steam')return 'https://kr.roborock.com/products/%EB%A1%9C%EB%B3%B4%EB%9D%BD-s10-maxv-steam-%EB%A1%9C%EB%B4%87%EC%B2%AD%EC%86%8C%EA%B8%B0';
 if(brand==='삼성전자'&&id==='AX100DB900UDD')return 'https://www.samsung.com/sec/air-cleaner/all-air-cleaner/';
}
const won=s=>Number(s.replaceAll(',',''));
export function backupPrice(m,field,page){
 const {id}=m,source=backupSource(m,field);
 if(!source)return {error:'model'};
 const t=page.text.trim();
 if(beds[id]){
   if(!t.split('|')[0].trim().endsWith('매트리스(퀸) '+id))return {error:'model'};
   const table=t.split(/정상가 \d+월 특별 할인가 제휴카드 적용가 약정만족도 /).slice(1).map(s=>s.split('이달의 제휴카드')[0]).join(' ');
   const fees=[...table.matchAll(/9년약정_서비스프리 해당없음 10만원\(면제\) 면제 ([\d,]+) 원 ([\d,]+) 원 [\d,]+ 원/g)];
   if(m.term!==108||fees.length!==1||fees[0][1]!==fees[0][2])return {error:'contract'};
   return {price:won(fees[0][1]),label:new URL(source).hostname+' · 9년 서비스프리 정상가'};
 }
 if(listings[id]){
   const name=listings[id][1];
   if(!t.startsWith(name+' - ')||!t.slice(name.length,1600).includes(name.split(') ')[1]))return {error:'model'};
   const head=t.slice(0,1800);
   if(/품절|판매 종료/.test(head))return {error:'availability'};
   const p=head.match(/찜하기 ([\d,]+)원 (\d+) % ([\d,]+) 원/);
   if(!p||!(won(p[3])>0&&won(p[3])<won(p[1]))||Math.abs(100-100*won(p[3])/won(p[1])-Number(p[2]))>1)return {error:'label'};
   return {price:won(p[1]),label:'29CM · 할인 전'};
 }
 if(m.brand==='삼성전자'){
   if(!page.samsung?.length)return {error:'model'};
   return {...parse(m,field,page),label:'삼성닷컴 · 기준가'};
 }
 const name='로보락 S10 MaxV Ultra Steam 로봇청소기';
 const variant=page.html?.match(/"id":67718581813614,"price":(\d+),"name":"로보락 S10 MaxV Ultra Steam 로봇청소기 - 화이트"/);
 let product;
 try{product=JSON.parse(page.html?.match(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/)?.[1])}catch{return {error:'label'}}
 if(!variant||product?.name!==name||!Array.isArray(product.offers))return {error:'model'};
 const offers=product.offers.filter(o=>o.url?.endsWith('?variant=67718581813614'));
 if(offers.length!==1||!/^https?:\/\/schema.org\/InStock$/.test(offers[0].availability))return {error:'availability'};
 const price=Number(offers[0].price);
 if(offers[0].priceCurrency!=='KRW'||price*100!==Number(variant[1]))return {error:'label'};
 return {price,label:'로보락 공식몰 · 화이트'};
}
