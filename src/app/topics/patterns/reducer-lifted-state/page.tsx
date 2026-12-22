import Link from "next/link";
import {
  Callout,
  CodeBlock,
  MeasureNote,
  OutcomeTable,
  PostFooter,
  PostHeader,
  Section,
  SubSection,
} from "@/components/post";
import { Term } from "@/components/term";
import { CartSyncDemo } from "./_components/cart-demo";
import { CheckoutDemo } from "./_components/checkout-demo";
import { LiftedStateDiagram } from "./_components/lifted-state-diagram";
import { StateReducerDemo } from "./_components/state-reducer-demo";

const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const TRADEOFFS = [
  {
    pattern: "Lifting State Up",
    pros: "Single Source of Truth가 생겨 동기화 코드가 필요 없습니다.",
    cons: "state가 바뀌면 부모와 그 아래 컴포넌트가 다시 렌더됩니다. 트리가 깊어지면 prop drilling이 생깁니다.",
    alt: "Context, 외부 스토어(Zustand, useSyncExternalStore)",
  },
  {
    pattern: "useReducer",
    pros: "상태 변경 규칙이 한곳에 모이고 순수 함수라 테스트하기 쉽습니다. Discriminated Union으로 불가능한 상태를 타입에서 막을 수 있습니다.",
    cons: "action 타입과 switch 같은 보일러플레이트 코드가 늘어납니다. 필드 하나짜리 state에는 과합니다.",
    alt: "useState, useActionState(폼 제출)",
  },
  {
    pattern: "State Reducer",
    pros: "훅 코드를 고치지 않고 사용하는 쪽이 동작을 바꿀 수 있습니다. 바꾸는 지점이 reducer 하나입니다.",
    cons: "reducer에 넘기는 action과 state가 공개 API가 되어 바꾸기 어렵습니다. 사용하는 쪽이 상태 변경을 잘못 덮어쓰면 상태가 항상 지켜야 할 조건이 깨집니다.",
    alt: "옵션 props(max), 제어 props, Compound Components",
  },
  {
    pattern: "서버 상태",
    pros: "-",
    cons: "reducer로 직접 만들면 캐시, 재시도, 중복 요청 병합을 다시 구현해야 합니다.",
    alt: "TanStack Query 같은 서버 상태 도구",
  },
];

