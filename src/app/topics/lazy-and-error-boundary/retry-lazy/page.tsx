import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { NewLazyDemo, SameLazyDemo } from "./_components/report-demos";

const link = "underline underline-offset-4";

export default function RetryLazyPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="lazy와 에러 바운더리 · 38.1"
        title="불러오기에 실패한 lazy 컴포넌트 다시 시도하기"
        summary="네트워크가 돌아온 뒤 다시 시도를 눌러도 같은 오류 화면이 나옵니다. lazy가 실패한 결과를 기억해 코드를 다시 요청하지 않기 때문입니다. 다시 시도할 때 lazy 컴포넌트를 새로 만들면 코드를 새로 받습니다."
      />

      <Section label="문제" title="다시 시도를 눌러도 같은 오류가 나온다">
        <p>
          통계 화면의 코드를 <code>lazy</code>로 나누고, 실패하면 다시 시도 버튼을 보여 줍니다. 데모에서는 첫 요청만 실패합니다.
        </p>
        <SameLazyDemo />
        <p>다시 시도를 몇 번 눌러도 코드 요청은 1번입니다. 새로고침해야만 통계를 볼 수 있습니다.</p>
        <CodeBlock title="lazy-and-error-boundary/retry-lazy/_components/report-demos.tsx (개선 전)">{`
// load(): 통계 코드를 import()로 받는다. 첫 요청은 실패한다
const Report = lazy(load);

function ReportSection() {
  return (
    // LoadError: 다시 시도 버튼이 있는 오류 화면
    <ErrorBoundary FallbackComponent={LoadError}>
      <Suspense fallback={<p>통계를 불러오는 중</p>}>
        <Report />
      </Suspense>
    </ErrorBoundary>
  );
}
`}</CodeBlock>
      </Section>

      <Section label="해결" title="다시 시도할 때 lazy 컴포넌트를 새로 만든다">
        <SubSection title="1. lazy는 결과를 한 번만 저장한다">
          <p>
            <code>lazy</code>는 처음 렌더할 때 <code>load</code>를 부르고 그 결과를 저장합니다. 성공했다면 다음부터 기다리지 않아서
            좋습니다. 실패도 똑같이 저장합니다. 에러 바운더리를 초기화하면 <code>Report</code>가 다시 렌더되지만, 저장해 둔 오류를
            다시 던질 뿐입니다.
          </p>
        </SubSection>
        <SubSection title="2. 컴포넌트를 state에 두고 교체한다">
          <p>
            저장된 결과를 지우는 API는 없습니다. <code>lazy(load)</code>를 다시 불러 결과가 비어 있는 컴포넌트로 바꿉니다.
          </p>
          <CodeBlock title="lazy-and-error-boundary/retry-lazy/_components/report-demos.tsx (개선 후)" highlightLines={[7]}>{`
const FirstReport = lazy(load);

function ReportSection() {
  const [Report, setReport] = useState(() => FirstReport);
  return (
    <ErrorBoundary FallbackComponent={LoadError}
      onReset={() => setReport(() => lazy(load))}
    >
      <Suspense fallback={<p>통계를 불러오는 중</p>}>
        <Report />
      </Suspense>
    </ErrorBoundary>
  );
}
`}</CodeBlock>
          <p>
            <code>onReset</code>은 다시 시도 버튼이 <code>resetErrorBoundary</code>를 부를 때 실행됩니다. 이벤트에서만{" "}
            <code>lazy</code>를 부르므로 렌더마다 컴포넌트가 바뀌는 문제는 없습니다.
          </p>
          <NewLazyDemo />
          <p>다시 시도를 누르면 코드 요청이 2번이 되고 통계가 나옵니다.</p>
        </SubSection>
      </Section>

      <Section label="성과" title="새로고침하지 않고 통계를 연다">
        <OutcomeTable
          columns={["같은 lazy 컴포넌트", "새 lazy 컴포넌트"]}
          rows={[
            {
              action: "실패한 뒤 다시 시도한다",
              results: ["요청하지 않고 같은 오류를 보여 줍니다", "코드를 다시 요청해 통계를 보여 줍니다"],
            },
            {
              action: "복구하는 방법",
              results: ["새로고침해야 하고 입력하던 내용이 사라집니다", "버튼을 누르면 되고 나머지 화면은 그대로입니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              새로 배포해 예전 파일이 서버에서 사라졌다면 다시 요청해도 실패합니다. 이때는 페이지를 새로고침해 새 파일 이름을 받아야
              합니다.
            </li>
            <li>
              실패한 파일을 다시 요청할지는 번들러도 정합니다. 이 프로젝트의 프로덕션 빌드(Turbopack)에서 코드 파일을 차단했다가
              풀어 보니, 다시 시도할 때 파일을 새로 요청했습니다. 다른 번들러를 쓴다면 같은 방법으로 확인해야 합니다.
            </li>
            <li>
              렌더링 중에 난 오류도 같은 화면으로 옵니다. 코드를 다시 받아도 고쳐지지 않으므로 오류를 수집해 원인을 확인합니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/lazy-and-error-boundary" className={link}>
          ← 개요: lazy와 에러 바운더리
        </Link>
        <Link href="/topics/suspense-data-fetching" className={link}>
          다음 주제: Suspense로 데이터 읽기 →
        </Link>
      </PostFooter>
    </article>
  );
}
