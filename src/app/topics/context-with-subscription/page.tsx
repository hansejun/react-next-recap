import Link from "next/link";
import { BookSource } from "@/components/book-source";
import { Callout, CodeBlock, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { CombineDiagram } from "./_components/combine-diagram";

const link = "underline underline-offset-4";
const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const ROWS = [
  {
    name: "모듈 상태 + 구독",
    perTree: "어렵습니다. 스토어를 하나 더 만들고, 그 스토어를 읽는 컴포넌트도 따로 만듭니다",
    render: "selector가 고른 값이 바뀐 컴포넌트만",
  },
  {
    name: "Context에 상태 값",
    perTree: "됩니다. Provider를 하나 더 둡니다",
    render: "그 Context를 읽는 컴포넌트 모두",
  },
  {
    name: "Context에 스토어 + 구독",
    perTree: "됩니다. Provider를 하나 더 둡니다",
    render: "selector가 고른 값이 바뀐 컴포넌트만",
  },
];

export default function ContextWithSubscriptionOverviewPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="상태 관리 · Context와 구독 함께 쓰기"
        title="Context와 구독 함께 쓰기"
        summary="모듈 상태는 필요한 컴포넌트만 렌더할 수 있지만 트리 어디서나 같은 값입니다. Context는 영역마다 다른 값을 줄 수 있지만 읽는 컴포넌트를 모두 렌더합니다. Context에 스토어를 담고 컴포넌트가 그 스토어를 구독하면 두 가지를 함께 얻습니다."
      />

      <Section title="왜 필요한가">
        <p>
          모듈 상태는 파일 최상위에 선언한 값입니다. 모듈은 한 번만 실행되므로 값도 하나입니다. 상품 두 개를 나란히
          비교하는 화면처럼 영역마다 다른 값이 필요하면 스토어를 영역 수만큼 만들어야 합니다. 그 스토어를 직접 import하는
          컴포넌트도 영역마다 따로 필요합니다.
        </p>
        <p>
          <Link href="/topics/context-state" className={link}>
            Context
          </Link>
          는 컴포넌트 위치에 따라 다른 값을 줍니다. 대신 객체 하나를 담으면 필드 하나만 바뀌어도 그 Context를 읽는
          컴포넌트가 모두 다시 렌더됩니다. 구독은 컴포넌트가 고른 값이 바뀔 때만 렌더하는 방법입니다.
        </p>
      </Section>

      <Section title="세 방식이 렌더하는 범위">
        <p>아래 도식은 같은 화면을 세 방식으로 만들고 한 영역의 수량만 바꾼 결과입니다.</p>
        <CombineDiagram />
        <p>
          셋째 칸에서는 영역 B 전체와 영역 A의 색상이 그대로입니다. 영역을 나누는 일은 Context가, 렌더할 컴포넌트를 고르는
          일은 구독이 맡기 때문입니다.
        </p>
      </Section>

      <Section title="핵심 개념">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">방식</th>
                <th className="py-2 pr-4 font-medium">영역마다 다른 값</th>
                <th className="py-2 font-medium">값이 바뀌면 렌더되는 곳</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {ROWS.map((row) => (
                <tr key={row.name}>
                  <td className="py-3 pr-4 align-top font-medium">{row.name}</td>
                  <td className="py-3 pr-4 align-top">{row.perTree}</td>
                  <td className="py-3 align-top">{row.render}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <SubSection title="Context에는 스토어를 담는다">
          <p>
            스토어는 현재 값을 읽는 <code>getState</code>, 값을 바꾸는 <code>setState</code>, 변경을 알려 주는{" "}
            <code>subscribe</code>를 가진 객체입니다. 만드는 방법은{" "}
            <Link href="/topics/module-state/subscription" className={link}>
              20.1
            </Link>
            과{" "}
            <Link href="/topics/use-sync-external-store/global-store" className={link}>
              10.4
            </Link>
            에서 다뤘습니다. Provider는 이 객체를 Context의 값으로 내려 줍니다. 값을 바꿔도 객체는 같으므로 Context는
            변경을 전파하지 않습니다.
          </p>
          <CodeBlock title="사용 예">{`
// ProductStoreProvider와 useProductSelector의 구현은 21.1에 있다
<ProductStoreProvider initialState={{ quantity: 1, color: "검정" }}>
  <Quantity />
</ProductStoreProvider>

function Quantity() {
  // 가장 가까운 Provider의 스토어에서 quantity만 구독한다
  const quantity = useProductSelector((state) => state.quantity);
  return <p>{quantity}</p>;
}
`}</CodeBlock>
        </SubSection>

        <SubSection title="렌더는 구독이 일으킨다">
          <p>
            컴포넌트는 Context에서 스토어를 꺼내 <code>useSyncExternalStore</code>로 구독합니다. 이 훅은 스토어가 알릴
            때마다{" "}
            <Term description="컴포넌트가 스토어 상태에서 필요한 값을 골라 돌려주는 함수. 예: (state) => state.quantity">
              selector
            </Term>
            가 고른 값을 다시 읽습니다. 그리고 이전 값과 다를 때만 컴포넌트를 렌더합니다.
          </p>
        </SubSection>

        <SubSection title="Provider를 겹치면 가장 가까운 스토어를 읽는다">
          <p>
            Context의 규칙이 그대로 적용됩니다. Provider 안에 Provider를 두면 안쪽 컴포넌트는 안쪽 스토어를 읽습니다.
            같은 컴포넌트를 어느 Provider 아래에 두는지가 읽는 스토어를 정합니다.
          </p>
          <CodeBlock title="사용 예">{`
// ProductStoreProvider와 Quantity는 위 예와 같다
<ProductStoreProvider initialState={{ quantity: 1, color: "검정" }}>
  <Quantity /> {/* 1 */}
  <ProductStoreProvider initialState={{ quantity: 5, color: "흰색" }}>
    <Quantity /> {/* 5. 바깥 스토어와 따로 바뀐다 */}
  </ProductStoreProvider>
</ProductStoreProvider>
`}</CodeBlock>
        </SubSection>
      </Section>

      <Section title="주의할 점">
        <Callout title="영역마다 값이 다를 필요가 없으면 모듈 상태로 충분합니다">
          저자는 트리 최상위에 Provider 하나만 둘 상황이라면 모듈 상태와 구독으로 대신할 수 있고, 그 편이 나을 수도
          있다고 봅니다. 영역마다 값이 달라야 할 때 이 조합을 씁니다.
        </Callout>
        <Callout title="Provider가 없을 때의 동작을 정해야 합니다">
          <code>createContext</code>에 기본 스토어를 넣으면 Provider 없이도 동작합니다. <code>null</code>을 넣고 훅에서
          검사하면 오류가 납니다. 두 방법의 차이는 21.1에 있습니다.
        </Callout>
        <Callout title="라이브러리도 같은 구조를 지원합니다">
          Zustand는 <code>createStore</code>로 만든 스토어를 Context에 담고 <code>useStore</code>로 읽는 방법을 README에서
          안내합니다. props로 초기값을 정해야 할 때 쓰는 방식입니다.
        </Callout>
      </Section>

      <Section title="실습">
        <p>21.1에서는 상품 비교 화면의 두 패널로, 스토어를 공유할 때의 문제와 Provider로 나눈 결과를 확인합니다.</p>
        <ol className="space-y-2">
          <li>
            <Link href="/topics/context-with-subscription/scoped-store" className={link}>
              21.1 하위 트리마다 다른 스토어 쓰기
            </Link>
          </li>
        </ol>
      </Section>

      <BookSource chapter={5} title="리액트 컨텍스트와 구독을 이용한 컴포넌트 상태 공유" />

      <PostFooter>
        <span />
        <Link href="/topics/context-with-subscription/scoped-store" className={link}>
          다음: 하위 트리마다 다른 스토어 →
        </Link>
      </PostFooter>
    </article>
  );
}
