// 데모가 기록하고 실시간 지표 패널이 읽는 카운터, 그리고 서버 상황 재현 스위치.
// 한 페이지에 데모가 하나뿐이므로 모듈 단위 객체 하나로 충분하다. (렌더 중이 아니라 effect·이벤트 핸들러에서만 변경한다)

export const feedStats = {
  /** API 요청 수 */
  requests: 0,
  /** 스크롤 핸들러 또는 IntersectionObserver 콜백 실행 횟수 */
  triggerCalls: 0,
  /** PostCard 렌더 횟수 (누적) */
  cardRenders: 0,
  /** 불러온 게시물 수 */
  loaded: 0,
  /** 같은 id가 두 번 들어온 게시물 수 */
  duplicates: 0,
};

export const simulation = {
  /** 스크롤하는 사이 새로 등록된 글 수 */
  newPosts: 0,
  /** true면 모든 요청이 실패한다 */
  fail: false,
};

export function resetFeedStats() {
  feedStats.requests = 0;
  feedStats.triggerCalls = 0;
  feedStats.cardRenders = 0;
  feedStats.loaded = 0;
  feedStats.duplicates = 0;
  simulation.newPosts = 0;
  simulation.fail = false;
  lastAction.current = "none";
}

/** 목록이 바뀔 때마다 불러온 수와 중복 수를 기록한다 */
export function recordPosts(ids: string[]) {
  feedStats.loaded = ids.length;
  feedStats.duplicates = ids.length - new Set(ids).size;
}

/** 독자가 마지막으로 한 조작. 결과 문장이 무엇을 보여줄지 정하는 데만 쓰고, 지표 계산에는 관여하지 않는다. */
export const lastAction: { current: "none" | "scroll" | "add" | "failOn" | "failOff" } = { current: "none" };
