"use client";

import { useState } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { createRenderLog, RenderCard, RenderResetButton, RenderResult, useRenderCount } from "@/components/render-count";

const log = createRenderLog(["direct", "copy"], "mutate");

function DirectCard() {
  const [order, setOrder] = useState(() => ({ quantity: 1 }));
  const [giftWrap, setGiftWrap] = useState(false);
  const gift = giftWrap ? "선물 포장" : "포장 없음";
  useRenderCount(log, "direct", `${order.quantity} ${gift}`);

  return (
    <RenderCard log={log} id="direct" title={`직접 변경 · ${gift}`} value={`${order.quantity}개`}>
      <DemoButton
        variant="primary"
        data-action="mutate-direct"
        onClick={() => {
          log.mark(`객체의 quantity에 1을 더해 ${order.quantity + 1}개로 만들었습니다`);
          // 문제를 보여 주려고 state 객체를 일부러 직접 바꾼다
          // eslint-disable-next-line react-hooks/immutability
          order.quantity += 1;
          setOrder(order);
        }}
      >
        +1
      </DemoButton>
      <DemoButton
        data-action="mutate-gift"
        onClick={() => {
          log.mark("선물 포장 state를 바꿨습니다");
          setGiftWrap((on) => !on);
        }}
      >
        포장 바꾸기
      </DemoButton>
    </RenderCard>
  );
}

function CopyCard() {
  const [order, setOrder] = useState({ quantity: 1 });
  useRenderCount(log, "copy", String(order.quantity));

  return (
    <RenderCard log={log} id="copy" title="새 객체" value={`${order.quantity}개`}>
      <DemoButton
        data-action="mutate-copy"
        onClick={() => {
          log.mark("quantity를 1 늘린 새 객체를 넘겼습니다");
          setOrder({ ...order, quantity: order.quantity + 1 });
        }}
      >
        +1
      </DemoButton>
    </RenderCard>
  );
}

export function MutateDemo() {
  return (
    <LiveDemo
      title="배송 수량: 직접 변경과 새 객체"
      task="직접 변경 카드의 +1을 두 번 누른 뒤, 포장 바꾸기를 누르세요."
      action={<RenderResetButton log={log} />}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <DirectCard />
        <CopyCard />
      </div>
      <RenderResult log={log} idle="직접 변경 카드의 +1을 누르면 결과가 여기에 나옵니다.">
        {({ label, rendered }) => (
          <span data-stat="mutate-result">
            {label}.{" "}
            {rendered.length === 0
              ? "React는 같은 객체를 받아 화면을 바꾸지 않았습니다."
              : rendered.includes("direct")
                ? "카드가 다시 렌더되면서 객체에 담긴 수량이 화면에 나왔습니다."
                : "새 객체를 받은 카드가 다시 렌더됐습니다."}
          </span>
        )}
      </RenderResult>
    </LiveDemo>
  );
}
