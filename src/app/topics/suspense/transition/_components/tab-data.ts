// 탭 데모의 데이터 (학습용). 서버 대신 지연 시간을 둔 Promise로 흉내 낸다.

export const TAB_DELAY_MS = 700;

export type TabId = "beans" | "tools" | "reviews";

export interface TabContent {
  title: string;
  items: string[];
}

const CONTENT: Record<TabId, TabContent> = {
  beans: {
    title: "원두",
    items: ["예가체프 G1 · 꽃향, 산미", "콜롬비아 수프리모 · 견과, 단맛", "케냐 AA · 베리, 산미", "브라질 세하도 · 초콜릿, 고소함", "과테말라 안티구아 · 스모키"],
  },
  tools: {
    title: "도구",
    items: ["핸드밀 · 세라믹 날", "드리퍼 · 원뿔형 1~2인용", "드립 포트 · 600ml", "서버 · 내열 유리", "저울 · 0.1g 단위 타이머 내장"],
  },
  reviews: {
    title: "리뷰",
    items: ["★★★★★ 산미가 깔끔해요", "★★★★☆ 배송이 빨라요", "★★★★★ 두 번째 구매입니다", "★★★☆☆ 분쇄가 조금 굵어요", "★★★★★ 선물용으로 좋아요"],
  },
};

/** 이미 이행된 Promise. use()는 status를 보고 기다리지 않고 바로 읽는다. */
function fulfilled(value: TabContent): Promise<TabContent> {
  return Object.assign(Promise.resolve(value), { status: "fulfilled", value });
}

const cache = new Map<string, Promise<TabContent>>();

/** 탭 내용 조회. 같은 (탭, 회차)는 같은 Promise를 돌려준다. 첫 탭은 처음부터 준비되어 있다. */
export function fetchTab(tab: TabId, round: number): Promise<TabContent> {
  const key = `${tab}:${round}`;
  let promise = cache.get(key);
  if (!promise) {
    if (tab === "beans") {
      promise = fulfilled(CONTENT[tab]);
    } else {
      const loading = new Promise<TabContent>((resolve) => setTimeout(() => resolve(CONTENT[tab]), TAB_DELAY_MS));
      loading.then((value) => Object.assign(loading, { status: "fulfilled", value }));
      promise = loading;
    }
    cache.set(key, promise);
  }
  return promise;
}

export const TABS: { id: TabId; label: string }[] = [
  { id: "beans", label: "원두" },
  { id: "tools", label: "도구" },
  { id: "reviews", label: "리뷰" },
];
