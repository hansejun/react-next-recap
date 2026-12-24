import Link from "next/link";
import { BookSource } from "@/components/book-source";
import { Callout, CodeBlock, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { StateKindsDiagram } from "./_components/state-kinds-diagram";

const link = "underline underline-offset-4";

export default function MicroStateManagementPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="상태 관리 · 마이크로 상태 관리"
        title="마이크로 상태 관리"
        summary="상태를 모두 하나의 전역 저장소에 넣으면 폼 입력이나 서버 응답까지 같은 방식으로 관리해야 합니다. 마이크로 상태 관리는 상태를 목적별로 나누고, 각각에 맞는 가벼운 방법을 고릅니다. 이런 방법의 바탕인 useState와 useReducer의 동작도 함께 정리합니다."
      />

      <Section title="왜 필요한가">
        <p>
          중앙 집중형 상태 관리는 앱의 상태를 한곳에 모읍니다. 그런데 상태마다 필요한 처리가 다릅니다. 서버에서 받은 데이터는
          다시 가져오는 시점을 정해야 합니다. 검색어처럼 주소에 담는 값은 원본이 브라우저에 있습니다. 폼 입력은 그 화면을
          벗어나면 버려도 되는 경우가 많습니다.
        </p>
        <p>
          React 훅은 상태와 로직을 컴포넌트 밖의 함수로 옮길 수 있게 합니다. 그래서 상태마다 다른 도구를 골라 쓰기
          쉬워졌습니다. 책의 저자는 이런 가벼운 상태 관리를 <strong>마이크로 상태 관리</strong>라고 부릅니다. 표준 용어가 아니라
          책에서 정한 이름입니다.
        </p>
        <StateKindsDiagram />
        <p>
          저자는 이 방법이 상태 읽기, 상태 갱신, 상태에 따른 렌더라는 세 기능을 기본으로 갖춰야 한다고 봅니다. 렌더 줄이기,
          비동기 지원, 파생 상태는 필요할 때 더합니다. 파생 상태는 다른 상태에서 계산해 얻는 값입니다.
        </p>
      </Section>

      <Section title="핵심 개념">
        <SubSection title="custom hook으로 로직을 분리한다">
          <p>
            custom hook은 <code>use</code>로 시작하는 이름을 붙여 직접 만든 훅입니다. 아래 <code>TicketPicker</code>는 매수를
            늘리는 방법만 알고, 최대 4장이라는 규칙은 <code>useTicketCount</code>가 가집니다.
          </p>
          <CodeBlock title="사용 예" highlightLines={[2]}>{`
function TicketPicker() {
  const [count, addTicket] = useTicketCount(4);
  return <button onClick={addTicket}>{count}장</button>;
}

function useTicketCount(max: number) {
  const [count, setCount] = useState(1);
  const addTicket = () => setCount((n) => Math.min(n + 1, max));
  return [count, addTicket] as const;
}
`}</CodeBlock>
          <p>
            규칙이 바뀌면 <code>useTicketCount</code>만 고칩니다. 컴포넌트를 나누는 여러 패턴은{" "}
            <Link href="/topics/patterns/custom-hooks" className={link}>
              Custom Hooks 글
            </Link>
            에서 다룹니다.
          </p>
        </SubSection>

        <SubSection title="지역 상태와 전역 상태">
          <p>
            한 컴포넌트와 그 아래 트리에서 쓰는 상태가 <strong>지역 상태</strong>입니다. 멀리 떨어진 여러 컴포넌트가 함께 쓰는
            상태가 <strong>전역 상태</strong>이고, 공유 상태라고도 부릅니다. React의 <code>useState</code>는 지역 상태를 만듭니다.
            서로 떨어진 컴포넌트가 상태를 나눠 쓰려면 Context나 외부 스토어가 필요합니다. 외부 스토어는 React 밖에 두는
            상태 객체입니다. 어디에 둘지 정하는 기준은{" "}
            <Link href="/topics/local-and-global-state" className={link}>
              18 지역 상태와 전역 상태
            </Link>
            에서 다룹니다.
          </p>
        </SubSection>

        <SubSection title="useState와 useReducer">
          <p>
            <code>useState</code>는 다음 값이나 업데이트 함수를 받습니다. 업데이트 함수는 이전 값을 받아 다음 값을 돌려주는
            함수입니다. <code>useReducer</code>는 action을 받고, 컴포넌트가 정한 reducer가 다음 값을 계산합니다. reducer는 이전
            값과 action을 받아 다음 값을 돌려주는 함수입니다.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[32rem] text-left text-sm">
              <thead className="border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700">
                <tr>
                  <th className="py-2 pr-4 font-medium">비교</th>
                  <th className="py-2 pr-4 font-medium">useState</th>
                  <th className="py-2 font-medium">useReducer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 align-top dark:divide-neutral-800">
                <tr>
                  <td className="py-3 pr-4 font-medium text-foreground">setter에 넘기는 것</td>
                  <td className="py-3 pr-4">다음 값 또는 업데이트 함수</td>
                  <td className="py-3">action</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-foreground">계산 규칙의 위치</td>
                  <td className="py-3 pr-4">호출하는 곳</td>
                  <td className="py-3">reducer 한곳</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-foreground">처음 값 계산</td>
                  <td className="py-3 pr-4">
                    <code>useState(init)</code>
                  </td>
                  <td className="py-3">
                    <code>useReducer(reducer, arg, init)</code>
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-foreground">다음 값이 지금 값과 같은 경우</td>
                  <td className="py-3 pr-4">자식은 렌더되지 않습니다</td>
                  <td className="py-3">자식은 렌더되지 않습니다</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            React 안에서 <code>useState</code>는 reducer를 쓰는 방식으로 구현돼 있습니다. 아래는 그 관계를 옮긴 코드입니다.
          </p>
          <CodeBlock title="useReducer로 만든 useState (개념 예시)" highlightLines={[3]}>{`
// 함수가 오면 이전 값으로 호출하고, 값이 오면 그대로 다음 값으로 쓴다
function basicStateReducer<T>(state: T, action: T | ((prev: T) => T)): T {
  return typeof action === "function" ? (action as (prev: T) => T)(state) : action;
}

function useMyState<T>(initialState: T) {
  return useReducer(basicStateReducer<T>, initialState);
}
`}</CodeBlock>
          <p>
            반대로 <code>useState</code>로 <code>useReducer</code>를 흉내 낼 수도 있습니다. 다만 reducer가 컴포넌트 안의 값을 읽으면
            결과가 달라집니다.{" "}
            <Link href="/topics/micro-state-management/inline-reducer" className={link}>
              17.2
            </Link>
            에서 확인합니다.
          </p>
          <p>
            처음 값을 계산하는 비용이 크면 값 대신 함수를 넘깁니다. 이를 지연 초기화라고 합니다. React는 마운트할 때 이 함수를
            부르고, 다음 렌더부터는 부르지 않습니다.
          </p>
          <CodeBlock title="지연 초기화">{`
// readDraft(id): localStorage에서 임시 저장 글을 읽어 돌려주는 함수
const [draft, setDraft] = useState(() => readDraft("post-1"));          // [!code highlight]
// useReducer는 두 번째 인자를 init에 넘긴다. draftReducer는 초안을 바꾸는 reducer다
const [state, dispatch] = useReducer(draftReducer, "post-1", readDraft); // [!code highlight]
`}</CodeBlock>
          <p>
            <code>useState(readDraft(&quot;post-1&quot;))</code>처럼 호출한 결과를 넘기면 <code>readDraft</code>가 렌더마다
            실행됩니다. 개발 모드의 StrictMode는 순수하지 않은 코드를 찾으려고 초기화 함수와 reducer를 두 번 부릅니다.
          </p>
        </SubSection>
      </Section>

      <Section title="주의할 점">
        <Callout title="상태를 직접 바꾸지 않는다">
          객체의 필드를 직접 바꾸면 React는 변경을 알 수 없습니다. 화면이 그대로이거나, 다른 이유로 렌더될 때 뒤늦게 바뀝니다.
          항상 새 객체를 만드세요.
        </Callout>
        <Callout title="컴포넌트와 reducer는 순수해야 한다">
          React는 컴포넌트 함수, 업데이트 함수, reducer를 여러 번 부를 수 있습니다. 같은 입력에는 같은 결과를 돌려주고, 바깥의
          값을 바꾸지 않아야 합니다. <code>startTransition</code>으로 시작한 렌더는 중간에 버려지고 다시 실행될 수 있습니다.
        </Callout>
        <Callout title="훅만으로는 전역 상태가 되지 않는다">
          같은 custom hook을 두 컴포넌트가 불러도 상태는 컴포넌트마다 따로 생깁니다. 훅은 로직을 공유하고, 상태 값은 공유하지
          않습니다.
        </Callout>
      </Section>

      <Section title="실습">
        <ol className="space-y-2">
          <li>
            <Link href="/topics/micro-state-management/bailout" className={link}>
              17.1 bailout과 업데이트 함수
            </Link>
          </li>
          <li>
            <Link href="/topics/micro-state-management/inline-reducer" className={link}>
              17.2 useReducer와 useState의 차이
            </Link>
          </li>
        </ol>
        <BookSource chapter={1} title="리액트 훅을 이용한 마이크로 상태 관리">
          책은 React 18 출시 전후를 기준으로 합니다. 책이 곧 나올 기능으로 소개한 동시성 렌더링은 지금 React 19에 들어 있습니다.
        </BookSource>
      </Section>

      <PostFooter>
        <span />
        <Link href="/topics/micro-state-management/bailout" className={link}>
          다음: bailout과 업데이트 함수 →
        </Link>
      </PostFooter>
    </article>
  );
}
