// Manually verified official storefront options. Not a live price feed.
import { example } from '../lib/water-cost.mjs';
// Baseline date for historical fields only. Current per-model price checks live
// in water-price-reviews.mjs; a successful product check does not refresh filters.
export const verifiedAt = '2026-10-21';
export const products = [
  {
    id: 'coway-icon3', brand: '코웨이', name: '아이콘 정수기3',
    model: 'CHP-7220N_BG', option: '크림 베이지 · 냉온정 · 자가관리',
    purchase: 1310000, rental: 28900, promo: 10000, promoMonths: 12, term: 84,
    purchaseCareMonths: 12, purchaseCareMonthly: 0, purchaseAnnual: null,
    careEvidence: {
      checkedAt: '2026-12-01',
      items: [
        { label: '6개월차 자가교체 키트', price: 140000, checkedAt: '2026-12-01', url: 'https://www.coway.com/product/detail?prdno=1520' },
        { label: '12개월차 자가교체 키트 · 과거 가격', price: 160000, checkedAt: '2026-10-21', available: false, url: 'https://www.coway.com/product/detail?prdno=1521' },
      ],
      note: '2026-12-01 재확인: 6개월차 키트는 140,000원, 12개월차 키트 페이지는 판매중인 제품이 아니라고 표시됩니다. 160,000원은 2026-10-21 과거 기록입니다. 대체 부품·현재 가격 확인 전에는 반복 구매 예산을 산출하지 않습니다. 멤버십 요금·배송비도 별도 확인해야 합니다.',
    },
    rentalTotal: 2200800,
    sources: [{ label: '코웨이 공식 가격', url: 'https://www.coway.com/product/detail?optno=2&prdno=1384' }],
    notes: '7년 약정·소유권 이전, 자가 필터 교체 6개월 기준. 자동이체 및 약정 할인 반영, 등록비 10만원 PRE-PASS 면제 조건. 조기 해지 시 면제액 환수 가능. 구매는 1년 무상 서비스 이후 관리비 별도 확인.',
    care: '구매 첫 12개월 무상 방문관리(4개월). 6개월차 키트 140,000원 재확인 · 12개월차 키트 판매 중 아님 · 이후 총관리비·대체 필터 견적 필요',
  },
  {
    id: 'coway-icon2', brand: '코웨이', name: '아이콘 정수기2',
    model: 'CHP-7211N_V2/GR', option: '페블 그레이 · 냉온정 · 자가관리',
    purchase: 1260000, rental: 27900, promo: 10000, promoMonths: 12, term: 84,
    purchaseCareMonths: 12, purchaseCareMonthly: 0, purchaseAnnual: null,
    careEvidence: {
      checkedAt: '2026-12-01',
      items: [{ label: 'CHP-7211N 전용 6개월차 키트', price: 104000, checkedAt: '2026-12-01', url: 'https://www.coway.com/product/detail?prdno=1596&optno=1' }],
      note: '공식 표기는 CHP-7211N 전용 6개월형입니다. 비교 모델 CHP-7211N_V2/GR과의 호환 및 다른 교체 회차 구성은 추가 확인 필요. 104,000원을 연 2회 비용으로 임의 환산하지 않습니다.',
    },
    rentalTotal: 2128800,
    sources: [{ label: '코웨이 공식 가격', url: 'https://www.coway.com/product/detail?optno=6&prdno=1494' }],
    notes: '7년 약정·소유권 이전, 자가 필터 교체 6개월 기준. 자동이체 및 약정 할인 반영, 등록비 10만원 PRE-PASS 면제 조건. 조기 해지 시 면제액 환수 가능. 구매는 1년 무상 서비스 이후 관리비 별도 확인.',
    care: '구매 첫 12개월 무상 방문관리(4개월). CHP-7211N 키트 104,000원 재확인 · V2 호환 및 이후 총관리비는 견적 필요',
  },
  {
    id: 'lg-wd520awb', brand: 'LG전자', name: '퓨리케어 오브제컬렉션 맞춤 lite',
    model: 'WD520AWB', option: '카밍 크림 화이트 · 냉온정 · 자가관리',
    purchase: 1410000, rental: 28900, promo: 14400, promoMonths: 12, term: 72,
    purchaseCareMonths: 36, purchaseCareMonthly: 5000, purchaseAnnual: 198000, purchaseCareVerifiedMonths: 84,
    rentalTotal: 1906800, careCheckedAt: '2026-12-01',
    sources: [
      { label: 'LG 공식 구매 가격', url: 'https://www.lge.co.kr/product/water-purifiers/wd520awb?modelId=MD09951827&pdpType=PURCHASE' },
      { label: 'LG 공식 구독 가격', url: 'https://www.lge.co.kr/product/care-solutions/water-purifiers/wd520awb?modelId=MD09951827&pdpType=SUBSCRIPTION' },
    ],
    notes: '6년 계약·방문없음/자가관리 기준. 구매는 회원할인가이며 앱 쿠폰·결제일 할인 제외. 필수 케어십은 1~36회 월 5,000원, 37~84회 월 16,500원. 기본 설치 무료, 환경별 추가 비용 별도. 구매 총비용은 현재 회원가와 해당 케어십을 합산하므로 구독 페이지의 일시불 비교 금액과 다를 수 있습니다.',
    care: '구매 케어십: 첫 36개월 월 5,000원 → 37~84개월 월 16,500원',
  },
  {
    id: 'cuckoo-ts011ws', brand: '쿠쿠', name: '인앤아웃 10’s 정수기',
    model: 'CP-TS011WS(S)', option: '냉온정 · 셀프관리 · 조리수 옵션 제외',
    purchase: 1900000, rental: 18900, promo: 0, promoMonths: 0, term: 72,
    purchaseCareMonths: 0, purchaseCareMonthly: 0, purchaseAnnual: null,
    careEvidence: {
      checkedAt: '2026-10-21',
      items: [{ label: 'CPFS-8M802T 필터 세트', price: 135000, url: 'https://www.cuckoo.co.kr/mall/productView?productNo=9977' }],
      note: '공식몰 TS011 계열용. 카본복합 2개(교체 4개월) + 나노포지티브 1개(교체 8개월), 택배배송 0원. 정확한 WS 모델 호환·최초 포함 필터·무상 관리 범위·멤버십 요금은 확인 필요. 필터 세트 가격을 전체 관리비로 대체하지 않습니다.',
    },
    rentalTermDiscount: 94500, rentalTotal: 1266300,
    sources: [
      { label: '쿠쿠 공식 렌탈 가격', url: 'https://www.cuckoo.co.kr/rental/productView?idx=1226' },
      { label: '쿠쿠 공식 일시불 표시가', url: 'https://www.cuckoo.co.kr/rental/' },
    ],
    notes: '의무사용·총 납부기간 72개월, 월 18,900원. 공식 5개월 면제 합계 94,500원을 반영한 총액 1,266,300원. 면제 적용 회차가 확인되지 않아 만기 총액만 비교하며 중간 누적액·카드 할인 시나리오는 제공하지 않습니다. 구매가는 공식 렌탈 목록의 일시불 표시가로 실제 구매 가능 여부·관리비·무료 관리 기간을 상담으로 확인해야 합니다. 렌탈 설치비 무료, 조리수·패키지·포인트 혜택 제외.',
    care: 'TS011 계열 필터 세트 135,000원 확인 · 구매 관리비·무상 기간·WS 호환은 확인 필요 · 5개월 면제는 만기에만 반영',
  },
  {
    id: 'skmagic-jac104', brand: 'SK매직', name: '초소형 직수 정수기',
    model: 'WPUJAC104DWH', option: '화이트 · 냉온정 · 셀프관리',
    purchase: null, rental: 28400, promo: 14200, promoMonths: 12, term: 84,
    purchaseCareMonths: 0, purchaseCareMonthly: 0, purchaseAnnual: null,
    careEvidence: {
      checkedAt: '2026-12-01', items: [],
      note: '공식 필터몰의 40,000원·70,000원 필터는 에코·위글미니 전용으로 표시되어 JAC104에 적용하지 않았습니다. 이 모델의 구매 후 필터·관리 요금은 공식 고객센터 1600-1661에서 확인이 필요합니다.',
      url: 'https://www.skmagic.com/goods/indexGoodsList?dispClsfNo=1000000241&dispLvl=2&menuNo=100807&mstDispClsfNo=100000002',
    },
    rentalTotal: 2215200,
    sources: [{ label: 'SK매직 공식 구독 가격', url: 'https://www.skmagic.com/goods/indexGoodsDetail?goodsId=G000070006' }],
    notes: '7년 의무약정·총 84개월, 셀프관리(12개월 방문·4개월 필터 주기). 1~12회 월 14,200원, 13~84회 월 28,400원. 등록비 10만원·설치비 3만원 면제 행사, 총 구독료에 무상 A/S·소유권 이전 비용 포함. 제휴카드·T멤버십·사은품 제외. 공식 구독 페이지에서 일시불 구매가와 구매 후 관리비를 확인하지 못해 빈칸으로 둡니다. 0원 또는 렌탈 총액을 구매가로 대신 사용하지 않습니다.',
    care: '공식 구독료만 확인 · 구매 가격·관리비는 견적 입력 필요',
  },
];
export function productQuote(product) {
  const values = Object.fromEntries(Object.keys(example).map(key => [key, 0]));
  return { ...values, months: product.term, term: product.term, rental: product.rental,
    promo: product.promo, promoMonths: product.promoMonths, purchase: product.purchase,
    purchaseCareMonths: product.purchaseCareMonths, purchaseCareMonthly: product.purchaseCareMonthly,
    purchaseAnnual: product.purchaseAnnual, rentalTermDiscount: product.rentalTermDiscount ?? 0 };
}
