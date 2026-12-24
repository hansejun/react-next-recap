// 예약과 할 일을 서로 다른 시간에 돌려주는 가짜 API

export interface Regions {
  bookings: Promise<string[]>;
  todos: Promise<string[]>;
}

const after = <T,>(ms: number, value: T) => new Promise<T>((resolve) => setTimeout(() => resolve(value), ms));

const FAST = 500;
const SLOW = 1800;

/** 두 요청을 함께 시작한다. slow에 적은 쪽이 늦게 도착한다 */
export function fetchRegions(slow: "bookings" | "todos"): Regions {
  return {
    bookings: after(slow === "bookings" ? SLOW : FAST, ["월 10:00 남산", "화 14:00 한강", "금 11:00 남산"]),
    todos: after(slow === "todos" ? SLOW : FAST, ["점검 공지 쓰기", "회의록 정리"]),
  };
}
