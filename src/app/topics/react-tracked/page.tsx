import Link from "next/link";
import { BookSource } from "@/components/book-source";
import { Callout, CodeBlock, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { TrackingDiagram } from "./_components/tracking-diagram";

const link = "underline underline-offset-4";
const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 align-top dark:divide-neutral-800";

const HOOKS = [
  { name: "Provider", role: "useValue를 호출해 상태를 갖고, 아래 트리에 내려 줍니다" },
  { name: "useTracked()", role: "[추적되는 상태, 업데이트 함수]를 돌려줍니다" },
  { name: "useTrackedState()", role: "추적되는 상태만 돌려줍니다" },
  { name: "useUpdate()", role: "업데이트 함수만 돌려줍니다. 상태를 구독하지 않습니다" },
  { name: "useSelector(selector)", role: "추적 대신 selector로 고른 값을 구독합니다" },
];

const OPTIONS = [
  {
    name: "concurrentMode",
    role: "true면 업데이트 함수를 감싸, React의 상태를 바꾸기 전에 구독한 컴포넌트에 먼저 알립니다. React 18의 동시성 기능과 함께 쓰기 위한 옵션입니다. 기본값은 꺼짐이고, 이때 업데이트 함수는 useValue가 돌려준 함수 그대로입니다",
  },
  {
    name: "defaultState, defaultUpdate",
    role: "Provider 없이 쓸 때의 기본값입니다. 지정하지 않으면 개발 모드에서 Please use <Provider> 오류가 납니다",
  },
  {
    name: "stateContextName, updateContextName",
    role: "React DevTools에 보이는 Context 이름입니다",
  },
];

const PAGES = [
  { slug: "create-container", title: "26.1 Context를 나누지 않고 렌더 줄이기" },
  { slug: "tracked-selector", title: "26.2 조건에 따라 읽는 값이 달라질 때" },
];

function Table({ head, rows }: { head: string; rows: { name: string; role: string }[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className={thead}>
          <tr>
            <th className="py-2 pr-4 font-medium">{head}</th>
            <th className="py-2 font-medium">하는 일</th>
          </tr>
        </thead>
        <tbody className={tbody}>
          {rows.map((row) => (
            <tr key={row.name}>
              <td className="py-3 pr-4 font-mono text-xs font-medium">{row.name}</td>
              <td className="py-3">{row.role}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ReactTrackedOverviewPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="상태 관리 · React Tracked"
        title="React Tracked"
        summary="React Tracked는 상태를 저장하지 않고 렌더를 줄이는 일만 하는 라이브러리입니다. 렌더에서 읽은 속성을 기록했다가, 그 속성이 바뀐 컴포넌트만 다시 렌더합니다. 상태는 useState, useReducer, Zustand처럼 이미 쓰는 도구에 그대로 둡니다."
      />

      <Section title="왜 필요한가">
        <p>
          Context로 객체를 내려 주면, 그중 한 속성만 읽는 컴포넌트도 객체가 바뀔 때마다 렌더됩니다. 이를 피하려면{" "}
          <Link href="/topics/context-state/splitting-context" className={link}>
            Context를 값 조각별로 나눠야 합니다
          </Link>
          . Zustand 같은 스토어에서는 <code>selector</code>로 읽을 값을 직접 고릅니다. 두 방법 모두 구독할 범위를 코드로
          적어야 합니다.
        </p>
        <p>
          React Tracked는 이 범위를 렌더 결과에서 알아냅니다. 상태 객체를{" "}
          <Term description="객체의 속성 읽기 같은 동작을 가로채는 JavaScript 내장 객체. 여기서는 어떤 속성을 읽었는지 기록하는 데 씁니다.">
            Proxy
          </Term>
          로 감싸 건네주고, 컴포넌트가 읽은 속성을 기록합니다. 이 방식을 상태 사용 추적(state usage tracking)이라고
          부릅니다.
        </p>
        <TrackingDiagram />
      </Section>

      <Section title="핵심 개념">
        <SubSection title="함수 두 개를 내보낸다">
          <p>
            <code>createContainer</code>는 Context를 대신하는 쪽입니다. 상태와 업데이트 함수를 배열로 돌려주는 훅을
            넘기면, Provider와 훅을 만들어 줍니다.
          </p>
          <CodeBlock title="createContainer" highlightLines={[6]}>{`
import { useState } from "react";
import { createContainer } from "react-tracked";

// [상태, 업데이트 함수]를 돌려주는 훅. useReducer를 써도 된다
const useValue = () => useState({ size: 16, nickname: "민트" });
const { Provider, useTracked } = createContainer(useValue);
`}</CodeBlock>
          <p>
            <code>createTrackedSelector</code>는 <code>useSelector</code> 모양의 훅이 이미 있을 때 씁니다. 책은 React
            Redux에 적용합니다. 아래 코드는 형태만 보이는 예이고, 이 프로젝트에는 React Redux를 설치하지 않았습니다.
          </p>
          <CodeBlock title="React Redux에 적용하는 형태" highlightLines={[4]}>{`
import { useSelector } from "react-redux";
import { createTrackedSelector } from "react-tracked";

const useTrackedState = createTrackedSelector(useSelector);

function Counter() {
  const state = useTrackedState(); // selector를 적지 않는다
  return <p>{state.count}</p>;    // count를 읽었으므로 count가 바뀌면 렌더된다
}
`}</CodeBlock>
        </SubSection>

        <SubSection title="createContainer가 돌려주는 것">
          <Table head="이름" rows={HOOKS} />
          <p>
            <code>createContainer</code>는 내부에서 <code>createTrackedSelector</code>를 씁니다. 여기에 Context의 값
            일부만 구독하게 해 주는{" "}
            <code>use-context-selector</code> 라이브러리를 더합니다. React 19.3.1에도 <code>useContextSelector</code>가
            없기 때문입니다. 책은 앞으로 React에 이 기능이 생길 수 있다고 적었지만, 지금도 별도 라이브러리가 필요합니다.
          </p>
        </SubSection>

        <SubSection title="두 번째 인자로 주는 옵션">
          <Table head="옵션" rows={OPTIONS} />
        </SubSection>

        <SubSection title="책 이후 v2에서 달라진 점">
          <p>
            v1은 추적 중인 객체를 props로 받는 컴포넌트를 위해 전용 <code>memo</code>를 내보냈습니다. 2.0.0에서 이
            함수가 없어지고, React의 <code>memo</code>를 그대로 씁니다. 2.0.1에서 직접 확인하면, 부모가 상태를{" "}
            <code>memo</code> 자식에게 넘기고 자식만 <code>size</code>를 읽어도 <code>size</code>가 바뀔 때 자식이 새
            값으로 렌더됩니다. 이때 자식이 읽은 속성은 부모의 기록에 남아 부모도 함께 렌더됩니다.
          </p>
          <p>
            <code>concurrentMode</code> 옵션은 1.7.0에서 추가됐습니다. 2.0.1은 옵션을 객체로 받습니다. 객체 대신{" "}
            <code>true</code>만 넘겨도 동작하지만 콘솔에 경고가 출력됩니다.
          </p>
        </SubSection>
      </Section>

      <Section title="주의할 점">
        <Callout title="아무것도 읽지 않으면 모든 변경에 렌더됩니다">
          추적 기록이 비어 있으면 React Tracked는 상태 객체 자체를 비교합니다. 그래서{" "}
          <code>const [, setState] = useTracked()</code>처럼 업데이트 함수만 꺼낸 컴포넌트는 상태가 바뀔 때마다
          렌더됩니다. 업데이트만 필요하면 <code>useUpdate()</code>를 씁니다.
        </Callout>
        <Callout title="객체를 펼치면 모든 속성을 읽은 것이 됩니다">
          <code>{"{ ...state }"}</code>나 <code>JSON.stringify(state)</code>는 속성을 전부 읽습니다. 화면에 한 속성만
          보여 줘도 다른 속성이 바뀔 때 렌더됩니다. 로그나 렌더 기록을 남기려고 읽은 속성도 똑같이 기록됩니다.
        </Callout>
        <Callout title="중첩 객체는 읽은 깊이까지 비교합니다">
          <code>state.profile.city</code>를 읽으면 <code>city</code>까지 비교합니다. <code>state.profile</code>을 꺼내
          넘기기만 하고 아무도 그 안을 읽지 않으면, <code>profile</code> 객체가 새로 만들어질 때마다 렌더됩니다.
        </Callout>
      </Section>

      <Section title="실습">
        <ol className="space-y-2">
          {PAGES.map((page) => (
            <li key={page.slug}>
              <Link href={`/topics/react-tracked/${page.slug}`} className={link}>
                {page.title}
              </Link>
            </li>
          ))}
        </ol>
        <p>
          속성 접근 추적을 상태 저장과 함께 제공하는 라이브러리는{" "}
          <Link href="/topics/valtio/snapshot" className={link}>
            Valtio의 useSnapshot
          </Link>
          에서 다룹니다. 두 라이브러리는 비교에 <code>proxy-compare</code>를 함께 씁니다.
        </p>
      </Section>

      <BookSource chapter={10} title="사용 사례 시나리오 4: React Tracked">
        API와 동작은 react-tracked 2.0.1의 소스와 실행 결과를 기준으로 했습니다.
      </BookSource>

      <PostFooter>
        <span />
        <Link href="/topics/react-tracked/create-container" className={link}>
          다음: Context를 나누지 않고 렌더 줄이기 →
        </Link>
      </PostFooter>
    </article>
  );
}
