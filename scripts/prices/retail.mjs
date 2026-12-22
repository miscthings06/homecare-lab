import {cowaySource} from './coway.mjs';

const products={
 'CFD-FFF201DCGW':['쿠쿠','https://www.yes24.com/product/goods/195764781','예스24 · 할인 전 판매가'],
 'CDW-BSST14BGI':['쿠쿠','https://www.e-himart.co.kr/app/goods/goodsDetail?goodsNo=0027417690','롯데하이마트 · 정상가'],
 AX100DB900UDD:['삼성전자','https://www.etlandmall.co.kr/pc/product/product.do?ojakgyo=Y&prdMstCd=S6300110','전자랜드 · 정상가'],
 'CFD-C151MODG':['쿠쿠','https://cuckooinspure.com/shop_view/?idx=182','쿠쿠 인스퓨어 판매처 · 일시불'],
 'CDW-BS1410BDGE':['쿠쿠','https://onnurideal.com/products/ONP-046600','온누리핫딜 · 소비자가'],
 'CFD-FFF301DCGW':['쿠쿠','https://onnurideal.com/products/ONP-080043','온누리핫딜 · 단품 판매가']
};
export function retailSource(m,field){
 if(field==='monthly'&&m.id==='CMQ-SP01S')return cowaySource(m,'buy');
 const item=products[m.id];
 if(field==='buy'&&item?.[0]===m.brand)return item[1];
}
const won=s=>Number(s?.replaceAll(',',''));
export function retailPrice(m,field,page,previous){
 const source=retailSource(m,field);
 if(!source)return {error:'model'};
 const t=page.text.trim(),id=m.id;
 if(/일시품절|판매종료|판매 중지|판매 종료|품절된 상품입니다/.test(t))return {error:'availability'};
 if(field==='monthly'){
   // Require two sellers to agree on both the list fee and the discounted fee.
   const a=t.match(/모델명 CMQ-SP01S 월 렌탈료 ([\d,]+)원 렌탈료 베이직케어 .{1,125}?렌탈료 서비스프리 5년 .{1,55}? 7년 .{1,55}? 9년 ([\d,]+)원 → ([\d,]+)원 제휴카드할인/);
   const offer=previous?.offers?.[0];
   if(!a||m.term!==108||!t.includes('사이즈 1,500 X 2,000 X 370 mm')||
      a[1]!==a[3]||offer?.months!==108||offer.care!=='퀸 · 서비스프리'||
      offer.listed!==won(a[2])||offer.monthly!==won(a[3]))return {error:'contract'};
   return {source,price:won(a[2]),label:'코웨이24시 · 9년 서비스프리 할인 전'};
 }
 const label=products[id][2];
 let price;
 if(id==='AX100DB900UDD'){
   if(!t.startsWith('삼성 BESPOKE 큐브 공기청정기 AX100DB900UDD '))return {error:'model'};
   const a=t.match(/총 상품금액 ([\d,]+) 원 .{0,100}?구매하기 장바구니 할인 · 혜택 모두보기 팝업 닫기 정상가 ([\d,]+)원 즉시할인 ([\d,]+)원 할인가 ([\d,]+)원/);
   if(a&&a[1]===a[4]&&won(a[2])-won(a[3])===won(a[4])&&won(a[4])>0)price=won(a[2]);
 }else if(id==='CFD-FFF201DCGW'){
   if(!t.startsWith('[쿠쿠] 건조분쇄형 에코웨일 큐브 2L 음식물처리기 CFD-FFF201DCGW |')||!t.includes('판매중 수량 수량감소 수량증가 카트에 넣기 바로구매'))return {error:'model'};
   const a=t.match(/상품 가격정보 판매가 ([\d,]+)원 할인가 ([\d,]+) 원 \(\d+% 할인\) YES포인트/);
   if(a&&won(a[1])>won(a[2])&&won(a[2])>0)price=won(a[1]);
 }else if(id==='CDW-BSST14BGI'){
   if(!t.startsWith('롯데하이마트 | 쿠쿠전자 14인용 식기세척기 CDW-BSST14BGI '))return {error:'model'};
   if(t.includes('재고가 일시 품절')||!t.includes('구매하기 구매툴'))return {error:'availability'};
   const a=t.match(/모델명 CDW-BSST14BGI ([\d,]+)원 \d+% ([\d,]+)원 모든 쿠폰 보기 .{0,65}?정상가 ([\d,]+) 즉시할인쿠폰/);
   if(a&&a[1]===a[3]&&won(a[2])<won(a[1]))price=won(a[1]);
 }else if(id==='CFD-C151MODG'){
   if(!t.startsWith('음식물처리기 CFD-C151MODG : 쿠쿠'))return {error:'model'};
   const a=t.match(/CFD-C151MODG 음식물처리기\(12\.5L \/ 노블 화이트 \/ 노블 다크 그레이\) 월 렌탈료 \[셀프형\] 48개월 약정 [\d,]+원 일시불 ([\d,]+)원 /);
   if(a)price=won(a[1]);
 }else{
   if(!t.slice(0,2000).includes(id+' | 온누리핫딜'))return {error:'model'};
   if(id==='CDW-BS1410BDGE'){
     const a=t.match(/그레이 CDW-BS1410BDGE 핫딜가 ([\d,]+)원 소비자가 ([\d,]+)원 \d+ % 수량 1 담기 구매하기/);
     if(a&&won(a[1])>0&&won(a[1])<won(a[2]))price=won(a[2]);
   }else{
     const a=t.match(/음식물처리기\(3L\) CFD-FFF301DCGW ([\d,]+)원 /);
     if(a&&t.includes(id+' 총 1개 · 상품금액 '+a[1]+'원 옵션·수량 변경 담기 구매하기'))price=won(a[1]);
   }
 }
 return price?{source,label,price}:{error:'label'};
}
