"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { AccessibilityTreeView, FocusAnnouncer } from "../../_components/accessibility-tree";
import { ToneResult, type Outcome } from "../../_components/tone-result";

// 같은 탭 UI를 두 가지로 만든다. 모양은 같고 마크업과 키보드 동작만 다르다.
// buttons: 버튼을 나열하고 선택된 탭은 색으로만 표시한다. 탭마다 Tab이 멈춘다.
// aria: tablist·tab·tabpanel 역할과 aria-selected로 구조와 상태를 알리고, roving tabindex로 방향키 이동을 만든다.

type Variant = "buttons" | "aria";

const TABS = [
  { label: "상품 정보", body: "무선 키보드, 블루투스 5.1, 배터리 3개월" },
  { label: "리뷰", body: "리뷰 128개 · 평균 4.6점" },
  { label: "배송·교환", body: "오늘 출발 · 7일 안에 무료 교환" },
];

const IDLE: Outcome = {
  tone: "neutral",
  label: "해 볼 일",
  text: "“여기서 시작”을 누르고 Tab으로 탭에 들어간 뒤, 방향키(←, →)와 Tab으로 패널 안 링크까지 가 보세요.",
};

export function TabsDemo({ variant }: { variant: Variant }) {
  const areaRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = useId();
  const [selected, setSelected] = useState(0);
  const [outcome, setOutcome] = useState<Outcome>(IDLE);
  // "여기서 시작" 뒤로 탭 버튼에 Tab이 멈춘 횟수
  const tabStops = useRef(0);

  const tabId = (i: number) => `${baseId}-tab-${i}`;
  const panelId = (i: number) => `${baseId}-panel-${i}`;

  const reset = () => {
    setSelected(0);
    tabStops.current = 0;
    setOutcome(IDLE);
  };

  // aria 버전: 방향키로 포커스와 선택을 함께 옮긴다 (선택이 포커스를 따라가는 자동 활성화)
  const onTabKeyDown = (e: KeyboardEvent, index: number) => {
    const last = TABS.length - 1;
    const next = { ArrowRight: index === last ? 0 : index + 1, ArrowLeft: index === 0 ? last : index - 1, Home: 0, End: last }[
      e.key
    ];
    if (next === undefined) return;
    e.preventDefault();
    setSelected(next);
    tabRefs.current[next]?.focus();
    setOutcome({
      tone: "good",
      label: "통과",
      text: `방향키로 “${TABS[next].label}” 탭으로 옮겼습니다. 스크린 리더는 탭 목록 안의 몇 번째 탭인지와 선택 여부를 함께 읽습니다.`,
    });
  };

  // 탭에 포커스가 올 때마다 센다. buttons 버전은 Tab 키로 탭을 하나씩 지나가야 한다.
  const onTabFocus = () => {
    tabStops.current += 1;
    if (variant === "buttons" && tabStops.current >= 2) {
      setOutcome({
        tone: "bad",
        label: "문제",
        text: `탭 버튼마다 Tab이 멈춥니다(${tabStops.current}번째). 스크린 리더는 “버튼”이라고만 읽어 어느 탭이 선택돼 있는지 알 수 없습니다.`,
      });
    }
  };

  const onPanelLinkFocus = () => {
    if (variant === "aria") {
      setOutcome({ tone: "good", label: "통과", text: "탭 목록에서 Tab 한 번으로 패널 안으로 들어왔습니다. 탭 목록은 Tab stop 하나로 묶여 있습니다." });
    } else {
      setOutcome({
        tone: "bad",
        label: "문제",
        text: `패널까지 오는 동안 탭 버튼에서 Tab이 ${tabStops.current}번 멈췄습니다. 탭이 많을수록 본문까지 멀어집니다.`,
      });
    }
  };

  const tabBase =
    "h-9 rounded-t-md border border-b-0 px-3 text-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground";

  return (
    <LiveDemo
      title={variant === "buttons" ? "버튼을 나열하고 색으로만 선택을 표시한 탭" : "ARIA 역할·상태와 roving tabindex로 만든 탭"}
      task="키보드만으로 “리뷰” 탭을 고르고 패널 안 링크까지 가 보세요. 오른쪽에서 스크린 리더가 받는 정보를 확인하세요."
      action={
        <DemoButton variant="quiet" onClick={reset}>
          초기화
        </DemoButton>
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <DemoButton variant="primary" data-action={`start-${variant}`} onFocus={() => (tabStops.current = 0)}>
            여기서 시작
          </DemoButton>
          <div ref={areaRef}>
            {variant === "buttons" ? (
              <div>
                <div className="flex gap-1 border-b border-neutral-300 dark:border-neutral-700">
                  {TABS.map((tab, i) => (
                    <button
                      key={tab.label}
                      type="button"
                      onClick={() => setSelected(i)}
                      onFocus={onTabFocus}
                      // 선택 여부가 클래스(색)에만 있다
                      className={`${tabBase} ${
                        selected === i
                          ? "border-foreground bg-foreground text-background"
                          : "border-neutral-300 text-neutral-600 dark:border-neutral-700 dark:text-neutral-400"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <div className="space-y-2 rounded-b-md border border-t-0 border-neutral-300 p-3 text-sm dark:border-neutral-700">
                  <p>{TABS[selected].body}</p>
                  <a href="#" onClick={(e) => e.preventDefault()} onFocus={onPanelLinkFocus} className="underline underline-offset-4">
                    자세히 보기
                  </a>
                </div>
              </div>
            ) : (
              <div>
                <div role="tablist" aria-label="상품 상세" className="flex gap-1 border-b border-neutral-300 dark:border-neutral-700">
                  {TABS.map((tab, i) => (
                    <button
                      key={tab.label}
                      ref={(el) => {
                        tabRefs.current[i] = el;
                      }}
                      type="button"
                      role="tab"
                      id={tabId(i)}
                      aria-selected={selected === i}
                      aria-controls={panelId(i)}
                      // 선택된 탭만 Tab stop이다. 나머지는 방향키로만 간다
                      tabIndex={selected === i ? 0 : -1}
                      onClick={() => setSelected(i)}
                      onKeyDown={(e) => onTabKeyDown(e, i)}
                      onFocus={onTabFocus}
                      // 선택 표시를 클래스가 아니라 aria-selected 속성에 건다
                      className={`${tabBase} border-neutral-300 text-neutral-600 aria-selected:border-foreground aria-selected:bg-foreground aria-selected:text-background dark:border-neutral-700 dark:text-neutral-400`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                {TABS.map((tab, i) => (
                  <div
                    key={tab.label}
                    role="tabpanel"
                    id={panelId(i)}
                    aria-labelledby={tabId(i)}
                    hidden={selected !== i}
                    className="space-y-2 rounded-b-md border border-t-0 border-neutral-300 p-3 text-sm dark:border-neutral-700"
                  >
                    <p>{tab.body}</p>
                    <a href="#" onClick={(e) => e.preventDefault()} onFocus={onPanelLinkFocus} className="underline underline-offset-4">
                      자세히 보기
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
          <FocusAnnouncer target={areaRef} idleText="탭이나 링크에 포커스가 가면 읽는 문장이 여기에 나옵니다" />
        </div>
        <AccessibilityTreeView target={areaRef} />
      </div>
      <ToneResult outcome={outcome} />
    </LiveDemo>
  );
}
