import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { NewObjectDemo, PickDemo, ShallowDemo, WholeStoreDemo } from "./_components/cart-demos";

const OVERVIEW = "/topics/zustand";
const NEXT = "/topics/zustand/immutable-list";
const FILE = "zustand/selector/_components/cart-demos.tsx";
const link = "underline underline-offset-4";

export default function SelectorPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="Zustand · 23.1"
        title="selector와 useShallow: 필요한 값만 구독하기"
        summary="selector 없이 스토어를 읽으면 쓰지 않는 값이 바뀌어도 다시 렌더됩니다. selector로 값을 고르면 렌더가 줄지만, 호출마다 새 객체를 반환하면 버전 5에서는 오류가 납니다. useShallow는 속성이 같은 객체를 다시 써서 이 문제를 막습니다."
      />

      <Section label="문제" title="selector를 잘못 쓰면 렌더가 늘거나 화면이 멈춘다">
        <p>
          장바구니 스토어에 사과 수량, 배 수량, 배송 메모가 있습니다. 카드 네 개가 사과, 배, 총 수량, 배송 메모를 하나씩
          보여 줍니다. 코드의 <code>RenderCard</code>는 값과 렌더 횟수를 함께 보여 주는 카드입니다. 먼저 모든 카드가 <code>useWholeCart()</code>를 인자 없이 부릅니다.
        </p>
        <CodeBlock title={FILE}>{`
import { create } from "zustand";

type Cart = { apple: number; pear: number; memo: string };

const useWholeCart = create<Cart>()(() => ({ apple: 2, pear: 2, memo: "문 앞" }));

function WholeApple() {
  const { apple } = useWholeCart(); // [!code highlight]
  return <RenderCard title="사과" value={apple} />;
}
// ... 배, 총 수량, 배송 메모 카드도 같은 방식
`}</CodeBlock>
        <WholeStoreDemo />
        <p>
          배송 메모만 바꿔도 과일 카드 세 개가 &quot;값은 그대로인데 렌더&quot;가 됩니다. selector가 없으면 컴포넌트가
          받는 값은 상태 객체 전체입니다. <code>setState</code>는 매번 새 상태 객체를 만들므로 어떤 속성이 바뀌어도 결과가
          달라집니다.
        </p>

        <SubSection title="값 두 개를 객체로 묶어 반환하면 오류가 난다">
          <p>
            카드 하나가 사과와 배를 함께 쓴다면 객체로 묶어 반환하고 싶어집니다. 아래 버튼은 그런 selector를 쓰는 카드를
            마운트합니다. <code>useBrokenCart</code>처럼 이 뒤에 나오는 스토어는 데모끼리 값이 섞이지 않게 같은 모양으로 따로 만든
            것입니다.
          </p>
          <CodeBlock title={FILE}>{`
function BrokenSummary() {
  // 호출할 때마다 새 객체를 만든다
  const { apple, pear } = useBrokenCart((state) => ({ apple: state.apple, pear: state.pear })); // [!code highlight]
  return <p>사과 {apple}개, 배 {pear}개</p>;
}
`}</CodeBlock>
          <NewObjectDemo />
          <p>
            개발 모드에서는 <code>Maximum update depth exceeded</code> 오류가 납니다. 프로덕션 빌드의 React는 같은 오류를
            줄인 메시지(<code>Minified React error #185</code>)로 보여 줍니다. 콘솔에는{" "}
            <code>The result of getSnapshot should be cached to avoid an infinite loop</code>이라는 경고도 남습니다. 데모는
            오류를 <Term description="하위 컴포넌트가 렌더하다 던진 오류를 받아 대체 화면을 보여 주는 컴포넌트.">에러 바운더리</Term>
            로 받아 페이지 전체가 멈추지 않게 했습니다.
          </p>
          <p>
            React는 스토어의 현재 값이 직전에 읽은 값과 <code>Object.is</code>로 같은지 확인합니다. 새 객체는 내용이 같아도
            다른 값입니다. 그래서 React는 값이 또 바뀌었다고 보고 다시 렌더합니다. 다시 렌더하면 selector는 또 새 객체를
            만듭니다.
          </p>
          <Callout title="책과 다른 점">
            책은 이런 selector가 불필요한 렌더를 만든다고 설명합니다. 버전 3에서는 그랬습니다. 지금의 5.1.1은 selector를{" "}
            <code>useSyncExternalStore</code>에 그대로 연결해 오류가 납니다. 비교 함수를 받는{" "}
            <code>createWithEqualityFn</code>에 같은 selector를 넘겨 보면 책의 설명대로 동작했습니다. 관계없는 속성만 바꿔도
            한 번 더 렌더됐고 오류는 없었습니다.
          </Callout>
        </SubSection>
      </Section>

      <Section label="해결" title="값을 하나씩 고르거나 useShallow로 감싼다">
        <SubSection title="selector로 값을 하나씩 고른다">
          <p>
            카드마다 필요한 값만 반환하게 합니다. 숫자와 문자열은 값이 같으면 <code>Object.is</code>도 같으므로 새 객체
            문제가 없습니다.
          </p>
          <CodeBlock title={FILE}>{`
const apple = usePickCart((state) => state.apple);
const memo = usePickCart((state) => state.memo);
// 합계도 selector 안에서 계산한다
const total = usePickCart((state) => state.apple + state.pear); // [!code highlight]
`}</CodeBlock>
          <PickDemo />
          <p>
            메모를 바꾸면 메모 카드만 렌더됩니다. &quot;배 1개를 사과로&quot;를 누르면 사과와 배는 바뀌지만 합은 그대로라서
            총 수량 카드는 렌더되지 않습니다.
          </p>
          <p>
            사과와 배를 따로 골라 컴포넌트에서 더하면 결과가 다릅니다. 두 값 중 하나만 바뀌어도 렌더되므로 합이 같아도
            다시 렌더됩니다.
          </p>
          <CodeBlock title="따로 골라 더하기">{`
const apple = usePickCart((state) => state.apple);
const pear = usePickCart((state) => state.pear);
const total = apple + pear; // 합이 그대로여도 apple이나 pear가 바뀌면 렌더된다
`}</CodeBlock>
        </SubSection>

        <SubSection title="객체가 필요하면 useShallow로 감싼다">
          <p>
            <code>useShallow</code>는 selector를 받아 새 selector를 돌려줍니다. 새 결과를 이전 결과와 속성별로 비교해 모두
            같으면 이전 객체를 그대로 돌려줍니다. React가 받는 참조가 바뀌지 않으므로 오류도 불필요한 렌더도 없습니다.
          </p>
          <CodeBlock title={FILE}>{`
import { useShallow } from "zustand/react/shallow";

function ShallowSummary() {
  const { apple, pear } = useShallowCart(
    useShallow((state) => ({ apple: state.apple, pear: state.pear })), // [!code highlight]
  );
  return <RenderCard title="과일 요약 (사과 / 배)" value={\`\${apple} / \${pear}\`} />;
}
`}</CodeBlock>
          <ShallowDemo />
          <p>
            배송 메모를 바꾸면 과일 요약 카드는 &quot;렌더 안 됨&quot;입니다. 사과를 늘리면 객체의 속성이 달라져 카드가
            렌더됩니다.
          </p>
        </SubSection>

        <SubSection title="비교 함수를 직접 정해야 한다면 createWithEqualityFn">
          <p>
            버전 4까지는 <code>useStore(selector, shallow)</code>처럼 둘째 인자로 비교 함수를 넘겼습니다. 버전 5의{" "}
            <code>create</code>가 만든 훅은 이 인자를 쓰지 않습니다. 비교 함수가 필요하면 <code>zustand/traditional</code>의{" "}
            <code>createWithEqualityFn</code>으로 스토어를 만듭니다. 이 진입점은 <code>use-sync-external-store</code> 패키지가
            필요합니다.
          </p>
          <CodeBlock title="비교 함수를 받는 스토어">{`
import { createWithEqualityFn } from "zustand/traditional";
import { shallow } from "zustand/shallow";

const useCart = createWithEqualityFn<Cart>()(() => ({ apple: 2, pear: 2, memo: "문 앞" }));

const fruit = useCart((state) => ({ apple: state.apple, pear: state.pear }), shallow);
`}</CodeBlock>
        </SubSection>
      </Section>

      <Section label="비교" title="값 하나는 selector로, 묶은 값은 useShallow로 고른다">
        <p>네 방식의 결과를 같은 스토어 구조에서 확인했습니다.</p>
        <OutcomeTable
          columns={["selector 없음", "하나씩 고르기", "새 객체 반환", "useShallow"]}
          rows={[
            {
              action: "카드를 마운트합니다",
              results: ["나타납니다", "나타납니다", "오류가 납니다", "나타납니다"],
            },
            {
              action: "배송 메모를 바꿉니다",
              results: [
                "과일 카드까지 모두 렌더됩니다",
                "메모 카드만 렌더됩니다",
                "카드가 없어 확인할 수 없습니다",
                "과일 카드는 렌더되지 않습니다",
              ],
            },
          ]}
        />
        <p>
          컴포넌트 하나가 값 하나를 쓰면 하나씩 고르는 방식이 가장 단순합니다. 여러 값을 한 번에 받거나{" "}
          <code>Object.keys</code>처럼 배열을 만들어 반환하면 <code>useShallow</code>를 씁니다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <code>useShallow</code>는 한 단계만 비교합니다. <code>{`[{ count: state.apple }]`}</code>처럼 안쪽에 새 객체를
              만드는 selector는 감싸도 같은 오류가 납니다.
            </li>
            <li>
              selector는 직접 써야 합니다. 값을 새로 쓰기 시작하면 selector도 고쳐야 합니다.
            </li>
            <li>selector는 스토어가 바뀔 때마다 실행됩니다. 무거운 계산은 렌더를 줄여도 계산 비용이 남습니다.</li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href={OVERVIEW} className={link}>
          ← 개요: Zustand
        </Link>
        <Link href={NEXT} className={link}>
          다음: 배열 상태를 불변으로 업데이트하기 →
        </Link>
      </PostFooter>
    </article>
  );
}
