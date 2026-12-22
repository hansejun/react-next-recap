import Link from "next/link";
import {
  Callout,
  CodeBlock,
  MeasureNote,
  OutcomeTable,
  PostFooter,
  PostHeader,
  Section,
} from "@/components/post";
import { Term } from "@/components/term";
import { METRIC } from "./_components/metrics";
import { NestingDemo } from "./_components/nesting-demo";
import { RenderPropsDiagram } from "./_components/render-props-diagram";
import { RowsDemo } from "./_components/rows-demo";

const COMPARE: { name: string; position: string; typing: string; rerender: string; readability: string }[] = [
  {
    name: "render props",
    position: "컴포넌트 안의 원하는 위치에 그릴 수 있습니다",
    typing: "함수 인자 타입이 그대로 추론됩니다",
    rerender: "인라인 함수는 렌더마다 새 함수가 만들어져 memo가 효과를 잃습니다",
    readability: "중첩할수록 들여쓰기가 깊어집니다",
  },
  {
    name: "Custom Hook",
    position: "그릴 위치는 훅을 호출하는 컴포넌트가 정합니다(다른 컴포넌트 내부의 위치는 제어할 수 없습니다)",
    typing: "반환 값 타입이 그대로 쓰입니다",
    rerender: "추가 래퍼가 없습니다",
    readability: "한 줄씩 호출해서 들여쓰기가 깊어지지 않습니다",
  },
  {
    name: "HOC",
    position: "컴포넌트 바깥에서 감싸는 것만 가능합니다",
    typing: "주입되는 props의 타입 추론이 어렵습니다",
    rerender: "래퍼마다 렌더할 컴포넌트가 하나씩 늘어납니다",
    readability: "props가 어디서 오는지 코드에 드러나지 않습니다",
  },
  {
    name: "컴포넌트 props (rowComponent)",
    position: "컴포넌트가 정한 자리에 컴포넌트를 넣습니다",
    typing: "props 타입으로 받을 값을 선언합니다",
    rerender: "모듈 최상위에 정의한 컴포넌트는 참조가 고정됩니다",
    readability: "JSX처럼 읽힙니다",
  },
];

