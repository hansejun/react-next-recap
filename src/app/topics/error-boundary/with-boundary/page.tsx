import Link from "next/link";
import {
  Callout,
  CodeBlock,
  MetricTable,
  PostFooter,
  PostHeader,
  Section, SubSection,
  type Metric,
} from "@/components/post";
import { DashboardApp } from "../_components/dashboard-app";
import { MEASURED, MEASUREMENT_ENV, METRIC } from "../_components/metric-definitions";
import { ResetKeysDemo } from "./_components/reset-keys-demo";

const CHANGE = {
  aliveWidgets: "+2개",
  domNodes: "+20개",
  memoLength: "+22자",
  reports: "+1건",
  recoveryRequests: "-93%",
  memoAfterRecovery: "+22자",
  recoveryTime: "-11%",
} as const;

const metrics: Metric[] = (Object.keys(CHANGE) as (keyof typeof CHANGE)[]).map((key) => ({
  ...METRIC[key],
  before: MEASURED.without[key],
  after: MEASURED.withBoundary[key],
  change: CHANGE[key],
}));

export default function ErrorBoundaryWithPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="에러 바운더리 · 03.2"
        title="react-error-boundary로 격리하고 복구하기"
        summary="위젯마다 에러 바운더리를 두어 에러를 그 위젯 안에 가둔다. 같은 에러에서 위젯 3개 중 2개가 살아남았고, 작성 중이던 메모가 보존됐으며, 복구에 든 요청이 15건에서 1건으로 줄었다. 폴백, 재시도, 자동 초기화, 로깅까지 후속 조치를 함께 다룬다."
      />

      <Section label="문제" title="피해 범위가 앱 전체다">
        <p>
          <Link href="/topics/error-boundary/without" className="underline underline-offset-4">
            이전 글
          </Link>
          에서 추천 글 위젯의 렌더링 에러 하나로 앱 루트 전체가 언마운트됐다. 사용 가능한 위젯은 0개가 됐고,
          메모 22자를 잃었으며, 복구 수단은 브라우저 새로고침뿐이었다. 에러는 어디에도 수집되지 않았다.
        </p>
      </Section>

      <Section label="해결" title="위젯 단위로 감싸고, 잡은 뒤의 일을 정한다">
        <SubSection title="1. 격리: 위젯마다 바운더리를 둔다">
          <p>
            바운더리 하나로 대시보드 전체를 감싸면 폴백이 보일 뿐 세 위젯을 모두 잃는 것은 같다. &quot;이게 죽어도 나머지는 쓸 수 있는&quot; 단위마다 감싼다.
          </p>
        </SubSection>
        <CodeBlock title="_components/dashboard.tsx" highlightLines={[4]}>{`
import { ErrorBoundary } from "react-error-boundary";

const guard = (widget) => (
  <ErrorBoundary FallbackComponent={WidgetFallback} onError={reportError}>
    {widget}
  </ErrorBoundary>
);

<div>
  {guard(<Profile />)}
  {guard(<Memo />)}
  {guard(<Recommendations broken={broken} />)}
</div>
`}</CodeBlock>

        <SubSection title="2. 폴백: 무엇이 안 되는지 알리고 복구 수단을 준다">
          <p>
            폴백은 <code>error</code>와 <code>resetErrorBoundary</code>를 받는다. <code>resetErrorBoundary</code>를 호출하면 바운더리가
            에러 상태를 지우고 자식을 새로 마운트한다. 추천 글 위젯은 마운트될 때 데이터를 요청하므로 이것이 곧 재시도다. <code>error</code>는 타입이{" "}
            <code>unknown</code>이라 <code>getErrorMessage</code>로 메시지를 꺼낸다. 실제 서비스에서는 원문 메시지 대신 사용자용 문구를 보여 준다.
          </p>
        </SubSection>
        <CodeBlock title="_components/dashboard.tsx" highlightLines={[7]}>{`
function WidgetFallback({ error, resetErrorBoundary }: FallbackProps) {
  return (
    <section role="alert">
      <h4>추천 글을 표시하지 못했습니다</h4>
      <p>{getErrorMessage(error)}</p>
      {/* 에러 상태를 지우고 자식을 다시 마운트한다 */}
      <button onClick={resetErrorBoundary}>다시 시도</button>
    </section>
  );
}
`}</CodeBlock>

        <SubSection title="3. 수집: onError로 리포트를 보낸다">
          <p>
            폴백이 화면을 지켜 주면 사용자는 신고하지 않는다. 그래서 수집이 없으면 장애를 더 늦게 알게 된다. <code>info.componentStack</code>에는 에러가 난 컴포넌트까지의
            경로가 들어 있다.
          </p>
        </SubSection>
        <CodeBlock title="_components/dashboard-stats.ts">{`
// 실제 서비스라면 Sentry.captureException 같은 수집 도구를 호출하는 자리다
export function reportError(error: unknown, info: { componentStack?: string | null }) {
  dashboardStats.reports += 1;
  console.info("[에러 리포트]", error, info.componentStack);
}
`}</CodeBlock>

        <p>이전 글과 같은 순서로 해 보자. 메모를 적고, 깨진 응답을 켜고, 추천 글을 새로고침한다.</p>
        <DashboardApp withBoundary />
        <ul className="list-disc space-y-1 pl-5">
          <li>추천 글 자리만 폴백으로 바뀌고, 프로필과 메모는 그대로다. 적어 둔 메모도 남아 있다.</li>
          <li>
            체크박스를 켠 채로 &quot;다시 시도&quot;를 누르면 다시 폴백이 뜬다. 원인이 그대로면 재시도도 실패한다.
          </li>
          <li>체크박스를 끄고 &quot;다시 시도&quot;를 누르면 추천 글만 다시 요청해 복구된다.</li>
        </ul>

        <SubSection title="4. 자동 초기화: 원인이 바뀌면 스스로 복구한다">
          <p>
            에러의 원인이 props나 상태라면 사용자가 그 값을 바꿨을 때 버튼 없이도 복구되어야 자연스럽다. <code>resetKeys</code>에 그 값을 넣으면 값이 바뀔 때 바운더리가 스스로
            초기화된다. 아래에서 3번(탈퇴한 사용자)을 골라 에러를 낸 뒤 1번을 다시 골라 보자.
          </p>
        </SubSection>
        <ResetKeysDemo />
        <CodeBlock title="with-boundary/_components/reset-keys-demo.tsx" highlightLines={[2]}>{`
// userId가 바뀌면 경계가 스스로 초기화되어 자식을 다시 그린다
<ErrorBoundary fallback={fallback} resetKeys={[userId]}>
  <UserCard userId={userId} />
</ErrorBoundary>
`}</CodeBlock>
        <p>
          resetKeys가 없는 왼쪽은 정상 사용자를 다시 골라도 폴백에 갇혀 있다. 한번 에러 상태가 된 바운더리는
          누군가 초기화하기 전까지 자식을 다시 그리지 않기 때문이다. 페이지 이동이 있는 화면에서는 경로를
          resetKeys에 넣어, 다른 페이지로 가면 에러 화면이 풀리게 하는 것이 대표적인 쓰임이다.
        </p>

        <Callout title="잡은 뒤에 정할 것들">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>사용자에게</strong>: 무엇이 안 되는지, 지금 할 수 있는 일(다시 시도, 다른 경로)이 무엇인지
              알린다.
            </li>
            <li>
              <strong>개발자에게</strong>: <code>onError</code>로 에러, 컴포넌트 스택, 사용자·화면 정보를 수집
              도구에 보낸다.
            </li>
            <li>
              <strong>복구</strong>: 재시도 버튼(<code>resetErrorBoundary</code>), 원인 정리(<code>onReset</code>
              에서 캐시·상태 비우기), 자동 초기화(<code>resetKeys</code>).
            </li>
            <li>
              <strong>근본 원인</strong>: 바운더리는 피해를 줄일 뿐이다. 수집된 리포트로 <code>tags ?? []</code>{" "}
              같은 방어 코드나 응답 스키마 검증을 추가해 같은 에러가 다시 나지 않게 한다.
            </li>
          </ul>
        </Callout>
      </Section>

      <Section label="성과" title="위젯 3개 중 2개 생존, 입력 보존, 복구 요청 93% 감소">
        <MetricTable metrics={metrics} beforeLabel="미사용" afterLabel="위젯별 바운더리" />
        <p className="text-xs text-neutral-500">측정 환경: {MEASUREMENT_ENV}</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>사용 가능한 위젯 0개 → 2개</strong>: 같은 에러에서 프로필과 메모가 그대로 남았다. 피해 범위가
            앱 전체에서 위젯 하나로 줄었다.
          </li>
          <li>
            <strong>메모 22자 보존</strong>: 메모 위젯이 언마운트되지 않았으므로 입력이 에러 직후에도, 복구
            뒤에도 남아 있다.
          </li>
          <li>
            <strong>복구 요청 15건 → 1건</strong>: 페이지 전체를 다시 받는 대신 추천 API 한 번만 다시 호출했다.
          </li>
          <li>
            <strong>에러 리포트 0건 → 1건</strong>: 사용자 화면에서만 일어나던 장애가 수집됐다.
          </li>
        </ul>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>추천 글은 여전히 볼 수 없다.</strong> 바운더리는 에러를 고치지 않는다. 사용 가능한 위젯이 3개가
              아니라 2개인 이유다.
            </li>
            <li>
              <strong>복구 시간은 거의 같다</strong>({MEASURED.without.recoveryTime} →{" "}
              {MEASURED.withBoundary.recoveryTime}). localhost에서는 새로고침도 빠르고, 재시도 시간의 대부분은 API
              응답 대기(150ms)다. 차이는 네트워크가 느릴수록, 그리고 잃어버린 입력을 다시 쓰는 시간까지 넣을수록
              커진다.
            </li>
            <li>
              <strong>바운더리 안쪽의 상태는 잃는다.</strong> 메모 위젯 자체가 에러를 냈다면 메모는 사라졌을 것이다.
              잃으면 안 되는 상태는 바운더리 바깥이나 저장소에 둔다.
            </li>
            <li>
              <strong>렌더링 밖의 에러는 그대로 통과한다.</strong> 버튼 클릭 핸들러나 비동기 코드의 에러는 이
              바운더리가 잡지 못한다.{" "}
              <Link href="/topics/error-boundary/uncaught" className="underline underline-offset-4">
                다음 글
              </Link>
              에서 다룬다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/error-boundary/without" className="underline underline-offset-4">
          ← 이전: 에러 바운더리 미사용
        </Link>
        <Link href="/topics/error-boundary/uncaught" className="underline underline-offset-4">
          다음: 잡지 못하는 에러 →
        </Link>
      </PostFooter>
    </article>
  );
}
