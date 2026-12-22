"use client";

import { useState } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { renderDetached } from "../../frontend-testing/_components/render-detached";
import { SCREENS, STRUCTURES } from "./product-card";

type Structure = (typeof STRUCTURES)[number];

/** 요구사항을 반영하기 전과 후를 실제로 그려, 화면 글자가 달라진 화면만 고른다 */
function findChangedScreens(structure: Structure) {
  const textOf = (screen: (typeof SCREENS)[number], updated: boolean) => {
    const view = renderDetached(structure.render(screen, updated));
    const text = view.text();
    view.unmount();
    return text;
  };
  return SCREENS.filter((screen) => textOf(screen, false) !== textOf(screen, true));
}

export function ProductCardDemo() {
  const [changed, setChanged] = useState<Record<string, string[]> | null>(null);

  return (
    <LiveDemo
      title="요구사항: 장보기 화면의 상품 카드에 도착 시간 표시"
      task="요구사항을 반영하고, 장보기가 아닌 화면까지 바뀌는 구조가 어느 쪽인지 보세요."
      action={
        <DemoButton variant="quiet" onClick={() => setChanged(null)} data-action="reset">
          초기화
        </DemoButton>
      }
    >
      <DemoButton
        variant="primary"
        onClick={() => setChanged(Object.fromEntries(STRUCTURES.map((item) => [item.id, findChangedScreens(item)])))}
        data-action="apply"
      >
        요구사항 반영
      </DemoButton>
      {STRUCTURES.map((structure) => (
        <div key={structure.id}>
          <p className="mb-2 text-sm font-semibold">{structure.name}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {SCREENS.map((screen) => {
              const isChanged = changed?.[structure.id].includes(screen) ?? false;
              const tone = !isChanged ? "neutral" : screen === "장보기" ? "good" : "bad";
              return (
                <div key={screen} data-stat={`${structure.id}-${screen}`} className={`min-h-32 rounded-md border p-2.5 ${DEMO_TONE[tone].card}`}>
                  <p className="mb-2 flex h-5 items-center justify-between text-xs text-neutral-600 dark:text-neutral-400">
                    {screen}
                    {isChanged && (
                      <span className={`rounded px-1 text-[11px] leading-5 font-semibold ${DEMO_TONE[tone].pill}`}>
                        {tone === "good" ? "요청함" : "함께 바뀜"}
                      </span>
                    )}
                  </p>
                  {structure.render(screen, changed !== null)}
                </div>
              );
            })}
          </div>
        </div>
      ))}
      <DemoResult className="min-h-28 sm:min-h-20">
        {changed
          ? `함께 쓰는 카드는 화면 ${changed.shared.length}곳이 바뀌었고, 조합한 카드는 ${changed.composed.length}곳만 바뀌었습니다. 이미 받은 주문 내역에도 “오늘 저녁 도착”이 나타납니다.`
          : "“요구사항 반영”을 누르면 두 구조에서 바뀐 화면이 표시됩니다."}
      </DemoResult>
    </LiveDemo>
  );
}
