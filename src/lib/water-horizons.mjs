import { compare, example } from './water-cost.mjs';

export const waterHorizons = [36, 72];
export const guideQuote = { ...example, term: 72, months: 72, purchase: 1000000 };
export const guideHorizonOptions = { exitFees: { 36: 180000 } };

function validAmount(value) {
  return Number.isSafeInteger(value) && value >= 0 && value <= 100000000;
}

/** Card-free comparisons using the original calculator. Missing costs are never used as zero. */
export function compareWaterHorizons(quote, { exitFees = {}, continueAfterTerm = false } = {}) {
  return waterHorizons.map(months => {
    const remaining = Number.isInteger(quote.term) && quote.term > 0 ? Math.max(0, quote.term - months) : 0;
    const row = { months, remaining, rent: null, buy: null, accruedRent: null, exitFee: null, equalExitFee: null, difference: null, reason: '' };
    const blocked = reason => ({ ...row, reason });
    const postTerm = months > quote.term;
    if (quote.rentalTermDiscount > 0 && months !== quote.term) {
      return blocked('렌탈 면제 회차가 확인되지 않아 전체 납부 기간에 해당하는 결과만 계산할 수 있습니다.');
    }
    if (postTerm && !continueAfterTerm) {
      return blocked(`납부가 끝난 뒤 ${months - quote.term}개월 동안 같은 기기를 계속 이용할 수 있는지 확인해주세요.`);
    }
    if (postTerm && ![quote.afterRental, quote.afterAnnual].every(validAmount)) {
      return blocked('납부 종료 후 월 요금과 연간 관리비를 확인해주세요.');
    }
    if (months >= quote.term && !validAmount(quote.endFee)) {
      return blocked('납부 종료 시 인수·반납 비용을 확인해주세요.');
    }
    const values = {
      ...quote, months, card: 0, cardMonths: 0, cardAnnual: 0, exitFee: 0,
      ...(remaining ? { endFee: 0 } : {}),
      ...(!postTerm ? { afterRental: 0, afterAnnual: 0 } : {}),
      ...(months <= quote.purchaseCareMonths ? { purchaseAnnual: 0 } : {}),
    };
    try {
      const base = compare(values);
      row.buy = base.buy;
      if (remaining) {
        row.accruedRent = base.rent;
        row.equalExitFee = base.buy - base.rent;
        const exitFee = exitFees[months];
        if (!validAmount(exitFee)) return blocked(`${months}개월 시점의 조기 종료 정산액을 확인해주세요.`);
        row.exitFee = exitFee;
        row.rent = compare({ ...values, exitFee }).rent;
      } else {
        row.rent = base.rent;
      }
      row.difference = row.rent - row.buy;
      return row;
    } catch (e) {
      return blocked(e instanceof Error ? e.message : '입력 조건을 확인해주세요.');
    }
  });
}
