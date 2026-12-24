export interface Commit {
  name: string;
  stock: number;
  /** 커밋한 순간 스토어에 있던 그 상품의 재고 */
  expected: number;
}

/** 카드가 커밋한 값을 React 밖에 모은다. 카드는 이 기록을 구독하지 않는다. */
export function createCommitLog() {
  let commits: Commit[] = [];
  let recording = false;
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((listener) => listener());

  return {
    /** 조작 직전에 부른다. 이전 기록을 지우고 새로 모은다 */
    start() {
      commits = [];
      recording = true;
      notify();
    },
    record(commit: Commit) {
      if (!recording) return;
      commits = [...commits, commit];
      // 커밋 도중에 화면을 갱신하면 측정 대상의 effect 실행 시점이 달라지므로 한 박자 뒤에 알린다
      setTimeout(notify);
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot: () => commits,
  };
}

export type CommitLog = ReturnType<typeof createCommitLog>;
