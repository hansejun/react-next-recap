// 첫 요청만 실패하는 코드 로더. 데모마다 하나씩 만들고 요청 횟수를 화면에 알린다.

export function createReportLoader() {
  let requests = 0;
  const listeners = new Set<() => void>();

  return {
    async load() {
      requests += 1;
      const isFirst = requests === 1;
      listeners.forEach((listener) => listener());
      await new Promise((resolve) => setTimeout(resolve, 500));
      if (isFirst) throw new Error("통계 코드를 받지 못했습니다");
      return import("./report-panel");
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getRequests: () => requests,
  };
}

export type ReportLoader = ReturnType<typeof createReportLoader>;
