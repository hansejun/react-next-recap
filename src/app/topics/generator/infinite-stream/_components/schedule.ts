// 수업 날짜 계산 (학습용). 매주 화·목에 수업하고 공휴일은 쉰다.
import { filter, take } from "../../_components/lazy";

export interface Counter {
  created: number;
}

// 날짜는 렌더 결과가 서버·브라우저에서 같도록 고정한다
export const START = "2026-12-16";

const HOLIDAYS = new Set([
  "2026-12-25",
  "2027-01-01",
  "2027-02-16",
  "2027-02-17",
  "2027-02-18",
  "2027-03-01",
  "2027-05-05",
  "2027-05-13",
  "2027-06-03",
  "2027-08-16",
  "2027-09-14",
  "2027-09-15",
  "2027-09-16",
  "2027-10-04",
  "2027-10-09",
  "2027-12-25",
]);

export const toKey = (date: Date) => date.toISOString().slice(0, 10);

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

/** 화·목이고 공휴일이 아니면 수업일 */
export function isClassDay(date: Date) {
  const day = date.getUTCDay();
  return (day === 2 || day === 4) && !HOLIDAYS.has(toKey(date));
}

/* ---------------- 흔한 구현: "넉넉히" 1년치 배열을 만든 뒤 거른다 ---------------- */

const DAYS_AHEAD = 365;

export function nextClassesArray(count: number, counter: Counter) {
  const days: Date[] = [];
  // 몇 일치가 필요한지 모르므로 상한을 정해 두고 미리 다 만든다
  for (let i = 0; i < DAYS_AHEAD; i++) {
    counter.created++;
    days.push(addDays(new Date(START), i));
  }
  return days.filter(isClassDay).slice(0, count);
}

/* ---------------- 제너레이터: 끝없는 날짜 스트림에서 필요한 만큼만 꺼낸다 ---------------- */

/** START부터 하루씩 끝없이. 꺼낼 때마다 하루만 만든다. */
export function* days(counter: Counter): Generator<Date> {
  for (let date = new Date(START); ; date = addDays(date, 1)) {
    counter.created++;
    yield date;
  }
}

export function nextClassesStream(count: number, counter: Counter) {
  // 무한 스트림 → 거르기 → count개에서 멈춤. 멈추는 시점은 소비하는 쪽이 정한다.
  return [...take(filter(days(counter), isClassDay), count)];
}
