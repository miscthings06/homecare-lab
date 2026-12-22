import { products as manual } from './water-products.mjs';
import { comparisonProducts as variants } from './water-range.mjs';
import { getPriceReview as manualReview } from './water-price-reviews.mjs';
import { current, liveWater } from './live-prices.mjs';
export { verifiedAt, productQuote } from './water-products.mjs';
export { priceReviewAttemptedAt } from './water-price-reviews.mjs';
export const products=manual.map(liveWater);
export const comparisonProducts=variants.map(liveWater);
export function getPriceReview(id,now=Date.now()){
  const prior=manualReview(id,now);
  const record=current(manual.find(p=>p.id===id));
  if(!record)return prior;
  const checkedAt=record.monthly.date;
  const comparisonBasis=checkedAt+(record.monthly.source?' 판매처 가격 확인':' 가격 확인');
  const needsReview=now-Date.parse(checkedAt+'T00:00:00+09:00')>30*86400000;
  return {...prior,checkedAt,comparisonBasis,needsReview,attemptedAt:checkedAt,label:comparisonBasis+
    (needsReview?' · 현재 조건 재확인 필요':''),note:'가격 자동 확인 · 관리비·재고·면제 조건은 별도 확인하세요. 이전 수동 검토('+prior.checkedAt+'): '+prior.note};
}
