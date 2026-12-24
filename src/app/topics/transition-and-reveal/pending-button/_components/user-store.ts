// 사용자 정보를 1초 뒤에 돌려주는 가짜 API와, 마지막 전환에 걸린 시간을 알리는 기록

const USERS: Record<string, { team: string; note: string }> = {
  하늘: { team: "디자인", note: "예약 화면을 맡고 있습니다" },
  도윤: { team: "개발", note: "알림 기능을 만들고 있습니다" },
  서연: { team: "운영", note: "회의실을 관리합니다" },
};
export const USER_IDS = Object.keys(USERS);

export interface User {
  name: string;
  team: string;
  note: string;
}

export function fetchUser(name: string): Promise<User> {
  return new Promise((resolve) => setTimeout(() => resolve({ name, ...USERS[name] }), 1000));
}

export function createSwitchLog() {
  let clickedAt = 0;
  let last: { name: string; ms: number } | null = null;
  const listeners = new Set<() => void>();
  return {
    start() {
      clickedAt = performance.now();
    },
    shown(name: string) {
      if (!clickedAt) return;
      last = { name, ms: Math.round((performance.now() - clickedAt) / 100) / 10 };
      clickedAt = 0;
      listeners.forEach((listener) => listener());
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getLast: () => last,
  };
}

export type SwitchLog = ReturnType<typeof createSwitchLog>;
