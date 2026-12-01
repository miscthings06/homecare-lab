// Price verification and a failed recheck are different events. Never refresh a
// historical price date just because its storefront could not be read today.
export const priceReviewAttemptedAt = '2026-12-01';
export const priceReviews = {
  'coway-icon3': { checkedAt: '2026-12-01', confirmed: true, note: '크림 베이지·냉온정·자가관리·7년 렌탈과 구매가 재확인. 구매 첫해 무상 서비스는 방문관리 4개월 조건으로, 렌탈 자가관리와 서비스가 다릅니다.' },
  'coway-icon2': { checkedAt: '2026-12-01', confirmed: true, note: '페블 그레이·냉온정·자가관리·7년 렌탈과 구매가 재확인. 구매 첫해 무상 서비스는 방문관리 4개월 조건입니다. V2용 필터 호환은 별도 미확인입니다.' },
  'lg-wd520awb': { checkedAt: '2026-12-01', confirmed: true, note: '카밍 크림 화이트·자가관리·6년 구독과 구매 회원가 재확인. 구매 케어십 할인 요금은 1~36회 5,000원, 37~84회 16,500원이며 정상가와 구분합니다.' },
  'cuckoo-ts011ws': { checkedAt: '2026-10-21', confirmed: false, note: '2026-12-01 공식몰의 접근 확인 화면 때문에 같은 옵션의 현재 요금·5개월 면제·구매가를 재확인하지 못했습니다. 아래 금액은 2026-10-21 기록이며 현재 판매 조건으로 보증하지 않습니다.' },
  'skmagic-jac104': { checkedAt: '2026-12-01', confirmed: true, note: '화이트·셀프관리·7년 구독 요금 재확인. 구매가·구매 후 관리비는 여전히 미확인입니다.' },
};

export function getPriceReview(id, now = Date.now()) {
  const review = priceReviews[id];
  if (!review) throw new Error(`가격 확인 기록이 없는 모델: ${id}`);
  const age = new Date(now).getTime() - Date.parse(`${review.checkedAt}T00:00:00+09:00`);
  const needsReview = !review.confirmed || !Number.isFinite(age) || age < 0 || age > 30 * 86400000;
  return { ...review, attemptedAt: priceReviewAttemptedAt, needsReview,
    label: `${review.checkedAt} 가격 확인${needsReview ? ' · 현재 조건 재확인 필요' : ''}` };
}
