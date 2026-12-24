// fetch를 흉내 낸 함수. ?fail이 붙은 주소는 0.6초 뒤 실패한다.

const RESPONSES: Record<string, string[]> = {
  "/api/rooms": ["남산", "한강"],
  "/api/notices": ["9월 정기 점검", "지하 주차장 공사"],
};

export function getJson(url: string, signal: AbortSignal): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      const [path, query] = url.split("?");
      if (query === "fail") reject(new Error("요청이 실패했습니다"));
      else resolve(RESPONSES[path]);
    }, 600);
    signal.addEventListener("abort", () => clearTimeout(timer));
  });
}
