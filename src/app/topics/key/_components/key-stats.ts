// key 데모가 기록하고 결과 문장이 읽는 카운터 (렌더 중이 아니라 effect·이벤트 핸들러·콜백에서만 변경한다)

export interface ListCounters {
  /** Row 컴포넌트 함수가 실행된 횟수 */
  rowRenders: number;
  /** Row가 새로 마운트된 횟수 */
  mounts: number;
}

const zero = (): ListCounters => ({ rowRenders: 0, mounts: 0 });

/** 누적 카운터 */
export const listStats = zero();
/** 마지막 조작을 시작한 시점의 누적값. 결과 문장은 (누적 - 기준)을 쓴다. */
let baseline = zero();

/** 조작(추가·삭제·뒤집기) 직전에 호출해 "이번 조작으로 생긴 변화"만 보이게 한다 */
export function markOperation() {
  baseline = { ...listStats };
}

export function sinceLastOperation(): ListCounters {
  return {
    rowRenders: listStats.rowRenders - baseline.rowRenders,
    mounts: listStats.mounts - baseline.mounts,
  };
}
