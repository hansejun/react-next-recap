// 세 가지 데모가 함께 쓰는 작은 스토어와 지표 카운터

/** 변형별 카운터. 렌더·구독 시점(effect, 이벤트 핸들러)과 렌더 중 카운트에서만 변경한다 */
export const counters = {
  renders: { bad: 0, good: 0 },
  subscribes: { bad: 0, good: 0 },
};

/** 렌더 횟수를 센다 (렌더 중 호출되는 측정 전용 코드) */
export function countRender(variant: "bad" | "good") {
  counters.renders[variant] += 1;
}

/** 함정 1 데모의 안전장치: 이 횟수를 넘겨 렌더되면 에러를 던져 에러 경계가 무한 루프를 끊는다 */
export const RENDER_LIMIT = 200;

export function createCountStore() {
  let state = { count: 0 };
  const listeners = new Set<() => void>();
  return {
    getState: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    // 불변 업데이트: 바뀔 때만 새 객체를 만든다
    increment() {
      state = { count: state.count + 1 };
      listeners.forEach((listener) => listener());
    },
  };
}

/** 마지막 입력과 출력을 기억한다. 입력 참조가 같으면 같은 출력 참조를 돌려준다 */
export function memoLast<I, O>(getInput: () => I, compute: (input: I) => O) {
  let hasCache = false;
  let lastInput: I;
  let lastOutput: O;
  return () => {
    const input = getInput();
    if (!hasCache || input !== lastInput) {
      lastInput = input;
      lastOutput = compute(input);
      hasCache = true;
    }
    return lastOutput;
  };
}

/** 목록 스토어. mutate=true면 같은 배열에 push하고, false면 새 배열로 교체한다 */
export function createListStore(mutate: boolean) {
  let items: number[] = [];
  const listeners = new Set<() => void>();
  return {
    getSnapshot: () => items,
    getServerSnapshot: () => items,
    getLength: () => items.length,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    add() {
      const next = items.length + 1;
      if (mutate) {
        items.push(next); // 같은 참조를 유지한 채 내부만 바꾼다
      } else {
        items = [...items, next]; // 새 배열로 교체한다
      }
      listeners.forEach((listener) => listener());
    },
  };
}

/** 구독 횟수 데모용 스토어 */
export function createTickStore() {
  let value = 0;
  const listeners = new Set<() => void>();
  return {
    getSnapshot: () => value,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    bump() {
      value += 1;
      listeners.forEach((listener) => listener());
    },
  };
}
