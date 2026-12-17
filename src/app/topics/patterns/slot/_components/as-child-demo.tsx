"use client";

import { useRef, useState, type ReactNode } from "react";
import { DEMO_TONE, DemoResult, LiveDemo } from "@/components/live-demo";
import { Term } from "@/components/term";
import { Button } from "./button";
import { METRIC } from "./metrics";
import { useDomCount } from "./use-dom-count";

function Result({ variant, label, note, children }: { variant: string; label: string; note: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const count = useDomCount(ref, "[data-btn], [data-btn] *");

  const bad = variant.endsWith("bad");
  return (
    <div className="space-y-3 rounded-md border border-neutral-300 p-3 dark:border-neutral-700">
      <p className="text-sm font-semibold">{label}</p>
      <div ref={ref} data-variant={variant}>
        {children}
      </div>
      <DemoResult className="min-h-[7rem]">
        <p>
          <span className={`mr-2 rounded px-1.5 py-0.5 text-xs font-semibold ${bad ? DEMO_TONE.bad.pill : DEMO_TONE.good.pill}`}>
            {bad ? "중첩됨" : "하나뿐"}
          </span>
          {note}
        </p>
      </DemoResult>
      <dl>
        <dt className="text-xs text-neutral-600 dark:text-neutral-400">
          <Term description={METRIC.buttonElements.description}>링크 버튼의 DOM 요소 수</Term>
        </dt>
        <dd data-stat={`${variant}-elements`} className="font-mono text-base font-semibold tabular-nums">
          {count}
        </dd>
      </dl>
    </div>
  );
}

/** 링크를 버튼 모양으로 그릴 때, 버튼 안에 a를 넣는 방식과 asChild를 비교한다 */
export function AsChildDemo() {
  const [log, setLog] = useState<string[]>([]);
  const push = (message: string) => setLog((prev) => [...prev, message].slice(-4));

  return (
    <LiveDemo
      title="링크를 버튼 모양으로 그리기"
      task="두 &quot;문서로 이동&quot; 버튼을 각각 눌러 보세요. 아래 클릭 로그에 어떤 onClick이 실행됐는지 남습니다."
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Result
          variant="button-bad"
          label="Button 안에 a를 넣기"
          note="button 안에 a가 있는 중첩이라 상호작용 요소가 이중이고 HTML 규격에도 어긋납니다."
        >
          <Button onClick={() => push("바깥 button의 onClick")}>
            <a href="#as-child" onClick={(event) => { event.preventDefault(); push("안쪽 a의 onClick"); }}>
              문서로 이동
            </a>
          </Button>
        </Result>
        <Result
          variant="button-good"
          label="asChild"
          note="a 하나가 버튼의 className과 onClick을 합쳐 받습니다. 래퍼가 없습니다."
        >
          <Button
            asChild
            onClick={() => push("Button이 준 onClick")}
          >
            <a
              href="#as-child"
              onClick={(event) => {
                event.preventDefault();
                push("자식 a의 onClick");
              }}
            >
              문서로 이동
            </a>
          </Button>
        </Result>
      </div>
      <DemoResult className="min-h-[7.5rem]">
        <p className="mb-1 font-semibold">클릭 로그 (핸들러 합성 확인)</p>
        {log.length === 0 && <p className="text-neutral-600 dark:text-neutral-400">버튼을 누르면 실행된 onClick이 여기에 한 줄씩 쌓입니다.</p>}
        <ul data-stat="click-log" className="font-mono text-xs">
          {log.map((message, index) => (
            <li key={index}>{message}</li>
          ))}
        </ul>
      </DemoResult>
    </LiveDemo>
  );
}
