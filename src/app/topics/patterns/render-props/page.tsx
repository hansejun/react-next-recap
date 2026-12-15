import Link from "next/link";
import {
  Callout,
  CodeBlock,
  MetricTable,
  PostFooter,
  PostHeader,
  Section,
  type Metric,
} from "@/components/post";
import { Term } from "@/components/term";
import { MEASURED, METRIC } from "./_components/metrics";
import { NestingDemo } from "./_components/nesting-demo";
import { RenderPropsDiagram } from "./_components/render-props-diagram";
import { RowsDemo } from "./_components/rows-demo";

const { nesting, rows } = MEASURED;

const metrics: Metric[] = [
  { ...METRIC.wrapperDepth, before: nesting.wrapperDepth.before, after: nesting.wrapperDepth.after, change: nesting.wrapperDepth.change },
  { ...METRIC.indentSteps, before: nesting.indentSteps.before, after: nesting.indentSteps.after, change: nesting.indentSteps.change },
  {
    ...METRIC.rowRenders,
    name: "행 렌더 횟수 (useCallback)",
    before: rows.inline,
    after: rows.callback,
    change: rows.changeCallback,
  },
  {
    ...METRIC.rowRenders,
    name: "행 렌더 횟수 (rowComponent)",
    before: rows.inline,
    after: rows.component,
    change: rows.changeComponent,
  },
];

const COMPARE: { name: string; position: string; typing: string; rerender: string; readability: string }[] = [
  {
    name: "render props",
    position: "컴포넌트 내부 원하는 자리에 그릴 수 있다",
    typing: "함수 인자 타입이 그대로 추론된다",
    rerender: "인라인 함수는 매 렌더 새 참조, memo를 깬다",
    readability: "중첩하면 피라미드가 된다",
  },
  {
    name: "Custom Hook",
    position: "렌더 위치는 호출하는 컴포넌트가 정한다 (내부 자리는 제어할 수 없다)",
    typing: "반환 값 타입이 그대로 쓰인다",
    rerender: "추가 래퍼가 없다",
    readability: "한 줄씩, 평평하다",
  },
  {
    name: "HOC",
    position: "래퍼 바깥에서만 감쌀 수 있다",
    typing: "주입되는 props 타입 추론이 어렵다",
    rerender: "래퍼마다 렌더 한 겹 추가",
    readability: "props가 어디서 오는지 암묵적이다",
  },
  {
    name: "컴포넌트 props (rowComponent)",
    position: "컴포넌트가 정한 자리에 컴포넌트를 끼운다",
    typing: "props 타입을 계약으로 선언한다",
    rerender: "모듈 최상위 컴포넌트면 참조가 고정이다",
    readability: "JSX처럼 읽힌다",
  },
];

