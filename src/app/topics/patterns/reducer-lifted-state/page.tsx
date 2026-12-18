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
    pros: "단일 출처라 동기화 코드가 사라진다.",
    cons: "state가 바뀌면 부모와 그 아래가 다시 렌더된다. 깊어지면 prop drilling.",
    alt: "Context, 외부 스토어(Zustand, useSyncExternalStore)",
  },
  {
    pattern: "useReducer",
    pros: "전이가 한곳에 모이고 순수 함수라 테스트가 쉽다. 판별 유니온으로 불가능한 상태를 막는다.",
    cons: "action 타입과 switch 보일러플레이트. 필드 하나짜리 state에는 과하다.",
    alt: "useState, useActionState(폼 제출)",
  },
  {
    pattern: "State Reducer",
    pros: "훅 코드를 고치지 않고 사용자가 동작을 바꾼다. 확장 지점이 하나다.",
    cons: "reducer에 넘기는 action·state가 공개 API가 되어 바꾸기 어렵다. 사용자가 전이를 잘못 덮으면 불변식이 깨진다.",
    alt: "옵션 props(max), 제어 props, Compound Components",
  },
  {
    pattern: "서버 상태",
    pros: "-",
    cons: "reducer로 직접 만들면 캐시·재시도·중복 요청을 다시 구현하게 된다.",
    alt: "TanStack Query 같은 서버 상태 도구",
  },
];

