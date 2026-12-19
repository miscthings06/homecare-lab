import { summarizeProduct } from './water-brand-summary.mjs';
import { waterHorizons } from './water-horizons.mjs';

const valid = value => Number.isSafeInteger(value) && value >= 0 && value <= 100000000;
export const unconfirmedExitLabel = '해지 추가비용 미확인';
export function modelFields(product) {
  return [
    ...(product.purchase === null ? [{ key: 'purchase', label: '구매 견적', unit: '원' }] : []),
    ...(waterHorizons.some(months => summarizeProduct(product, months).care === null)
      ? [{ key: 'annual', label: product.purchaseCareMonths ? `첫 ${product.purchaseCareMonths}개월 이후 연간 구매 관리비` : '구매 후 연간 관리비', unit: '원/년' }] : []),
    ...waterHorizons.flatMap(months => months < product.term ? [
      ...(summarizeProduct(product, months).rental === null ? [{ key: `accrued${months}`, label: `${months / 12}년까지 면제 반영 렌탈료 합계`, unit: '원' }] : []),
      { key: `exit${months}`, label: `${months / 12}년 시점 해지 추가비용`, unit: '원' },
    ] : []),
  ];
}

export function compareRecordedModel(product, inputs = {}) {
  return waterHorizons.map(months => {
    const record = summarizeProduct(product, months);
    const purchase = product.purchase ?? (valid(inputs.purchase) ? inputs.purchase : null);
    const care = record.care ?? (valid(inputs.annual)
      ? Math.round(Math.min(months, product.purchaseCareMonths) * product.purchaseCareMonthly + Math.max(0, months - product.purchaseCareMonths) * inputs.annual / 12)
      : null);
    const accrued = record.rental ?? (record.remaining && valid(inputs[`accrued${months}`]) ? inputs[`accrued${months}`] : null);
    const exit = record.remaining ? (valid(inputs[`exit${months}`]) ? inputs[`exit${months}`] : null) : 0;
    const rent = accrued === null || exit === null ? null : accrued + exit;
    const buy = purchase === null || care === null ? null : purchase + care;
    const missing = [
      ...(purchase === null ? ['구매가'] : []),
      ...(care === null ? ['구매 관리비'] : []),
      ...(accrued === null ? [months > product.term ? '만기 후 이용 조건·비용' : '면제 반영 렌탈료 합계'] : []),
      ...(exit === null ? ['해지 추가비용'] : []),
    ];
    const equalExitFee = record.remaining && accrued !== null && buy !== null && buy >= accrued ? buy - accrued : null;
    // A subtotal is not a total: keep unknown amounts on the appropriate side.
    const rentBase = rent ?? accrued ?? (exit !== null && record.remaining ? exit : null);
    const buyBase = buy ?? (purchase === null ? care : purchase + Math.min(months, product.purchaseCareMonths) * product.purchaseCareMonthly);
    const gap = rentBase === null || buyBase === null ? null : rentBase - buyBase;
    const rentPending = [accrued === null && '렌탈료', exit === null && '해지비'].filter(Boolean).join(' + ');
    const buyPending = [purchase === null && '제품값', care === null && '남은 관리비'].filter(Boolean).join(' + ');
    return { months, remaining: record.remaining, accrued, rent, buy, missing, equalExitFee, rentBase, buyBase, gap, rentPending, buyPending,
      difference: rent === null || buy === null ? null : rent - buy };
  });
}
