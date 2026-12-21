"use client";

import { useState } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { SELECTED, TestList, ToneResult, type Outcome } from "../../_components/demo-ui";
import { expect, runSync, type TestCase, type TestOutcome } from "../../_components/mini-test";
import { renderDetached } from "../../_components/render-detached";
import { VARIANTS, type Item, type ShippingModule, type VariantId } from "./price-summary";

// 같은 결제 요약 컴포넌트를 세 구현으로 바꿔 가며, 구현을 보는 테스트와 동작을 보는 테스트를 돌린다.
// 테스트는 화면에 붙이지 않은 div에 실제로 렌더해서 실행한다.

const cart = (total: number): Item[] => [{ name: "키보드", price: total, quantity: 1 }];

/** vi.fn()처럼 호출 인자를 기록하는 가짜 shipping 모듈 */
function mockShipping(returnValue: number) {
  const calls: number[] = [];
  const mock: ShippingModule = {
    getShippingFee: (subtotal) => {
      calls.push(subtotal);
      return returnValue;
    },
  };
  return { mock, calls };
}

type Variant = (typeof VARIANTS)[VariantId];

// 구현을 보는 테스트: shipping 모듈을 mock하고, 호출 인자와 CSS 클래스를 확인한다
const implementationTests: TestCase<Variant>[] = [
  {
    name: "getShippingFee를 상품 금액으로 부른다",
    run: ({ Component }) => {
      const { mock, calls } = mockShipping(0);
      const view = renderDetached(<Component items={cart(52_000)} shipping={mock} />);
      view.unmount();
      expect(calls).toEqual([52_000]);
    },
  },
  {
    name: ".fee 요소에 “무료”가 보인다 (배송비를 0으로 mock)",
    run: ({ Component }) => {
      const { mock } = mockShipping(0);
      const view = renderDetached(<Component items={cart(52_000)} shipping={mock} />);
      const fee = view.container.querySelector(".fee")?.textContent ?? null;
      view.unmount();
      expect(fee).toBe("무료");
    },
  },
];

// 동작을 보는 테스트: 실제 모듈 그대로 렌더하고, 사용자가 보는 글자만 확인한다
const behaviorTests: TestCase<Variant>[] = [
  {
    name: "50,000원어치를 담으면 배송비가 무료다",
    run: ({ Component, shipping }) => {
      const view = renderDetached(<Component items={cart(50_000)} shipping={shipping} />);
      const text = view.text();
      view.unmount();
      expect(text).toMatch(/배송비\s*무료/);
      expect(text).toMatch(/결제 금액\s*50,000원/);
    },
  },
  {
    name: "49,000원어치를 담으면 배송비 3,000원이 붙는다",
    run: ({ Component, shipping }) => {
      const view = renderDetached(<Component items={cart(49_000)} shipping={shipping} />);
      const text = view.text();
      view.unmount();
      expect(text).toMatch(/배송비\s*3,000원/);
      expect(text).toMatch(/결제 금액\s*52,000원/);
    },
  },
];

function run(variant: Variant) {
  const withVariant = (tests: TestCase<Variant>[]) =>
    runSync(tests.map((test) => ({ name: test.name, run: () => test.run(variant) })));
  return { implementation: withVariant(implementationTests), behavior: withVariant(behaviorTests) };
}

const IDLE: Outcome = {
  tone: "neutral",
  label: "해 볼 일",
  text: "“테스트 실행”을 누른 뒤 구현을 바꿔 보세요. 화면이 같은지와 두 테스트 묶음의 결과를 함께 보면 됩니다.",
};

const OUTCOME: Record<VariantId, Outcome> = {
  original: {
    tone: "neutral",
    label: "기준",
    text: "두 묶음 모두 통과합니다. 지금은 어느 테스트가 더 나은지 구분되지 않습니다. 구현을 바꿔 보세요.",
  },
  refactored: {
    tone: "bad",
    label: "거짓 실패",
    text: "화면과 금액은 그대로인데 구현을 보는 테스트가 모두 실패했습니다. 고칠 것이 없는데 테스트를 고쳐야 합니다.",
  },
  buggy: {
    tone: "bad",
    label: "놓침",
    text: "50,000원에서 배송비가 붙는 버그인데 구현을 보는 테스트는 통과했습니다. 배송비를 mock해서 실제 계산을 한 번도 돌리지 않았기 때문입니다. 동작을 보는 테스트만 잡았습니다.",
  },
};

export function RefactorDemo() {
  const [variantId, setVariantId] = useState<VariantId>("original");
  const [results, setResults] = useState<{ implementation: TestOutcome[]; behavior: TestOutcome[] } | null>(null);
  const variant = VARIANTS[variantId];

  const choose = (next: VariantId) => {
    setVariantId(next);
    // 한 번 실행한 뒤에는 구현을 바꿀 때마다 다시 돌린다
    if (results) setResults(run(VARIANTS[next]));
  };

  return (
    <LiveDemo
      title="구현을 바꿔도 테스트가 맞는 말을 하는가"
      task="테스트를 실행한 뒤 구현을 바꿔 가며, 어느 테스트 묶음이 리팩터링에 깨지고 어느 쪽이 버그를 잡는지 보세요."
    >
      <div className="flex flex-wrap items-center gap-2">
        <DemoButton variant="primary" onClick={() => setResults(run(variant))} data-action="run-unit-tests">
          테스트 실행
        </DemoButton>
        <span className="text-xs text-neutral-500">구현</span>
        {(Object.keys(VARIANTS) as VariantId[]).map((id) => (
          <DemoButton
            key={id}
            aria-pressed={variantId === id}
            onClick={() => choose(id)}
            data-action={`variant-${id}`}
            className={variantId === id ? SELECTED : ""}
          >
            {VARIANTS[id].label}
          </DemoButton>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-[14rem_1fr]">
        <div className="rounded-md border border-neutral-200 p-3 text-sm dark:border-neutral-800">
          <p className="mb-2 text-xs font-medium text-neutral-500">50,000원어치를 담았을 때 화면</p>
          <variant.Component items={cart(50_000)} shipping={variant.shipping} />
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          <TestList
            title="구현을 보는 테스트"
            names={implementationTests.map((test) => test.name)}
            outcomes={results?.implementation ?? null}
          />
          <TestList
            title="동작을 보는 테스트"
            names={behaviorTests.map((test) => test.name)}
            outcomes={results?.behavior ?? null}
          />
        </div>
      </div>

      <ToneResult outcome={results ? OUTCOME[variantId] : IDLE} />
    </LiveDemo>
  );
}
