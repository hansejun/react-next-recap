// Context 버전과 스토어 버전이 함께 쓰는 대시보드 상태와 동작 (React와 무관한 순수 함수)

export interface DashboardState {
  count: number;
  userName: string;
  theme: "light" | "dark";
  notices: string[];
}

export const INITIAL_STATE: DashboardState = {
  count: 0,
  userName: "민지",
  theme: "light",
  notices: [],
};

const NAMES = ["민지", "서준", "하은", "도윤"];

/** 상태를 받아 바뀔 필드만 돌려주는 동작들 */
export const ACTIONS = {
  increment: (s: DashboardState): Partial<DashboardState> => ({ count: s.count + 1 }),
  rename: (s: DashboardState): Partial<DashboardState> => ({
    userName: NAMES[(NAMES.indexOf(s.userName) + 1) % NAMES.length],
  }),
  toggleTheme: (s: DashboardState): Partial<DashboardState> => ({
    theme: s.theme === "light" ? "dark" : "light",
  }),
  receiveNotice: (s: DashboardState): Partial<DashboardState> => ({
    notices: [...s.notices, `메시지 #${s.notices.length + 1}`],
  }),
};

/** 웹소켓을 흉내 낸다. React 밖에서 1초마다 handler를 호출하고, 멈추는 함수를 돌려준다. */
export function startFakeSocket(onMessage: () => void) {
  const id = setInterval(onMessage, 1000);
  return () => clearInterval(id);
}
