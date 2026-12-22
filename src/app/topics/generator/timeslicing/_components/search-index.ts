// 상품 5만 개의 검색 인덱스 만들기 (학습용). 이름을 두 글자·세 글자씩 잘라(n-gram) 어떤 상품에 들어 있는지 기록한다.

export const PRODUCT_COUNT = 50_000;

const ORIGINS = ["에티오피아", "콜롬비아", "케냐", "브라질", "과테말라", "코스타리카", "파나마", "르완다"];
const NOTES = ["꽃향", "베리", "초콜릿", "견과", "캐러멜", "시트러스", "와인", "허브"];
const ROASTS = ["약배전", "중배전", "강배전"];

export const PRODUCTS = Array.from({ length: PRODUCT_COUNT }, (_, i) => ({
  id: i,
  name: `${ORIGINS[i % 8]} ${NOTES[(i * 3) % 8]} ${ROASTS[i % 3]} 원두 ${i}호 ${NOTES[(i * 5) % 8]} 블렌드`,
}));

export type SearchIndex = Map<string, number[]>;

function addToIndex(index: SearchIndex, product: { id: number; name: string }) {
  const text = product.name.replace(/\s+/g, "").toLowerCase();
  for (const size of [2, 3]) {
    for (let i = 0; i + size <= text.length; i++) {
      const gram = text.slice(i, i + size);
      const ids = index.get(gram);
      if (ids) {
        if (ids[ids.length - 1] !== product.id) ids.push(product.id);
      } else index.set(gram, [product.id]);
    }
  }
}

/** 상품 하나를 인덱스에 넣을 때마다 멈춘다. 언제 이어서 할지는 실행하는 쪽이 정한다. */
export function* buildIndex(products: typeof PRODUCTS): Generator<void, SearchIndex> {
  const index: SearchIndex = new Map();
  for (const product of products) {
    addToIndex(index, product);
    yield;
  }
  return index;
}

/* ---------------- 실행 방법 1: 한 번에 끝까지 ---------------- */

export function runToEnd<T>(task: Generator<void, T>): T {
  for (;;) {
    const result = task.next();
    if (result.done) return result.value;
  }
}

/* ---------------- 실행 방법 2: 5ms씩 나눠서, 사이사이 브라우저에 양보 ---------------- */

/** 브라우저에 제어권을 돌려준다. 그사이 입력 처리와 화면 그리기가 일어난다. */
function yieldToMain() {
  const scheduler = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
  if (scheduler?.yield) return scheduler.yield();
  return new Promise<void>((resolve) => setTimeout(resolve, 0));
}

export async function runSliced<T>(task: Generator<void, T>, budgetMs = 5, signal?: AbortSignal): Promise<T> {
  for (;;) {
    const deadline = performance.now() + budgetMs;
    // 시간 예산 안에서만 진행한다
    while (performance.now() < deadline) {
      const result = task.next();
      if (result.done) return result.value;
    }
    await yieldToMain();
    // 중간에 취소되면 제너레이터를 닫는다 (finally가 있다면 실행된다)
    if (signal?.aborted) {
      task.return(undefined as T);
      throw signal.reason;
    }
  }
}

export function search(index: SearchIndex, query: string) {
  const text = query.replace(/\s+/g, "").toLowerCase();
  if (text.length < 2) return 0;
  let ids: number[] | null = null;
  for (let i = 0; i < text.length - 1; i++) {
    const found = new Set(index.get(text.slice(i, i + 2)) ?? []);
    ids = ids === null ? [...found] : ids.filter((id) => found.has(id));
    if (ids.length === 0) break;
  }
  return ids?.length ?? 0;
}
