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
    buySourceLabel:r.buy?.label,monthlySourceLabel:r.monthly?.label,monthlySource:r.monthly?.source,
    buyDate:r.buy?.date,monthlyDate:r.monthly?.date};
}
export function liveWater(p) {
  const r=current(p);
  if(!r)return p;
  const rental=r.monthly?.price??p.rental;
  const promo=r.promo??p.promo;
  const rentalTotal=promo*p.promoMonths+rental*(p.term-p.promoMonths)-(p.rentalTermDiscount??0);
  return {...p,purchase:r.buy?.price??p.purchase,rental,promo,rentalTotal,
    ...(p.review?{review:{...p.review,checkedAt:r.monthly.date}}:{})};
}
