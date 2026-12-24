"use client";

import { useReducer, useState } from "react";
import { DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";

interface Earn {
  amount: number;
  bonus: number;
}

// 필요한 값을 모두 action으로 받으므로 컴포넌트 밖에 둘 수 있다
function pointsReducer(points: number, { amount, bonus }: Earn) {
  return points + amount + bonus;
}

function Points({ bonus, onUpgrade }: { bonus: number; onUpgrade: (next: number) => void }) {
  const [byUpdater, setByUpdater] = useState(0);
  const [byReducer, dispatch] = useReducer(pointsReducer, 0);
  const [used, setUsed] = useState<number | null>(null);

  // 어느 등급으로 적립할지 핸들러가 정해서 넘긴다
  function earn(applied: number, next: number) {
    setByUpdater((points) => points + 100 + applied);
    dispatch({ amount: 100, bonus: applied });
    onUpgrade(next);
    setUsed(applied);
  }

  return (
    <>
      <p className="text-sm">
        지금 등급 보너스 <span className="font-mono font-semibold tabular-nums">+{bonus}P</span>
      </p>
      <div className="flex flex-wrap gap-2">
        <DemoButton variant="primary" data-action="explicit-after" onClick={() => earn(bonus + 10, bonus + 10)}>
          올린 등급으로 적립
        </DemoButton>
        <DemoButton data-action="explicit-before" onClick={() => earn(bonus, bonus + 10)}>
          올리기 전 등급으로 적립
        </DemoButton>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {[
          { title: "useState 업데이트 함수", points: byUpdater },
          { title: "useReducer와 action", points: byReducer },
        ].map((card) => (
          <div key={card.title} className="rounded-lg border border-neutral-300 p-3 dark:border-neutral-700">
            <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">{card.title}</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums">{card.points}P</p>
          </div>
        ))}
      </div>
      <DemoResult className="min-h-20 md:min-h-[3.25rem]">
        {used === null ? (
          <span className="text-neutral-600 dark:text-neutral-400">버튼을 누르면 적용한 보너스가 여기에 나옵니다.</span>
        ) : (
          <span data-stat="explicit-result">
            보너스 {used}P를 적용했고, 두 카드의 값은 {byUpdater === byReducer ? "같습니다." : "다릅니다."}
          </span>
        )}
      </DemoResult>
    </>
  );
}

function Member() {
  const [bonus, setBonus] = useState(10);
  return <Points bonus={bonus} onUpgrade={setBonus} />;
}

export function ExplicitDemo() {
  const [round, setRound] = useState(0);
  return (
    <LiveDemo
      title="적용할 보너스를 직접 넘기는 경우"
      task="두 버튼을 눌러 보고, 두 카드의 값이 같은지 보세요."
      action={
        <DemoButton variant="quiet" data-action="explicit-reset" onClick={() => setRound((r) => r + 1)}>
          초기화
        </DemoButton>
      }
    >
      <Member key={round} />
    </LiveDemo>
  );
}
