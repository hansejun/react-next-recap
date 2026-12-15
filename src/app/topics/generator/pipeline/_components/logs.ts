// 로그 처리 예제 (학습용). 서버 로그 10만 줄에서 "첫 에러 10개"의 메시지를 정리해 보여 준다.
import { filterStep, mapStep, pipe, takeStep } from "../../_components/lazy";

export const LOG_COUNT = 100_000;
export const WANTED = 10;

export interface LogEntry {
  time: string;
  level: "INFO" | "WARN" | "ERROR";
  message: string;
}

export interface Counter {
  parse: number;
  normalize: number;
  /** 만들어졌다가 버려진 배열 수 */
  arrays: number;
  /** 그 배열들이 담은 항목 수의 합 */
  arrayItems: number;
}

/** 고정된 규칙으로 만든 로그 10만 줄 (50줄에 1줄꼴로 ERROR) */
export const LOGS: string[] = Array.from({ length: LOG_COUNT }, (_, i) => {
  const level = i % 50 === 37 ? "ERROR" : i % 7 === 3 ? "WARN" : "INFO";
  const second = String(i % 60).padStart(2, "0");
  return `2026-12-16T10:${String(Math.floor(i / 60) % 60).padStart(2, "0")}:${second}Z ${level}   order=${1000 + i}  ${
    level === "ERROR" ? "  Payment   TIMEOUT after 3000ms  " : "ok"
  }`;
});

/** 로그 한 줄을 객체로 바꾼다 */
function parse(line: string, counter: Counter): LogEntry {
  counter.parse++;
  const [time, level, ...rest] = line.split(/\s+/);
  return { time, level: level as LogEntry["level"], message: rest.join(" ") };
}

const isError = (entry: LogEntry) => entry.level === "ERROR";

/** 에러 메시지를 보기 좋게 정리한다 */
function normalize(entry: LogEntry, counter: Counter) {
  counter.normalize++;
  return `${entry.time.slice(11, 19)} ${entry.message.replace(/\s+/g, " ").toLowerCase()}`;
}

/* ---------------- 흔한 구현: 배열 메서드 체이닝 ---------------- */

export function firstErrorsArray(logs: string[], counter: Counter) {
  // 각 단계가 앞 단계를 끝까지 처리한 새 배열을 만든다
  const parsed = logs.map((line) => parse(line, counter));
  const errors = parsed.filter(isError);
  const messages = errors.map((entry) => normalize(entry, counter));
  counter.arrays += 3;
  counter.arrayItems += parsed.length + errors.length + messages.length;
  return messages.slice(0, WANTED);
}

/* ---------------- 제너레이터 파이프라인: 한 줄씩 끝까지 흘려보내고 필요한 만큼에서 멈춘다 ---------------- */

export function firstErrorsPipeline(logs: string[], counter: Counter) {
  const messages = pipe(
    logs,
    mapStep((line: string) => parse(line, counter)),
    filterStep(isError),
    mapStep((entry: LogEntry) => normalize(entry, counter)),
    takeStep<string>(WANTED),
  );
  // 이 시점까지 아무것도 실행되지 않았다. 꺼내기 시작할 때 실행된다.
  return [...messages];
}
