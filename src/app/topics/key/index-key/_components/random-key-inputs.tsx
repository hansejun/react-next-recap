"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo, type DemoTone } from "@/components/live-demo";

const FIELDS = ["이름", "이메일", "전화번호"];

// 입력 횟수와 "입력한 직후 포커스가 풀린 횟수". 이벤트 핸들러와 effect에서만 바꾸고, 결과 문장은 주기적으로 읽는다.
const focusStats = { typed: 0, lost: 0 };

/** 입력할 때마다 호출한다. 다음 커밋 뒤에 포커스가 아직 입력창에 있는지 확인하도록 표시해 둔다. */
let checkPending = false;
function noteTyped() {
  focusStats.typed += 1;
  checkPending = true;
}
function resetFocusStats() {
  focusStats.typed = 0;
  focusStats.lost = 0;
  checkPending = false;
}

/** 방금 입력의 결과 한 줄. 입력 폼과 따로 갱신되어, 읽는 일이 폼의 렌더를 늘리지 않는다. */
function FocusResult() {
  const [stats, setStats] = useState({ typed: 0, lost: 0 });

  useEffect(() => {
    const timer = setInterval(() => {
      setStats((prev) => (prev.typed === focusStats.typed && prev.lost === focusStats.lost ? prev : { ...focusStats }));
    }, 250);
    return () => clearInterval(timer);
  }, []);

  const tone: DemoTone = stats.typed === 0 ? "neutral" : stats.lost > 0 ? "bad" : "good";
  const num = "mx-0.5 font-mono text-xl font-semibold tabular-nums";
  return (
    <DemoResult className="min-h-[6.5rem] sm:min-h-[4.5rem]">
      <span className={`mr-2 inline-block rounded px-1.5 py-0.5 text-xs font-semibold ${DEMO_TONE[tone].pill}`}>
        {tone === "neutral" ? "입력 전" : tone === "bad" ? "포커스 소실" : "포커스 유지"}
      </span>
      {stats.typed === 0 ? (
        <>입력창에 글자를 이어서 쳐 보세요. 포커스가 유지됐는지 여기에 알려 줍니다.</>
      ) : (
        <>
          글자를 <span className={num}>{stats.typed}</span>번 쳤고, 그중 <span className={num}>{stats.lost}</span>번
          입력창이 새로 만들어져 포커스를 잃었습니다.
        </>
      )}
    </DemoResult>
  );
}

/**
 * key를 렌더할 때마다 새로 만들면 생기는 대표 증상: 한 글자 칠 때마다 포커스를 잃는다.
 * 입력 → 부모 state 변경 → 부모 리렌더 → key가 전부 바뀜 → input이 전부 새로 만들어짐.
 */
export function RandomKeyInputs() {
  const [values, setValues] = useState(["", "", ""]);
  const [resetKey, setResetKey] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  // 브라우저에서만 그린다. Next.js는 프리렌더 중의 Math.random() 호출을 빌드 에러로 막는다.
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  // 입력으로 일어난 렌더가 화면에 반영된 뒤, 포커스가 입력창 안에 남아 있는지 확인한다 (읽기만 한다)
  useEffect(() => {
    if (!checkPending) return;
    checkPending = false;
    if (!containerRef.current?.contains(document.activeElement)) focusStats.lost += 1;
  });

  const reset = () => {
    resetFocusStats();
    setValues(["", "", ""]);
    setResetKey((value) => value + 1);
  };

  return (
    <LiveDemo
      title="key={Math.random()}로 만든 입력 폼"
      task="아래 이름 입력창을 눌러 글자를 두 개 이상 이어서 쳐 보세요. 한 글자를 칠 때마다 포커스가 유지되는지 보세요."
      action={
        <DemoButton variant="quiet" onClick={reset}>
          초기화
        </DemoButton>
      }
    >
      <div ref={containerRef} key={resetKey} className="min-h-[7.5rem] space-y-2">
        {isClient &&
          FIELDS.map((label, index) => (
            <label
              // eslint-disable-next-line react-hooks/purity -- 잘못된 예: 렌더할 때마다 key가 바뀐다
              key={Math.random()}
              className="flex items-center gap-2 text-sm"
            >
              <span className="w-16 shrink-0 text-xs text-neutral-600 dark:text-neutral-400">{label}</span>
              <input
                data-random-input
                value={values[index]}
                onChange={(e) => {
                  noteTyped();
                  setValues((prev) => prev.map((value, i) => (i === index ? e.target.value : value)));
                }}
                placeholder="두 글자 이상 이어서 입력해 보세요"
                className="w-full rounded border border-neutral-400 bg-transparent px-2 py-1 outline-none focus:border-foreground dark:border-neutral-600"
              />
            </label>
          ))}
      </div>
      <FocusResult />
    </LiveDemo>
  );
}
