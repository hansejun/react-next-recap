import Link from "next/link";
import { BookSource } from "@/components/book-source";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { LazyStatesDiagram } from "./_components/lazy-states-diagram";

const link = "underline underline-offset-4";

export default function LazyAndErrorBoundaryPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="React · Next.js · lazy와 에러 바운더리"
        title="lazy와 에러 바운더리"
        summary="가끔 여는 화면의 코드는 열 때 받으면 첫 화면에서 받는 JS가 줄어듭니다. 대신 여는 순간 네트워크를 쓰므로 기다리거나 실패할 수 있습니다. 기다리는 화면은 Suspense가, 실패한 화면은 에러 바운더리가 맡습니다."
      />

      <Section title="왜 필요한가">
        <p>
          파일 맨 위의 <code>import</code>는 화면에 쓰든 안 쓰든 코드를 함께 받게 합니다. <code>import()</code> 함수를 쓰면 부른
          순간에 받습니다. 그 대신 코드가 아직 없거나 받지 못한 상황이 생깁니다.
        </p>
        <LazyStatesDiagram />
        <p>
          <code>lazy</code>는 이 네 상태를 기억하는 컴포넌트를 만듭니다. 쓰는 쪽은 상태를 확인하는 조건문 없이 평범한
          컴포넌트처럼 렌더합니다.
        </p>
      </Section>

      <Section title="핵심 개념">
        <SubSection title="세 컴포넌트를 함께 쓴다">
          <CodeBlock title="사용 예">{`
// lazy, Suspense: react / ErrorBoundary: react-error-boundary
const Report = lazy(() => import("./report-panel")); // [!code highlight]

function ReportSection() {
  return (
    <ErrorBoundary fallback={<p>통계를 열지 못했습니다</p>}>
      <Suspense fallback={<p>통계를 불러오는 중</p>}>
        <Report />
      </Suspense>
    </ErrorBoundary>
  );
}
`}</CodeBlock>
          <p>
            <code>lazy</code>에는 Promise가 아니라 Promise를 돌려주는 함수를 넘깁니다. React는 <code>Report</code>를 처음 렌더할 때
            이 함수를 부릅니다.
          </p>
        </SubSection>

        <SubSection title="이름으로 내보낸 컴포넌트">
          <p>
            <code>lazy</code>는 받은 모듈의 <code>default</code>를 렌더합니다. 이름으로 내보낸 컴포넌트는 <code>default</code>에 옮겨
            담습니다.
          </p>
          <CodeBlock title="사용 예">{`
const Report = lazy(async () => {
  const { ReportPanel } = await import("./report-panel");
  return { default: ReportPanel };
});
`}</CodeBlock>
        </SubSection>

        <SubSection title="경계를 두는 자리">
          <p>
            fallback과 오류 화면은 경계 안쪽을 통째로 대신합니다. 메뉴처럼 계속 보여야 하는 부분은 경계 밖에 둡니다. 어느 범위까지
            감쌀지는{" "}
            <Link href="/topics/error-boundary" className={link}>
              03 에러 바운더리
            </Link>
            에서 다뤘습니다.
          </p>
        </SubSection>

        <SubSection title="Next.js에서 달라지는 점">
          <OutcomeTable
            actionLabel="하려는 일"
            columns={["책 (React Router)", "Next.js App Router"]}
            rows={[
              {
                action: "페이지별로 코드 나누기",
                results: [
                  <>
                    페이지 컴포넌트마다 <code>lazy</code>를 씁니다
                  </>,
                  "라우트별로 자동으로 나뉩니다",
                ],
              },
              {
                action: "페이지를 기다리는 화면",
                results: [
                  <>
                    라우터를 <code>{"<Suspense>"}</code>로 감쌉니다
                  </>,
                  <>
                    <code>loading.tsx</code>를 둡니다
                  </>,
                ],
              },
              {
                action: "페이지 오류 화면",
                results: [
                  "에러 바운더리 클래스를 만듭니다",
                  <>
                    <code>error.tsx</code>를 둡니다
                  </>,
                ],
              },
              {
                action: "페이지 안의 일부 나누기",
                results: [
                  <code key="a">lazy</code>,
                  <>
                    <code>lazy</code>나 <code>next/dynamic</code>
                  </>,
                ],
              },
            ]}
          />
          <p>
            <code>next/dynamic</code>은 <code>lazy</code>와 <code>Suspense</code>를 합친 함수입니다. 브라우저에서만 렌더하는 옵션(
            <code>ssr: false</code>)이 있습니다.
          </p>
        </SubSection>
      </Section>

      <Section title="주의할 점">
        <Callout title="lazy를 컴포넌트 안에서 부르지 않는다">
          렌더할 때마다 새로운 컴포넌트가 만들어져 안쪽 state가 매번 사라집니다. 파일의 맨 위에서 한 번 부릅니다.
        </Callout>
        <Callout title="작은 컴포넌트까지 나누지 않는다">
          나눌 때마다 요청이 하나 늘고 사용자는 여는 순간 기다립니다. 크기가 크거나 여는 사람이 적은 화면에 씁니다. 초기 JS가 얼마나
          줄어드는지는{" "}
          <Link href="/topics/suspense/code-splitting" className={link}>
            06.1
          </Link>
          에서 측정했습니다.
        </Callout>
        <Callout title="에러 바운더리는 아직 클래스로만 만든다">
          책이 나온 뒤에도 같은 일을 하는 훅은 생기지 않았습니다. 이 프로젝트는 클래스를 직접 쓰는 대신{" "}
          <code>react-error-boundary</code>를 씁니다.
        </Callout>
      </Section>

      <Section title="실습">
        <ol className="space-y-2">
          <li>
            <Link href="/topics/lazy-and-error-boundary/retry-lazy" className={link}>
              38.1 불러오기에 실패한 lazy 컴포넌트 다시 시도하기
            </Link>
          </li>
        </ol>
        <BookSource book="hooks-in-action" chapter={11} title="Suspense로 코드 분할하기">
          38.1의 재시도 문제는 책에 없는 내용입니다.
        </BookSource>
      </Section>

      <PostFooter>
        <Link href="/topics/third-party-hooks/query-cache" className={link}>
          ← 이전 주제: 서드파티 훅
        </Link>
        <Link href="/topics/lazy-and-error-boundary/retry-lazy" className={link}>
          다음: 실패한 lazy 다시 시도하기 →
        </Link>
      </PostFooter>
    </article>
  );
}
