// Arithmetic helpers only: no market-price presets or electricity tariff model.
function number(value, name, max, integer = false) {
  if (value === '' || value === null || value === undefined) throw new Error(`${name}을 입력해주세요.`);
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0 || n > max || (integer && !Number.isInteger(n))) throw new Error(`${name}의 범위를 확인해주세요.`);
  return n;
}
export function sumQuote({ base, extras, visit, discount, complete = false }) {
  const values = [base, extras, visit, discount].map((v, i) => number(v, ['기본 견적', '추가 작업비', '방문·운반비', '확정 할인'][i], 100000000, true));
  const subtotal = values[0] + values[1] + values[2] - values[3];
  if (subtotal < 0) throw new Error('할인액은 확인된 비용 합계보다 클 수 없습니다.');
  return { subtotal, complete: complete === true };
}
export function estimateEnergy({ mode, kwh, watts, hours, days, rate }) {
  let usage;
  if (mode === 'measured') usage = number(kwh, '월 사용량', 100000);
  else if (mode === 'power') {
    const d = number(days, '사용 일수', 31, true);
    if (d < 1) throw new Error('사용 일수는 1~31일로 입력해주세요.');
    usage = number(watts, '가정한 평균 소비전력', 100000) / 1000 * number(hours, '하루 사용 시간', 24) * d;
  } else throw new Error('계산 방식을 확인해주세요.');
  const price = rate === '' || rate === null || rate === undefined ? null : number(rate, '가정 단가', 100000);
  return { kwh: usage, assumedCost: price === null ? null : Math.round(usage * price) };
}
