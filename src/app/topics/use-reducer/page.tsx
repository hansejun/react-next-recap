import Link from "next/link";
import { BookSource } from "@/components/book-source";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { DispatchFlowDiagram } from "./_components/dispatch-flow-diagram";

const link = "underline underline-offset-4";

export default function UseReducerPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="React · Next.js · useReducer"
        title="useReducer"
        summary="클릭 한 번에 state 세 개를 바꿔야 하면 버튼마다 setter를 세 번 부르게 되고, 하나를 빠뜨리기 쉽습니다. useReducer는 바꾸는 규칙을 함수 하나에 모읍니다. 어떤 state를 reducer로 옮길지 정하는 기준과 초기화 방법을 정리합니다."
      />

      <Section title="왜 필요한가">
        <p>
          <code>useState</code>만 쓰면 다음 값을 정하는 코드가 이벤트 핸들러마다 흩어집니다. 상품 목록에서 필터를 바꾸면
          페이지도 1로 돌아가야 합니다. 필터 버튼이 다섯 개라면 이 규칙을 다섯 번 적습니다.
        </p>
        <p>
          <code>useReducer</code>에서는 핸들러가 &quot;세일 필터를 눌렀다&quot;는 사실만 알립니다. 이 사실을 적은 객체가{" "}
          <strong>action</strong>입니다. 지금 state와 action을 받아 다음 state를 돌려주는 함수가 <strong>reducer</strong>입니다.
        </p>
        <DispatchFlowDiagram />
      </Section>

      <Section title="핵심 개념">
        <SubSection title="state와 dispatch를 돌려받는다">
          <p>아래는 필터와 페이지를 함께 다루는 가장 작은 예입니다.</p>
          <CodeBlock title="사용 예" highlightLines={[6, 13]}>{`
type State = { saleOnly: boolean; page: number };
type Action = { type: "toggleSale" } | { type: "nextPage" };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "toggleSale": return { saleOnly: !state.saleOnly, page: 1 }; // 필터를 바꾸면 항상 1페이지
    case "nextPage": return { ...state, page: state.page + 1 };
    default: throw new Error("알 수 없는 action");
  }
}

function ProductList() {
  const [state, dispatch] = useReducer(reducer, { saleOnly: false, page: 1 });
  return <button onClick={() => dispatch({ type: "toggleSale" })}>세일 상품만</button>;
}
`}</CodeBlock>
          <p>
            <code>dispatch</code>는 action을 reducer에 넘기고 다음 렌더를 예약하는 함수입니다. 컴포넌트가 다시 렌더되어도 같은
            함수입니다. 그래서 자식에게 넘기거나 effect에서 써도 불필요한 실행을 만들지 않습니다.
          </p>
        </SubSection>

        <SubSection title="action에는 일어난 일을 적는다">
          <p>
            <code>{'{ type: "setPage", page: 1 }'}</code>처럼 바꿀 값을 적으면 <code>useState</code>와 다르지 않습니다. 필터를
            바꿀 때 페이지를 되돌리는 일을 여전히 버튼이 기억해야 합니다. <code>toggleSale</code>처럼 사용자가 한 일을 적으면
            함께 바뀔 값은 reducer가 정합니다.
          </p>
          <p>
            더 필요한 값은 action에 담습니다. 책은 Redux의 관례를 따라 <code>payload</code>라는 필드에 담습니다. 필드 이름은 규칙이
            아니므로 <code>category</code>처럼 뜻이 드러나는 이름을 써도 됩니다.
          </p>
        </SubSection>

        <SubSection title="처음 state는 초기화 함수로 계산한다">
          <p>
            세 번째 인자로 함수를 넘기면 React가 처음 렌더할 때 두 번째 인자로 그 함수를 부릅니다. 아래 달력은 날짜 하나를 받아
            그 주의 시작일과 종료일을 만듭니다.
          </p>
          <CodeBlock title="초기화 함수">{`
// 날짜가 속한 주의 월요일과 일요일을 계산한다
function getWeek(date: Date) {
  const start = new Date(date);
  start.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  return { start, end };
}

// weekReducer: 이전 주, 다음 주로 옮기는 reducer
const [week, dispatch] = useReducer(weekReducer, selectedDate, getWeek); // [!code highlight]
`}</CodeBlock>
          <p>
            <code>getWeek(selectedDate)</code>의 결과를 바로 넘기면 렌더할 때마다 계산하고 버립니다. reducer에서도 같은{" "}
            <code>getWeek</code>을 쓰면 주를 계산하는 코드가 한 벌만 남습니다.
          </p>
        </SubSection>

        <SubSection title="언제 useState에서 옮기는가">
          <OutcomeTable
            actionLabel="상황"
            columns={["useState", "useReducer"]}
            rows={[
              {
                action: "값 하나를 켜고 끈다",
                results: ["코드가 가장 짧습니다", "action과 reducer를 따로 써야 합니다"],
              },
              {
                action: "이벤트 하나에 여러 값이 바뀐다",
                results: ["핸들러마다 setter를 모두 불러야 합니다", "reducer 한 곳에서 함께 바꿉니다"],
              },
              {
                action: "바꾸는 규칙을 테스트한다",
                results: ["컴포넌트를 렌더해야 합니다", "reducer를 함수로 불러 결과를 비교합니다"],
              },
            ]}
          />
          <p>
            두 훅의 내부 동작 차이는{" "}
            <Link href="/topics/micro-state-management/inline-reducer" className={link}>
              17.2 useReducer와 useState의 차이
            </Link>
            에서 다룹니다. 결제처럼 단계가 있는 상태를 reducer로 막는 방법은{" "}
            <Link href="/topics/patterns/reducer-lifted-state" className={link}>
              08.12 Reducer &amp; Lifted State
            </Link>
            에 있습니다.
          </p>
        </SubSection>
      </Section>

      <Section title="주의할 점">
        <Callout title="reducer 안에서 state를 직접 바꾸지 않는다">
          <code>state.page = 1; return state;</code>는 같은 객체를 돌려주므로 React가 렌더를 건너뜁니다. 배열과 날짜도
          마찬가지입니다. <code>Date</code>의 <code>setDate</code>는 원래 객체를 바꾸므로 새 <code>Date</code>를 만든 뒤 부릅니다.
        </Callout>
        <Callout title="reducer에서 요청을 보내거나 저장하지 않는다">
          개발 모드의 StrictMode는 reducer를 두 번 부릅니다. 안에서 요청을 보내면 두 번 나갑니다. 요청은 이벤트 핸들러나
          effect에서 보내고, 결과를 action으로 알립니다.
        </Callout>
        <Callout title="처리하지 않는 type은 오류로 드러낸다">
          <code>default</code>에서 state를 그대로 돌려주면 type에 오타가 있어도 아무 일도 일어나지 않습니다. 오류를 내면 바로
          보입니다. TypeScript의 유니온 타입으로 action을 정의하면 실행하기 전에 찾습니다.
        </Callout>
      </Section>

      <Section title="실습">
        <ol className="space-y-2">
          <li>
            <Link href="/topics/use-reducer/related-state" className={link}>
              30.1 함께 바뀌는 state를 reducer로 모으기
            </Link>
          </li>
        </ol>
        <BookSource book="hooks-in-action" chapter={3} title="useReducer 훅을 사용해 컴포넌트 상태 관리하기" />
      </Section>

      <PostFooter>
        <Link href="/topics/use-state" className={link}>
          ← 이전 주제: useState
        </Link>
        <Link href="/topics/use-reducer/related-state" className={link}>
          다음: 함께 바뀌는 state 모으기 →
        </Link>
      </PostFooter>
    </article>
  );
}
