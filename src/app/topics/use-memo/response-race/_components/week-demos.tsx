"use client";

import { useEffect, useState } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";

const WEEKS = ["8월 1주", "8월 2주", "8월 3주"];
// 1주차 응답이 가장 늦게 온다
const DELAYS = [1800, 1200, 500];

interface Reservations {
  week: number;
  rooms: string[];
}

async function getReservations(week: number): Promise<Reservations> {
  await new Promise((resolve) => setTimeout(resolve, DELAYS[week]));
  return { week, rooms: [["남산", "한강"], ["인왕"], ["북악", "청계", "남산"]][week] };
}

function useUnsafeReservations(week: number, request: number) {
  const [data, setData] = useState<Reservations | null>(null);
  useEffect(() => {
    getReservations(week).then(setData);
  }, [week, request]);
  return data;
}

function useSafeReservations(week: number, request: number) {
  const [data, setData] = useState<Reservations | null>(null);
  useEffect(() => {
    let ignore = false;
    getReservations(week).then((next) => {
      if (!ignore) setData(next);
    });
    return () => {
      ignore = true;
    };
  }, [week, request]);
  return data;
}

function WeekView({
  name,
  title,
  week,
  data,
  onWeek,
}: {
  name: string;
  title: string;
  week: number;
  data: Reservations | null;
  onWeek: (week: number) => void;
}) {
  const matched = data?.week === week;
  const waiting = !data || !matched;
  return (
    <LiveDemo title={title} task="'빠르게 두 번 넘기기'를 누르고 2초 동안 표의 제목을 보세요.">
      <div className="flex flex-wrap gap-2">
        <DemoButton
          variant="primary"
          data-action={`${name}-skip`}
          onClick={() => {
            // 1주차를 요청한 직후 3주차로 넘긴다
            onWeek(0);
            setTimeout(() => onWeek(2), 100);
          }}
        >
          빠르게 두 번 넘기기
        </DemoButton>
        {WEEKS.map((label, index) => (
          <DemoButton key={label} aria-pressed={index === week} onClick={() => onWeek(index)}>
            {label}
          </DemoButton>
        ))}
      </div>
      <div className="grid gap-3 text-sm sm:grid-cols-2">
        <p className="rounded-md border border-neutral-300 p-3 dark:border-neutral-700">
          고른 주
          <strong className="mt-1 block text-lg" data-stat={`${name}-week`}>
            {WEEKS[week]}
          </strong>
        </p>
        <div className={`rounded-md border p-3 ${DEMO_TONE[matched ? "good" : data ? "bad" : "neutral"].card}`}>
          표에 나온 예약
          <strong className="mt-1 block text-lg" data-stat={`${name}-data`}>
            {data ? WEEKS[data.week] : "불러오는 중"}
          </strong>
          <span>{data ? data.rooms.join(", ") : ""}</span>
        </div>
      </div>
      <DemoResult>
        <span data-stat={`${name}-result`}>
          {waiting ? "고른 주와 표의 예약이 다릅니다. 응답을 기다리는 중이거나 이전 응답입니다." : "고른 주의 예약이 나왔습니다."}
        </span>
      </DemoResult>
    </LiveDemo>
  );
}

export function RaceDemo() {
  const [{ week, request }, setRequest] = useState({ week: 1, request: 0 });
  const data = useUnsafeReservations(week, request);
  return (
    <WeekView name="race" title="응답이 온 순서대로 저장하는 경우" week={week} data={data} onWeek={(next) => setRequest((prev) => ({ week: next, request: prev.request + 1 }))} />
  );
}

export function IgnoreDemo() {
  const [{ week, request }, setRequest] = useState({ week: 1, request: 0 });
  const data = useSafeReservations(week, request);
  return (
    <WeekView name="ignore" title="지난 요청의 응답을 버리는 경우" week={week} data={data} onWeek={(next) => setRequest((prev) => ({ week: next, request: prev.request + 1 }))} />
  );
}
