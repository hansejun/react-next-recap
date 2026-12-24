import Link from "next/link";
import { BookSource } from "@/components/book-source";
import { Callout, CodeBlock, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { NearestProviderDiagram } from "./_components/nearest-provider-diagram";

const link = "underline underline-offset-4";
const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 align-top dark:divide-neutral-800";

const APIS = [
  {
    api: "createContext(defaultValue)",
    role: "Context 객체를 만듭니다. 값을 담는 것은 Provider이고, 이 객체는 어느 값을 말하는지 가리킵니다",
  },
  {
    api: "<SomeContext value={...}>",
    role: "아래 트리에 값을 내려 줍니다. 이런 컴포넌트를 Provider라고 합니다",
  },
  {
    api: "useContext(SomeContext)",
    role: "가장 가까운 Provider의 값을 읽고, 값이 바뀌면 다시 렌더되게 합니다",
  },
];

const PAGES = [
  { slug: "splitting-context", title: "19.1 Context 나누기: 값과 dispatch 따로 내려 주기" },
  { slug: "state-context-factory", title: "19.2 Provider와 훅을 만드는 팩토리 함수" },
];

export default function ContextStateOverviewPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="상태 관리 · Context로 상태 공유하기"
        title="Context로 상태 공유하기"
        summary="Context는 props를 거치지 않고 아래 컴포넌트에 값을 전달하는 React 기능입니다. 여기에 useState나 useReducer를 더하면 여러 컴포넌트가 상태를 함께 쓸 수 있습니다. 대신 값이 바뀌면 읽는 컴포넌트가 모두 다시 렌더되므로, 상태를 어떻게 나눠 담을지가 중요합니다."
      />

      <Section title="왜 필요한가">
        <p>
          상태를 props로만 내려 주면, 그 값을 쓰지 않는 중간 컴포넌트도 props를 받아 넘겨야 합니다. 이 일을{" "}
          <Term description="값을 쓰는 컴포넌트까지 중간 컴포넌트가 props를 차례로 넘겨받아 전달하는 것. props drilling이라고도 합니다.">
            prop drilling
          </Term>
          이라고 합니다. 아래 코드의 <code>Layout</code>은 <code>seats</code>를 화면에 쓰지 않는데도 받아서 넘깁니다.
        </p>
        <CodeBlock title="props로 내려 주는 경우" highlightLines={[8]}>{`
function App() {
  const [seats, setSeats] = useState(2);
  return <Layout seats={seats} setSeats={setSeats} />;
}

// Layout은 seats를 쓰지 않고 전달만 한다
function Layout({ seats, setSeats }) {
  return <SeatPicker seats={seats} setSeats={setSeats} />;
}

function SeatPicker({ seats, setSeats }) {
  return <button onClick={() => setSeats((n) => n + 1)}>{seats}석</button>;
}
`}</CodeBlock>
        <p>
          Context를 쓰면 <code>App</code>이 값을 트리에 내려 놓고, 필요한 컴포넌트가 직접 읽습니다. 그러면{" "}
          <code>Layout</code>의 props가 사라집니다.
        </p>
        <CodeBlock title="Context로 내려 주는 경우" highlightLines={[7, 17]}>{`
const SeatsContext = createContext(null);

function App() {
  const [seats, setSeats] = useState(2);
  return (
    // seats와 setSeats를 아래 트리 전체에 내려 준다
    <SeatsContext value={{ seats, setSeats }}>
      <Layout />
    </SeatsContext>
  );
}

const Layout = () => <SeatPicker />;

function SeatPicker() {
  // 가장 가까운 SeatsContext의 값을 직접 읽는다
  const { seats, setSeats } = useContext(SeatsContext);
  return <button onClick={() => setSeats((n) => n + 1)}>{seats}석</button>;
}
`}</CodeBlock>
        <p>
          위 코드에서 상태를 가진 쪽은 여전히 <code>App</code>의 <code>useState</code>입니다. Context는 상태를 만들지
          않습니다. 값을 전달하기만 합니다.
        </p>
      </Section>

      <Section title="핵심 개념">
        <SubSection title="가장 가까운 Provider의 값을 읽는다">
          <p>
            같은 Context의 Provider를 겹쳐 놓을 수 있습니다. 이때 컴포넌트는 트리에서 위로 올라가며 처음 만나는
            Provider의 값을 읽습니다. 위에 Provider가 하나도 없으면 <code>createContext</code>에 넘긴 기본값을 읽습니다.
          </p>
          <NearestProviderDiagram />
          <p>
            덕분에 같은 컴포넌트를 두 Provider 아래에 각각 두면 서로 다른 상태를 씁니다. 모듈 변수에 둔 상태는 이렇게
            나누기 어렵습니다.
          </p>
        </SubSection>

        <SubSection title="세 가지 API">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="py-2 pr-4 font-medium">API</th>
                  <th className="py-2 font-medium">하는 일</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {APIS.map((row) => (
                  <tr key={row.api}>
                    <td className="py-3 pr-4 font-mono text-xs font-medium whitespace-nowrap">{row.api}</td>
                    <td className="py-3">{row.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            React 19부터는 <code>{"<SeatsContext value={...}>"}</code>처럼 Context 객체를 바로 Provider로 씁니다. 그 전
            버전의 코드와 책의 예제는 <code>{"<SeatsContext.Provider value={...}>"}</code>를 씁니다. React 문서는{" "}
            <code>.Provider</code>를 React 19 이전의 방식으로 설명합니다.
          </p>
        </SubSection>

        <SubSection title="값이 바뀌면 읽는 컴포넌트가 모두 렌더된다">
          <p>
            Provider가 새 <code>value</code>를 받으면 React는 이전 값과 <code>Object.is</code>로 비교합니다. 다르면 그
            Context를 읽는 컴포넌트를 모두 다시 렌더합니다. 객체의 어느 필드를 읽었는지는 보지 않습니다.{" "}
            <code>memo</code>로 감싸도 이 렌더는 막지 못합니다.
          </p>
          <p>
            객체를 만들 때마다 모두 렌더되는 과정은{" "}
            <Link href="/topics/use-sync-external-store/global-store" className={link}>
              10.4 직접 만드는 전역 스토어
            </Link>
            에서 코드와 데모로 다뤘습니다. 10.4는 Context 대신 스토어를 만들어 풀었습니다.{" "}
            <Link href="/topics/context-state/splitting-context" className={link}>
              19.1
            </Link>
            은 Context를 계속 쓰면서 나눠 담는 방법으로 풉니다.
          </p>
        </SubSection>
      </Section>

      <Section title="주의할 점">
        <Callout title="기본값은 Provider가 없을 때만 쓰입니다">
          <code>{"<SeatsContext value={undefined}>"}</code>처럼 Provider가 있으면 값이 <code>undefined</code>여도 기본값을
          쓰지 않습니다. 기본값은 바뀌지 않는 값이라 상태를 담을 수 없습니다. Provider를 빠뜨린 실수를 알아채는 방법은{" "}
          <Link href="/topics/context-state/state-context-factory" className={link}>
            19.2
          </Link>
          에 있습니다.
        </Callout>
        <Callout title="App Router에서는 Client Component에서 씁니다">
          Server Component에서는 <code>createContext</code>와 <code>useContext</code>를 쓸 수 없습니다. Provider를{" "}
          <code>&quot;use client&quot;</code> 파일에 만들고, Server Component에서는 그 Provider를 가져다 감쌉니다.
        </Callout>
        <Callout title="렌더가 늘어나는 것이 항상 문제는 아닙니다">
          저자는 사용자가 느끼지 못하는 렌더라면 대체로 그대로 둬도 괜찮다고 봅니다. 렌더 몇 번을 줄이려고 구조를
          복잡하게 만드는 것은 과할 수 있습니다. 입력이 늦게 찍히는 것 같은 문제를 확인한 뒤에 나눠도 됩니다.
        </Callout>
      </Section>

      <Section title="실습">
        <ol className="space-y-2">
          {PAGES.map((page) => (
            <li key={page.slug}>
              <Link href={`/topics/context-state/${page.slug}`} className={link}>
                {page.title}
              </Link>
            </li>
          ))}
        </ol>
        <p>
          Context와 구독을 함께 써서 읽는 값이 바뀔 때만 렌더하는 방법은{" "}
          <Link href="/topics/context-with-subscription" className={link}>
            Context와 구독 함께 쓰기
          </Link>
          에서 다룹니다.
        </p>
      </Section>

      <BookSource chapter={3} title="리액트 컨텍스트를 이용한 컴포넌트 상태 공유" />

      <PostFooter>
        <span />
        <Link href="/topics/context-state/splitting-context" className={link}>
          다음: Context 나누기 →
        </Link>
      </PostFooter>
    </article>
  );
}
