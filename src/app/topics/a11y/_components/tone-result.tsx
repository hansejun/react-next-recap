import type { ReactNode } from "react";
import { DEMO_TONE, DemoResult, type DemoTone } from "@/components/live-demo";

export interface Outcome {
  tone: DemoTone;
  /** 색과 함께 적는 짧은 판정 (예: "문제", "통과") */
  label: string;
  text: ReactNode;
}

/** 이 주제의 데모가 함께 쓰는 결과 한 줄. 색만으로 구분하지 않도록 판정 글자를 앞에 붙이고, 높이를 고정한다. */
export function ToneResult({ outcome }: { outcome: Outcome }) {
  return (
    <DemoResult className="min-h-20 sm:min-h-14">
      <span className={`mr-2 inline-block rounded px-1.5 py-0.5 text-xs font-semibold ${DEMO_TONE[outcome.tone].pill}`}>
        {outcome.label}
      </span>
      {outcome.text}
    </DemoResult>
  );
}
