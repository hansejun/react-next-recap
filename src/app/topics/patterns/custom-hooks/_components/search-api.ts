// 가짜 상품 검색 API. 검색어가 짧을수록 응답이 느려서, 먼저 보낸 요청이 나중에 도착하는 상황을 만든다.

export const PRODUCTS = [
  "coffee grinder",
  "coffee beans",
  "coffee mug",
  "coffee filter",
  "tea kettle",
  "travel mug",
  "gooseneck kettle",
  "cold brew bottle",
  "milk frother",
  "espresso cup",
  "grinder brush",
  "scale",
];

export interface SearchResult {
  items: string[];
}

/** 검색어 길이 1은 약 930ms, 길이가 1 늘 때마다 70ms씩 빨라진다(최소 150ms) */
export function searchProducts(query: string, signal?: AbortSignal): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const abortError = () => new DOMException("검색이 취소됐다", "AbortError");
    if (signal?.aborted) return reject(abortError());

    const timer = setTimeout(
      () => resolve(PRODUCTS.filter((name) => name.includes(query.toLowerCase()))),
      Math.max(150, 1000 - query.length * 70),
    );
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(abortError());
    });
  });
}
