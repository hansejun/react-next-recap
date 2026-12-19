"use client";

import { useRef, useState } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { ToneResult, type Outcome } from "../../_components/tone-result";

// 같은 헤더를 두 가지로 만든다.
// broken: 포커스 테두리를 지웠고(outline-none), CSS order로 화면 순서만 바꿨으며, 한 링크에 tabIndex={1}을 줬다.
// fixed: 포커스 테두리를 :focus-visible로 그리고, DOM 순서를 화면 순서와 맞췄으며, 본문 건너뛰기 링크를 뒀다.

type Variant = "broken" | "fixed";

interface Item {
  label: string;
  /** 화면에서 왼쪽부터 몇 번째에 보이는지 (1부터) */
  visual: number;
}

// broken 버전의 DOM 순서. 화면에는 visual 순서로 보이도록 CSS order를 준다.
const BROKEN_DOM: Item[] = [
  { label: "로그인", visual: 5 },
  { label: "홈", visual: 1 },
  { label: "검색", visual: 4 },
  { label: "카테고리", visual: 2 },
  { label: "이벤트", visual: 3 },
];

const FIXED_DOM: Item[] = [...BROKEN_DOM].sort((a, b) => a.visual - b.visual);

const IDLE: Outcome = {
  tone: "neutral",
  label: "해 볼 일",
  text: "“여기서 시작”을 누르고 Tab을 여섯 번 눌러 보세요. 포커스가 간 순서가 아래에 쌓입니다.",
};

export function FocusOrderDemo({ variant }: { variant: Variant }) {
  const [visits, setVisits] = useState<string[]>([]);
  const [outcome, setOutcome] = useState<Outcome>(IDLE);
  const mainRef = useRef<HTMLDivElement>(null);
  const items = variant === "broken" ? BROKEN_DOM : FIXED_DOM;

  const record = (label: string, visual: number | null) => {
    setVisits((prev) => {
      const next = [...prev, label].slice(-8);
      const positions = next
        .map((name) => items.find((item) => item.label === name)?.visual)
        .filter((v): v is number => v !== undefined);
      const jumped = positions.some((v, i) => i > 0 && v < positions[i - 1]);
      if (visual === null) {
        setOutcome({ tone: "good", label: "통과", text: "건너뛰기 링크로 메뉴 다섯 개를 거치지 않고 본문으로 바로 왔습니다." });
      } else if (jumped) {
        setOutcome({
          tone: "bad",
          label: "문제",
          text: "포커스가 화면 순서와 다르게 뛰어다닙니다. 테두리도 없어서 지금 어디에 있는지 화면으로는 알 수 없습니다.",
        });
      } else if (variant === "broken") {
        setOutcome({ tone: "bad", label: "문제", text: "포커스가 어디 있는지 화면에 표시가 없습니다. 아래 기록을 보고서야 알 수 있습니다." });
      } else {
        setOutcome({ tone: "good", label: "통과", text: "포커스가 왼쪽부터 화면 순서대로 움직이고, 간 곳마다 테두리가 보입니다." });
      }
      return next;
    });
  };

  const reset = () => {
    setVisits([]);
    setOutcome(IDLE);
  };

  const focusStyle =
    variant === "broken"
      ? "outline-none"
      : "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

  return (
    <LiveDemo
      title={variant === "broken" ? "테두리를 지우고 순서를 CSS로 바꾼 헤더" : "테두리와 DOM 순서를 지킨 헤더"}
      task="Tab 키로 헤더를 지나가며, 지금 포커스가 어디 있는지 화면만 보고 알 수 있는지 확인하세요."
      action={
        <DemoButton variant="quiet" onClick={reset}>
          초기화
        </DemoButton>
      }
    >
      <DemoButton variant="primary" data-action={`start-${variant}`}>
        여기서 시작
      </DemoButton>
      <div className="rounded-md border border-neutral-300 dark:border-neutral-700">
        <nav aria-label="데모 헤더" className="relative flex flex-wrap items-center gap-1 border-b border-neutral-200 px-2 py-2 dark:border-neutral-800">
          {variant === "fixed" && (
            // 평소에는 화면에서 숨겨(sr-only) 두고, 포커스를 받으면 나타난다
            <a
              href="#demo-main"
              onClick={(e) => {
                e.preventDefault();
                mainRef.current?.focus();
              }}
              onFocus={() => record("본문으로 건너뛰기", null)}
              className={`sr-only rounded bg-foreground px-2 py-1 text-xs text-background focus:not-sr-only focus:absolute focus:top-1 focus:left-1 focus:z-10 ${focusStyle}`}
            >
              본문으로 건너뛰기
            </a>
          )}
          {items.map((item) => (
            <a
              key={item.label}
              href="#"
              onClick={(e) => e.preventDefault()}
              onFocus={() => record(item.label, item.visual)}
              // broken: "홈"에만 tabIndex={1}을 줘서 맨 먼저 가게 했다
              tabIndex={variant === "broken" && item.label === "홈" ? 1 : undefined}
              style={{ order: item.visual }}
              className={`rounded px-2 py-1 text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800 ${item.visual === 4 ? "ml-auto" : ""} ${focusStyle}`}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div
          ref={mainRef}
          id="demo-main"
          tabIndex={-1}
          onFocus={() => variant === "fixed" && record("본문", null)}
          className={`px-3 py-4 text-sm text-neutral-600 dark:text-neutral-400 ${focusStyle}`}
        >
          본문: 오늘의 추천 상품
        </div>
      </div>
      <ol className="flex min-h-7 flex-wrap items-center gap-1 font-mono text-xs" aria-label="포커스가 간 순서">
        <li className="mr-1 text-neutral-500">포커스 순서:</li>
        {visits.map((label, index) => {
          const visual = items.find((item) => item.label === label)?.visual;
          return (
            <li key={index} className="rounded bg-neutral-100 px-1.5 py-0.5 dark:bg-neutral-800">
              {label}
              {visual && <span className="text-neutral-500"> (화면 {visual}번째)</span>}
            </li>
          );
        })}
      </ol>
      <ToneResult outcome={outcome} />
    </LiveDemo>
  );
}
