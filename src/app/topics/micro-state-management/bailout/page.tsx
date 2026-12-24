import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { MutateDemo } from "./_components/mutate-demo";
import { TripleDemo } from "./_components/triple-demo";

const link = "underline underline-offset-4";

export default function BailoutPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="마이크로 상태 관리 · 17.1"
        title="bailout과 업데이트 함수"
        summary="state 객체를 직접 바꾸면 화면이 그대로이고, setQuantity(quantity + 1)을 세 번 불러도 1만 늘어납니다. 두 현상은 React가 다음 state를 어떻게 비교하고 계산하는지 알면 고칠 수 있습니다."
      />

      <Section label="문제" title="수량을 바꿨는데 화면이 그대로이거나 덜 늘어난다">
        <SubSection title="객체를 직접 바꾼 경우">
          <p>
            배송 수량을 객체 state에 담고 <code>order.quantity += 1</code> 다음에 <code>setOrder(order)</code>를 부릅니다. 객체의
            값은 늘었지만 화면의 수량은 그대로입니다. 그러다 다른 state 때문에 카드가 다시 렌더되면 쌓인 값이 한꺼번에
            나타납니다.
          </p>
          <MutateDemo />
          <p>직접 변경 카드는 +1을 누를 때 렌더 횟수가 늘지 않습니다. 새 객체 카드는 누를 때마다 값이 바뀝니다.</p>
        </SubSection>

        <SubSection title="한 클릭에서 세 번 바꾼 경우">
          <p>
            &quot;3개 추가&quot;처럼 같은 setter를 한 이벤트에서 여러 번 부를 때가 있습니다. 값을 넘기면 1만 늘어납니다.
          </p>
          <TripleDemo />
          <p>왼쪽 카드는 누를 때마다 1씩, 오른쪽 카드는 3씩 늘어납니다.</p>
        </SubSection>
      </Section>

      <Section label="해결" title="새 객체를 넘기고, 이전 값이 필요하면 업데이트 함수를 쓴다">
        <SubSection title="1. 같은 객체를 넘기면 bailout된다">
          <p>
            bailout은 state가 그대로일 때 React가 렌더를 건너뛰는 최적화입니다. React는 다음 state를 <code>Object.is</code>로 비교합니다.
            객체는 안의 필드가 아니라 참조를 비교합니다. 직접 바꾼 <code>order</code>는 같은 객체이므로 React에게는 바뀐 것이
            없습니다.
          </p>
          <CodeBlock title="micro-state-management/bailout/_components/mutate-demo.tsx">{`
const [order, setOrder] = useState({ quantity: 1 });

// 버튼의 onClick
order.quantity += 1; // [!code --]
setOrder(order); // [!code --]
setOrder({ ...order, quantity: order.quantity + 1 }); // [!code ++]
`}</CodeBlock>
          <p>
            반대로 안의 값이 같아도 새 객체를 넘기면 React는 다시 렌더합니다. <code>{"setOrder({ ...order })"}</code>는 화면이
            같아도 렌더를 일으킵니다.
          </p>
        </SubSection>

        <SubSection title="2. 업데이트 함수는 직전 결과를 받는다">
          <p>
            <code>quantity</code>는 클릭 핸들러를 만든 렌더의 값입니다. 핸들러 안에서 setter를 불러도 이 변수는 바뀌지 않습니다.
            그래서 세 호출이 모두 <code>1 + 1</code>을 넘깁니다. 업데이트 함수를 넘기면 React가 함수를 순서대로 실행하고, 앞
            함수의 결과를 다음 함수에 넘깁니다.
          </p>
          <CodeBlock title="micro-state-management/bailout/_components/triple-demo.tsx">{`
const [quantity, setQuantity] = useState(1);

// 값: 세 번 모두 1 + 1
setQuantity(quantity + 1); // [!code --]
setQuantity(quantity + 1); // [!code --]
setQuantity(quantity + 1); // [!code --]

// 업데이트 함수: 1 → 2 → 3 → 4
setQuantity((q) => q + 1); // [!code ++]
setQuantity((q) => q + 1); // [!code ++]
setQuantity((q) => q + 1); // [!code ++]
`}</CodeBlock>
          <p>
            업데이트 함수가 받은 값을 그대로 돌려주면 bailout 대상이 됩니다. 예를 들어 재고가 다 찼을 때{" "}
            <code>{"setQuantity((q) => (q < stock ? q + 1 : q))"}</code>는 수량을 바꾸지 않습니다. 여기서 <code>stock</code>은
            남은 재고 수입니다.
          </p>
        </SubSection>

        <SubSection title="3. 같은 값이어도 컴포넌트 함수가 한 번 더 실행될 수 있다">
          <p>
            책은 <code>{"setCount((c) => c)"}</code>가 렌더를 전혀 일으키지 않는다고 설명합니다. 설치된 React 19.3에서는 다릅니다.
            state를 바꿔 렌더한 직후에 같은 값을 넘기면 컴포넌트 함수가 한 번 더 실행됐습니다. 자식 컴포넌트는 렌더되지
            않았고, 그다음 같은 호출부터는 컴포넌트 함수도 실행되지 않았습니다.
          </p>
          <p>
            React 공식 문서도 같은 값이면 자식을 건너뛰지만 컴포넌트를 호출해야 할 때가 있다고 적습니다. 그래서 컴포넌트 함수의
            실행 횟수에 의존하는 코드는 쓰지 않아야 합니다. 화면과 effect의 결과는 달라지지 않습니다.
          </p>
        </SubSection>
      </Section>

      <Section label="비교" title="값을 정해 둘 때는 값을, 이전 값에서 계산할 때는 업데이트 함수를 쓴다">
        <OutcomeTable
          columns={["값 넘기기", "업데이트 함수"]}
          rows={[
            {
              action: "+1을 세 번 호출한다",
              results: ["수량이 1 늘어납니다", "수량이 3 늘어납니다"],
            },
            {
              action: "기준이 되는 값",
              results: ["핸들러를 만든 렌더에서 화면에 보이던 값입니다", "앞선 업데이트까지 반영한 값입니다"],
            },
            {
              action: "어울리는 경우",
              results: ["입력값처럼 다음 값이 이전 값과 상관없을 때", "클릭 수처럼 누른 횟수가 모두 반영돼야 할 때"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>업데이트 함수는 그 state의 이전 값만 받습니다. 함께 바뀌는 다른 state나 props는 이전 렌더의 값을 읽습니다.</li>
            <li>
              새 객체를 만드는 코드는 중첩이 깊을수록 길어집니다. 바뀌는 경로의 객체를 모두 새로 만들어야 합니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/micro-state-management" className={link}>
          ← 개요: 마이크로 상태 관리
        </Link>
        <Link href="/topics/micro-state-management/inline-reducer" className={link}>
          다음: useReducer와 useState의 차이 →
        </Link>
      </PostFooter>
    </article>
  );
}
