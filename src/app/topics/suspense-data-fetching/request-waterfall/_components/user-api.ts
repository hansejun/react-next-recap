// 사용자 정보와 활동 기록을 돌려주는 가짜 API.
// 클릭한 순간부터 요청의 시작과 끝, 화면에 나온 시각을 기록해 화면에 알린다.

export interface Trace {
  user?: { from: number; to?: number };
  activity?: { from: number; to?: number };
  /** 사용자 정보가 화면에 나온 시각 */
  userShown?: number;
  /** 활동 기록이 화면에 나온 시각 */
  shown?: number;
}

const USERS: Record<string, { team: string; activities: string[] }> = {
  하늘: { team: "디자인", activities: ["남산 예약", "9월 점검 공지 확인"] },
  도윤: { team: "개발", activities: ["한강 예약", "남산 예약 취소"] },
  서연: { team: "운영", activities: ["주차장 공사 공지 작성", "한강 예약"] },
};
export const USER_IDS = Object.keys(USERS);

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function createUserApi() {
  let trace: Trace = {};
  let clickedAt = 0;
  const listeners = new Set<() => void>();
  const now = () => Math.round(performance.now() - clickedAt);
  const update = (next: Trace) => {
    trace = { ...trace, ...next };
    listeners.forEach((listener) => listener());
  };

  return {
    /** 클릭한 순간을 0으로 삼는다 */
    startTrace() {
      clickedAt = performance.now();
      trace = {};
      listeners.forEach((listener) => listener());
    },
    markShown(key: "userShown" | "shown") {
      if (trace[key] === undefined) update({ [key]: now() });
    },
    async fetchUser(id: string) {
      const from = now();
      queueMicrotask(() => update({ user: { from } }));
      await wait(700);
      update({ user: { from, to: now() } });
      return { name: id, team: USERS[id].team };
    },
    async fetchActivities(id: string) {
      const from = now();
      queueMicrotask(() => update({ activity: { from } }));
      await wait(600);
      update({ activity: { from, to: now() } });
      return USERS[id].activities;
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getTrace: () => trace,
  };
}

export type UserApi = ReturnType<typeof createUserApi>;
