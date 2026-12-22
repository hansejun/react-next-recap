import Link from "next/link";
import { Callout, CodeBlock, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { PropagationDiagram } from "./_components/propagation-diagram";

const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

// react-error-boundary의 주요 API
const API: { name: string; role: string }[] = [
  { name: "fallback / FallbackComponent / fallbackRender", role: "에러가 났을 때 대신 보여 줄 UI입니다. 뒤의 둘은 error와 resetErrorBoundary를 받습니다." },
  { name: "onError(error, info)", role: "에러를 잡았을 때 호출합니다. 에러 수집 도구로 보내는 자리이며, info.componentStack에 컴포넌트 경로가 들어 있습니다." },
  { name: "resetErrorBoundary()", role: "에러 상태를 지우고 자식을 다시 렌더링합니다. '다시 시도' 버튼에 연결합니다." },
  { name: "onReset()", role: "초기화 직전에 호출합니다. 에러의 원인이 된 상태나 캐시를 비웁니다." },
  { name: "resetKeys", role: "배열 안의 값이 바뀌면 자동으로 초기화합니다." },
  { name: "useErrorBoundary().showBoundary(error)", role: "렌더링 밖에서 난 에러를 가장 가까운 바운더리로 직접 넘깁니다." },
];

// 에러 바운더리가 잡는 것과 못 잡는 것
const COVERAGE: { where: string; caught: boolean; how: string }[] = [
  { where: "자식 컴포넌트의 렌더링", caught: true, how: "-" },
  { where: "자식의 useEffect·useLayoutEffect, 생명주기 메서드", caught: true, how: "-" },
  { where: "use(promise)가 거부됐을 때", caught: true, how: "-" },
  { where: "startTransition에 넘긴 함수(Action) 안의 에러", caught: true, how: "-" },
  { where: "이벤트 핸들러", caught: false, how: "try/catch로 직접 처리하거나 showBoundary로 넘김" },
  { where: "setTimeout, Promise 콜백 등 비동기 코드", caught: false, how: "try/catch 후 showBoundary 호출, 또는 트랜지션 안에서 실행" },
  { where: "서버 렌더링 중의 에러", caught: false, how: "서버에서 처리. Next.js는 error 파일로 연결" },
  { where: "에러 바운더리 자신(폴백 UI 포함)의 에러", caught: false, how: "바깥쪽 바운더리가 잡음. 최상위에 하나 더 둠" },
];

export default function ErrorBoundaryOverviewPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="React · 에러 바운더리"
        title="에러 바운더리 (Error Boundary)"
        summary="렌더링 중에 난 에러 하나가 화면 전체를 지우지 않도록, 에러가 퍼지는 범위를 제한하는 컴포넌트입니다. 에러 바운더리를 둘 위치를 정하고, 폴백 UI와 다시 시도 버튼을 만들고, 에러를 수집하는 방법까지 다룹니다."
      />

      <Section title="왜 필요한가">
        <p>
          React는 렌더링 중에 잡히지 않은 에러가 나면 <strong>그 루트의 컴포넌트 트리 전체를 언마운트합니다</strong>.
          React 16부터의 동작입니다. 깨진 UI를 그대로 두면 잘못된 금액이나 엉뚱한 수신자 같은 틀린 정보를 보여 줄
          수 있습니다. 그래서 React는 아무것도 보여 주지 않는 쪽을 택했습니다.
        </p>
        <p>
          문제는 피해 범위입니다. 화면 구석의 추천 위젯에서 <code>Cannot read properties of null</code>이 한 번 나면
          헤더도, 작성 중이던 글도, 결제 버튼도 함께 사라집니다. 원인은 대개 사소합니다. 서버가 API 명세와 다른 형식의
          응답을 보냈거나, 특정 사용자에게만 없는 필드를 읽었거나, 서드파티 스크립트가 실패한 경우입니다.
        </p>
      </Section>

      <Section title="한눈에 보기: 에러가 퍼지는 범위">
        <PropagationDiagram />
        <p>
          렌더링 중에 던져진 에러는 컴포넌트 트리를 따라 위로 올라가며 가장 가까운 에러 바운더리를 찾습니다. 찾으면
          그 바운더리의 자식 전체가{" "}
          <Term description="에러가 났을 때 원래 UI 대신 보여 주는 대체 UI. '문제가 발생했습니다'라는 문구와 다시 시도 버튼이 대표적입니다.">
            폴백 UI
          </Term>
          로 바뀌고, 못 찾으면 루트까지 올라가 전부 사라집니다. 에러 바운더리는 컴포넌트 트리에서 try/catch와 같은 일을 합니다.
        </p>
      </Section>

      <Section title="핵심 개념 1: 클래스로만 만들 수 있다">
        <p>
          에러 바운더리는 <code>getDerivedStateFromError</code>나 <code>componentDidCatch</code>를 구현한 클래스
          컴포넌트입니다. 이 둘에 해당하는 훅이 없어서 함수 컴포넌트로는 만들 수 없습니다.
        </p>
        <CodeBlock title="직접 만드는 에러 바운더리">{`
class ErrorBoundary extends Component {
  state = { error: null };

  // 렌더 단계: 에러를 state로 바꿔 폴백을 그리게 한다
  static getDerivedStateFromError(error) { // [!code highlight]
    return { error };
  }

  // 커밋 단계: 로깅 같은 부수 효과를 실행한다
  componentDidCatch(error, info) { // [!code highlight]
    logError(error, info.componentStack);
  }

  render() {
    return this.state.error ? this.props.fallback : this.props.children;
  }
}
`}</CodeBlock>
        <p>
          실무에서는 직접 만들지 않고 <code>react-error-boundary</code>를 주로 씁니다. 이 라이브러리는 위 클래스에
          초기화, 자동 초기화, 훅을 더해 줍니다. 주요 API는 아래와 같습니다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">API</th>
                <th className="py-2 font-medium">역할</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {API.map((row) => (
                <tr key={row.name}>
                  <td className="py-3 pr-4 font-mono text-xs">{row.name}</td>
                  <td className="py-3">{row.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="핵심 개념 2: 잡는 것과 못 잡는 것">
        <p>
          에러 바운더리는 <strong>React가 자식을 렌더링하고 커밋하는 과정</strong>에서 난 에러만 잡습니다. React가
          호출하지 않은 코드에서 난 에러는 잡지 못합니다. 아래 표는 에러가 난 곳별로 잡는지 여부와 못 잡을 때의 대응을 보여 줍니다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">에러가 난 곳</th>
                <th className="py-2 pr-4 font-medium">잡는가</th>
                <th className="py-2 font-medium">못 잡을 때 대응</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {COVERAGE.map((row) => (
                <tr key={row.where}>
                  <td className="py-3 pr-4">{row.where}</td>
                  <td
                    className={`py-3 pr-4 font-medium ${
                      row.caught ? "text-emerald-700 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    {row.caught ? "잡는다" : "못 잡는다"}
                  </td>
                  <td className="py-3">{row.how}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          이벤트 핸들러의 에러를 잡지 않는 데는 이유가 있습니다. 핸들러에서 에러가 나도 이미 그려진 화면은 정상이므로
          지울 필요가 없기 때문입니다. 다만 사용자는 버튼을 눌러도 아무 반응이 없는 상태가 되므로 에러가 났다는 것을 따로 알려야 합니다.
        </p>
      </Section>

      <Section title="자주 쓰는 패턴">
        <SubSection title="1. 계층으로 배치한다">
          <p>
            바운더리 하나로 앱 전체를 감싸면 빈 화면이 &quot;문제가 발생했습니다&quot; 화면으로 바뀔 뿐, 화면 전체를 잃는 것은 같습니다.
            그래서 최상위(앱 전체), 라우트(페이지 단위), 위젯(독립된 기능 단위)의 세 층으로 나눠 두는 것이 일반적입니다. 나누는 기준은 &quot;이 부분이 에러가 나도 나머지는 쓸 수 있는가&quot;입니다.
          </p>
        </SubSection>
        <CodeBlock title="계층 배치">{`
<ErrorBoundary FallbackComponent={AppCrashed}>          {/* 앱 전체 */}
  <Layout>
    <ErrorBoundary FallbackComponent={PageError}>       {/* 페이지 단위 */}
      <Article />
      <ErrorBoundary FallbackComponent={WidgetError}>   {/* 없어도 되는 기능 */}
        <Recommendations />
      </ErrorBoundary>
    </ErrorBoundary>
  </Layout>
</ErrorBoundary>
`}</CodeBlock>

        <SubSection title="2. Suspense와 짝으로 둔다">
          <p>
            데이터를 기다리는 동안은 Suspense가, 요청이 실패하면 에러 바운더리가 폴백 UI를 보여 줍니다. 그래서 컴포넌트 본문에는 성공했을 때의 코드만 남습니다. 에러 바운더리를 Suspense 바깥에 둬야 로딩 중에 난 에러도 잡습니다.
          </p>
        </SubSection>
        <CodeBlock title="로딩과 실패를 선언적으로">{`
<ErrorBoundary FallbackComponent={WidgetError}>
  <Suspense fallback={<Skeleton />}>
    <Recommendations />
  </Suspense>
</ErrorBoundary>
`}</CodeBlock>

        <SubSection title="3. 데이터 라이브러리의 재시도와 연결한다">
          <p>
            TanStack Query의 <code>useSuspenseQuery</code>(또는 <code>throwOnError</code>)는 요청이 실패하면 렌더링 에러를 던집니다. 이때 바운더리만
            초기화하면 캐시에 남은 실패 결과 때문에 같은 에러가 다시 납니다. <code>QueryErrorResetBoundary</code>의 <code>reset</code>을{" "}
            <code>onReset</code>에 연결하면 실패한 쿼리도 함께 초기화됩니다.
          </p>
        </SubSection>
        <CodeBlock title="TanStack Query와 함께">{`
<QueryErrorResetBoundary>
  {({ reset }) => (
    // 다시 시도를 누르면 실패한 쿼리를 초기화하고 다시 요청한다
    <ErrorBoundary onReset={reset} FallbackComponent={WidgetError}>
      <Suspense fallback={<Skeleton />}>
        <Recommendations /> {/* 내부에서 useSuspenseQuery 사용 */}
      </Suspense>
    </ErrorBoundary>
  )}
</QueryErrorResetBoundary>
`}</CodeBlock>

        <SubSection title="4. 에러 종류에 따라 폴백을 나눈다">
          <p>
            모든 에러에 &quot;다시 시도&quot; 버튼이 맞는 것은 아닙니다. 인증이 만료되면 로그인 화면으로 보내고, 권한이 없으면 안내만 하고, 네트워크 오류일 때만 재시도 버튼을 보여 줍니다. 폴백에서 처리할 수 없는 에러는
            다시 던져 바깥 바운더리로 넘깁니다.
          </p>
        </SubSection>
        <CodeBlock title="에러 종류별 폴백">{`
function WidgetError({ error, resetErrorBoundary }) {
  if (error instanceof UnauthorizedError) return <LoginPrompt />;
  if (error instanceof NetworkError) return <Retry onClick={resetErrorBoundary} />;
  // 여기서 처리할 수 없는 에러는 바깥 바운더리로 넘긴다
  throw error; // [!code highlight]
}
`}</CodeBlock>

        <SubSection title="5. 예상한 실패는 바운더리로 보내지 않는다">
          <p>
            폼 검증 실패, 검색 결과 없음, 중복된 이메일은 에러가 아니라 정상적인 결과의 한 종류입니다. 반환값으로 받아 그 자리에서 보여 줍니다. 에러 바운더리는 예상하지 못한 실패에만 씁니다.
          </p>
        </SubSection>

        <SubSection title="6. 수집은 두 곳에서 한다">
          <p>
            바운더리의 <code>onError</code>는 그 바운더리가 잡은 에러만 받습니다. React 19에서는 루트에 두 옵션을 등록할 수 있습니다. <code>onCaughtError</code>는 바운더리가 잡은 에러 전부를,{" "}
            <code>onUncaughtError</code>는 어떤 바운더리도 잡지 못한 에러를 받습니다. 이벤트 핸들러와 비동기 코드의 에러는 <code>window</code>의 <code>error</code>,{" "}
            <code>unhandledrejection</code> 이벤트로 수집합니다. Sentry 같은 도구는 이 셋을 모두 연결합니다.
          </p>
        </SubSection>
      </Section>

      <Section title="Next.js에서는">
        <p>
          App Router는 폴더에 <code>error.tsx</code>를 두면 그 세그먼트를 에러 바운더리로 감쌉니다. 위 패턴의
          &quot;라우트 단위&quot; 층에 해당합니다. 루트 레이아웃의 에러는 <code>global-error.tsx</code>가 받습니다. 이
          프로젝트의 Next.js 버전은 폴백에 <code>reset</code> 대신 <code>retry</code>를 넘기며, 세그먼트를 서버에서
          다시 가져와 렌더링합니다. 이 주제 폴더에도 <code>error.tsx</code>를 하나 두었습니다.
        </p>
        <CodeBlock title="error.tsx">{`
"use client";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <div role="alert">
      <h2>이 글을 표시하지 못했습니다</h2>
      {/* 세그먼트를 다시 가져와 다시 렌더링한다 */}
      <button onClick={() => retry()}>다시 시도</button>
    </div>
  );
}
`}</CodeBlock>
        <Callout title="직접 만든 바운더리가 redirect()를 가로챌 수 있다">
          Next.js의 <code>redirect()</code>와 <code>notFound()</code>는 내부적으로 특수한 에러를 던져 동작합니다.
          react-error-boundary 같은 일반 바운더리로 이런 호출이 있는 서버 컴포넌트를 감싸면 그 에러까지 잡아
          폴백을 보여 줄 수 있습니다. 라우트 단위는 <code>error.tsx</code>를 쓰고, 컴포넌트 단위로 Next.js의 동작과 맞춰야 하면{" "}
          <code>next/error</code>의 <code>catchError</code>를 씁니다. <code>redirect()</code>나 <code>notFound()</code>를 쓰지 않는
          클라이언트 위젯에서는 react-error-boundary로 충분합니다.
        </Callout>
      </Section>

      <Section title="주의할 점">
        <Callout title="폴백은 절대 실패하지 않게 만든다">
          폴백 UI에서 에러가 나면 그 바운더리는 잡지 못하고 바깥 바운더리로 넘어갑니다. 그래서 폴백에는 데이터 요청이나 복잡한
          컴포넌트를 쓰지 않고, 정적인 문구와 버튼만 둡니다.
        </Callout>
        <Callout title="원인이 그대로면 재시도해도 다시 실패한다">
          <code>resetErrorBoundary</code>는 자식을 다시 렌더링할 뿐입니다. 에러를 일으킨 상태나 캐시가 남아 있으면
          같은 에러가 곧바로 다시 납니다. <code>onReset</code>에서 원인을 비우거나, 원인이 되는 값을{" "}
          <code>resetKeys</code>에 넣으세요.
        </Callout>
        <Callout title="바운더리 안의 state는 사라진다">
          폴백으로 바뀌는 순간 바운더리 안쪽의 컴포넌트는 언마운트됩니다. 초기화해도 새로 마운트되므로 입력값이나
          스크롤 위치는 돌아오지 않습니다. 잃으면 안 되는 상태는 바운더리 바깥에 두고, 바운더리가 감싸는 범위는 되도록 좁게
          잡으세요.
        </Callout>
        <Callout title="개발 모드에서는 오버레이가 먼저 뜬다">
          개발 모드에서는 에러를 잡아도 Next.js의 에러 오버레이가 나타나고 콘솔에 에러가 찍힙니다. 사용자가 실제로 보는
          화면은 프로덕션 빌드에서 확인하세요.
        </Callout>
      </Section>

      <Section title="실습: 위젯 세 개짜리 대시보드로 비교하기">
        <p>
          프로필, 메모, 추천 글 위젯이 있는 작은 대시보드에서 추천 API가 명세와 다른 응답을 보내는 상황을 재현합니다.
          대시보드는 글과 분리된 별도의 React 루트에 띄워서, 실제 앱처럼 루트가 통째로 사라지는 것을 볼 수 있습니다.
        </p>
        <ol className="space-y-2">
          <li>
            <Link href="/topics/error-boundary/without" className="underline underline-offset-4">
              03.1 에러 바운더리 미사용: 위젯 하나가 화면 전체를 지운다
            </Link>
          </li>
          <li>
            <Link href="/topics/error-boundary/with-boundary" className="underline underline-offset-4">
              03.2 react-error-boundary로 격리하고 복구하기
            </Link>
          </li>
          <li>
            <Link href="/topics/error-boundary/uncaught" className="underline underline-offset-4">
              03.3 에러 바운더리가 잡지 못하는 에러
            </Link>
          </li>
        </ol>
      </Section>
    </article>
  );
}