export default function RenderPropsPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="디자인 패턴 · 08.6"
        title="Render Props: 그릴 내용을 함수로 넘기기"
        summary="Render Props는 컴포넌트가 상태를 가지고, 그 상태로 무엇을 그릴지는 사용하는 쪽이 함수로 정하는 패턴입니다. 로직을 재사용할 때는 훅이 더 낫지만, 컴포넌트 안의 특정 위치에 그릴 내용을 넘겨야 할 때는 지금도 씁니다. 다만 인라인 함수를 넘기면 memo가 효과를 잃고, 중첩할수록 들여쓰기가 깊어집니다."
      />

      <Section title="한눈에 보기: 구조">
        <p>
          <Term description="컴포넌트의 prop 중 '함수'를 받아 그 함수가 반환한 JSX를 그리는 방식. 이름은 render지만 children 함수도 같은 패턴입니다.">
            render prop
          </Term>
          은 &quot;그리는 방법&quot;을 prop으로 받는 패턴입니다. 로직을 가진 컴포넌트는 내부 상태를 인자로 넘겨 함수를 호출하고,
          반환된 JSX를 자기 자리에 그립니다. 로직은 하나이고 UI는 사용하는 곳마다 다르게 지정할 수 있습니다.
        </p>
        <RenderPropsDiagram />
        <CodeBlock title="patterns/render-props/_components/nesting-demo.tsx" highlightLines={[4]}>{`
function Mouse({ children }: { children: (p: { x: number; y: number }) => ReactNode }) {
  const position = useMouse();
  // 상태를 인자로 넘겨 호출하고, 반환된 JSX를 이 자리에 그린다
  return <Depth>{children(position)}</Depth>;
}

// 사용하는 쪽: 같은 Mouse에 원하는 UI를 넘긴다
<Mouse>{({ x, y }) => <Dot x={x} y={y} />}</Mouse>
`}</CodeBlock>
      </Section>

      <Section title="언제 쓰는가">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            컴포넌트 내부 상태에 따라 <strong>그 컴포넌트 안의 특정 위치</strong>에 무엇을 그릴지 사용하는 쪽이 정해야 할
            때
          </li>
          <li>
            가상 리스트의 행, 테이블의 셀처럼 라이브러리가 반복해서 그리고 각 셀의 내용만 사용하는 쪽이 정할 때. TanStack
            Table의 셀·행 렌더러, react-window의 행 컴포넌트가 이 형태입니다.
          </li>
          <li>
            내부 상태를 받아 그릴 내용을 바꾸는 슬롯. Headless UI의 <code>{"{({ open }) => ...}"}</code>, Formik의{" "}
            <code>{"<Field>"}</code>, React Hook Form의 <code>{"<Controller render>"}</code>이 대표적입니다.
            과거에는 Downshift도 이 방식이었습니다.
          </li>
        </ul>
        <Callout title="지금도 쓰는 패턴인가">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>로직 재사용은 Custom Hooks가 대신합니다.</strong> React 문서도 Hooks를 도입한 이유로 render
              props와 HOC가 만드는 래퍼 중첩을 듭니다. 08.4의 <code>useMouse()</code> 한 줄이 <code>{"<Mouse>"}</code>{" "}
              래퍼를 대신합니다.
            </li>
            <li>
              <strong>그릴 위치가 컴포넌트 내부에 있어야 하는 경우</strong>(가상 리스트의 행, 테이블 셀)와{" "}
              <strong>내부 상태를 받아 그릴 내용을 바꾸는 슬롯</strong>에서는 여전히 씁니다. 훅은 상태를 돌려줄
              뿐, 라이브러리 내부 반복문 안에 JSX를 넣을 수는 없기 때문입니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <Section label="문제" title="래퍼가 겹겹이 쌓이고, 인라인 함수 때문에 memo가 효과를 잃는다">
        <p>
          <strong>문제 1: 로직 재사용을 위해 컴포넌트를 중첩합니다.</strong> 마우스 위치, 창 너비, 온라인 여부가 필요한 화면을
          render props로 만들면 로직마다 컴포넌트와 함수가 한 겹씩 쌓입니다. 데모는 가장 안쪽에서{" "}
          <Term description={METRIC.wrapperDepth.description}>래퍼 깊이</Term>를 읽어 보여 줍니다.
        </p>
        <CodeBlock title="patterns/render-props/_components/nesting-demo.tsx" highlightLines={[2, 4, 6]}>{`
<Mouse>
  {({ x, y }) => (
    <WindowSize>
      {(width) => (
        <Online>
          {(online) => <Readout x={x} y={y} width={width} online={online} />}
        </Online>
      )}
    </WindowSize>
  )}
</Mouse>
`}</CodeBlock>
        <NestingDemo variants={["nested"]} />

        <p>
          <strong>문제 2: 인라인 render 함수는 렌더마다 새 함수입니다.</strong> 1,000행을 그리는 목록이 <code>renderRow</code>
          를 props로 받고 <code>memo</code>로 감싸져 있습니다. 그런데 부모가 <code>{"renderRow={(item) => ...}"}</code>
          처럼 함수를 인라인으로 넘기면, 부모가 렌더될 때마다 새 함수가 만들어져 memo의 비교가 항상 실패합니다. 목록
          데이터와 관계없는 카운터를 올려도 1,000행이 모두 다시 렌더됩니다.
        </p>
        <CodeBlock title="patterns/render-props/_components/rows-demo.tsx" highlightLines={[3]}>{`
<p>카운터: {count}</p>
// 렌더마다 새 함수가 만들어져 memo(RenderList)의 props 비교가 실패한다
<RenderList renderRow={(item) => <span>{item.name}</span>} />
`}</CodeBlock>
        <RowsDemo variants={["inline"]} />
      </Section>

      <Section label="해결" title="로직은 훅으로 옮기고, render 함수는 참조를 고정한다">
        <p>
          <strong>해결 1: 로직 재사용은 훅으로 합니다.</strong> 같은 로직을 훅으로 만들어 호출하면 래퍼 컴포넌트도
          들여쓰기도 사라집니다. 데모에서 래퍼 깊이가 0으로 나옵니다. (render props 버전도 내부에서 같은 훅을 호출합니다.)
        </p>
        <CodeBlock title="patterns/render-props/_components/nesting-demo.tsx">{`
function HookVersion() {
  const { x, y } = useMouse(); // [!code ++]
  const width = useWindowSize(); // [!code ++]
  const online = useOnline(); // [!code ++]
  return <Readout x={x} y={y} width={width} online={online} />;
}
`}</CodeBlock>
        <NestingDemo variants={["nested", "hooks"]} />

        <p>
          <strong>해결 2: render prop이 꼭 필요하면 참조를 고정합니다.</strong> 방법은 두 가지입니다. 첫째, <code>useCallback</code>으로 함수를 고정합니다. 둘째, render 함수 대신 모듈 최상위에 정의한
          행 컴포넌트를 <code>rowComponent</code>로 넘깁니다. 컴포넌트는 정의가 한 번뿐이라 참조가 항상 같습니다.
        </p>
        <CodeBlock title="patterns/render-props/_components/rows-demo.tsx" highlightLines={[2, 9]}>{`
// 방법 1: 의존성 배열이 비어 있으면 함수를 한 번만 만든다
const stableRender = useCallback((item: Item) => <span>{item.name}</span>, []);
<RenderList renderRow={stableRender} />

// 방법 2: 모듈 최상위 컴포넌트를 넘긴다
function Row({ item }: { item: Item }) {
  return <span>{item.name}</span>;
}
<ComponentList rowComponent={Row} />
`}</CodeBlock>
        <p>세 방식에서 같은 카운터 버튼을 눌러 보세요. 목록 데이터는 하나도 바뀌지 않습니다.</p>
        <RowsDemo variants={["inline", "callback", "component"]} />
        <Callout title="useCallback의 한계">
          함수가 부모의 state나 props를 읽으면 의존성 배열에 넣어야 하고, 그 값이 바뀔 때는 새 함수가 만들어져
          행이 다시 렌더됩니다. 이때는 행 컴포넌트가 필요한 값을 직접 구독하거나 props로 받는{" "}
          <code>rowComponent</code> 방식이 의존성 관리를 줄여 줍니다.
        </Callout>
      </Section>

      <Section label="성과" title="래퍼가 사라지고, 카운터를 올려도 목록이 다시 렌더되지 않는다">
        <p>
          목록과 상관없는 카운터 버튼을 한 번 누르고, 다시 렌더된 행이 몇 개인지 셌습니다.
        </p>
        <OutcomeTable
          columns={["render props, 인라인 함수", "훅, 고정한 참조"]}
          rows={[
            {
              action: "마우스·창 너비·온라인 여부 로직을 한 화면에서 쓴다",
              results: [
                "로직마다 컴포넌트와 함수가 한 겹씩 쌓여 코드의 들여쓰기가 깊어집니다",
                "훅 세 줄이면 래퍼 없이 같은 값을 얻습니다",
              ],
            },
            {
              action: "1,000행 목록 옆의 카운터를 한 번 누른다",
              results: [
                "목록 데이터가 그대로인데 1,000행이 모두 다시 렌더됩니다",
                "useCallback으로 고정하거나 rowComponent로 넘기면 다시 렌더되는 행이 없습니다",
              ],
            },
          ]}
        />
        <MeasureNote />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>컴포넌트 내부의 위치는 훅으로 제어할 수 없습니다.</strong> 훅으로 바꿔 래퍼는 사라졌지만, 라이브러리 안 반복문의
              각 항목에 JSX를 넣는 일은 여전히 render prop이나 컴포넌트 props로 해야 합니다.
            </li>
            <li>
              <strong>참조를 고정해도 목록 데이터가 바뀌면 행은 다시 렌더됩니다.</strong> 행이 다시 렌더되지 않는 경우는 &quot;관련 없는
              state&quot;를 올렸을 때뿐입니다. 행 자체의 렌더 비용은 08.8(메모이제이션)과 08.9(가상화)에서 다룹니다.
            </li>
            <li>
              <strong>useCallback은 의존성 배열을 직접 관리해야 합니다.</strong> 의존성이 늘어나면 참조 고정이 쉽게 깨집니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <Section title="트레이드오프">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700">
              <tr>
                <th className="py-2 pr-4 font-medium">방식</th>
                <th className="py-2 pr-4 font-medium">위치 제어</th>
                <th className="py-2 pr-4 font-medium">타입 추론</th>
                <th className="py-2 pr-4 font-medium">다시 렌더</th>
                <th className="py-2 font-medium">가독성</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {COMPARE.map((row) => (
                <tr key={row.name}>
                  <td className="py-3 pr-4 font-medium">{row.name}</td>
                  <td className="py-3 pr-4">{row.position}</td>
                  <td className="py-3 pr-4">{row.typing}</td>
                  <td className="py-3 pr-4">{row.rerender}</td>
                  <td className="py-3">{row.readability}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Callout title="이럴 땐 쓰지 않는다">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              상태 로직을 여러 컴포넌트에서 재사용하는 것이 목적이라면 Custom Hook을 씁니다. 래퍼도 중첩도 생기지 않습니다.
            </li>
            <li>
              render 함수를 넘기는 컴포넌트가 <code>memo</code>로 최적화되어 있다면, 인라인 함수 대신 고정한
              참조나 컴포넌트를 넘깁니다.
            </li>
            <li>
              넘기는 것이 &quot;상태&quot;가 아니라 &quot;고정된 JSX&quot;라면 <code>children</code>이나 슬롯(08.11)이
              더 단순합니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/patterns/compound-components" className="underline underline-offset-4">
          ← 이전: Compound Components
        </Link>
        <Link href="/topics/patterns/hoc" className="underline underline-offset-4">
          다음: 고차 컴포넌트(HOC) →
        </Link>
      </PostFooter>
    </article>
  );
}
