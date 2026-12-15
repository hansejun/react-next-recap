"use client";

import { useEffect, useId, useState, type ComponentType } from "react";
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
      placeholder="글자를 입력해 보자"
      className="w-full rounded border border-neutral-300 bg-transparent px-2 py-1 text-sm outline-none dark:border-neutral-700"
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
    <div className="space-y-2 rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
      <p className="font-mono text-xs text-neutral-500">{label}</p>
      {children}
      <div className="flex items-center gap-2 text-xs">
        <button
          type="button"
          data-action={`bump-${variant}`}
          onClick={onBump}
          className="rounded border border-neutral-300 px-2 py-1 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
        >
          관련 없는 버튼 ({count})
        </button>
      </div>
      <Readout variant={variant} counterId={counterId} />
    </div>
  );
}

/** 지표 읽기 전용 컴포넌트. 폴링 state를 이 안에 가둔다. */
function Readout({ variant, counterId }: { variant: Variant; counterId: string }) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setValue(Math.max(0, (mounts[counterId] ?? 0) - 1)), 200);
    return () => clearInterval(timer);
  }, [counterId]);
  return (
    <p className="text-xs text-neutral-500">
      <Term description={METRIC.remounts.description}>{METRIC.remounts.name}</Term>:{" "}
      <span
        data-stat={`remounts-${variant}`}
        className={`font-mono tabular-nums ${value > 0 ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"}`}
      >
        {value}
      </span>
    </p>
  );
}

/** 입력창에 글자를 치고 부모의 관련 없는 버튼을 눌러 입력값이 사라지는지 비교한다 */
export function RemountDemo({ variants }: { variants: Variant[] }) {
  return (
    <div className={`grid gap-3 ${variants.length > 1 ? "sm:grid-cols-2" : ""}`}>
      {variants.includes("bad") && <BadPanel />}
      {variants.includes("good") && <GoodPanel />}
    </div>
  );
}
