import { products } from './water-products.mjs';
import { waterSpecs } from './water-specs.mjs';
import { getPriceReview } from './water-price-reviews.mjs';

const ice = [
  {
    id:'lg-ice',variant:'lw',brand:'LG전자',model:'WD722RH',title:'퓨리케어 냉동얼음',
    color:'에센스 화이트',size:[240,497,465],feature:'냉동 보관 · 하루 최대 3.8kg 제빙',
    hygiene:'직수관 자동 고온살균',cycle:'6개월 방문',rental:51900,
    url:'https://www.lge.co.kr/product/care-solutions/water-purifiers/wd722rh?modelId=MD10612831&pdpType=SUBSCRIPTION'
  },
  {
    id:'cuckoo-ice',variant:'cw',brand:'쿠쿠',model:'CP-SS011WSV(S)',title:'인스퓨어 셀프직수 얼음',
    color:'화이트 계열',size:[null,null,null],feature:'얼음 저장고 UV · 셀프관리',
    hygiene:'얼음 토출구 자동살균',rental:29900,
    url:'https://www.cuckoo.co.kr/rental/productView?idx=985'
  },
  {
    id:'sk-ice',variant:'kw',brand:'SK매직',model:'WPUIAC506SNS',title:'MEGA ICE',
    color:'뉴트럴 실버',size:[240,505,492],feature:'제빙 · 스테인리스 직수관',
    hygiene:'UV 코크 자동살균',cycle:'4개월 필터 · 6개월 방문',rental:51900,promo:25950,promoMonths:12,
    url:'https://www.skmagic.com/goods/indexGoodsDetail?goodsId=G000069849'
  }
];
export const comparisonProducts = [
  ...products.map(p=>({...p,...waterSpecs[p.id],review:getPriceReview(p.id)})),
  ...ice.map(p=>({
    purchase:null,purchaseCareMonths:0,purchaseCareMonthly:0,purchaseAnnual:null,
    term:72,promo:0,promoMonths:0,filter:'미확인',cycle:'미확인',energy:'미확인',
    review:{checkedAt:'2026-12-22'},photo:p.url,sources:[{url:p.url}],...p
  }))
];
