"use client";

import { useRef, useState, type ReactNode } from "react";
import { Term } from "@/components/term";
import { Button } from "./button";
import { METRIC } from "./metrics";
import { useDomCount } from "./use-dom-count";

function Result({ variant, label, note, children }: { variant: string; label: string; note: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const count = useDomCount(ref, "[data-btn], [data-btn] *");

  return (
    <div className="space-y-3 rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
      <p className="font-mono text-xs text-neutral-500">{label}</p>
      <div ref={ref} data-variant={variant}>
        {children}
      </div>
      <p className="text-xs text-neutral-500">{note}</p>
      <dl className="border-t border-neutral-200 pt-2 dark:border-neutral-800">
        <dt className="text-xs text-neutral-500">
          <Term description={METRIC.buttonElements.description}>링크 버튼의 DOM 요소 수</Term>
        </dt>
        <dd data-stat={`${variant}-elements`} className="font-mono tabular-nums">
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
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <Result
          variant="button-bad"
          label="Button 안에 a를 넣기"
          note="button 안에 a가 있는 중첩이라 상호작용 요소가 이중이고 HTML 규격에도 어긋난다."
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
          note="a 하나가 버튼의 className과 onClick을 합쳐 받는다. 래퍼가 없다."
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
      <div className="rounded border border-neutral-200 p-2 text-xs text-neutral-500 dark:border-neutral-800">
        <p className="mb-1">클릭 로그 (핸들러 합성 확인)</p>
        <ul data-stat="click-log" className="min-h-[1.25rem] font-mono">
          {log.map((message, index) => (
            <li key={index}>{message}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
