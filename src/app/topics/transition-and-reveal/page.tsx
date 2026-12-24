import Link from "next/link";
import { BookSource } from "@/components/book-source";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { ThreeUpdatesDiagram } from "./_components/three-updates-diagram";

const link = "underline underline-offset-4";

export default function TransitionAndRevealPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="React · Next.js · 전환과 로딩 화면"
        title="전환과 로딩 화면의 순서"
        summary="사용자를 바꿀 때마다 보던 정보가 로딩 화면으로 바뀌고, 영역마다 제각각 나타나 읽던 내용이 밀립니다. 이전 화면을 남기는 일은 useTransition과 useDeferredValue가, 나타나는 순서는 Suspense 경계의 위치가 정합니다."
      />

      <Section title="왜 필요한가">
        <p>
          이미 보이던 내용이 새 데이터를 기다리게 되면 Suspense는 그 내용을 숨기고 fallback을 보여 줍니다. 처음 열 때는 자연스럽지만,
          보던 중에 바뀌면 읽던 내용이 사라집니다.
        </p>
        <ThreeUpdatesDiagram />
      </Section>

      <Section title="핵심 개념">
        <SubSection title="setter를 부를 수 있으면 useTransition">
          <p>
            급하지 않은 상태 변경을 <code>startTransition</code>으로 감쌉니다. React는 새 화면이 준비될 때까지 이전 화면을 남기고,{" "}
            <code>isPending</code>으로 준비 중임을 알립니다.
          </p>
          <CodeBlock title="책의 코드를 React 19로 옮기기">{`
const [startTransition, isPending] = unstable_useTransition(); // [!code --]
const [isPending, startTransition] = useTransition(); // [!code ++]

// setUser: 고른 사용자를 저장하는 state setter
startTransition(() => setUser(next));
`}</CodeBlock>
          <p>책이 쓴 실험 버전과 배열의 순서가 반대입니다. 이름 앞의 unstable_도 사라졌습니다.</p>
        </SubSection>

        <SubSection title="값만 받으면 useDeferredValue">
          <p>
            prop으로 받은 값은 바꾸는 쪽을 감쌀 수 없습니다. 이때는 받은 값을 늦춥니다. 새 값으로 그릴 준비가 끝날 때까지 이전 값을
            돌려줍니다.
          </p>
          <CodeBlock title="사용 예">{`
function UserPage({ user }: { user: string }) {
  const deferredUser = useDeferredValue(user);
  const isStale = deferredUser !== user; // 이전 값을 보여 주는 중인지

  return (
    <>
      <UserList selected={user} /> {/* 고른 사용자를 바로 표시한다 */}
      <Suspense fallback={<p>불러오는 중</p>}>
        <UserDetails user={deferredUser} dimmed={isStale} /> {/* 이전 정보를 흐리게 남긴다 */}
      </Suspense>
    </>
  );
}
`}</CodeBlock>
          <p>
            무거운 렌더링을 늦추는 예는{" "}
            <Link href="/topics/concurrent/deferred" className={link}>
              01.2
            </Link>
            에서 측정했습니다.
          </p>
        </SubSection>

        <SubSection title="SuspenseList는 안정 버전에 없다">
          <p>
            책은 여러 Suspense의 순서를 <code>SuspenseList</code>로 정합니다. 이 컴포넌트는 지금 설치된 React 19.3에서도 내보내지
            않습니다. 순서는 경계를 놓는 자리로 정합니다.
          </p>
          <OutcomeTable
            actionLabel="revealOrder 값"
            columns={["화면에 나오는 순서", "지금 쓰는 방법"]}
            rows={[
              { action: <code key="t">together</code>, results: ["모두 준비되면 함께", "경계 하나로 묶습니다"] },
              {
                action: <code key="f">forwards</code>,
                results: ["위에서부터 차례로", "아래 영역의 경계를 위 영역의 경계 안에 넣습니다"],
              },
              {
                action: <code key="b">backwards</code>,
                results: ["아래에서부터 차례로", "대신할 방법이 마땅치 않아 fallback의 높이를 내용에 맞춥니다"],
              },
            ]}
          />
        </SubSection>
      </Section>

      <Section title="주의할 점">
        <Callout title="입력창의 값은 transition으로 감싸지 않는다">
          입력한 글자가 새 화면이 준비될 때까지 나오지 않습니다. 입력값은 바로 바꾸고, 그 값으로 그리는 목록만 늦춥니다.
        </Callout>
        <Callout title="처음 나타나는 Suspense에는 fallback이 보인다">
          transition은 이미 보이던 내용만 남깁니다. 새로 마운트한 Suspense 안에는 남길 화면이 없습니다. <code>key</code>를 바꿔 새로
          마운트한 경우도 같습니다.
        </Callout>
        <Callout title="동시성 모드를 켜는 설정은 없다">
          책은 실험 버전의 <code>unstable_createRoot</code>로 동시성 모드를 켰습니다. React 18부터는 <code>createRoot</code>로 만든
          앱에서 바로 쓸 수 있고, Next.js는 이 함수를 대신 부릅니다.
        </Callout>
      </Section>

      <Section title="실습">
        <ol className="space-y-2">
          <li>
            <Link href="/topics/transition-and-reveal/pending-button" className={link}>
              40.1 전환 상태를 스스로 보여 주는 버튼
            </Link>
          </li>
          <li>
            <Link href="/topics/transition-and-reveal/reveal-order" className={link}>
              40.2 로딩 화면이 바뀌는 순서 정하기
            </Link>
          </li>
        </ol>
        <BookSource book="hooks-in-action" chapter={13} title="useTransition, useDeferredValue, SuspenseList 연습과 실험">
          React 18에서 바뀐 점은 한국어판 부록도 함께 참고했습니다.
        </BookSource>
      </Section>

      <PostFooter>
        <Link href="/topics/suspense-data-fetching/request-waterfall" className={link}>
          ← 이전 주제: Suspense로 데이터 읽기
        </Link>
        <Link href="/topics/transition-and-reveal/pending-button" className={link}>
          다음: 전환 상태를 보여 주는 버튼 →
        </Link>
      </PostFooter>
    </article>
  );
}
