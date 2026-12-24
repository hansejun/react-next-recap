"use client";

import { useReducer, useState } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";

interface Added {
  updater: number;
  reducer: number;
}

function PointCard({ title, points, added, other }: { title: string; points: number; added?: number; other?: number }) {
  const tone = added === undefined || other === undefined || added === other ? "neutral" : added > other ? "good" : "bad";
  const note = tone === "good" ? "올린 뒤의 보너스" : tone === "bad" ? "올리기 전의 보너스" : "";
  return (
    <div className={`rounded-lg border p-3 ${DEMO_TONE[tone].card}`}>
      <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">{title}</p>
      <p className="mt-1 font-mono text-2xl font-semibold tabular-nums">{points}P</p>
      <p className="mt-2 min-h-5 text-xs leading-5">
        {added !== undefined && `이번 적립 +${added}P`}
        {note && ` · ${note}`}
      </p>
    </div>
  );
}

function Points({ bonus, onUpgrade }: { bonus: number; onUpgrade: () => void }) {
  const [byUpdater, setByUpdater] = useState(0);
  // 렌더마다 새로 만들어지는 reducer. 그 렌더의 bonus를 읽는다
  const [byReducer, earnByReducer] = useReducer((points: number, amount: number) => points + amount + bonus, 0);
  const [added, setAdded] = useState<{ from: Added } | null>(null);

  function handleClick() {
    setAdded({ from: { updater: byUpdater, reducer: byReducer } });
    setByUpdater((points) => points + 100 + bonus);
    earnByReducer(100);
    onUpgrade();
  }

  const updaterAdded = added ? byUpdater - added.from.updater : undefined;
  const reducerAdded = added ? byReducer - added.from.reducer : undefined;

  return (
    <>
      <p className="text-sm">
        지금 등급 보너스 <span className="font-mono font-semibold tabular-nums">+{bonus}P</span>
      </p>
      <DemoButton variant="primary" data-action="points-earn" onClick={handleClick}>
        100P 적립하고 등급 올리기
      </DemoButton>
      <div className="grid gap-3 sm:grid-cols-2">
        <PointCard title="useState 업데이트 함수" points={byUpdater} added={updaterAdded} other={reducerAdded} />
        <PointCard title="useReducer 인라인 reducer" points={byReducer} added={reducerAdded} other={updaterAdded} />
      </div>
      <DemoResult className="min-h-20 md:min-h-[3.25rem]">
        {added ? (
          <span data-stat="points-result">
            한 번의 클릭에서 업데이트 함수는 {updaterAdded}P, reducer는 {reducerAdded}P를 더했습니다.
          </span>
        ) : (
          <span className="text-neutral-600 dark:text-neutral-400">버튼을 누르면 두 카드의 적립액이 여기에 나옵니다.</span>
        )}
      </DemoResult>
    </>
  );
}

function Member() {
  const [bonus, setBonus] = useState(10);
  return <Points bonus={bonus} onUpgrade={() => setBonus((b) => b + 10)} />;
}

export function PointsDemo() {
  const [round, setRound] = useState(0);
  return (
    <LiveDemo
      title="적립과 등급 변경을 한 클릭에서"
      task="버튼을 눌러 두 카드에 더해진 포인트를 비교하세요."
      action={
        <DemoButton variant="quiet" data-action="points-reset" onClick={() => setRound((r) => r + 1)}>
          초기화
        </DemoButton>
      }
    >
      <Member key={round} />
    </LiveDemo>
  );
}
