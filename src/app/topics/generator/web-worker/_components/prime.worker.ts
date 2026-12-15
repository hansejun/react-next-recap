// 소수 세기 워커. 메인 스레드와 별개의 스레드에서 실행된다.
import { countPrimes, type Progress } from "./prime-count";

export type WorkerRequest = { mode: "once" | "stream"; limit: number };
export type WorkerMessage = { type: "progress"; progress: Progress } | { type: "done"; progress: Progress };

// 워커 안의 self는 Window가 아니다. (tsconfig에 webworker 타입이 없어 postMessage 모양만 맞춰 쓴다)
const scope = self as unknown as { postMessage: (message: WorkerMessage) => void };

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const { mode, limit } = event.data;
  let last: Progress = { checked: 0, primes: 0, limit };

  for (const progress of countPrimes(limit)) {
    last = progress;
    // stream: 제너레이터가 멈출 때마다 중간 결과를 바로 보낸다
    if (mode === "stream") scope.postMessage({ type: "progress", progress });
  }
  // once: 다 끝난 뒤 한 번만 보낸다
  scope.postMessage({ type: "done", progress: last });
};
