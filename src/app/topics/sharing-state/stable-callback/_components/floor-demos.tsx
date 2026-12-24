"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { createRequestLog, type RequestLog } from "./request-log";

const ROOMS: Record<number, string[]> = { 3: ["남산", "인왕"], 5: ["한강", "청계"] };

async function fetchRooms(floor: number, log: RequestLog): Promise<string[]> {
  log.record();
  await new Promise((resolve) => setTimeout(resolve, 300));
  return ROOMS[floor];
}

const inlineLog = createRequestLog();
const stableLog = createRequestLog();

/** 회의실 목록. load가 바뀌면 다시 요청한다 */
function RoomNames({ load }: { load: () => Promise<string[]> }) {
  const [names, setNames] = useState<string[]>([]);

  useEffect(() => {
    let ignore = false;
    load().then((next) => {
      if (!ignore) setNames(next);
    });
    return () => {
      ignore = true;
    };
  }, [load]);

  return <p className="text-sm">회의실: {names.length > 0 ? names.join(", ") : "불러오는 중"}</p>;
}

function Frame({
  name,
  title,
  log,
  floor,
  onFloor,
  memo,
  onMemo,
  load,
}: {
  name: string;
  title: string;
  log: RequestLog;
  floor: number;
  onFloor: (floor: number) => void;
  memo: string;
  onMemo: (memo: string) => void;
  load: () => Promise<string[]>;
}) {
  const requests = useSyncExternalStore(log.subscribe, log.getSnapshot, () => 0);
  return (
    <LiveDemo
      title={title}
      task="예약 메모에 다섯 글자를 입력하고 요청 횟수를 보세요."
      action={
        <DemoButton
          variant="quiet"
          onClick={() => {
            log.reset();
            onMemo("");
          }}
        >
          초기화
        </DemoButton>
      }
    >
      <label className="block text-sm">
        예약 메모
        <input
          data-action={`${name}-memo`}
          value={memo}
          onChange={(event) => {
            log.start();
            onMemo(event.target.value);
          }}
          className="mt-1 block w-full rounded-md border border-neutral-400 bg-background px-3 py-2 dark:border-neutral-600"
        />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <DemoButton
          data-action={`${name}-floor`}
          onClick={() => {
            log.start();
            onFloor(floor === 3 ? 5 : 3);
          }}
        >
          {floor === 3 ? "5층 보기" : "3층 보기"}
        </DemoButton>
        <RoomNames load={load} />
      </div>
      <p className={`rounded-md border p-3 text-sm ${DEMO_TONE[name === "inline" && requests > 0 ? "bad" : "neutral"].card}`}>
        조작한 뒤 목록 요청 <strong className="font-mono text-lg" data-stat={`${name}-requests`}>{requests}</strong>번
      </p>
      <DemoResult>
        {name === "inline" ? "메모는 목록과 상관없는데 글자마다 목록을 다시 요청합니다." : "메모를 입력해도 요청하지 않고, 층을 바꿀 때만 요청합니다."}
      </DemoResult>
    </LiveDemo>
  );
}

export function InlineCallbackDemo() {
  const [floor, setFloor] = useState(3);
  const [memo, setMemo] = useState("");
  const load = () => fetchRooms(floor, inlineLog); // 렌더할 때마다 새 함수
  return (
    <Frame name="inline" title="함수를 렌더마다 만든 경우" log={inlineLog} {...{ floor, memo, load }} onFloor={setFloor} onMemo={setMemo} />
  );
}

export function StableCallbackDemo() {
  const [floor, setFloor] = useState(3);
  const [memo, setMemo] = useState("");
  const load = useCallback(() => fetchRooms(floor, stableLog), [floor]);
  return (
    <Frame name="stable" title="useCallback으로 유지한 경우" log={stableLog} {...{ floor, memo, load }} onFloor={setFloor} onMemo={setMemo} />
  );
}
