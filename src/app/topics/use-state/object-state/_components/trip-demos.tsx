"use client";

import { useState } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";

interface Trip {
  date: string;
  guests: number;
  memo: string;
}

const INITIAL_TRIP: Trip = { date: "8월 14일", guests: 2, memo: "" };

function TripView({ trip, name, onMemo, onReset }: { trip: Partial<Trip>; name: string; onMemo: (memo: string) => void; onReset: () => void }) {
  const lost = trip.date === undefined;
  const cells = [
    ["날짜", trip.date],
    ["인원", trip.guests === undefined ? undefined : `${trip.guests}명`],
    ["요청 사항", trip.memo || "없음"],
  ] as const;
  return (
    <LiveDemo
      title={name === "replace" ? "바꿀 필드만 넘긴 경우" : "나머지 필드를 복사해 넘긴 경우"}
      task="요청 사항을 한 글자 입력하고, 날짜와 인원이 남아 있는지 보세요."
      action={
        <DemoButton variant="quiet" data-action={`${name}-reset`} onClick={onReset}>
          초기화
        </DemoButton>
      }
    >
      <label className="block text-sm">
        요청 사항
        <input
          data-action={`${name}-memo`}
          value={trip.memo ?? ""}
          onChange={(event) => onMemo(event.target.value)}
          placeholder="예: 늦은 체크인"
          className="mt-1 block w-full rounded-md border border-neutral-400 bg-background px-3 py-2 dark:border-neutral-600"
        />
      </label>
      <dl className="grid grid-cols-3 gap-2 text-sm">
        {cells.map(([label, value]) => (
          <div key={label} className={`min-w-0 rounded-md border p-3 ${DEMO_TONE[value === undefined ? "bad" : "neutral"].card}`}>
            <dt className="text-neutral-600 dark:text-neutral-400">{label}</dt>
            <dd className="mt-1 truncate font-semibold" data-stat={`${name}-${label}`}>
              {value ?? "undefined"}
            </dd>
          </div>
        ))}
      </dl>
      <DemoResult>
        <span data-stat={`${name}-result`}>
          {lost
            ? "state에 memo만 남고 date와 guests가 사라졌습니다."
            : trip.memo
              ? "memo만 바뀌고 date와 guests는 그대로입니다."
              : "요청 사항을 입력하면 결과가 여기에 나옵니다."}
        </span>
      </DemoResult>
    </LiveDemo>
  );
}

export function ReplaceDemo() {
  const [trip, setTrip] = useState<Partial<Trip>>(INITIAL_TRIP);
  return <TripView name="replace" trip={trip} onMemo={(memo) => setTrip({ memo })} onReset={() => setTrip(INITIAL_TRIP)} />;
}

export function SpreadDemo() {
  const [trip, setTrip] = useState(INITIAL_TRIP);
  return (
    <TripView name="spread" trip={trip} onMemo={(memo) => setTrip((prev) => ({ ...prev, memo }))} onReset={() => setTrip(INITIAL_TRIP)} />
  );
}
