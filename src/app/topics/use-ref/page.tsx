import Link from "next/link";
import { BookSource } from "@/components/book-source";
import { Callout, CodeBlock, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { RefBoxDiagram } from "./_components/ref-box-diagram";

const link = "underline underline-offset-4";

export default function UseRefPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="React · Next.js · useRef"
        title="useRef"
        summary="타이머 ID처럼 다음 렌더까지 기억해야 하지만 화면에는 나오지 않는 값이 있습니다. useRef는 이런 값을 렌더 없이 보관합니다. 같은 방법으로 DOM 요소도 받아 포커스를 옮기거나 입력값을 읽습니다."
      />

      <Section title="왜 필요한가">
        <p>
          값을 기억하는 방법으로 지역 변수와 state를 먼저 떠올립니다. 지역 변수는 다시 렌더하면 처음 값으로 돌아갑니다. state는
          남지만 바꿀 때마다 렌더를 일으킵니다. 화면에 나오지 않는 값 때문에 렌더할 필요는 없습니다.
        </p>
        <p>
          <code>useRef</code>는 <code>current</code> 필드 하나를 가진 객체를 돌려줍니다. 이 객체를 ref라고 부릅니다. React는 렌더할
          때마다 같은 객체를 돌려주고, <code>current</code>를 바꿔도 렌더하지 않습니다.
        </p>
        <RefBoxDiagram />
      </Section>

      <Section title="핵심 개념">
        <SubSection title="렌더와 상관없는 값을 담는다">
          <CodeBlock title="사용 예">{`
function Slideshow() {
  const [index, setIndex] = useState(0); // 화면에 나오므로 state
  // 멈출 때만 쓰고 화면에 나오지 않으므로 ref
  const timerRef = useRef<number | null>(null); // [!code highlight]

  function start() {
    timerRef.current = window.setInterval(() => setIndex((i) => i + 1), 1000);
  }
  function stop() {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
  }
  // ... 시작, 정지 버튼과 슬라이드 생략
}
`}</CodeBlock>
          <p>
            담는 값에는 제한이 없습니다. 타이머 ID, 이전 props, 외부 라이브러리가 만든 객체를 자주 담습니다.
          </p>
        </SubSection>

        <SubSection title="DOM 요소를 담는다">
          <p>
            JSX의 <code>ref</code> 속성에 ref를 넘기면 React가 DOM을 만든 뒤 <code>current</code>에 그 요소를 넣습니다. 화면에서
            사라지면 <code>null</code>로 되돌립니다.
          </p>
          <CodeBlock title="사용 예" highlightLines={[6]}>{`
function SearchBox() {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <input ref={inputRef} />
      <button onClick={() => inputRef.current?.focus()}>검색창으로 이동</button>
    </>
  );
}
`}</CodeBlock>
        </SubSection>

        <SubSection title="제어 입력과 비제어 입력">
          <p>
            입력값을 state에 두고 <code>value</code>로 넘기는 방식을 제어(controlled) 입력이라고 합니다. 입력값을 DOM에 두고 필요할
            때 ref나 폼 데이터로 읽는 방식은 비제어(uncontrolled) 입력입니다. 책은 제어 입력을 먼저 권합니다. 글자마다 검사하거나
            다른 곳에 보여 줘야 하면 제어 입력이 맞습니다.
          </p>
          <p>
            제출할 때 한 번만 읽는 폼이라면 비제어 입력으로 충분합니다. 두 방식의 차이는 32.2에서 직접 입력해 확인합니다.
          </p>
        </SubSection>

        <SubSection title="React 19에서는 ref가 일반 prop이다">
          <p>
            이전에는 자식 컴포넌트에 <code>ref</code>를 넘기려면 자식을 <code>forwardRef</code>로 감싸야 했습니다. React 19의 함수
            컴포넌트는 다른 prop처럼 받습니다.
          </p>
          <CodeBlock title="ref를 prop으로 받는 컴포넌트">{`
function TextField({ label, ref }: { label: string; ref?: React.Ref<HTMLInputElement> }) {
  return <label>{label}<input ref={ref} /></label>;
}
`}</CodeBlock>
        </SubSection>
      </Section>

      <Section title="주의할 점">
        <Callout title="렌더 중에 ref.current를 읽거나 쓰지 않는다">
          React는 ref가 바뀐 것을 알지 못합니다. 렌더에서 읽어 화면에 보여 주면 이전 값이 남을 수 있습니다. 이벤트 핸들러와
          effect에서만 읽고 씁니다. ESLint의 <code>react-hooks/refs</code> 규칙이 찾아 줍니다.
        </Callout>
        <Callout title="화면에 보이는 값은 state에 둔다">
          ref를 바꿨는데 화면이 그대로라면 state를 써야 하는 값입니다. 반대로 state를 바꿔도 화면이 달라지지 않으면 ref로 옮길 수
          있는지 봅니다.
        </Callout>
        <Callout title="ref로 DOM 구조를 바꾸지 않는다">
          포커스, 스크롤, 크기 재기는 괜찮습니다. React가 만든 요소를 직접 지우거나 글자를 바꾸면 다음 렌더에서 React가 아는 구조와
          달라져 오류가 날 수 있습니다.
        </Callout>
      </Section>

      <Section title="실습">
        <ol className="space-y-2">
          <li>
            <Link href="/topics/use-ref/interval-id" className={link}>
              32.1 타이머 ID 보관하기
            </Link>
          </li>
          <li>
            <Link href="/topics/use-ref/dom-focus" className={link}>
              32.2 포커스 옮기기와 비제어 입력
            </Link>
          </li>
        </ol>
        <BookSource book="hooks-in-action" chapter={5} title="useRef 훅으로 컴포넌트 상태 관리하기" />
      </Section>

      <PostFooter>
        <Link href="/topics/use-effect" className={link}>
          ← 이전 주제: useEffect
        </Link>
        <Link href="/topics/use-ref/interval-id" className={link}>
          다음: 타이머 ID 보관하기 →
        </Link>
      </PostFooter>
    </article>
  );
}
