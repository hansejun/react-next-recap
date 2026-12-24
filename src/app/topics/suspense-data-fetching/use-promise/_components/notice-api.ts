// 공지를 돌려주는 가짜 API. 데모마다 하나씩 만들고 요청 횟수를 화면에 알린다.

const NOTICES = ["9월 정기 점검", "지하 주차장 공사", "회의실 예약 시간 변경"];

/** 데모를 켜 둔 채 두어도 요청이 끝없이 쌓이지 않게 하는 상한 */
export const MAX_REQUESTS = 20;

export function createNoticeApi() {
  let requests = 0;
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((listener) => listener());

  return {
    async fetchNotice(index: number): Promise<string> {
      if (requests >= MAX_REQUESTS) return new Promise(() => {}); // 더 요청하지 않고 대기 상태로 둔다
      requests += 1;
      notify();
      await new Promise((resolve) => setTimeout(resolve, 500));
      return NOTICES[index % NOTICES.length];
    },
    reset() {
      requests = 0;
      notify();
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getRequests: () => requests,
  };
}

export type NoticeApi = ReturnType<typeof createNoticeApi>;
