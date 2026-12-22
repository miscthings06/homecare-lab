// Each reader is tied to a SKU and a price label. Never use the first
// currency value on a page (it could be an accessory or a card offer).
const clean=s=>s.toLowerCase().replace(/[^a-z0-9가-힣]/g,'');
const num=s=>s?Number(s.replaceAll(',','')):null;
// Match the selected radio group, not the first (or cheapest) listed plan.
const lgPlans={
 AS305DWWA:'00/012',B94AHB:'12/007',B95AWBH:'12/007',B95AWBTH:'12/007',
 DFE6BGE:'12/003',DUE6BGE:'12/003',MH21RRY:'36/003',MH67BR:'12/003',
 SC5MBR60S:'12/003',SC5MRR42S:'12/003',SC5MRR62S:'12/003',WD722RH:'06/'
};
export function lgPlan(html){
 const markup=html.replace(/<!--[\s\S]*?-->|<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi,' ');
 const title=markup.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]??'';
 const selected=[...markup.matchAll(/<input\b[^>]*>/gi)].map(m=>m[0]).filter(t=>/\schecked(?:\s|=|\/?>)/i.test(t)&&/\stype="radio"/i.test(t));
 function value(group){
   const hits=selected.filter(t=>t.includes('name="subscription-'+group+'"'));
   if(!hits.length)return '';
   const v=hits[0].match(/\svalue="(\d+)"/)?.[1];
   return hits.length===1&&v&&hits[0].includes('id="subscription-'+group+'-'+v+'"')?v:null;
 }
 return {title,months:value('contract-term'),cycle:value('care-cycle'),care:value('care-type')};
}
const aliases={
 'BFR-7223':'뉴팔콘S','BFR-M8080':'메디컬팬텀 2026','CGM EMCG-2402':'파우제 M6',
 'PAUSE M4':'파우제 M4','Reencle Gravity W':'그래비티W','Reencle Prime':'린클 프라임',
 'MNFD-120 시리즈':'더 플렌더 PRO','The Flender mini':'더 플렌더 mini','The Flender MAX':'더 플렌더 MAX',
 'DEEBOT T80 OMNI WHITE':'디봇 T80 옴니','MR976/MR776/MR576':'매트리스 하이브리드'
};
const one=(t,re)=>{
 const amounts=new Set([...t.matchAll(re)].map(m=>num(m[1])));
 return amounts.size===1?[...amounts][0]:null;
};
export const minixList='https://minix.life/product/list.html?cate_no=84';
export function minixPrice(id,html){
 const code={'MNFD-120 시리즈':'137','The Flender MAX':'436','The Flender mini':'652'}[id];
 if(!code)return {error:'model'};
 const cards=html.replace(/<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,' ')
   .split(/<li\s+id="anchorBoxId_/).slice(1).filter(x=>x.startsWith(code+'"'));
 if(cards.length!==1)return {error:'model'};
 const card=cards[0],text=card.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ');
 const title=text.match(/상품명\s*:\s*(.*?)\s*소비자가/)?.[1];
 if(!title||clean(title)!==clean('미닉스 음식물 처리기 '+aliases[id]))return {error:'model'};
 if(/품절|판매종료|sold[_ -]?out/i.test(card))return {error:'availability'};
 const price=one(text,/소비자가\s*:\s*([\d,]+)원\s+판매가/g);
 if(!price||Number(card.split('>')[0].match(/data-custom="(\d+)"/)?.[1])!==price)return {error:'label'};
 return {price,source:minixList};
}
export function parse(m,field,page){
 const t=page.text.replace(/\s+/g,' ').trim();
 const {id,term,brand}=m;
 if(brand==='삼성전자'&&field==='buy'&&['DF18CB8600ERA1','DF24CB9900CRA1','AX100DB900UDD'].includes(id)&&page.samsung?.length){
   const cards=page.samsung.filter(c=>c.id===id);
   if(cards.length!==1)return {error:'model'};
   const card=cards[0].text;
   if(!card.includes('구매하기')||/판매 종료|품절|재입고 알림|상품 정보 확인만/.test(card))return {error:'availability'};
   const price=one(card,/기준가\s*([\d,]+)\s*원/g);
   return price?{price}:{error:'label'};
 }
 const model=aliases[id]??id;
 if(!clean(t).includes(clean(model)))return {error:'model'};
 if(/현재 판매중인 상품이 아닙니다|판매 종료된 상품|판매가 종료된|일시품절입니다|현재 품절된 상품/.test(t))return {error:'availability'};
 let price=null,promo;
 if(field==='buy'){
   switch(brand){
   case 'LG전자':
     price=id==='WD520AWB'?one(t,/([\d,]+) ?원 회원할인가 상세/g):
       one(t,/할인 전 기준가 ([\d,]+) ?원/g)??one(t,/([\d,]+) ?원 기준가 상세/g);
     break;
   case '삼성전자':
     if(t.includes('재입고 알림 신청')||t.includes('현재 판매 중인 상품이 아닙니다'))return {error:'availability'};
     price=one(t,id==='DW30FB305CE0'?/회원가\s*([\d,]+) ?원/g:/기준가\s*([\d,]+) ?원/g);
     break;
   case '스마트카라':case '린클':case '미닉스':
     price=one(t,/소비자가\s*([\d,]+) ?원/g);break;
   case '세라젬':price=one(t,/정가 ([\d,]+) ?원 판매가/g);break;
   case '코지마':case '바디프랜드':case '노비타':
     price=one(t,/판매가\s*([\d,]+) ?원/g);break;
   case '이케아':
     {
       const main=t.split('상품평:')[0].match(/150x200 cm\s*[₩￦] ?([\d,]+) 가격 [₩￦] (\d+) ?$/);
       if(main&&num(main[1])===Number(main[2]))price=num(main[1]);
     }
     break;
   case '에코백스':
     if(t.includes('DEX68 화이트'))price=one(t,/최저가 ([\d,]+) 원 최저가 구매하기/g);
     break;
   case '로보락':
     if(t.includes('화이트 스팀모델')&&!t.includes('직배수 로봇청소기, 화이트 스팀모델'))price=one(t,/총 합계금액 ([\d,]+) 원/g);
     break;
   case 'SK매직':price=one(t,/프로모션 가격입니다\. ([\d,]+) 원 \d+%/g);break;
   case '쿠쿠': {
     if(page.cards){
       const hit=page.cards.filter(x=>clean(x).includes(clean(id)));
       if(hit.length===1)price=one(hit[0],/일시불(?: 구매)?(?:가)?\s*([\d,]+) ?원/g);
     }else price=one(t,/(?:판매가|일시불 구매가)\s*([\d,]+) ?원/g);
     break;
   }
   }
 }else{
   if(brand==='바디프랜드')price=num(t.match(new RegExp('렌탈 월 ([0-9,]+)원 \\('+term+'개월\\)'))?.[1]);
   if(brand==='교원웰스'&&t.includes(id==='MP578'?'SuperSingle':'Queen')){
     const a=t.match(/렌탈료 월 ([\d,]+) 원 \/ (\d+)년 약정 총 합계 ([\d,]+)원/);
     if(a&&Number(a[2])*12===term&&num(a[1])*term===num(a[3]))price=num(a[1]);
   }
   if(brand==='SK매직'){
     if(!m.water)price=num(t.match(new RegExp('약정기간 '+term+'개월 기준\\) 기준 구독료 월 ([0-9,]+) 원'))?.[1]);
     else{
       for(const block of t.split('기준 구독료 월 ')){
         if(!block.includes('총 '+term+'개월 (의무사용 '+term+'개월)'))continue;
         const a=block.match(/총 구독료 : ([\d,]+)원.*?1~12회차 ([\d,]+)원 이후 (\d+)회차 ([\d,]+)원/);
         if(a&&Number(a[3])===term-12&&num(a[1])===num(a[2])*12+num(a[4])*(term-12)){
           price=num(a[4]);promo=num(a[2]);
         }
       }
     }
   }
   if(brand==='LG전자'&&lgPlans[id]){
     const plan=page.plan;
     if(!plan?.title.split('|').some(x=>x.trim()===id))return {error:'model'};
     if(plan.months!==String(term)||plan.cycle+'/'+plan.care!==lgPlans[id])return {error:'contract'};
     price=one(t,/월 구독료\s*([\d,]+) ?원/g);
   }else if(brand==='LG전자'&&page.options?.includes(term/12+'년')){
     if(id==='WD722RH'&&!page.options.includes('6개월마다'))return {error:'contract'};
     price=one(t,/월 구독료\s*([\d,]+) ?원/g);
     if(id==='WD520AWB'){
       if(!t.includes('자가관리')||!t.includes('12회차'))return {error:'contract'};
       promo=num(t.match(/반값 할인.{0,50}?-\s*([\d,]+)원/)?.[1]);
     }
   }
   if(brand==='쿠쿠'){
     const a=t.match(/기본렌탈료 월 ([\d,]+) ?원.{0,180}?총기간 (\d+)개월/);
     if(a&&Number(a[2])===term)price=num(a[1]);
     if(id==='CP-SS011WSV(S)'&&price)price=one(t,/정상할인 렌탈료 "?([\d,]+)"?원/g);
     if(id==='CP-TS011WS(S)'&&!t.includes('5개월 면제'))return {error:'contract'};
   }
 }
 if(!price)return {error:'label'};
 return {price,...(promo?{promo}:{})};
}

export function check(previous,observed){
 if(observed?.error)return observed.error;
 const value=observed?.price;
 if(!Number.isSafeInteger(value)||value<=0||!Number.isSafeInteger(previous)||previous<=0)return 'invalid';
 return Math.abs(value-previous)*5>=previous?'threshold':null;
}

export function assess(m,readings){
 const result={};
 for(const field of ['buy','monthly']){
   if(m[field]==null)continue;
   const reading=readings[field],error=check(m[field],reading);
   result[field]={before:m[field],observed:reading?.price??null,error};
   if(field==='monthly'&&m.promoMonths){
     result.promo={before:m.promo,observed:reading?.promo??null,error:error??check(m.promo,{price:reading?.promo})};
   }
 }
 const hold=m.water&&Object.values(result).some(a=>a.error);
 for(const r of Object.values(result))r.accepted=!hold&&!r.error;
 return result;
}
