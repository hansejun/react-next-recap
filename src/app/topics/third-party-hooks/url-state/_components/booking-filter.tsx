"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";

const DATES = ["2026-08-14", "2026-08-15", "2026-08-16"];
const ROOMS = ["남산", "한강"];

interface Filter {
  date: string;
  room: string;
}

const DEFAULT: Filter = { date: DATES[0], room: ROOMS[0] };
const same = (a: Filter, b: Filter) => a.date === b.date && a.room === b.room;

function FilterButtons({ name, filter, onChange }: { name: string; filter: Filter; onChange: (next: Filter) => void }) {
  return (
    <div className="space-y-2 text-sm">
      <div className="flex flex-wrap gap-2" role="group" aria-label="날짜">
        {DATES.map((date) => (
          <DemoButton
            key={date}
            data-action={`${name}-${date}`}
            aria-pressed={date === filter.date}
            variant={date === DATES[1] && same(filter, DEFAULT) ? "primary" : "outline"}
            onClick={() => onChange({ ...filter, date })}
          >
            {date}
          </DemoButton>
        ))}
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="회의실">
        {ROOMS.map((room) => (
          <DemoButton key={room} data-action={`${name}-${room}`} aria-pressed={room === filter.room} onClick={() => onChange({ ...filter, room })}>
            {room}
          </DemoButton>
        ))}
      </div>
    </div>
  );
}

function Current({ name, filter, source }: { name: string; filter: Filter; source: string }) {
  return (
    <div className={`rounded-md border p-3 text-sm ${DEMO_TONE.neutral.card}`}>
      <p>
        예약 표:{" "}
        <strong data-stat={`${name}-filter`}>
          {filter.date} · {filter.room}
        </strong>
      </p>
      <p className="mt-1 font-mono text-xs break-all text-neutral-600 dark:text-neutral-400">{source}</p>
    </div>
  );
}

function StateFilter() {
  const [filter, setFilter] = useState(DEFAULT);
  return (
    <>
      <FilterButtons name="state" filter={filter} onChange={setFilter} />
      <Current name="state" filter={filter} source="주소에는 고른 값이 없습니다" />
    </>
  );
}

/** 쿼리 문자열을 읽고 쓰는 훅. 주소에 이상한 값이 있으면 기본값을 쓴다 */
function useBookingFilter() {
  const searchParams = useSearchParams();
  const date = searchParams.get("date");
  const room = searchParams.get("room");
  const filter: Filter = {
    date: date && DATES.includes(date) ? date : DEFAULT.date,
    room: room && ROOMS.includes(room) ? room : DEFAULT.room,
  };

  function setFilter(next: Filter) {
    const params = new URLSearchParams(searchParams); // 다른 파라미터는 남긴다
    params.set("date", next.date);
    params.set("room", next.room);
    window.history.replaceState(null, "", `?${params}`);
  }

  return [filter, setFilter, searchParams.toString()] as const;
}

function UrlFilter() {
  const [filter, setFilter, query] = useBookingFilter();
  return (
    <>
      <FilterButtons name="url" filter={filter} onChange={setFilter} />
      <Current name="url" filter={filter} source={query ? `주소: ?${decodeURIComponent(query)}` : "주소에 값이 없어 기본값을 씁니다"} />
    </>
  );
}

function Frame({ name, title, Body, kept }: { name: string; title: string; Body: () => React.ReactNode; kept: boolean }) {
  // key를 바꿔 새로 마운트한다. 새로고침처럼 컴포넌트의 state가 모두 사라진다
  const [mountId, setMountId] = useState(0);
  return (
    <LiveDemo title={title} task="날짜와 회의실을 고른 뒤 '화면 다시 열기'를 누르세요.">
      <Body key={mountId} />
      <DemoButton data-action={`${name}-reopen`} onClick={() => setMountId(mountId + 1)}>
        화면 다시 열기
      </DemoButton>
      <DemoResult>
        {mountId === 0
          ? "다시 열면 고른 값이 남는지 확인할 수 있습니다."
          : kept
            ? "주소에서 다시 읽어 고른 날짜와 회의실이 남았습니다."
            : "처음 날짜와 회의실로 돌아갔습니다."}
      </DemoResult>
    </LiveDemo>
  );
}

export function StateFilterDemo() {
  return <Frame name="state" title="useState에 둔 경우" Body={StateFilter} kept={false} />;
}

export function UrlFilterDemo() {
  return <Frame name="url" title="쿼리 문자열에 둔 경우" Body={UrlFilter} kept />;
}
