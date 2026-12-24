// 데모의 요청 횟수를 세는 작은 스토어. 첫 조작 전의 요청(마운트)은 세지 않는다.

export function createRequestLog() {
  const listeners = new Set<() => void>();
  let started = false;
  let count = 0;
  const notify = () => listeners.forEach((listener) => listener());

  return {
    start() {
      started = true;
    },
    reset() {
      started = false;
      count = 0;
      notify();
    },
    record() {
      if (!started) return;
      count += 1;
      notify();
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot: () => count,
  };
}

export type RequestLog = ReturnType<typeof createRequestLog>;
