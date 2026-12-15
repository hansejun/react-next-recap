// 로그 이벤트를 만들어(생산자) 서버로 보내는(소비자) 예제 (학습용).
// 생산자는 5ms마다 이벤트를 만들 수 있고, 소비자는 한 건 보내는 데 20ms가 걸린다. 생산이 소비보다 4배 빠르다.

export const PRODUCE_EVERY_MS = 5;
export const SEND_MS = 20;

export interface LogEvent {
  id: number;
  createdAt: number;
}

export interface Stats {
  produced: number;
  consumed: number;
  /** 만들어졌지만 아직 보내기 시작하지 않은 이벤트 수 */
  queue: number;
  maxQueue: number;
  /** 마지막으로 보낸 이벤트가 기다린 시간 */
  latency: number;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** 서버로 한 건 보낸다 (20ms) */
async function send(event: LogEvent, stats: Stats) {
  stats.latency = performance.now() - event.createdAt;
  await sleep(SEND_MS);
  stats.consumed++;
}

export const emptyStats = (): Stats => ({ produced: 0, consumed: 0, queue: 0, maxQueue: 0, latency: 0 });

/* ---------------- push: 생산자가 자기 속도로 밀어 넣는다 ---------------- */

export function runPush(stats: Stats) {
  const queue: LogEvent[] = [];
  let running = true;

  // 생산자는 소비자가 얼마나 밀려 있는지 모른다
  const timer = setInterval(() => {
    queue.push({ id: ++stats.produced, createdAt: performance.now() });
    stats.queue = queue.length;
    stats.maxQueue = Math.max(stats.maxQueue, queue.length);
  }, PRODUCE_EVERY_MS);

  (async () => {
    while (running) {
      const event = queue.shift();
      stats.queue = queue.length;
      if (event) await send(event, stats);
      else await sleep(1);
    }
  })();

  return () => {
    running = false;
    clearInterval(timer);
  };
}

/* ---------------- pull: 소비자가 준비됐을 때만 다음을 요청한다 ---------------- */

/** 다음 값을 요청받아야(next) 이벤트를 하나 만든다. 요청이 없으면 yield에서 멈춰 있다. */
async function* logEvents(stats: Stats): AsyncGenerator<LogEvent> {
  for (;;) {
    await sleep(PRODUCE_EVERY_MS);
    yield { id: ++stats.produced, createdAt: performance.now() };
  }
}

export function runPull(stats: Stats) {
  let running = true;

  (async () => {
    // 소비자가 한 건을 다 보낸 뒤에야 다음 이벤트를 요청한다 → 생산이 소비 속도에 맞춰진다
    for await (const event of logEvents(stats)) {
      if (!running) break;
      await send(event, stats);
    }
  })();

  return () => {
    running = false;
  };
}
