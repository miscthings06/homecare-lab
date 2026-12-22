import prices from './daily-prices.json' with { type: 'json' };

// Ignore old overrides after an editor changes a SKU, contract or source.
export function quoteKey(m) {
  return JSON.stringify([m.model??m.id,m.term,m.buy??m.purchase,m.monthly??m.rental,
    m.sources?.map(s=>s.url)??[m.purchase,m.photo],m.promo,m.promoMonths,m.label,m.spec??m.option]);
}
export function current(m) {
  const record=prices[m.model??m.id];
  return record?.key===quoteKey(m)?record:null;
}
export function liveAppliance(m) {
  const r=current(m);
  if(!r)return m;
  return {...m,buy:r.buy?.price??m.buy,monthly:r.monthly?.price??m.monthly,
    purchase:r.buy?.source??m.purchase,
    ...(m.source&&r.buy?.label?{source:r.buy.label,label:r.buy.label.endsWith('할인 전')?'할인 전 가격':'판매가',priceNote:undefined}:{}),
    buySourceLabel:r.buy?.label,monthlySourceLabel:r.monthly?.label,monthlySource:r.monthly?.source,
    buyDate:r.buy?.date,monthlyDate:r.monthly?.date};
}
export function liveWater(p) {
  const r=current(p);
  if(!r)return p;
  const rental=r.monthly?.price??p.rental;
  const promo=r.promo??p.promo;
  const rentalTotal=promo*p.promoMonths+rental*(p.term-p.promoMonths)-(p.rentalTermDiscount??0);
  const dealer=r.monthly?.source;
  return {...p,purchase:r.buy?.price??p.purchase,rental,promo,rentalTotal,
    ...(dealer?{dealer,sources:[...p.sources,{url:dealer,label:r.monthly.label}],
      notes:'판매처의 6색 공통 가격입니다. 선택 색상 재고와 할인 적용 여부는 계약 전에 확인하세요. '+p.notes}:{}),
    ...(p.review?{review:{...p.review,checkedAt:r.monthly.date}}:{})};
}
