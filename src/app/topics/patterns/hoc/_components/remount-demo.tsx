"use client";

import { useEffect, useId, useRef, useState, type ComponentType } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { Term } from "@/components/term";
import { METRIC } from "./metrics";

type Variant = "bad" | "good";

// 패널(인스턴스)별 마운트 횟수 (effect에서만 변경). 같은 변형이 페이지에 두 번 있어도 따로 센다.
const mounts: Record<string, number> = {};

/** 마운트될 때마다 횟수를 세는 HOC (리마운트를 관찰하기 위한 용도) */
function withMountCount<P extends object>(Component: ComponentType<P>) {
  function WithMountCount({ counterId, ...props }: P & { counterId: string }) {
    useEffect(() => {
      mounts[counterId] = (mounts[counterId] ?? 0) + 1;
    }, [counterId]);
    return <Component {...(props as P)} />;
  }
  WithMountCount.displayName = `withMountCount(${Component.displayName ?? Component.name})`;
  return WithMountCount;
}

// 원본: 자기 입력값을 state로 갖는다
function TextInput({ variant }: { variant: Variant }) {
  const [text, setText] = useState("");
  return (
    <input
      data-input={variant}
      value={text}
      onChange={(e) => setText(e.target.value)}
      placeholder="여기에 글자를 입력"
      aria-label="입력창"
      className="h-9 w-full rounded-md border border-neutral-400 bg-transparent px-2 text-sm outline-none focus-visible:outline-2 focus-visible:outline-foreground dark:border-neutral-600"
    />
  );
}

// 좋은 예: 모듈 최상위에서 한 번만 만든다 → 렌더마다 같은 컴포넌트 타입이다
const GoodInput = withMountCount(TextInput);

function BadPanel() {
  const counterId = useId();
  const [count, setCount] = useState(0);
  // 나쁜 예: 렌더 중에 HOC를 호출한다 → 렌더마다 새 컴포넌트 타입이 만들어진다
  const BadInput = withMountCount(TextInput);
  return (
    <Box variant="bad" counterId={counterId} label="렌더 중에 withMountCount(TextInput)" count={count} onBump={() => setCount((c) => c + 1)}>
      {/* eslint-disable-next-line react-hooks/static-components -- 의도적인 bad case: 렌더 중 HOC 생성 */}
      <BadInput variant="bad" counterId={counterId} />
    </Box>
  );
}

function GoodPanel() {
  const counterId = useId();
  const [count, setCount] = useState(0);
  return (
    <Box variant="good" counterId={counterId} label="모듈 최상위에서 한 번 생성" count={count} onBump={() => setCount((c) => c + 1)}>
      <GoodInput variant="good" counterId={counterId} />
    </Box>
  );
}

function Box({
  variant,
  counterId,
  label,
  count,
  onBump,
  children,
}: {
  variant: Variant;
  counterId: string;
  label: string;
  count: number;
  onBump: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-3 rounded-md border border-neutral-300 p-3 dark:border-neutral-700">
      <p className="text-sm font-semibold">{label}</p>
      {children}
      <DemoButton
        variant={count === 0 ? "primary" : "outline"}
        data-action={`bump-${variant}`}
        onClick={onBump}
      >
        관련 없는 버튼 ({count})
      </DemoButton>
      <Readout variant={variant} counterId={counterId} bumps={count} />
    </div>
  );
}

/** 지표 읽기 전용 컴포넌트. 폴링 state를 이 안에 가둔다. */
function Readout({ variant, counterId, bumps }: { variant: Variant; counterId: string; bumps: number }) {
  const [value, setValue] = useState(0);
  // 폴링이 지표를 읽은 시점의 버튼 클릭 수. 클릭 직후 폴링 전의 값으로 결과를 단정하지 않기 위해 둔다.
  const [readAt, setReadAt] = useState(0);
  // 버튼을 누르기 전 값을 기준으로, 누른 뒤에 늘어난 마운트만 센다. 개발 모드(Strict Mode)는 첫 마운트를 두 번 세기 때문이다.
  const [extra, setExtra] = useState(0);
  const baseRef = useRef(0);
  const bumpsRef = useRef(bumps);
  useEffect(() => {
    bumpsRef.current = bumps;
  });
  useEffect(() => {
    const timer = setInterval(() => {
      const next = Math.max(0, (mounts[counterId] ?? 0) - 1);
      if (bumpsRef.current === 0) baseRef.current = next;
      setValue(next);
      setExtra(next - baseRef.current);
      setReadAt(bumpsRef.current);
    }, 200);
    return () => clearInterval(timer);
  }, [counterId]);

  const settled = bumps === 0 || readAt === bumps;
  return (
    <DemoResult className="min-h-[6.25rem]">
      {bumps === 0 ? (
        <p>입력창에 글자를 치고 &quot;관련 없는 버튼&quot;을 눌러 보세요. 입력값이 남는지 여기에 알려 줍니다.</p>
      ) : !settled ? (
        <p>확인하는 중입니다…</p>
      ) : extra > 0 ? (
        <p>
          <span className={`mr-2 rounded px-1.5 py-0.5 text-xs font-semibold ${DEMO_TONE.bad.pill}`}>입력값이 사라짐</span>
          관련 없는 버튼인데 입력창이 새로 마운트됐습니다.
        </p>
      ) : (
        <p>
          <span className={`mr-2 rounded px-1.5 py-0.5 text-xs font-semibold ${DEMO_TONE.good.pill}`}>입력값이 그대로</span>
          입력창이 다시 마운트되지 않았습니다.
        </p>
      )}
      <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
        <Term description={METRIC.remounts.description}>{METRIC.remounts.name}</Term>:{" "}
        <span
          data-stat={`remounts-${variant}`}
          className={`font-mono font-semibold tabular-nums ${extra > 0 ? "text-rose-600 dark:text-rose-400" : "text-emerald-700 dark:text-emerald-400"}`}
        >
          {value}
        </span>
      </p>
    </DemoResult>
  );
}

/** 입력창에 글자를 치고 부모의 관련 없는 버튼을 눌러 입력값이 사라지는지 비교한다 */
export function RemountDemo({ variants }: { variants: Variant[] }) {
  const both = variants.length > 1;
  return (
    <LiveDemo
      title={both ? "HOC를 만드는 위치 비교" : "렌더 중에 HOC를 만들면"}
      task="입력창에 글자를 치고, 입력창과 관련 없는 버튼을 눌러 보세요. 입력한 글자가 남는지 보세요."
    >
      <div className={`grid gap-3 ${both ? "sm:grid-cols-2" : ""}`}>
        {variants.includes("bad") && <BadPanel />}
        {variants.includes("good") && <GoodPanel />}
      </div>
    </LiveDemo>
  );
}
