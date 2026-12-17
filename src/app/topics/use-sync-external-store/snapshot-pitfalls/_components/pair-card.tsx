"use client";

import { useEffect, useState, type ReactNode } from "react";
import { DEMO_TONE, type DemoTone } from "@/components/live-demo";

/** 측정값을 폴링해 읽는다. 측정 대상 컴포넌트와 떨어진 곳에서만 부른다(이 state가 바뀌어도 측정 대상은 다시 렌더되지 않는다). */
export function usePolled<T>(read: () => T): T {
  const [value, setValue] = useState<T>(read);
  useEffect(() => {
    const id = setInterval(() => setValue(read()), 100);
    return () => clearInterval(id);
  }, [read]);
  return value;
}

/** 나쁜 예 / 좋은 예 카드. 결과(tone, verdict)를 카드 아래에 글로 적고, 높이는 결과가 바뀌어도 같다. */
export function PairCard({
  title,
  tone,
  verdict,
  children,
}: {
  title: string;
  tone: DemoTone;
  verdict: string;
  children: ReactNode;
}) {
  return (
    <div className={`flex flex-col gap-3 rounded-lg border p-3 ${DEMO_TONE[tone].card}`}>
      <p className="text-sm font-semibold">{title}</p>
      <div className="flex flex-1 flex-col gap-3">{children}</div>
      <p className={`flex min-h-10 items-center rounded px-2 py-1 text-xs leading-4 font-medium ${DEMO_TONE[tone].pill}`}>
        {verdict}
      </p>
    </div>
  );
}

export const NUM = "mx-0.5 font-mono text-xl font-semibold tabular-nums";
export const BAD_TEXT = "text-rose-700 dark:text-rose-300";
export const GOOD_TEXT = "text-emerald-700 dark:text-emerald-300";
