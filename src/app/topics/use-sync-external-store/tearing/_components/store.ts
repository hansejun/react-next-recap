// 이 글의 데모가 함께 쓰는 외부 스토어. React 바깥에 있는 가변 값이다.

let value = 0;
const listeners = new Set<() => void>();

export const counterStore = {
  /** 렌더 중에 직접 읽으면 tearing이 생기는 가변 값 */
  get value() {
    return value;
  },
  increment() {
    value += 1;
    listeners.forEach((listener) => listener());
  },
  // useSyncExternalStore에 넘기는 두 함수. 모듈 변수라 참조가 항상 같다.
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot() {
    return value;
  },
};

/** 렌더가 느린 컴포넌트를 흉내 낸다. 지정한 시간 동안 메인 스레드를 점유한다. */
export function slowDown(ms: number) {
  const end = performance.now() + ms;
  while (performance.now() < end) {
    // 의도적인 busy-wait
  }
}
