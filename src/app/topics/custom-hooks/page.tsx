import Link from "next/link";
import { BookSource } from "@/components/book-source";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { ExtractDiagram } from "./_components/extract-diagram";

const link = "underline underline-offset-4";

export default function CustomHooksPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="React · Next.js · custom hook"
        title="custom hook 만들기"
        summary="타이머나 요청 코드를 다른 화면에서도 쓰려고 복사하면, 고칠 때마다 모든 화면을 찾아야 합니다. custom hook은 state와 effect를 함수 하나로 꺼내 여러 컴포넌트가 부르게 합니다. 꺼내는 과정과 지켜야 할 훅의 규칙을 정리합니다."
      />

      <Section title="왜 필요한가">
        <p>
          state와 effect는 컴포넌트 안에서만 부를 수 있습니다. 그래서 일반 함수로는 꺼낼 수 없습니다. 이름을 <code>use</code>로
          시작하는 함수로 만들면 React와 ESLint가 훅으로 다룹니다. 이 함수 안에서는 다른 훅을 부를 수 있습니다.
        </p>
        <ExtractDiagram />
        <p>
          훅을 부른 컴포넌트마다 state가 따로 생깁니다. 배너 두 개가 <code>useCountdown</code>을 부르면 타이머도 두 개입니다. 훅은
          코드를 나눠 쓰는 방법이고, 값을 나눠 쓰는 방법은 아닙니다.
        </p>
      </Section>

      <Section title="핵심 개념">
        <SubSection title="쓰는 쪽 코드부터 정한다">
          <p>컴포넌트가 무엇을 넘기고 무엇을 받으면 편한지 먼저 적습니다. 남은 시간만 필요하면 숫자 하나만 돌려받습니다.</p>
          <CodeBlock title="사용 예" highlightLines={[2]}>{`
function SaleBanner() {
  const seconds = useCountdown(60);
  return <p>{seconds > 0 ? \`\${seconds}초 뒤 할인 종료\` : "할인이 끝났습니다"}</p>;
}
`}</CodeBlock>
        </SubSection>
        <SubSection title="state와 effect를 옮긴다">
          <CodeBlock title="구현">{`
function useCountdown(from: number) {
  const [seconds, setSeconds] = useState(from);

  useEffect(() => {
    const timer = setInterval(() => setSeconds((s) => Math.max(s - 1, 0)), 1000);
    return () => clearInterval(timer); // cleanup도 함께 옮긴다
  }, []);

  return seconds; // 타이머 ID나 setter는 밖에서 쓸 일이 없으므로 돌려주지 않는다
}
`}</CodeBlock>
        </SubSection>
        <SubSection title="돌려주는 값의 모양을 고른다">
          <OutcomeTable
            actionLabel="돌려주는 것"
            columns={["예", "고르는 경우"]}
            rows={[
              { action: "없음", results: [<code key="a">useDocumentTitle(title)</code>, "외부에 반영만 할 때"] },
              { action: "값 하나", results: [<code key="b">useCountdown(60)</code>, "읽기만 할 때"] },
              {
                action: "배열",
                results: [<code key="c">const [user, setUser] = useUser()</code>, "값과 setter처럼 순서가 익숙할 때"],
              },
              {
                action: "객체",
                results: [<code key="d">{"const { status, data } = useFetch(url)"}</code>, "값이 셋 이상이거나 일부만 쓸 때"],
              },
            ]}
          />
        </SubSection>
        <SubSection title="Context를 훅 뒤에 숨긴다">
          <p>
            Context 객체를 내보내는 대신 <code>useUser</code>를 내보내면, 쓰는 쪽은 값이 Context에서 오는지 몰라도 됩니다. Provider가
            없을 때의 오류도 훅 안에서 한 번만 검사합니다. 구현은{" "}
            <Link href="/topics/context-state/state-context-factory" className={link}>
              19.2
            </Link>
            에 있습니다.
          </p>
        </SubSection>
        <SubSection title="언제 꺼내는가">
          <p>
            같은 state와 effect를 두 번째로 복사하려 할 때가 가장 분명한 신호입니다. 한 곳에서만 써도 컴포넌트가 길어 무엇을 하는지
            보이지 않으면 꺼낼 만합니다. 디바운스와 요청 취소를 함께 담은 예는{" "}
            <Link href="/topics/patterns/custom-hooks" className={link}>
              08.4 Custom Hooks
            </Link>
            에서 다뤘습니다.
          </p>
        </SubSection>
      </Section>

      <Section title="주의할 점">
        <Callout title="훅을 부르지 않는 함수에는 use를 붙이지 않는다">
          날짜를 문자열로 바꾸는 함수는 <code>formatDate</code>로 충분합니다. <code>use</code>를 붙이면 조건문 안에서 부를 수 없게
          되고, 읽는 사람은 state가 있다고 생각합니다.
        </Callout>
        <Callout title="생명 주기 이름의 훅은 만들지 않는다">
          <code>useMount(fn)</code>처럼 실행 시점만 감싼 훅은 의존성 검사를 숨깁니다. <code>useChatRoom(roomId)</code>처럼 하는 일을
          이름으로 적습니다.
        </Callout>
        <Callout title="인자로 받은 함수는 의존성에 들어간다">
          훅이 콜백을 받아 effect에서 쓰면, 쓰는 쪽이 렌더마다 만든 함수 때문에 effect가 매번 다시 실행됩니다. React 19.2 이상이면{" "}
          <code>useEffectEvent</code>로 훅 안에서 막을 수 있습니다.
        </Callout>
      </Section>

      <Section title="실습">
        <ol className="space-y-2">
          <li>
            <Link href="/topics/custom-hooks/rules-of-hooks" className={link}>
              36.1 훅의 규칙: 조건문 안에서 부르면 생기는 오류
            </Link>
          </li>
          <li>
            <Link href="/topics/custom-hooks/use-fetch" className={link}>
              36.2 useFetch로 요청 상태 모으기
            </Link>
          </li>
        </ol>
        <BookSource book="hooks-in-action" chapter={9} title="커스텀 훅 만들기" />
      </Section>

      <PostFooter>
        <Link href="/topics/context-provider" className={link}>
          ← 이전 주제: Context Provider
        </Link>
        <Link href="/topics/custom-hooks/rules-of-hooks" className={link}>
          다음: 훅의 규칙 →
        </Link>
      </PostFooter>
    </article>
  );
}
