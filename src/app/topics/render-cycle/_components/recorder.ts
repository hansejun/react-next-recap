import type { Lane, TraceEntry } from "./flow-types";

/** requestAnimationFrame 안에서 부른다. 여기서 보낸 메시지는 지금 프레임을 그린 뒤의 태스크에서 도착한다. */
export function afterFrame(callback: (paintedAt: number) => void) {
  const channel = new MessageChannel();
  channel.port1.onmessage = () => {
    channel.port1.close();
    callback(performance.now());
  };
  channel.port2.postMessage(null);
}

/** 다음 프레임이 그려진 직후에 callback을 부른다 */
export function afterPaint(callback: (paintedAt: number) => void) {
  requestAnimationFrame(() => afterFrame(callback));
}

/** 클릭부터 페인트까지 실제로 일어난 일을 순서대로 적는 기록기 */
export function createRecorder() {
  let origin = 0;
  let active = false;
  let entries: TraceEntry[] = [];
  // 지금 실행 중인 태스크에서 이어지고 있는 렌더 구간
  let slice: TraceEntry | null = null;

  return {
    /** clickedAt: event.timeStamp (performance.now()와 같은 기준) */
    start(clickedAt: number) {
      origin = clickedAt;
      entries = [];
      slice = null;
      active = true;
    },
    mark(lane: Lane, label: string) {
      if (!active) return;
      const at = performance.now() - origin;
      entries.push({ lane, label, start: at, end: at });
    },
    /** ms 동안 걸리는 컴포넌트 렌더. 이어지는 렌더는 태스크 단위 조각으로 묶어 적는다. */
    renderFor(label: string, ms: number) {
      const startedAt = performance.now();
      blockFor(ms);
      if (!active) return;
      const end = performance.now() - origin;
      if (slice) {
        slice.end = end;
        return;
      }
      slice = { lane: "react", label, start: startedAt - origin, end };
      entries.push(slice);
      // 마이크로태스크는 지금 태스크가 끝날 때 실행되므로, 다음 렌더는 새 조각으로 기록된다
      queueMicrotask(() => {
        slice = null;
      });
    },
    /** 프레임마다 브라우저가 화면을 그릴 기회를 얻은 시각을 적는다 */
    trackFrames() {
      const tick = () => {
        if (!active) return;
        this.mark("browser", "프레임");
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    },
    stop(): TraceEntry[] {
      active = false;
      return entries;
    },
  };
}

/** ms 동안 메인 스레드를 붙잡는다. 무거운 계산을 흉내 낸다. */
export function blockFor(ms: number) {
  const end = performance.now() + ms;
  while (performance.now() < end) {
    // 아무것도 하지 않고 시간만 쓴다
  }
}
