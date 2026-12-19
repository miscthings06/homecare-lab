// Price verification and a failed recheck are different events. Never refresh a
// historical price date just because its storefront could not be read today.
export const priceReviewAttemptedAt = '2026-12-01';
export const priceReviews = {
  'coway-icon3': { checkedAt: '2026-12-01', confirmed: true, note: '크림 베이지·냉온정·자가관리·7년 렌탈과 구매가 재확인. 구매 첫해 무상 서비스는 방문관리 4개월 조건으로, 렌탈 자가관리와 서비스가 다릅니다.' },
  'coway-icon2': { checkedAt: '2026-12-01', confirmed: true, note: '페블 그레이·냉온정·자가관리·7년 렌탈과 구매가 재확인. 구매 첫해 무상 서비스는 방문관리 4개월 조건입니다. V2용 필터 호환은 별도 미확인입니다.' },
  'lg-wd520awb': {
    checkedAt: '2026-12-01', confirmed: true,
    partialRecheck: {
      date: '2026-12-16',
      confirmedNote: '구매 회원가, 케어십 첫 36회 요금, 구독 할인·정상 월 요금과 첫 1년 할인 대상 여부를 재확인했습니다.',
      laterCareNote: '구매 케어십 37회차 이후 요금은 재확인하지 못해 2026-12-01 공식 기록을 적용했습니다.',
    },
    note: '카밍 크림 화이트·자가관리·6년 구독과 구매 회원가 기준입니다. 케어십 할인 요금은 정상가와 구분합니다.',
  },
  'cuckoo-ts011ws': { checkedAt: '2026-10-21', confirmed: false, note: '2026-12-01 공식몰의 접근 확인 화면 때문에 같은 옵션의 현재 요금·5개월 면제·구매가를 재확인하지 못했습니다. 아래 금액은 2026-10-21 기록이며 현재 판매 조건으로 보증하지 않습니다.' },
  'skmagic-jac104': { checkedAt: '2026-12-01', confirmed: true, note: '화이트·셀프관리·7년 구독 요금 재확인. 구매가·구매 후 관리비는 여전히 미확인입니다.' },
};

export function getPriceReview(id, now = Date.now()) {
  const review = priceReviews[id];
  if (!review) throw new Error(`가격 확인 기록이 없는 모델: ${id}`);
  const age = new Date(now).getTime() - Date.parse(`${review.checkedAt}T00:00:00+09:00`);
  const needsReview = !review.confirmed || !Number.isFinite(age) || age < 0 || age > 30 * 86400000;
  const partial = review.partialRecheck;
  const comparisonBasis = partial
    ? `${review.checkedAt} 전체 비교 기준 · ${partial.date} 일부 재확인`
    : `${review.checkedAt} 가격 확인`;
  return { ...review, attemptedAt: priceReviewAttemptedAt, needsReview, comparisonBasis,
    note: partial ? `${review.note} ${partial.date}: ${partial.confirmedNote} ${partial.laterCareNote}` : review.note,
    label: `${comparisonBasis}${needsReview ? ' · 현재 조건 재확인 필요' : ''}` };
}
