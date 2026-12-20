// Price verification and a failed recheck are different events. Never refresh a
// historical price date just because its storefront could not be read today.
export const priceReviewAttemptedAt = '2026-12-20';
export const priceReviews = {
  'coway-icon3': { checkedAt: '2026-12-20', confirmed: true, note: '공식몰에서 냉온정수기를 선택하세요. 크림 베이지·냉온정·자가관리·7년 렌탈과 구매가 재확인. 구매 첫해 무상 서비스는 방문관리 4개월 조건으로, 렌탈 자가관리와 서비스가 다릅니다.' },
  'coway-icon2': { checkedAt: '2026-12-20', confirmed: true, note: '페블 그레이·냉온정·자가관리·7년 렌탈과 구매가 재확인. 구매 첫해 무상 서비스는 방문관리 4개월 조건입니다. V2용 필터 호환은 별도 미확인입니다.' },
  'lg-wd520awb': {
    checkedAt: '2026-12-20', confirmed: true,
    availability: '확인 당시 일시불 구매 일시품절',
    note: '카밍 크림 화이트·자가관리·6년 구독과 구매 회원가 기준입니다. 구매 케어십 상세표에서 1~36회차 월 5,000원과 37~84회차 월 16,500원을 확인했습니다.',
  },
  'cuckoo-ts011ws': { checkedAt: '2026-12-20', confirmed: true, note: '셀프관리 72개월 월 18,900원, 공식 총액 1,266,300원과 목록 일시불 표시가 1,900,000원 확인. 면제 회차와 구매 후 관리비는 미확인입니다.' },
  'skmagic-jac104': { checkedAt: '2026-12-20', confirmed: true, note: '화이트·셀프관리·7년 구독 요금 재확인. 구매가·구매 후 관리비는 여전히 미확인입니다.' },
};

export function getPriceReview(id, now = Date.now()) {
  const review = priceReviews[id];
  if (!review) throw new Error(`가격 확인 기록이 없는 모델: ${id}`);
  const age = new Date(now).getTime() - Date.parse(`${review.checkedAt}T00:00:00+09:00`);
  const needsReview = !review.confirmed || !Number.isFinite(age) || age < 0 || age > 30 * 86400000;
  const comparisonBasis = `${review.checkedAt} 가격 확인`;
  return { ...review, attemptedAt: priceReviewAttemptedAt, needsReview, comparisonBasis,
    label: [comparisonBasis, review.availability, needsReview && '현재 조건 재확인 필요'].filter(Boolean).join(' · ') };
}
