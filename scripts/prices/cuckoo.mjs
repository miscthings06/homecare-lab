// Reviewed public listings only. Never infer a variant from a similar SKU.
const plans={
 'CMS-J310BR':['massage-chair-cms-j310br',72],
 'CMS-K310WB':['massage-chair-cms-k310wb',72],
 'CMS-L310GG':['massage-chair-cms-l310gg',72],
 'CP-SS011WSV(S)':['water-purifier-cp-ss011wsv-s',72],
 'CP-TS011WS(S)':['water-purifier-cp-ts011ws-s',72],
 'AC-11L10FEW(S)':['air-purifier-ac-11l10few-s',60],
 'AC-14L10FEW(S)':['air-purifier-ac-14l10few-s',60],
 'AC-40AB10FNW(S)':['air-purifier-ac-40ab10fnw-s',72],
 'CBT-IS1031RW':['bidet-cbt-is1031rw',60],
 'CBT-QS1041RW(S)':['bidet-cbt-qs1041rw-s',60],
 'CBT-QSFA1410RW(S)':['bidet-cbt-qsfa1410rw-s',72]
};
const tnc={
 'CBT-IS1031RW':'017518','CMS-J310BR':'043405','CFD-C151MODG':'041061',
 'CFD-FFF301DCGW':'052635','CMS-K310WB':'050289','CMS-L310GG':'050288',
 'CRM-C01SEHQ':'051236','CRM-D01HEMQ':'047540','CRM-J01STMHQ':'051251'
};
export function alternate(m,field){
 if(m.brand!=='쿠쿠')return;
 if(field==='monthly'&&m.id==='CFD-FFF201DCGW')return 'https://rensense.co.kr/product/cuckoo-cfd-fff201dcgw/';
 if(field==='monthly'&&plans[m.id])return 'https://xn--220bu3cu10a.store/web/p/rental-cuckoo-'+plans[m.id][0];
 if(field==='buy'){
   if(m.id==='CRVC-BAC1010TNW')return 'https://onnurishop.co.kr/shop/goods/1782317';
   if(m.id==='CRVC-CAC1620W')return 'https://m.wstore.co.kr/goods/goods_view.php?goodsNo=133457043';
   if(!['CBT-IS1031RW','CMS-J310BR'].includes(m.id))return;
 }
 if(tnc[m.id])return 'https://cuckoo.tncrental.co.kr/shop/goods_view.php?goods=G'+tnc[m.id]+'&cate1=&cate2=&depth=';
}
const money=x=>Number(x?.replaceAll(',',''));
const invalid={error:'label'};
export function dealer(m,field,{html,text}){
 const source=alternate(m,field);
 if(!source||!html||!text)return invalid;
 if(/판매종료|판매 중지|일시품절|현재 품절|품절된 상품|판매가 종료|전시상품/.test(text))return {error:'availability'};
 const {id,term}=m;
 const markup=html.replace(/<!--[\s\S]*?-->/g,'');
 if(id==='CFD-FFF201DCGW'&&term===60){
   if(!text.includes('모델명 '+id+' '))return {error:'model'};
   const hit=text.match(/약정별 월 요금 (\d{4}년 \d{1,2}월) 기준 렌탈사 약정 기간 관리 방식 정상 월 요금 .{0,200}?이니렌탈 60개월 기본 A\/S 월 ([\d,]+)원/);
   return hit?{source,error:'dealer-only',offers:[{monthly:money(hit[2]),care:'이니렌탈 기본 A/S',asOf:hit[1]}]}:invalid;
 }
 if(field==='monthly'&&plans[id]){
   if(!text.includes('모델 '+id+' 이 금액')||!text.includes('쿠쿠 ')||!text.includes('| 왜더내'))return {error:'model'};
   const years=term/12;
   const table=text.split('약정 월 요금 의무 기간 총 렌탈료 소유권 ')[1]?.split('렌탈 등록비')[0]??'';
   const matches=[...table.matchAll(/(\d+)년 약정 ([\d,]+) 원 ([\d,]+) 원 (\d+)년 뒤 고객 소유/g)].filter(x=>Number(x[1])===years);
   if(term!==plans[id][1]||matches.length!==1)return {error:'contract'};
   const [, ,fee,total,owner]=matches[0];
   const chair=id.startsWith('CMS-');
   const care=chair?'방문관리 방문 관리':'자가관리 방문없음(자가관리)';
   if(Number(owner)!==years||money(fee)*term!==money(total)||
      !text.includes('관리는 어떻게 받나요? '+care+' '+years+'년 약정 월 '+fee+' 원'))return {error:'contract'};
   if(m.water||id.startsWith('CP-'))return {source,error:'dealer-only',offers:[{monthly:money(fee),care:'자가관리 · 면제 및 할인 미적용'}]};
   return {source,price:money(fee),label:chair?'왜더내 · 방문관리':'왜더내 · 자가관리'};
 }
 if(tnc[id]){
   if(markup.match(/class="cmp-modelno">\s*<span>모델명<\/span>\s*<b>([^<]+)<\/b>/)?.[1]!==id)return {error:'model'};
   // Read the public product price table as JSON, never execute source scripts.
   const blocks=[...markup.matchAll(/^\s*var CMP = (\{.*\});\s*$/gm)];
   if(blocks.length!==1)return invalid;
   let data;
   try{data=JSON.parse(blocks[0][1])}catch{return invalid}
   const vendor=data.vendors?.[0];
   if(data.goods_code!=='G'+tnc[id]||data.vendors?.length!==1||vendor?.brand_name!=='쿠쿠')return invalid;
   if(field==='buy'){
     const amount=vendor.briefing?.match(/^일시불\s*:\s*([\d,]+)원\s+렌탈료 총합/)?.[1];
     return amount?{source,price:money(amount),label:'티앤씨렌탈 · 일시불'}:invalid;
   }
   // These are channel-specific offers, not the manufacturer's base fee.
   const slots=Array.isArray(vendor.slots)?vendor.slots:[];
   const offers=slots.filter(x=>x.months===term&&x.period==='의무'+term&&x.con==='계약'+term+'개월'&&
     Number.isSafeInteger(x.price)&&x.price>0&&['visit','self'].includes(x.mtype||data.manage_type))
     .map(x=>({monthly:x.price,care:x.mtype||data.manage_type,cycle:x.mcycle||data.manage_cycle,promo:x.promo}));
   return offers.length?{source,error:'dealer-only',offers}:invalid;
 }
 const title=markup.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]??'';
 if(!title.includes('[쿠쿠]')||!title.includes(' '+id+' |'))return {error:'model'};
 const on=id==='CRVC-BAC1010TNW';
 const re=on?/<dt>\[쿠쿠\][^<]* CRVC-BAC1010TNW<\/dt>\s*<dd class="price">\s*<s>([\d,]+)<\/s>\s*<div>\s*<em>\d+%<\/em>\s*<strong>([\d,]+)<\/strong>/g:
 /<div class="item_cost">([\d,]+)원<\/div>[\s\S]{0,220}?<strong class="item_price[^"]*">\s*([\d,]+)원/g;
 const hits=[...markup.matchAll(re)];
 if(hits.length!==1||money(hits[0][2])<=0||money(hits[0][1])<=money(hits[0][2]))return invalid;
 return {price:money(hits[0][1]),source,label:(on?'온누리쇼핑':'WSTORE')+' · 할인 전'};
}
