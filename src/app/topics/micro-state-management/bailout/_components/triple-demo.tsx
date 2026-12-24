"use client";

import { useState } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { createRenderLog, RenderCard, RenderResetButton, RenderResult, useRenderCount } from "@/components/render-count";

const log = createRenderLog(["value", "updater"], "triple");

function ValueCard() {
  const [quantity, setQuantity] = useState(1);
  useRenderCount(log, "value", String(quantity));

  return (
    <RenderCard log={log} id="value" title="값을 넘기기" value={`${quantity}개`}>
      <DemoButton
        variant="primary"
        data-action="triple-value"
        onClick={() => {
          log.mark("값을 세 번 넘겼습니다");
          // 세 번 모두 같은 quantity를 읽는다
          setQuantity(quantity + 1);
          setQuantity(quantity + 1);
          setQuantity(quantity + 1);
        }}
      >
        +1 세 번
      </DemoButton>
    </RenderCard>
  );
}

function UpdaterCard() {
  const [quantity, setQuantity] = useState(1);
  useRenderCount(log, "updater", String(quantity));

  return (
    <RenderCard log={log} id="updater" title="업데이트 함수를 넘기기" value={`${quantity}개`}>
      <DemoButton
        data-action="triple-updater"
        onClick={() => {
          log.mark("업데이트 함수를 세 번 넘겼습니다");
          setQuantity((q) => q + 1);
          setQuantity((q) => q + 1);
          setQuantity((q) => q + 1);
        }}
      >
        +1 세 번
      </DemoButton>
    </RenderCard>
  );
}

export function TripleDemo() {
  return (
    <LiveDemo
      title="+1을 한 번의 클릭에서 세 번 호출하기"
      task="두 카드의 버튼을 차례로 눌러 수량이 얼마씩 늘어나는지 보세요."
      action={<RenderResetButton log={log} />}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <ValueCard />
        <UpdaterCard />
      </div>
      <RenderResult log={log} idle="버튼을 누르면 결과가 여기에 나옵니다.">
        {({ label, changed }) => (
          <span data-stat="triple-result">
            {label}.{" "}
            {changed.includes("value") ? "수량은 1만 늘었습니다." : "수량이 3 늘었습니다."}
          </span>
        )}
      </RenderResult>
    </LiveDemo>
  );
}
