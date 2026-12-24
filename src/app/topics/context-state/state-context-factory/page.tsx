import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { DefaultValueDemo, FactoryDemo } from "./_components/guest-demos";

const link = "underline underline-offset-4";

export default function StateContextFactoryPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="Context로 상태 공유하기 · 19.2"
        title="Provider와 훅을 만드는 팩토리 함수"
        summary="Context에 그럴듯한 기본값을 주면, Provider를 빠뜨려도 오류 없이 화면이 그려집니다. 기본값을 null로 두고 훅에서 검사하면 빠뜨린 자리를 바로 알 수 있습니다. createStateContext는 이 검사와 반복되는 Context 코드를 함수 하나로 묶습니다."
      />

      <Section label="문제" title="Provider를 빠뜨려도 오류 없이 기본값이 보인다">
        <p>
          예약 인원을 Context로 내려 주는 화면입니다. 기본값은 <code>[0, () =&gt; {"{}"}]</code>로, 상태와 같은 모양을
          흉내 냈습니다. <code>DefaultGuestProvider</code>는 2명에서 시작합니다.
        </p>
        <DefaultValueDemo />
        <p>
          Provider를 빼면 0명이 보이고 +1이 아무 일도 하지 않습니다. 콘솔에도 오류가 없습니다. 화면만 보면 인원이 0명인
          것인지, Provider를 빠뜨린 것인지 구분하기 어렵습니다.
        </p>
        <CodeBlock title="context-state/state-context-factory/_components/guest-demos.tsx" highlightLines={[2]}>{`
// GuestState는 useState가 돌려주는 [count, setCount]의 타입
const DefaultGuestContext = createContext<GuestState>([0, () => {}]);

function DefaultGuestProvider({ children }) {
  const state = useState(2);
  return <DefaultGuestContext value={state}>{children}</DefaultGuestContext>;
}

function DefaultGuestCounter() {
  // Provider가 없으면 [0, 빈 함수]를 받는다
  const [count, setCount] = useContext(DefaultGuestContext);
  // ... 인원 표시와 +1 버튼 생략
}
`}</CodeBlock>
      </Section>

      <Section label="해결" title="기본값을 null로 두고, 검사하는 훅을 팩토리로 만든다">
        <SubSection title="1. Provider가 없으면 훅에서 오류를 던진다">
          <p>
            기본값을 <code>null</code>로 두면 <code>null</code>은 &quot;Provider가 없다&quot;는 뜻이 됩니다. 컴포넌트는{" "}
            <code>useContext</code>를 직접 부르지 않고, <code>null</code>을 검사하는 훅을 부릅니다. Context 객체는
            내보내지 않고 Provider와 훅만 내보냅니다. 그러면 검사를 거치지 않고 읽을 방법이 없습니다.
          </p>
        </SubSection>

        <SubSection title="2. 쓰는 쪽: 상태 훅 하나로 Provider와 읽는 훅을 얻는다">
          <p>
            상태마다 Context, Provider, 훅을 따로 쓰면 같은 코드가 반복됩니다. <code>createStateContext</code>는 상태를
            만드는 훅을 받아 Provider와 읽는 훅의 쌍을 돌려줍니다. 두 번째 인자는 오류 메시지에 넣을 이름입니다.
          </p>
          <CodeBlock title="context-state/state-context-factory/_components/guest-demos.tsx" highlightLines={[4]}>{`
// initialValue를 받아 state를 돌려주는 훅
const useNumberState = (initialValue = 0) => useState(initialValue);

const [GuestProvider, useGuests] = createStateContext(useNumberState, "Guest");

function FactoryGuestCounter() {
  // Provider가 없으면 여기서 오류가 난다
  const [count, setCount] = useGuests();
  // ... 인원 표시와 +1 버튼 생략
}

// initialValue로 Provider마다 시작 값을 정한다
<GuestProvider initialValue={2}>
  <FactoryGuestCounter />
</GuestProvider>
`}</CodeBlock>
        </SubSection>

        <SubSection title="3. 팩토리 구현">
          <p>
            <code>createStateContext</code>를 부를 때마다 Context가 새로 만들어집니다. 그래서 팩토리로 만든 Provider끼리는 값이 섞이지
            않습니다.
          </p>
          <CodeBlock title="context-state/state-context-factory/_components/create-state-context.tsx" highlightLines={[13, 14, 20]}>{`
export function createStateContext<Value, State>(
  // initialValue를 받아 상태를 돌려주는 훅
  useValue: (initialValue?: Value) => State,
  name: string,
) {
  // null은 "Provider가 없다"는 표시다
  const StateContext = createContext<State | null>(null);

  function StateProvider({ initialValue, children }: {
    initialValue?: Value;
    children?: ReactNode;
  }) {
    // 훅은 컴포넌트 본문에서 부르고, 결과를 value에 넘긴다
    const value = useValue(initialValue);
    return <StateContext value={value}>{children}</StateContext>;
  }

  function useContextState() {
    const value = useContext(StateContext);
    if (value === null) throw new Error(\`\${name}Provider 안에서만 쓸 수 있습니다\`);
    return value;
  }

  return [StateProvider, useContextState] as const;
}
`}</CodeBlock>
          <p>
            책의 예제는 <code>{"value={useValue(initialValue)}"}</code>처럼 JSX 속성 안에서 훅을 부릅니다. 렌더마다 같은
            순서로 불리므로 동작은 같습니다. 여기서는 훅 호출이 눈에 띄도록 줄을 나눴습니다.
          </p>
          <p>
            아래 데모는 팩토리로 만든 Context를 씁니다. Provider를 빼면 오류 메시지가 데모 상자 안에 나타납니다. 다른
            영역까지 오류가 번지지 않도록{" "}
            <Link href="/topics/error-boundary" className={link}>
              에러 바운더리
            </Link>
            로 감쌌습니다.
          </p>
          <FactoryDemo />
        </SubSection>

        <SubSection title="4. useReducer처럼 다른 훅도 넣는다">
          <p>
            팩토리는 상태를 만드는 방법을 정하지 않습니다. 훅이면 무엇이든 넣을 수 있습니다. 아래는{" "}
            <code>useReducer</code>를 쓰는 훅을 넣은 예입니다.
          </p>
          <CodeBlock title="사용 예">{`
// 액션 "add"는 인원을 1 늘리고, "clear"는 0으로 되돌린다
const useGuestReducer = (initialValue = 0) =>
  useReducer(
    (count: number, action: "add" | "clear") => (action === "add" ? count + 1 : 0),
    initialValue,
  );

const [GuestProvider, useGuests] = createStateContext(useGuestReducer, "Guest");
// 컴포넌트 안: const [count, dispatch] = useGuests();
`}</CodeBlock>
        </SubSection>

        <SubSection title="5. Provider가 겹겹이 쌓이면 reduceRight로 합친다">
          <p>
            상태를 여러 Context로 나누면 Provider 중첩이 깊어집니다. Provider와 시작 값을 배열로 적고{" "}
            <code>reduceRight</code>로 감싸면 들여쓰기가 늘지 않습니다. 배열의 마지막 Provider부터 감싸므로, 첫 번째가
            가장 바깥이 됩니다.
          </p>
          <CodeBlock title="사용 예" highlightLines={[10]}>{`
// useNumberState와 createStateContext는 2단계와 같다
const [AdultProvider, useAdults] = createStateContext(useNumberState, "Adult");
const [ChildProvider, useChildren] = createStateContext(useNumberState, "Child");

const providers = [
  [AdultProvider, 2],
  [ChildProvider, 0],
] as const;

const tree = providers.reduceRight<ReactNode>(
  (children, [Provider, initialValue]) => createElement(Provider, { initialValue }, children),
  <BookingForm />, // Provider 안에서 그릴 화면
);
`}</CodeBlock>
        </SubSection>
      </Section>

      <Section label="성과" title="Provider를 빠뜨린 자리가 오류 메시지로 드러난다">
        <OutcomeTable
          columns={["기본값이 있는 Context", "createStateContext"]}
          rows={[
            {
              action: "Provider를 뺀다",
              results: ["기본값 0명이 보입니다", "Provider 이름이 담긴 오류 메시지가 보입니다"],
            },
            {
              action: "Provider 없이 +1을 누른다",
              results: ["오류 없이 0명 그대로입니다", "+1 버튼 대신 오류 메시지가 보입니다"],
            },
            {
              action: "상태를 하나 더 추가한다",
              results: ["Context, Provider, 읽는 코드를 다시 씁니다", "createStateContext를 한 번 더 부릅니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              빠뜨린 Provider는 실행해야 알 수 있습니다. TypeScript는 트리에 Provider가 있는지 검사하지 않습니다.
            </li>
            <li>
              <code>null</code>을 &quot;없음&quot;으로 쓰므로, 상태 값 자체가 <code>null</code>인 훅은 이 팩토리에 넣을 수
              없습니다.
            </li>
            <li>
              <code>initialValue</code>는 <code>useState</code>처럼 처음 한 번만 쓰입니다. 나중에 prop을 바꿔도 상태는
              바뀌지 않습니다.
            </li>
            <li>
              렌더 범위는 그대로입니다. 값을 나눠 담는 일은{" "}
              <Link href="/topics/context-state/splitting-context" className={link}>
                19.1
              </Link>
              처럼 따로 해야 합니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/context-state/splitting-context" className={link}>
          ← 이전: Context 나누기
        </Link>
        <Link href="/topics/context-state" className={link}>
          개요: Context로 상태 공유하기 →
        </Link>
      </PostFooter>
    </article>
  );
}
