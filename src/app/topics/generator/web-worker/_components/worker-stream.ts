// 워커의 메시지를 비동기 제너레이터로 바꾼다. 받는 쪽은 for await...of로 결과를 하나씩 꺼내 쓴다.
import type { Progress } from "./prime-count";
import type { WorkerMessage } from "./prime.worker";

export function createPrimeWorker() {
  return new Worker(new URL("./prime.worker.ts", import.meta.url));
}

export async function* streamPrimeCount(limit: number): AsyncGenerator<Progress> {
  const worker = createPrimeWorker();
  // 메시지는 아무 때나 도착하므로, 꺼내 갈 때까지 대기열에 넣어 둔다
  const queue: WorkerMessage[] = [];
  let wake: (() => void) | null = null;
  worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
    queue.push(event.data);
    wake?.();
  };
  worker.postMessage({ mode: "stream", limit });

  try {
    for (;;) {
      if (queue.length === 0) await new Promise<void>((resolve) => (wake = resolve));
      const message = queue.shift()!;
      if (message.type === "done") return;
      yield message.progress;
    }
  } finally {
    // 다 받았을 때도, 받는 쪽이 for await 루프를 break했을 때도 여기로 온다 → 워커를 정리한다
    worker.terminate();
  }
}
