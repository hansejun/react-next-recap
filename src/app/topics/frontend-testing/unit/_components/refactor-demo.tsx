"use client";

import { useState } from "react";
import { CheckIcon, OctagonXIcon, TriangleAlertIcon } from "lucide-react";
import { DEMO_TONE, DemoButton, LiveDemo } from "@/components/live-demo";
import { SELECTED, ToneResult, type Outcome } from "../../_components/demo-ui";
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
    name: ".fee 요소에 “무료”가 보인다 (배송비를 0으로 모킹)",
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

type Group = "implementation" | "behavior";

interface RunResult {
  implementation: TestOutcome[];
  behavior: TestOutcome[];
  /** 50,000원어치를 담았을 때 화면에 보이는 글자 */
  screen: string;
}

function run(variant: Variant): RunResult {
  const withVariant = (tests: TestCase<Variant>[]) =>
    runSync(tests.map((test) => ({ name: test.name, run: () => test.run(variant) })));
  const view = renderDetached(<variant.Component items={cart(50_000)} shipping={variant.shipping} />);
  // 항목 사이에 공백이 없는 글자에서 배송비와 결제 금액만 읽는다
  const text = view.text();
  view.unmount();
  const match = text.match(/배송비(.+?)결제 금액(.+)$/);
  const screen = match ? `배송비 ${match[1]} · 결제 금액 ${match[2]}` : text;
  return { implementation: withVariant(implementationTests), behavior: withVariant(behaviorTests), screen };
}

const OUTCOME: Record<VariantId, Outcome> = {
  original: {
    tone: "neutral",
    label: "기준",
    text: "두 묶음 모두 통과합니다. 이 구현에서는 어느 테스트가 더 나은지 구분되지 않습니다. 구현을 바꿔 보세요.",
  },
  refactored: {
    tone: "bad",
    label: "불필요한 실패",
    text: "화면과 금액은 그대로인데 구현을 보는 테스트가 모두 실패했습니다. 코드에는 고칠 곳이 없는데 테스트를 고쳐야 합니다.",
  },
  buggy: {
    tone: "bad",
    label: "버그 통과",
    text: "50,000원에서 배송비가 붙는 버그인데 구현을 보는 테스트는 통과했습니다. 배송비를 모킹해서 실제 계산을 한 번도 실행하지 않았기 때문입니다. 동작을 보는 테스트만 버그를 잡았습니다.",
  },
};

const IDLE: Outcome = {
  tone: "neutral",
  label: "해 볼 일",
  text: "구현을 하나 고르세요. 고르면 두 테스트 묶음이 바로 실행됩니다.",
};

type CellState = "idle" | "pass" | "unneeded" | "missed" | "caught";

/**
 * 한 칸의 모양. 상자는 결론이 정해진 칸에만 둔다.
 * - 리팩터링인데 실패한 칸은 빨강, 버그를 놓치고 통과한 칸은 빨강, 버그를 잡고 실패한 칸은 초록
 * - 그 밖의 통과는 체크 표시와 진한 글자만, 실행 전은 연한 글자만 둔다
 */
const CELL_LOOK: Record<CellState, { text: string; icon?: typeof CheckIcon; className: string }> = {
  idle: { text: "실행 전", className: "border-transparent text-neutral-400 dark:text-neutral-500" },
  pass: { text: "통과", icon: CheckIcon, className: "border-transparent text-neutral-700 dark:text-neutral-300" },
  unneeded: { text: "불필요한 실패", icon: OctagonXIcon, className: `font-semibold ${DEMO_TONE.bad.card}` },
  missed: { text: "버그 놓침", icon: TriangleAlertIcon, className: `font-semibold ${DEMO_TONE.bad.card}` },
  caught: { text: "버그 잡음", icon: OctagonXIcon, className: `font-semibold ${DEMO_TONE.good.card}` },
};

