// Seller IDs are fixed to reviewed configurations; the manufacturer stays primary.
const listings={
 'AP-2026B':[1089,'66 ㎡'], 'AP-4025D':[997,'133 ㎡'],
 'BA52-A':[1125,'프라임 비데'], 'BAS37-D':[921,'더블케어 비데'],
 'CMQ-SP01S':[949,'1,500 X 2,000 X 370 mm'],
 'CMQ-ST01EH':[929,'1,500 X 2,000 X 260 mm'],
 'CHP-7211N_V2/GR':[1021,'그레이','CHP-7211N_V2'],
 'CHP-7220N_BG':[1085,'베이지','CHP-7220N']
};
export function cowaySource(m,field){
 const item=listings[m.id];
 if(!item||m.brand!==(m.id.startsWith('CMQ-')?'코웨이 비렉스':'코웨이'))return;
 if(field==='monthly'){
   if(m.id==='BA52-A')return 'https://xn--220bu3cu10a.store/web/p/rental-coway-bidet-ba52-a';
   if(m.id==='CMQ-SP01S'||m.id==='CMQ-ST01EH')return 'https://wjplaza.com/shopmain.asp?item='+(m.id==='CMQ-SP01S'?3263:3235);
   if(['AP-4025D','BAS37-D'].includes(m.id))return;
 }
 return 'https://www.cowayrental.net/product/detail.html?product_no='+item[0];
}
const amount=s=>Number(s?.replaceAll(',',''));
const contract={error:'contract'};
export function cowayPrice(m,field,{text:t}){
 const {id,term}=m;
 const source=cowaySource(m,field);
 if(!source||!t)return {error:'model'};
 if(/일시품절|판매종료|판매 중지|단종된 상품|품절된 상품/.test(t))return {error:'availability'};
 if(field==='monthly'&&id==='BA52-A'){
   if(!t.includes('코웨이 프라임 비데 기본 렌탈')||!t.includes('모델 BA52-A 부가기능'))return {error:'model'};
   const row=t.match(/약정 월 요금 의무 기간 총 렌탈료 소유권 7년 약정 ([\d,]+) 원 ([\d,]+) 원 7년 뒤 고객 소유/);
   if(term!==84||!row||amount(row[1])*term!==amount(row[2])||
     !t.includes('관리는 어떻게 받나요? 자가관리 방문없음(자가관리) 7년 약정 월 '+row[1]+' 원'))return contract;
   return {price:amount(row[1]),label:'왜더내 · 자가관리'};
 }
 if(field==='monthly'&&id.startsWith('CMQ-')){
   const type=id==='CMQ-SP01S'?'푹신함(소프트) 모델명 퀸 시그니처':'엑스트라 하드 모델명 퀸 엘리트';
   if(!t.includes(type+' 매트리스 ('+id+')'))return {error:'model'};
   const row=t.match(/서비스프리 기준 가격표 약정기간 렌탈료 제휴카드가 9년 ([\d,]+)원 ([\d,]+)원 (?:[\d,]+원|-) 7년/);
   if(term!==108||!row||!(amount(row[1])>amount(row[2])&&amount(row[2])>0))return contract;
   // A struck-through amount alone does not identify the standard contract.
   return {error:'dealer-only',offers:[{care:'퀸 · 서비스프리',months:108,listed:amount(row[1]),monthly:amount(row[2]),promo:'판매처 할인 · 적용 기간 확인 필요'}]};
 }
 const [,option,water]=listings[id];
 const parts=t.split('모델명 ');
 if(parts.length<2||!parts[1].startsWith((water??id)+(water?'(6컬러) ':' '))||!t.includes(option))return {error:'model'};
 const main=parts[1].split('타사보상')[0];
 if(water){
   const colors=main.match(/색상 (.*?) 필터/)?.[1].split(' / ')??[];
   if(!m.water||term!==84||m.promoMonths!==12||colors.length!==6||!colors.includes(option)||
      !t.includes('냉온정수기 혜택 설치/등록비 면제 모델명 '+water)||
      !t.includes('점검주기 방문관리(4개월), 자가관리(6개월 택배배송)'))return contract;
   const fee=main.match(/렌탈료 자가관리 3년 [\d,]+원 5년 [\d,]+원 6년 [\d,]+원 7년 ([\d,]+)원 제휴카드할인/);
   const buy=main.match(/일시불가 일시불 1년 무상 하트서비스 제공 ([\d,]+)원/);
   if(!fee||!buy||!main.includes('7년 12개월간 렌탈료 1만원 방문관리')||!main.includes('월 렌탈료 '+fee[1]+'원 렌탈료'))return contract;
   const label='코웨이24시 · 6색 공통가';
   return field==='buy'?{price:amount(buy[1]),label}:{price:amount(fee[1]),promo:10000,label};
 }
 if(field==='buy'){
   const prices=[...main.matchAll(/일시불가 ([\d,]+)원/g)];
   return prices.length===1?{price:amount(prices[0][1]),label:'코웨이24시 · 일시불'}:{error:'label'};
 }
 const match=main.match(/2개월 3년 [\d,]+원 5년 [\d,]+원 6년 ([\d,]+)원 7년 [\d,]+원 4개월/);
 if(id!=='AP-2026B'||term!==72||!match||!t.includes('점검주기 1회 / 2개월 / 4개월'))return contract;
 return {price:amount(match[1]),label:'코웨이24시 · 2개월 방문 · 초기 행사 제외'};
}