export default function ReducerLiftedStatePage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="디자인 패턴 · 08.12"
        title="Reducer & Lifted State: state를 부모로 올리고 상태 변경을 reducer에 모으기"
        summary="여러 컴포넌트가 같은 값을 보여 줄 때는 state를 공통 부모로 올려 Single Source of Truth를 만들고, 서로 연결되어 바뀌는 state는 reducer로 상태 변경을 한곳에 모읍니다. 각자 state를 두고 effect로 맞추면 컴포넌트마다 다른 값이 보이고 렌더가 추가로 일어납니다. 독립된 useState 여러 개를 쓰면 있을 수 없는 상태가 생깁니다."
      />

      <Section title="한눈에 보기: 구조">
        <p>
          네 가지를 함께 다룹니다. (a) state를 올려 Single Source of Truth를 만들고, (b) 올린 state의 변경 로직을 reducer로 모으고, (c)
          사용하는 쪽이 그 reducer를 넘길 수 있게 열어 두고(
          <Term description="훅이 기본 상태 변경 로직을 가지고, 사용하는 쪽이 reducer를 넘겨 그 결과에 규칙을 덧붙이거나 바꾸게 하는 패턴. Downshift의 stateReducer가 대표적입니다.">State Reducer</Term>
          ), (d) 부모가 값을 가지면 <Term description="value와 onChange로 부모가 값을 소유하는 컴포넌트. 반대로 defaultValue만 받고 내부 state로 동작하는 것이 비제어 컴포넌트입니다.">제어 컴포넌트</Term>가 됩니다.
        </p>
        <LiftedStateDiagram />
      </Section>

      <Section title="언제 쓰는가">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Lifting State Up</strong>: 여러 컴포넌트가 같은 데이터를 보여 주거나 바꿀 때(수량 선택기와 주문 요약)
          </li>
          <li>
            <strong>reducer</strong>: 상태 필드가 여러 개이고 서로 연결되어 바뀔 때(<code>isLoading</code>,{" "}
            <code>error</code>, <code>data</code>), 상태 변경 규칙을 테스트하고 싶을 때
          </li>
          <li>
            <strong>State Reducer</strong>: 헤드리스 컴포넌트나 훅을 사용하는 쪽이 동작을 바꿔야 할 때. Downshift의{" "}
            <code>stateReducer</code>가 대표 사례입니다.
          </li>
        </ul>
        <Callout title="지금도 쓰는 패턴인가">
          지금도 기본으로 쓰는 패턴입니다. 다만 공유 범위에 따라 쓰는 도구가 달라집니다. 공유 범위가 형제 컴포넌트 몇 개를 넘어 앱 전체로 넓어지면 Context(+
          reducer)나 외부 스토어(Zustand, <code>useSyncExternalStore</code>)로 넘어갑니다. 서버에서 온 데이터는
          reducer로 직접 다루지 않고 TanStack Query 같은 서버 상태 도구에 맡깁니다. 폼 제출의 pending·error 상태는
          React 19의 <code>useActionState</code>가 대신 관리합니다. 또 props로 받은 값을 state로 복사해 effect로
          맞추는 코드는 안티패턴입니다(React Compiler와는 무관합니다). 파생 값은 렌더 중에 계산하세요.
        </Callout>
      </Section>

      <Section label="문제" title="컴포넌트마다 다른 값이 보이고, 있을 수 없는 상태가 나온다">
        <p>장바구니 화면에 문제가 두 가지 있습니다.</p>
        <p>
          <strong>문제 1: 각자 state를 두고 effect로 맞춥니다.</strong> 수량 선택기(상품 목록 쪽)와 주문 요약(사이드바)이
          각자 수량 state를 가집니다. 선택기는 effect로 부모에 수량을 알리고, 요약은 받은 값을 다시 자기 state에 복사합니다. +를 누르세요.
          클릭 하나에 커밋이 여러 번 일어나고, 그 사이 두 영역이 다른 숫자를 보여 줍니다.
        </p>
        <CartSyncDemo variants={["bad"]} />
        <CodeBlock title="patterns/reducer-lifted-state/_components/cart-demo.tsx (bad)">{`
function BadPicker({ onChange }) {
  const [qty, setQty] = useState(1); // [!code highlight]
  // 바뀐 값을 effect로 부모에 알리므로 커밋이 한 번 더 일어난다
  useEffect(() => { onChange(qty); }, [qty, onChange]);
  // ...
}

function BadSummary({ qty }) {
  const [shown, setShown] = useState(qty); // [!code highlight]
  // props를 state로 복사하고 effect로 맞추므로 커밋이 또 일어난다
  useEffect(() => { setShown(qty); }, [qty]);
  // ...
}
`}</CodeBlock>

        <p>
          <strong>문제 2: 독립된 useState 여러 개를 씁니다.</strong> 결제 버튼의 상태를 <code>isLoading</code>,{" "}
          <code>error</code>, <code>data</code>로 나눠 관리합니다. 결제하기를 누르면 첫 시도는 실패합니다. 그다음
          &quot;다시 시도&quot;를 누르세요. 재시도할 때 <code>error</code>를 지우지 않아서 로딩 중인데 오류도
          보이고, 성공한 뒤에도 오류가 남습니다.
        </p>
        <CheckoutDemo variants={["bad"]} />
        <CodeBlock title="patterns/reducer-lifted-state/_components/checkout-demo.tsx (bad)" highlightLines={[3]}>{`
async function pay() {
  // 재시도할 때 setError(null)을 빠뜨렸다
  setIsLoading(true);
  try {
    setReceipt(await requestPayment());
  } catch (e) {
    setError(e.message);
  } finally {
    setIsLoading(false);
  }
}
`}</CodeBlock>
      </Section>

      <Section label="해결" title="state를 올리고, 상태 변경을 reducer에 모으고, reducer를 열어 둔다">
        <p>
          <strong>① 수량 state를 공통 부모로 올립니다.</strong> 선택기와 요약은 같은 값을 props로 받습니다. 복사본이 없으므로
          동기화 effect도 필요 없고, 두 영역이 다른 값을 보여 주는 순간도 없습니다. 클릭 하나가 부모 state 변경 하나, 커밋 하나입니다.
        </p>
        <CartSyncDemo variants={["good"]} />
        <CodeBlock title="patterns/reducer-lifted-state/_components/cart-demo.tsx (good)" highlightLines={[1, 4, 5]}>{`
const { state, setQuantity } = useCart();
const item = state.items[0];

<GoodPicker qty={item.quantity} onChange={(next) => setQuantity(item.id, next)} />
<SummaryView variant="good" qty={item.quantity} />
`}</CodeBlock>

        <p>
          <strong>② 상태 변경을 reducer로 모으고, 결제 상태는 Discriminated Union으로 정의합니다.</strong>{" "}
          <Term description="공통 필드(status)의 값에 따라 나머지 필드의 모양이 정해지는 유니온 타입. status를 확인하면 TypeScript가 사용할 수 있는 필드를 좁혀 줍니다.">Discriminated Union</Term>은
          status 하나가 상태를 정하므로 &quot;로딩 중인데 오류도 있음&quot;을 표현할 수 없습니다. 재시도(
          <code>error → loading</code>)할 때 reducer가 새 객체를 만들기 때문에 error 필드가 남지 않습니다.
        </p>
        <CodeBlock title="patterns/reducer-lifted-state/_components/cart-reducer.ts">{`
export type CheckoutState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; error: string }
  | { status: "success"; receipt: string };

export function checkoutReducer(state: CheckoutState, action: CheckoutAction): CheckoutState {
  switch (action.type) {
    case "checkout/start":
      // 재시도(error → loading)에서도 error 필드가 남지 않는다
      return state.status === "idle" || state.status === "error" ? { status: "loading" } : state; // [!code highlight]
    // ...
  }
}
`}</CodeBlock>
        <CheckoutDemo variants={["good"]} />

        <p>
          <strong>③ State Reducer로 reducer를 열어 둡니다.</strong> <code>useCart</code>가{" "}
          <code>reducer</code> 옵션을 받으면, 사용하는 쪽은 기본 상태 변경을 먼저 계산한 뒤 자기 규칙만 덧붙입니다. 아래는 훅을
          고치지 않고 &quot;수량 최대 5개&quot;를 추가한 예입니다.
        </p>
        <CodeBlock title="patterns/reducer-lifted-state/_components/state-reducer-demo.tsx">{`
// 기본 상태 변경을 먼저 계산한 뒤, 사용자가 원하는 제한만 덧붙인다
const limitedReducer: CartReducer = (state, action) => {
  const next = cartReducer(state, action); // [!code highlight]
  if (action.type !== "setQuantity" && action.type !== "add") return next;
  return {
    ...next,
    items: next.items.map((item) => ({ ...item, quantity: Math.min(item.quantity, MAX_QUANTITY) })),
  };
};

const { state, setQuantity } = useCart({ reducer: limitedReducer });
`}</CodeBlock>
        <StateReducerDemo />

        <p>
          reducer는 <code>(state, action) → state</code> 형태의 순수 함수라 컴포넌트 없이 테스트할 수 있습니다. 재시도할 때
          error가 사라지는지도 테스트 하나로 확인할 수 있습니다.
        </p>
        <CodeBlock title="patterns/reducer-lifted-state/cart-reducer.test.ts (예시)">{`
import { describe, expect, it } from "vitest";
import { checkoutReducer } from "./cart-reducer";

describe("checkoutReducer", () => {
  it("실패 뒤 재시도하면 error 없이 loading이 된다", () => {
    const failed = checkoutReducer({ status: "idle" }, { type: "checkout/fail", error: "승인 실패" });
    const retrying = checkoutReducer(failed, { type: "checkout/start" });
    expect(retrying).toEqual({ status: "loading" });
  });
});
`}</CodeBlock>
      </Section>

      <Section label="성과" title="다른 값이 보이는 순간과 있을 수 없는 상태가 사라졌다">
        <p>두 장면에서 화면이 잘못 그려진 횟수를 셌습니다. 수량 장면에서는 +버튼을 10번 누르는 동안 선택기와 요약이 다른 수량을 보여 준 순간을 셌습니다. 결제 장면에서는 첫 시도가 실패하고 재시도가 성공할 때까지, 두 표시가 동시에 그려진 렌더를 셌습니다.</p>
        <SubSection title="수량 선택기와 주문 요약">
          <OutcomeTable
            columns={["effect 동기화", "끌어올림"]}
            rows={[
              {
                action: "수량 +버튼을 10번 누릅니다",
                results: [
                  "클릭 하나에 커밋이 세 번 일어나고, 선택기와 요약이 서로 다른 숫자를 보여 준 채로 그려진 순간이 20번 있었습니다",
                  "클릭 하나에 커밋이 한 번이고, 두 영역이 다른 숫자를 보여 준 순간이 없었습니다",
                ],
              },
            ]}
          />
        </SubSection>
        <SubSection title="결제 실패 후 재시도">
          <OutcomeTable
            columns={["useState 여러 개", "Discriminated Union"]}
            rows={[
              {
                action: "첫 시도가 실패한 뒤 다시 시도해 성공합니다",
                results: [
                  "로딩과 오류, 또는 완료와 오류가 함께 그려진 렌더가 2번 있었습니다",
                  "로딩·오류·완료 중 둘 이상이 함께 그려진 렌더가 없었습니다",
                ],
              },
            ]}
          />
        </SubSection>
        <MeasureNote />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>다시 렌더되는 범위가 커집니다.</strong> state가 부모에 있으므로 수량이 바뀔 때마다 부모와 그 아래
              자식이 다시 렌더됩니다. 자식이 무거우면 <code>memo</code>가 필요합니다. 커밋은 1회지만 컴포넌트 렌더 횟수는 줄지
              않을 수 있습니다.
            </li>
            <li>
              <strong>prop drilling은 그대로입니다.</strong> state를 올릴수록 props를 여러 단계 내려야 합니다.
            </li>
            <li>
              <strong>보일러플레이트 코드가 늘었습니다.</strong> action 타입, switch, Discriminated Union 정의가 필요합니다. 필드 하나짜리
              state에는 <code>useState</code>가 낫습니다.
            </li>
            <li>
              <strong>State Reducer는 API를 복잡하게 만듭니다.</strong> action의 모양이 공개 API가 되고, 사용하는 쪽이 상태 변경을
              잘못 덮어쓰면 상태가 항상 지켜야 할 조건이 깨집니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <Section title="트레이드오프">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">패턴</th>
                <th className="py-2 pr-4 font-medium">장점</th>
                <th className="py-2 pr-4 font-medium">단점</th>
                <th className="py-2 font-medium">대안</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {TRADEOFFS.map((row) => (
                <tr key={row.pattern}>
                  <td className="py-3 pr-4 align-top font-medium">{row.pattern}</td>
                  <td className="py-3 pr-4 align-top">{row.pros}</td>
                  <td className="py-3 pr-4 align-top">{row.cons}</td>
                  <td className="py-3 align-top">{row.alt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="font-medium">이럴 땐 쓰지 않는다</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>값을 쓰는 곳이 한 컴포넌트뿐이면 올리지 않습니다. 필요해질 때 올려도 늦지 않습니다.</li>
          <li>서로 독립적인 값은 useState를 나눠 두는 편이 읽기 쉽습니다.</li>
          <li>앱 전체가 읽는 값을 계속 올리면 Context나 스토어로 옮깁니다.</li>
          <li>서버 데이터의 캐시와 재시도를 reducer로 직접 만들지 않습니다.</li>
        </ul>
      </Section>

      <PostFooter>
        <Link href="/topics/patterns/slot" className="underline underline-offset-4">
          ← 이전: Slot
        </Link>
        <Link href="/topics/patterns" className="underline underline-offset-4">
          디자인 패턴 개요 →
        </Link>
      </PostFooter>
    </article>
  );
}