export default function RenderPropsPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="디자인 패턴 · 08.6"
        title="Render Props: 무엇을 그릴지 함수로 넘기기"
        summary="컴포넌트가 상태를 들고 있고, 그 상태로 무엇을 그릴지는 사용하는 쪽이 함수로 정한다. 로직 재사용은 훅이 더 낫지만, 내부 자리에 렌더를 끼워 넣어야 할 때는 지금도 쓴다. 다만 인라인 함수는 memo를 깨뜨리고, 중첩은 피라미드를 만든다."
      />

      <Section title="한눈에 보기: 구조">
        <p>
          <Term description="컴포넌트의 prop 중 '함수'를 받아 그 함수가 반환한 JSX를 그리는 방식. 이름은 render지만 children 함수도 같은 패턴이다.">
            render prop
          </Term>
          은 &quot;그리는 방법&quot;을 prop으로 받는 패턴이다. 로직 컴포넌트는 내부 상태를 인자로 함수를 호출하고,
          반환된 JSX를 자기 자리에 그린다. 로직은 하나인데 UI는 사용하는 곳마다 다르게 끼울 수 있다.
        </p>
        <RenderPropsDiagram />
        <CodeBlock title="patterns/render-props/_components/nesting-demo.tsx" highlightLines={[4]}>{`
function Mouse({ children }: { children: (p: { x: number; y: number }) => ReactNode }) {
  const position = useMouse();
  // 상태를 인자로 넘겨 호출하고, 반환된 JSX를 이 자리에 그린다
  return <Depth>{children(position)}</Depth>;
}

// 사용하는 쪽: 같은 Mouse에 원하는 UI를 끼운다
<Mouse>{({ x, y }) => <Dot x={x} y={y} />}</Mouse>
`}</CodeBlock>
      </Section>

      <Section title="언제 쓰나">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            컴포넌트 내부 상태에 따라 <strong>그 컴포넌트 안의 특정 위치</strong>에 무엇을 그릴지 사용자가 정해야 할
            때.
          </li>
          <li>
            가상 리스트의 행, 테이블의 셀처럼 라이브러리가 반복을 돌리고 각 칸의 내용만 사용자가 정할 때. TanStack
            Table의 셀·행 렌더러, react-window의 행 컴포넌트가 이 형태다.
          </li>
          <li>
            내부 상태를 받아 렌더를 바꾸는 슬롯. Headless UI의 <code>{"{({ open }) => ...}"}</code>, Formik의{" "}
            <code>{"<Field>"}</code>, React Hook Form의 <code>{"<Controller render>"}</code>이 대표적이다.
            과거에는 Downshift도 이 방식이었다.
          </li>
        </ul>
        <Callout title="지금도 쓰나">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>로직 재사용 목적은 Custom Hooks로 대체됐다.</strong> React 문서도 Hooks 도입 동기로 render
              props와 HOC가 만드는 래퍼 중첩을 든다. 08.4의 <code>useMouse()</code> 한 줄이 <code>{"<Mouse>"}</code>{" "}
              래퍼를 대신한다.
            </li>
            <li>
              <strong>렌더 위치가 컴포넌트 내부에 있어야 하는 경우</strong>(가상 리스트의 행, 테이블 셀)와{" "}
              <strong>내부 상태를 받아 렌더를 커스터마이즈하는 슬롯</strong>으로는 여전히 쓰인다. 훅은 상태를 돌려줄
              뿐, 라이브러리 내부 반복문 안에 JSX를 끼울 수는 없기 때문이다.
            </li>
          </ul>
        </Callout>
      </Section>

      <Section label="문제" title="래퍼가 쌓이고, 함수가 memo를 깬다">
        <p>
          <strong>문제 1: 로직 재사용을 위해 중첩한다.</strong> 마우스 위치, 창 너비, 온라인 여부가 필요한 화면을
          render props로 만들면 로직마다 컴포넌트와 함수가 한 겹씩 쌓인다. 데모는 가장 안쪽에서{" "}
          <Term description={METRIC.wrapperDepth.description}>래퍼 깊이</Term>를 읽어 보여 준다.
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
          <strong>문제 2: 인라인 render 함수가 매번 새 함수다.</strong> 1,000행을 그리는 목록이 <code>renderRow</code>
          를 props로 받고 <code>memo</code>로 감싸져 있다. 그런데 부모가 <code>{"renderRow={(item) => ...}"}</code>
          처럼 함수를 인라인으로 넘기면, 부모가 렌더될 때마다 새 함수가 만들어져 memo의 비교가 항상 실패한다. 목록
          데이터와 관계없는 카운터를 올려도 1,000행이 모두 다시 렌더된다.
        </p>
        <CodeBlock title="patterns/render-props/_components/rows-demo.tsx" highlightLines={[3]}>{`
<p>카운터: {count}</p>
// 매 렌더 새 함수 → memo(RenderList)의 props 비교 실패
<RenderList renderRow={(item) => <span>{item.name}</span>} />
`}</CodeBlock>
        <RowsDemo variants={["inline"]} />
      </Section>

      <Section label="해결" title="로직은 훅으로, 렌더 함수는 참조를 고정한다">
        <p>
          <strong>해결 1: 로직 재사용은 훅으로 편다.</strong> 같은 로직을 훅으로 만들어 호출하면 래퍼 컴포넌트도
          들여쓰기도 사라진다. 데모에서 래퍼 깊이가 0으로 나온다. (render props 버전도 내부에서 같은 훅을 호출한다.)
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
          <strong>해결 2: render prop이 꼭 필요하면 참조를 고정한다.</strong> 두 가지 방법이 있다. 하나는{" "}
          <code>useCallback</code>으로 함수를 고정하는 것이다. 다른 하나는 render 함수 대신 모듈 최상위에 정의한
          행 컴포넌트를 <code>rowComponent</code>로 넘기는 것이다. 컴포넌트는 정의가 한 번뿐이라 참조가 늘 같다.
        </p>
        <CodeBlock title="patterns/render-props/_components/rows-demo.tsx" highlightLines={[2, 9]}>{`
// 방법 1: 의존성이 없으면 한 번만 만들어진다
const stableRender = useCallback((item: Item) => <span>{item.name}</span>, []);
<RenderList renderRow={stableRender} />

// 방법 2: 모듈 최상위 컴포넌트를 넘긴다
function Row({ item }: { item: Item }) {
  return <span>{item.name}</span>;
}
<ComponentList rowComponent={Row} />
`}</CodeBlock>
        <p>세 방식에서 같은 카운터 버튼을 눌러 보자. 목록 데이터는 하나도 바뀌지 않는다.</p>
        <RowsDemo variants={["inline", "callback", "component"]} />
        <Callout title="useCallback의 한계">
          함수가 부모의 state나 props를 읽으면 의존성 배열에 넣어야 하고, 그 값이 바뀔 때는 새 함수가 만들어져
          행이 다시 렌더된다. 이때 행이 읽는 값을 행 컴포넌트가 직접 구독하거나 props로 넘기는{" "}
          <code>rowComponent</code> 방식이 의존성 관리를 줄여 준다.
        </Callout>
      </Section>

      <Section label="성과" title="래퍼 3개와 1,000행 재렌더를 없앴다">
        <MetricTable metrics={metrics} beforeLabel="render props" afterLabel="개선" />
        <p className="text-xs text-neutral-500">
          측정 환경: macOS(Apple Silicon) · Chrome(headless) · 프로덕션 빌드 · 래퍼 깊이와 들여쓰기는 예제 코드에서 센
          값(래퍼 깊이는 데모가 Context로 센 값과 일치 확인) · 행 렌더 횟수는 각 변형에서 카운터 버튼을 1회 누른 뒤
          다시 렌더된 행 수, 새 context 5회 반복의 중앙값
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>내부 위치 제어는 훅이 못 한다.</strong> 훅으로 바꿔 래퍼는 사라졌지만, 라이브러리 안 반복문의
              칸에 JSX를 끼우는 일은 여전히 render prop이나 컴포넌트 props의 몫이다.
            </li>
            <li>
              <strong>참조를 고정해도 목록 데이터가 바뀌면 행은 다시 렌더된다.</strong> 지표는 &quot;관련 없는
              state&quot;를 올렸을 때만 0이다. 행 자체의 렌더 비용은 08.8(메모이제이션), 08.9(가상화)의 몫이다.
            </li>
            <li>
              <strong>useCallback은 의존성을 직접 관리해야 한다.</strong> 의존성이 늘면 고정이 쉽게 깨진다.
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
                <th className="py-2 pr-4 font-medium">리렌더</th>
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
              상태 로직을 여러 컴포넌트에서 재사용하려는 것뿐이라면 Custom Hook을 쓴다. 래퍼도 중첩도 생기지 않는다.
            </li>
            <li>
              render 함수를 넘기는 컴포넌트가 <code>memo</code>로 최적화되어 있다면, 인라인 함수 대신 고정된
              참조나 컴포넌트를 넘긴다.
            </li>
            <li>
              넘기는 것이 &quot;상태&quot;가 아니라 &quot;고정된 JSX&quot;라면 <code>children</code>이나 슬롯(08.11)이
              더 단순하다.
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
