import {liveAppliance} from './live-prices.mjs';
import {options} from './brand-options.mjs';
export const checked = '2026-12-22';
const original = [
  {
    "slug": "air",
    "name": "공기청정기",
    "question": "사용할 방의 면적부터 확인하세요",
    "tip": "집 전체가 아니라 문을 닫고 사용할 방을 기준으로 보세요. 두 방의 면적을 더해 한 대를 고르면 공기가 오가는 경로를 놓치기 쉬워요. 같은 면적을 지원하면 취침 모드 소음과 필터 한 세트 가격을 비교하세요.",
    "care": "필터 세트·전기료",
    "models": [
      {
        "id": "AC-11L10FEW(S)",
        "title": "브릭2 11평형",
        "spec": "11평형 · 에너지 1등급",
        "area": 11,
        "buy": 329000,
        "monthly": 20900,
        "term": 60,
        "brand": "쿠쿠",
        "photo": "https://www.cuckoo.co.kr/rental/productView?idx=1453",
        "purchase": "https://www.cuckoo.co.kr/searchWord?searchWord=%EA%B3%B5%EA%B8%B0%EC%B2%AD%EC%A0%95%EA%B8%B0"
      },
      {
        "id": "AC-14L10FEW(S)",
        "title": "브릭2 14평형",
        "spec": "14평형 · 에너지 2등급",
        "area": 14,
        "buy": 579000,
        "monthly": 21900,
        "term": 60,
        "brand": "쿠쿠",
        "photo": "https://www.cuckoo.co.kr/rental/productView?idx=860",
        "purchase": "https://www.cuckoo.co.kr/searchWord?searchWord=%EA%B3%B5%EA%B8%B0%EC%B2%AD%EC%A0%95%EA%B8%B0"
      },
      {
        "id": "AC-40AB10FNW(S)",
        "title": "대용량 40평형",
        "spec": "40평형 · 광역 청정",
        "area": 40,
        "buy": 1790000,
        "monthly": 43900,
        "term": 72,
        "brand": "쿠쿠",
        "photo": "https://www.cuckoo.co.kr/rental/productView?idx=461",
        "purchase": "https://www.cuckoo.co.kr/searchWord?searchWord=%EA%B3%B5%EA%B8%B0%EC%B2%AD%EC%A0%95%EA%B8%B0"
      }
    ]
  },
  {
    "slug": "bidet",
    "name": "비데",
    "question": "살균하는 부위가 어디인가요?",
    "tip": "노즐 세척과 변좌·유로 살균은 범위가 달라요. 변기 고정 구멍과 물탱크 사이를 재고 리모컨을 붙일 곳도 정하세요. 욕실 물청소가 잦다면 본체와 리모컨 각각의 방수 등급을 확인하세요.",
    "care": "정수 필터·전기료",
    "models": [
      {
        "id": "CBT-IS1031RW",
        "title": "노즐 자동살균",
        "spec": "전기분해 · 리모컨",
        "area": 0,
        "buy": 329000,
        "monthly": 24900,
        "term": 60,
        "brand": "쿠쿠",
        "photo": "https://www.cuckoo.co.kr/rental/productView?idx=187",
        "purchase": "https://www.cuckoo.co.kr/searchWord?searchWord=%EB%B9%84%EB%8D%B0"
      },
      {
        "id": "CBT-QSFA1410RW(S)",
        "title": "트리플케어8 스팀",
        "spec": "스팀 방식",
        "area": 0,
        "buy": 990000,
        "monthly": 28400,
        "term": 72,
        "brand": "쿠쿠",
        "photo": "https://www.cuckoo.co.kr/rental/productView?idx=1477",
        "purchase": "https://www.cuckoo.co.kr/searchWord?searchWord=%EB%B9%84%EB%8D%B0"
      },
      {
        "id": "CBT-QS1041RW(S)",
        "title": "트리플케어8 리모컨",
        "spec": "리모컨 조작",
        "area": 0,
        "buy": 549000,
        "monthly": 27900,
        "term": 60,
        "brand": "쿠쿠",
        "photo": "https://www.cuckoo.co.kr/rental/productView?idx=449",
        "purchase": "https://www.cuckoo.co.kr/searchWord?searchWord=%EB%B9%84%EB%8D%B0"
      }
    ]
  },
  {
    "slug": "robot",
    "name": "로봇청소기",
    "question": "급배수 공사가 가능한 집인가요?",
    "tip": "싱크대 근처에 급수와 배수 경로가 없거나 이사를 앞뒀다면 물통형부터 보세요. 급배수형과 가격 차이를 비교할 때는 이전 설치비도 넣으세요. 모터 진공도만으로 바닥 청소 성능을 단정할 수는 없어요.",
    "care": "먼지봉투·걸레·브러시",
    "models": [
      {
        "id": "B94AHB",
        "title": "로보킹 94",
        "spec": "프리스탠딩 · 최대 10,000Pa",
        "area": 0,
        "buy": 1970000,
        "monthly": 39900,
        "term": 72,
        "brand": "LG전자",
        "photo": "https://www.lge.co.kr/product/care-solutions/vacuum-cleaners/b94ahb-1",
        "purchase": "https://www.lge.co.kr/product/vacuum-cleaners/b94ahb-1"
      },
      {
        "id": "B95AWBH",
        "title": "로보킹 95",
        "spec": "프리스탠딩 · 최대 10,000Pa",
        "area": 0,
        "buy": 1990000,
        "monthly": 49900,
        "term": 72,
        "brand": "LG전자",
        "photo": "https://www.lge.co.kr/product/care-solutions/vacuum-cleaners/b95awbh-1",
        "purchase": "https://www.lge.co.kr/product/vacuum-cleaners/b95awbh-1"
      },
      {
        "id": "B95AWBTH",
        "title": "로보킹 95 급배수",
        "spec": "자동 급배수 · 흡입과 물걸레",
        "area": 0,
        "buy": 2190000,
        "monthly": 53900,
        "term": 72,
        "brand": "LG전자",
        "photo": "https://www.lge.co.kr/product/care-solutions/vacuum-cleaners/b95awbth-1",
        "purchase": "https://www.lge.co.kr/product/vacuum-cleaners/b95awbth-1"
      }
    ]
  },
  {
    "slug": "food",
    "name": "음식물처리기",
    "question": "한 번에 얼마나 처리하나요?",
    "tip": "2L와 3L 큐브는 저녁 한 끼 이후 남는 양으로 고르세요. 미생물형 12.5L는 내부 용량이라 한 번에 넣을 수 있는 무게가 아니에요. 하루 허용 투입량과 관리할 수 있는 재료를 따로 확인하세요.",
    "care": "탈취 필터·미생물제·전기료",
    "models": [
      {
        "id": "CFD-FFF201DCGW",
        "title": "에코웨일 큐브 2L",
        "spec": "2L · 눌음 방지",
        "area": 0,
        "buy": 749000,
        "monthly": 28900,
        "term": 60,
        "brand": "쿠쿠",
        "photo": "https://www.cuckoo.co.kr/rental/productView?idx=1565",
        "purchase": "https://www.cuckoo.co.kr/searchWord?searchWord=%EC%9D%8C%EC%8B%9D%EB%AC%BC%EC%B2%98%EB%A6%AC%EA%B8%B0"
      },
      {
        "id": "CFD-FFF301DCGW",
        "title": "에코웨일 큐브 3L",
        "spec": "3L · 눌음 방지",
        "area": 0,
        "buy": 789000,
        "monthly": 30900,
        "term": 60,
        "brand": "쿠쿠",
        "photo": "https://www.cuckoo.co.kr/rental/productView?idx=1567",
        "purchase": "https://www.cuckoo.co.kr/searchWord?searchWord=%EC%9D%8C%EC%8B%9D%EB%AC%BC%EC%B2%98%EB%A6%AC%EA%B8%B0"
      },
      {
        "id": "CFD-C151MODG",
        "title": "에코웨일 미생물",
        "spec": "12.5L · 발효 소멸식",
        "area": 0,
        "buy": 999000,
        "monthly": 36900,
        "term": 48,
        "brand": "쿠쿠",
        "photo": "https://www.cuckoo.co.kr/rental/productView?idx=386",
        "purchase": "https://www.cuckoo.co.kr/searchWord?searchWord=%EC%9D%8C%EC%8B%9D%EB%AC%BC%EC%B2%98%EB%A6%AC%EA%B8%B0"
      }
    ]
  },
  {
    "slug": "mattress",
    "name": "매트리스",
    "question": "같은 퀸 사이즈라면 무엇이 다를까요?",
    "tip": "세탁을 자주 한다면 분리형 커버를, 누웠을 때의 지지감이 중요하면 경도를 먼저 보세요. 방문 청소와 토퍼 교체는 다른 서비스예요. 84개월 약정은 6년을 써도 12개월이 남아요.",
    "care": "방문 청소·커버·토퍼",
    "models": [
      {
        "id": "CRM-J01STMHQ",
        "title": "레스티노 분리형",
        "spec": "퀸 · 커버 분리 · 12개월 방문",
        "area": 0,
        "buy": 1390000,
        "monthly": 27900,
        "term": 84,
        "brand": "쿠쿠",
        "photo": "https://www.cuckoo.co.kr/rental/productView?idx=1457",
        "purchase": "https://www.cuckoo.co.kr/searchWord?searchWord=%EB%A7%A4%ED%8A%B8%EB%A6%AC%EC%8A%A4"
      },
      {
        "id": "CRM-C01SEHQ",
        "title": "레스티노 하드",
        "spec": "퀸 · 하드 · 4개월 방문",
        "area": 0,
        "buy": 1650000,
        "monthly": 35900,
        "term": 72,
        "brand": "쿠쿠",
        "photo": "https://www.cuckoo.co.kr/rental/productView?idx=1529",
        "purchase": "https://www.cuckoo.co.kr/searchWord?searchWord=%EB%A7%A4%ED%8A%B8%EB%A6%AC%EC%8A%A4"
      },
      {
        "id": "CRM-D01HEMQ",
        "title": "레스티노 미디엄",
        "spec": "퀸 · 미디엄 · 4개월 방문",
        "area": 0,
        "buy": 2150000,
        "monthly": 44900,
        "term": 72,
        "brand": "쿠쿠",
        "photo": "https://www.cuckoo.co.kr/rental/productView?idx=583",
        "purchase": "https://www.cuckoo.co.kr/searchWord?searchWord=%EB%A7%A4%ED%8A%B8%EB%A6%AC%EC%8A%A4"
      }
    ]
  },
  {
    "slug": "chair",
    "name": "안마의자",
    "question": "등받이를 눕혀도 통로가 남나요?",
    "tip": "세워 둔 길이 대신 완전히 펼친 길이로 바닥에 표시하세요. 문 폭과 엘리베이터도 확인해야 해요. 등받이와 다리 부분이 몸에 닿는 위치는 시연으로 확인하고, 가죽 교체와 이전 설치는 별도 견적을 받으세요.",
    "care": "외피 교체·출장 수리",
    "models": [
      {
        "id": "CMS-K310WB",
        "title": "레스티노 리클라이너",
        "spec": "3D 마사지 · 슬라이딩",
        "area": 0,
        "buy": 1990000,
        "monthly": 40900,
        "term": 72,
        "brand": "쿠쿠",
        "photo": "https://www.cuckoo.co.kr/rental/productView?idx=1441",
        "purchase": "https://www.cuckoo.co.kr/searchWord?searchWord=%EC%95%88%EB%A7%88%EC%9D%98%EC%9E%90"
      },
      {
        "id": "CMS-J310BR",
        "title": "레스티노 가구형",
        "spec": "브라운 · 가구형",
        "area": 0,
        "buy": 2490000,
        "monthly": 48900,
        "term": 72,
        "brand": "쿠쿠",
        "photo": "https://www.cuckoo.co.kr/rental/productView?idx=504",
        "purchase": "https://www.cuckoo.co.kr/searchWord?searchWord=%EC%95%88%EB%A7%88%EC%9D%98%EC%9E%90"
      },
      {
        "id": "CMS-L310GG",
        "title": "레스티노 전신형",
        "spec": "그레이지 · 전신 마사지",
        "area": 0,
        "buy": 2990000,
        "monthly": 55900,
        "term": 72,
        "brand": "쿠쿠",
        "photo": "https://www.cuckoo.co.kr/rental/productView?idx=1440",
        "purchase": "https://www.cuckoo.co.kr/searchWord?searchWord=%EC%95%88%EB%A7%88%EC%9D%98%EC%9E%90"
      }
    ]
  },
  {
    "slug": "styler",
    "name": "의류관리기",
    "question": "바지를 따로 관리하나요?",
    "tip": "재킷 위주라면 5벌형부터, 바지의 주름선까지 관리한다면 전용 바지관리기가 있는 모델을 보세요. 두꺼운 코트를 걸 때는 옷 사이 간격과 문을 열 공간도 중요해요. 탈취 코스와 건조 코스의 전력은 따로 비교하세요.",
    "care": "필터·시트·전기료",
    "models": [
      {
        "id": "SC5MRR42S",
        "title": "스타일러 42",
        "spec": "5벌 · 클레이 브라운",
        "area": 0,
        "buy": 1590000,
        "monthly": 32900,
        "term": 72,
        "brand": "LG전자",
        "photo": "https://www.lge.co.kr/product/care-solutions/lg-styler/sc5mrr42s",
        "purchase": "https://www.lge.co.kr/product/lg-styler/sc5mrr42s"
      },
      {
        "id": "SC5MBR60S",
        "title": "스타일러 60",
        "spec": "5벌 + 바지 1벌 · 샌드 베이지",
        "area": 0,
        "buy": 2240000,
        "monthly": 46900,
        "term": 72,
        "brand": "LG전자",
        "photo": "https://www.lge.co.kr/product/care-solutions/lg-styler/sc5mbr60s",
        "purchase": "https://www.lge.co.kr/product/lg-styler/sc5mbr60s"
      },
      {
        "id": "SC5MRR62S",
        "title": "스타일러 62",
        "spec": "5벌 + 바지 1벌 · 클레이 브라운",
        "area": 0,
        "buy": 2040000,
        "monthly": 39900,
        "term": 72,
        "brand": "LG전자",
        "photo": "https://www.lge.co.kr/product/care-solutions/lg-styler/sc5mrr62s",
        "purchase": "https://www.lge.co.kr/product/lg-styler/sc5mrr62s"
      }
    ]
  },
  {
    "slug": "dish",
    "name": "식기세척기",
    "question": "우리 집 냄비와 식판도 들어갈까요?",
    "tip": "인용 수가 같아도 선반 조절 범위에 따라 큰 냄비를 넣으면 남는 자리가 달라져요. 가장 큰 그릇의 지름을 재고, 설치 전에는 걸레받이와 장 리폼 비용을 확인하세요. 물과 전기는 동일한 코스 기준으로 비교하세요.",
    "care": "세제·린스·수도·전기료",
    "models": [
      {
        "id": "CDW-BS1410BDGE",
        "title": "스팀샷 1410",
        "spec": "다크 그레이 · 스팀",
        "area": 0,
        "buy": 1590000,
        "monthly": 36900,
        "term": 72,
        "brand": "쿠쿠",
        "photo": "https://www.cuckoo.co.kr/rental/productView?idx=723",
        "purchase": "https://www.cuckoo.co.kr/searchWord?searchWord=%EC%8B%9D%EA%B8%B0%EC%84%B8%EC%B2%99%EA%B8%B0"
      },
      {
        "id": "CDW-BSST14BGI",
        "title": "스팀샷 ST",
        "spec": "스팀샷 · 도어 재질 확인 필요",
        "area": 0,
        "buy": 1590000,
        "monthly": 36900,
        "term": 72,
        "brand": "쿠쿠",
        "photo": "https://www.cuckoo.co.kr/rental/productView?idx=1502",
        "purchase": "https://www.cuckoo.co.kr/searchWord?searchWord=%EC%8B%9D%EA%B8%B0%EC%84%B8%EC%B2%99%EA%B8%B0"
      },
      {
        "id": "CDW-BSGL14BGI",
        "title": "스팀샷 GL",
        "spec": "글라스 도어 · 표준 75분",
        "area": 0,
        "buy": 1890000,
        "monthly": 43900,
        "term": 72,
        "brand": "쿠쿠",
        "photo": "https://www.cuckoo.co.kr/rental/productView?idx=736",
        "purchase": "https://www.cuckoo.co.kr/searchWord?searchWord=%EC%8B%9D%EA%B8%B0%EC%84%B8%EC%B2%99%EA%B8%B0"
      }
    ]
  }
];

import range from './range-models.mjs';
import more from './more-brands.mjs';
export const baseCategories = original.map(c=>{
  const base = c.models.map((m,drawing)=>({...m,drawing,verified:'2026-12-21'}));
  const added = options[c.slug].map((m,drawing)=>({...m,drawing,verified:checked,alternative:true}));
  const extra = [...more[c.slug]??[],...range[c.slug]??[]].map(m=>({...m,verified:checked}));
  return {...c, models:[base[0],added[0],...extra,base[1],added[1],base[2]]};
});
export const categories = baseCategories.map(c=>({...c,models:c.models.map(liveAppliance)}));
