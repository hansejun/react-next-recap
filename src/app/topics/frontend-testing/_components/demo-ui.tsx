import type { ReactNode } from "react";
import { DEMO_TONE, DemoResult, type DemoTone } from "@/components/live-demo";
import type { TestOutcome } from "./mini-test";

// 이 주제의 데모가 함께 쓰는 표시 부품

export interface Outcome {
  tone: DemoTone;
  /** 색과 함께 적는 짧은 판정 (예: "문제", "통과") */
  label: string;
  text: ReactNode;
}

/** 결과 한 줄. 색만으로 구분하지 않도록 판정 글자를 앞에 붙이고, 높이를 고정한다 */
export function ToneResult({ outcome, className = "min-h-20 sm:min-h-14" }: { outcome: Outcome; className?: string }) {
  return (
    <DemoResult className={className}>
      <span className={`mr-2 inline-block rounded px-1.5 py-0.5 text-xs font-semibold ${DEMO_TONE[outcome.tone].pill}`}>
        {outcome.label}
      </span>
      {outcome.text}
    </DemoResult>
  );
}

const PILL = {
  pass: "bg-emerald-100 text-emerald-900 dark:bg-emerald-900/60 dark:text-emerald-100",
  fail: "bg-rose-100 text-rose-900 dark:bg-rose-900/60 dark:text-rose-100",
  idle: "bg-neutral-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400",
};

/** 통과·실패·대기를 글자와 색으로 함께 적는 작은 표시 */
export function StatusPill({ status, children }: { status: keyof typeof PILL; children: ReactNode }) {
  return (
    <span className={`inline-block h-5 shrink-0 rounded px-1.5 text-xs leading-5 font-semibold whitespace-nowrap ${PILL[status]}`}>
      {children}
    </span>
  );
}

/** 테스트 묶음 하나의 결과 목록. 실패하면 이유를 아랫줄에 적는다 */
export function TestList({
  title,
  names,
  outcomes,
}: {
  title: ReactNode;
  /** 실행 전에도 같은 줄 수를 보여 주려고 이름을 따로 받는다 */
  names: string[];
  outcomes: TestOutcome[] | null;
}) {
  const passed = outcomes?.filter((outcome) => outcome.pass).length ?? 0;
  return (
    <div className="rounded-md border border-neutral-200 dark:border-neutral-800">
      <p className="flex items-center justify-between gap-2 border-b border-neutral-200 px-3 py-2 text-xs font-medium text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
        <span>{title}</span>
        <span className="font-mono tabular-nums">{outcomes ? `${passed}/${names.length} 통과` : "실행 전"}</span>
      </p>
      <ul className="divide-y divide-neutral-200 text-sm dark:divide-neutral-800">
        {names.map((name, index) => {
          const outcome = outcomes?.[index];
          return (
            <li key={name} className="flex gap-3 px-3 py-2">
              <StatusPill status={!outcome ? "idle" : outcome.pass ? "pass" : "fail"}>
                {!outcome ? "대기" : outcome.pass ? "통과" : "실패"}
              </StatusPill>
              <span className="min-w-0">
                <span className="block text-[13px] leading-5">{name}</span>
                {/* 실패 이유 자리를 늘 남겨 두어 결과가 바뀌어도 높이가 변하지 않게 한다 */}
                <span className="block min-h-4 text-xs leading-4 text-rose-700 dark:text-rose-400">
                  {outcome && !outcome.pass ? outcome.message : ""}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** 여러 선택지 중 하나를 고르는 버튼 줄의 선택된 모양 */
export const SELECTED = "border-foreground bg-neutral-100 dark:bg-neutral-800";