export default function ReducerLiftedStatePage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="디자인 패턴 · 08.12"
        title="Reducer & Lifted State: 상태를 올리고, 전이를 한곳에 모으기"
        summary="여러 컴포넌트가 같은 값을 보여 주면 state를 공통 부모로 올려 단일 출처로 만들고, 서로 묶여 바뀌는 state는 reducer로 전이를 한곳에 모은다. 각자 state를 effect로 맞추면 어긋난 화면과 추가 렌더가 생기고, 독립된 useState 여러 개는 불가능한 상태를 만든다."
      />

      <Section title="한눈에 보기: 구조">
        <p>
          네 가지가 한 묶음이다. (a) state를 올려 단일 출처를 만들고, (b) 올린 state의 전이를 reducer로 모으며, (c)
          그 reducer를 사용자가 넘길 수 있게 열어 두고(
          <Term description="제어의 역전. 라이브러리가 기본 상태 전이를 갖고, 사용자가 reducer를 넘겨 그 결과를 가로채 덧붙이거나 바꾸게 하는 패턴. Downshift의 stateReducer가 대표적이다.">State Reducer</Term>
          ), (d) 값을 부모가 가지면 <Term description="value와 onChange로 부모가 값을 소유하는 컴포넌트. 반대로 defaultValue만 받고 내부 state로 동작하는 것이 비제어 컴포넌트다.">제어 컴포넌트</Term>가 된다.
        </p>
        <LiftedStateDiagram />
      </Section>

      <Section title="언제 쓰나">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>끌어올리기</strong>: 여러 컴포넌트가 같은 데이터를 보여 주거나 바꿀 때(수량 선택기와 주문 요약).
          </li>
          <li>
            <strong>reducer</strong>: 상태 필드가 여러 개이고 서로 묶여 바뀔 때(<code>isLoading</code>,{" "}
            <code>error</code>, <code>data</code>), 전이 규칙을 테스트하고 싶을 때.
          </li>
          <li>
            <strong>State Reducer</strong>: 헤드리스 컴포넌트·훅을 사용자가 커스터마이즈해야 할 때. Downshift의{" "}
            <code>stateReducer</code>가 대표 사례다.
          </li>
        </ul>
        <Callout title="지금도 쓰나">
          현역 기본기다. 다만 범위에 따라 도구가 갈린다. 공유 범위가 형제 몇 개를 넘어 앱 전반으로 넓어지면 Context(+
          reducer)나 외부 스토어(Zustand, <code>useSyncExternalStore</code>)로 넘어간다. 서버에서 온 데이터는
          reducer로 직접 다루지 않고 TanStack Query 같은 서버 상태 도구에 맡긴다. 폼 제출의 pending·error 상태는
          React 19의 <code>useActionState</code>가 대신 관리한다. 또 props로 받은 값을 state로 복사해 effect로
          맞추는 코드는 안티패턴이다(React Compiler와 무관하다). 파생 값은 렌더 중에 계산한다.
        </Callout>
      </Section>

      <Section label="문제" title="어긋난 화면과 불가능한 상태">
        <p>장바구니 화면이다. 문제가 둘이다.</p>
        <p>
          <strong>문제 1: 각자 state를 두고 effect로 맞춘다.</strong> 수량 선택기(상품 목록 쪽)와 주문 요약(사이드바)이
          각자 수량을 갖고, 선택기가 effect로 부모에 알리고, 요약이 받은 값을 다시 자기 state에 복사한다. +를 눌러
          보자. 클릭 하나에 커밋이 여러 번 일어나고, 그 사이 두 영역이 다른 숫자를 보여 준다.
        </p>
        <CartSyncDemo variants={["bad"]} />
        <CodeBlock title="patterns/reducer-lifted-state/_components/cart-demo.tsx (bad)">{`
function BadPicker({ onChange }) {
  const [qty, setQty] = useState(1); // [!code highlight]
  // 바뀐 값을 effect로 부모에 알린다 → 커밋이 한 번 더 일어난다
  useEffect(() => { onChange(qty); }, [qty, onChange]);
  // ...
}

function BadSummary({ qty }) {
  const [shown, setShown] = useState(qty); // [!code highlight]
  // props를 state로 복사하고 effect로 맞춘다 → 또 한 번 커밋
  useEffect(() => { setShown(qty); }, [qty]);
  // ...
}
`}</CodeBlock>

        <p>
          <strong>문제 2: 독립된 useState 여러 개.</strong> 결제 버튼의 상태를 <code>isLoading</code>,{" "}
          <code>error</code>, <code>data</code>로 나눠 관리한다. 결제하기를 누르면 첫 시도는 실패한다. 그다음
          &quot;다시 시도&quot;를 눌러 보자. 재시도 때 <code>error</code>를 지우는 것을 깜빡해서 로딩 중인데 오류도
          보이고, 성공한 뒤에도 오류가 남는다.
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

      <Section label="해결" title="올리고, 모으고, 열어 두기">
        <p>
          <strong>① 수량 state를 공통 부모로 올린다.</strong> 선택기와 요약은 같은 값을 props로 받는다. 복사본이 없으니
          동기화 effect도, 어긋난 순간도 없다. 클릭 하나가 부모 state 변경 하나, 커밋 하나다.
        </p>
        <CartSyncDemo variants={["good"]} />
        <CodeBlock title="patterns/reducer-lifted-state/_components/cart-demo.tsx (good)" highlightLines={[1, 4, 5]}>{`
const { state, setQuantity } = useCart();
const item = state.items[0];

<GoodPicker qty={item.quantity} onChange={(next) => setQuantity(item.id, next)} />
<SummaryView variant="good" qty={item.quantity} />
`}</CodeBlock>

        <p>
          <strong>② 전이를 reducer로 모으고, 결제 상태는 판별 유니온으로 둔다.</strong>{" "}
          <Term description="공통 필드(status)의 값에 따라 나머지 필드의 모양이 정해지는 유니온 타입. status를 확인하면 타입스크립트가 가능한 필드를 좁혀 준다.">판별 유니온</Term>은
          status 하나가 상태를 정하므로 &quot;로딩 중인데 오류도 있음&quot;이 표현될 수 없다. 재시도(
          <code>error → loading</code>)는 reducer가 새 객체를 만들어 error 필드가 따라오지 않는다.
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
      // 재시도(error → loading)에서도 error 필드가 따라오지 않는다
      return state.status === "idle" || state.status === "error" ? { status: "loading" } : state; // [!code highlight]
    // ...
  }
}
`}</CodeBlock>
        <CheckoutDemo variants={["good"]} />

        <p>
          <strong>③ State Reducer로 reducer를 열어 둔다.</strong> <code>useCart</code>가{" "}
          <code>reducer</code> 옵션을 받으면, 사용자는 기본 전이를 먼저 계산한 뒤 자기 규칙만 덧붙인다. 아래는 훅을
          고치지 않고 &quot;수량 최대 5개&quot;를 추가한 예다.
        </p>
        <CodeBlock title="patterns/reducer-lifted-state/_components/state-reducer-demo.tsx">{`