function cellState(group: Group, variantId: VariantId | null, outcome: TestOutcome | undefined): CellState {
  if (!variantId || !outcome) return "idle";
  if (!outcome.pass) return group === "behavior" ? "caught" : "unneeded";
  // 구현을 보는 테스트는 버그가 있어도 통과한다
  return group === "implementation" && variantId === "buggy" ? "missed" : "pass";
}

function Cell({ state }: { state: CellState }) {
  const look = CELL_LOOK[state];
  const Icon = look.icon;
  return (
    <div
      className={`flex h-9 items-center justify-center gap-1 rounded-md border px-1 text-xs whitespace-nowrap sm:text-[13px] ${look.className}`}
    >
      {Icon && <Icon aria-hidden className="size-3.5 shrink-0" />}
      {look.text}
    </div>
  );
}

// 표의 열: 테스트 묶음 + 테스트 이름 + 결과. 머리줄과 모든 행이 같은 열을 써서 세로줄이 맞는다
const ROW = "grid grid-cols-[minmax(0,1fr)_7.5rem] items-center gap-x-3 sm:grid-cols-[8rem_minmax(0,1fr)_8rem]";

const GROUPS: { id: Group; title: string; tests: TestCase<Variant>[] }[] = [
  { id: "implementation", title: "구현을 보는 테스트", tests: implementationTests },
  { id: "behavior", title: "동작을 보는 테스트", tests: behaviorTests },
];

export function RefactorDemo() {
  const [variantId, setVariantId] = useState<VariantId | null>(null);
  const [result, setResult] = useState<RunResult | null>(null);

  // 구현을 고르면 바로 두 묶음을 실행한다
  const choose = (next: VariantId) => {
    setVariantId(next);
    setResult(run(VARIANTS[next]));
  };

  return (
    <LiveDemo
      title="구현을 바꿨을 때 두 테스트의 결과 비교"
      task="구현을 하나 고르세요. 구현을 보는 테스트와 동작을 보는 테스트가 각각 어떻게 되는지 보여 줍니다."
      action={
        <DemoButton
          variant="quiet"
          onClick={() => {
            setVariantId(null);
            setResult(null);
          }}
          data-action="reset-unit"
          disabled={!variantId}
        >
          초기화
        </DemoButton>
      }
    >
      <div>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(VARIANTS) as VariantId[]).map((id) => (
            <DemoButton
              key={id}
              // 아직 아무것도 고르지 않았으면 처음 눌러 볼 버튼 하나만 강조한다
              variant={!variantId && id === "refactored" ? "primary" : "outline"}
              aria-pressed={variantId === id}
              onClick={() => choose(id)}
              data-action={`variant-${id}`}
              className={variantId === id ? SELECTED : ""}
            >
              {VARIANTS[id].label}
            </DemoButton>
          ))}
        </div>
        {/* 고른 구현의 화면을 한 줄로. 고르기 전에도 같은 높이를 차지한다 */}
        <p className="mt-3 h-12 text-sm leading-6 text-neutral-600 sm:h-6 dark:text-neutral-400">
          {result ? `50,000원어치를 담은 화면: ${result.screen}` : "아직 고른 구현이 없습니다."}
        </p>
      </div>

      <div className="text-sm">
        <div className={`${ROW} pb-2 text-xs text-neutral-500`}>
          <span className="max-sm:hidden">묶음</span>
          <span>테스트</span>
          <span className="text-center">결과</span>
        </div>
        {GROUPS.map((group) =>
          group.tests.map((test, index) => (
            <div key={test.name} className={`${ROW} border-t border-neutral-200 py-3 dark:border-neutral-800`}>
              <span className="font-semibold max-sm:hidden">{index === 0 ? group.title : ""}</span>
              <span className="min-w-0 text-[13px] leading-5">
                {index === 0 && <span className="mb-1 block text-xs font-semibold sm:hidden">{group.title}</span>}
                {test.name}
              </span>
              <Cell state={cellState(group.id, variantId, result?.[group.id][index])} />
            </div>
          )),
        )}
      </div>

      <ToneResult outcome={variantId ? OUTCOME[variantId] : IDLE} className="min-h-44 sm:min-h-20" />
    </LiveDemo>
  );
}