// 기본 전이를 먼저 계산한 뒤, 사용자가 원하는 제한만 덧붙인다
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
          reducer는 <code>(state, action) → state</code>인 순수 함수라 컴포넌트 없이 테스트할 수 있다. 재시도 시
          error가 사라지는지도 한 줄로 확인한다.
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

      <Section label="성과" title="어긋난 화면과 불가능한 상태가 렌더되지 않았다">
        <SubSection title="수량 선택기와 주문 요약">
          <OutcomeTable
            columns={["effect 동기화", "끌어올림"]}
            rows={[
              {
                action: "수량 +버튼을 10번 누른다",
                results: [
                  "클릭 하나에 커밋이 세 번 일어나고, 선택기와 요약이 서로 다른 숫자를 보여 준 채로 그려진 순간이 20번 있었다",
                  "클릭 하나에 커밋이 한 번이고, 두 영역이 어긋난 순간이 없었다",
                ],
              },
            ]}
          />
        </SubSection>
        <SubSection title="결제 실패 후 재시도">
          <OutcomeTable
            columns={["useState 여러 개", "판별 유니온"]}
            rows={[
              {
                action: "첫 시도가 실패한 뒤 다시 시도해 성공한다",
                results: [
                  "로딩과 오류, 또는 완료와 오류가 함께 그려진 렌더가 2번 있었다",
                  "로딩·오류·완료 중 둘 이상이 함께 그려진 렌더가 없었다",
                ],
              },
            ]}
          />
        </SubSection>
        <p>
          수량은 +버튼을 10번 누르는 동안 선택기와 요약이 서로 다른 수량을 보여 준 순간을 셌고, 결제는 첫 시도가
          실패한 뒤 재시도해 성공할 때까지 둘 이상의 표시가 동시에 그려진 렌더를 셌다.
        </p>
        <MeasureNote />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>부모 리렌더 범위가 커진다.</strong> state가 부모에 있으므로 수량이 바뀔 때마다 부모와 그 아래
              자식이 다시 렌더된다. 자식이 무거우면 <code>memo</code>가 필요하다. 커밋은 1회지만 컴포넌트 렌더는 줄지
              않을 수 있다.
            </li>
            <li>
              <strong>prop drilling은 그대로다.</strong> 올릴수록 props를 여러 단계 내려야 한다.
            </li>
            <li>
              <strong>보일러플레이트가 늘었다.</strong> action 타입, switch, 판별 유니온 정의가 필요하다. 필드 하나짜리
              state에는 <code>useState</code>가 낫다.
            </li>
            <li>
              <strong>State Reducer는 API 복잡도를 올린다.</strong> action 모양이 공개 약속이 되고, 사용자가 전이를
              잘못 덮으면 불변식이 깨진다.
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
          <li>값을 쓰는 곳이 한 컴포넌트뿐이면 올리지 않는다. 필요해질 때 올려도 늦지 않다.</li>
          <li>서로 독립적인 값은 useState를 나눠 두는 편이 읽기 쉽다.</li>
          <li>앱 전반이 읽는 값을 계속 올리면 Context나 스토어로 옮긴다.</li>
          <li>서버 데이터의 캐시·재시도를 reducer로 직접 만들지 않는다.</li>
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
