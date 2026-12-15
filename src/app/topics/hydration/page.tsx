import Link from "next/link";
import { Callout, CodeBlock, PostHeader, Section } from "@/components/post";
import { Term } from "@/components/term";
import { HydrationTimeline, MismatchFlow } from "./_components/hydration-timeline";

const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

// 언제 하이드레이션이 일어나는가
const WHEN: { situation: string; hydrate: string; note: string }[] = [
  {
    situation: "주소창 입력, 새로고침, 외부 링크로 첫 방문",
    hydrate: "일어난다",
    note: "서버 HTML을 받아 그린 뒤 JS가 그 HTML을 하이드레이션한다.",
  },
  {
    situation: "스트리밍으로 늦게 도착한 Suspense 경계",
    hydrate: "경계마다 따로",
    note: "도착한 경계부터 하이드레이션한다. 사용자가 누른 경계를 먼저 처리한다(선택적 하이드레이션, 06.2).",
  },
  {
    situation: "<Link>나 router.push로 페이지 이동",
    hydrate: "일어나지 않는다",
    note: "서버 HTML이 아니라 RSC 페이로드를 받아 클라이언트에서 렌더한다. 서버 HTML이 없으니 불일치도 없다.",
  },
  {
    situation: "클릭 후 처음 렌더되는 컴포넌트, ssr: false, use(browser())",
    hydrate: "일어나지 않는다",
    note: "서버 HTML에 그 컴포넌트가 없다(또는 fallback만 있다). 브라우저에서 처음부터 그린다.",
  },
  {
    situation: "하이드레이션이 끝난 뒤의 state 변경",
    hydrate: "일어나지 않는다",
    note: "이미 React가 DOM을 소유한다. 일반적인 재렌더다.",
  },
];

// 불일치의 원인과 다루는 글
const CAUSES: { cause: string; example: string; page: string; slug: string }[] = [
  {
    cause: "시간·난수·로케일",
    example: "toLocaleString(), Intl.NumberFormat(), Math.random()",
    page: "09.1",
    slug: "time-random",
  },
  {
    cause: "브라우저에만 있는 값",
    example: "typeof window 분기, localStorage 테마, matchMedia",
    page: "09.2",
    slug: "browser-only",
  },
  {
    cause: "잘못된 HTML 중첩",
    example: "<p> 안의 <div>, <a> 안의 <a>",
    page: "09.3",
    slug: "invalid-nesting",
  },
  {
    cause: "하이드레이션 전에 DOM을 바꾸는 외부 코드",
    example: "브라우저 확장, 서드파티 스크립트, CDN의 HTML 변형",
    page: "09.4",
    slug: "external-dom",
  },
  {
    cause: "렌더마다 달라지는 ID",
    example: "모듈 카운터, crypto.randomUUID()로 만든 id·htmlFor",
    page: "09.5",
    slug: "unstable-id",
  },
];

const PAGES = [
  { slug: "time-random", title: "09.1 시간·난수·로케일" },
  { slug: "browser-only", title: "09.2 브라우저에만 있는 값" },
  { slug: "invalid-nesting", title: "09.3 잘못된 HTML 중첩" },
  { slug: "external-dom", title: "09.4 하이드레이션 전에 DOM을 바꾸는 외부 코드" },
  { slug: "unstable-id", title: "09.5 렌더마다 달라지는 ID" },
  { slug: "blast-radius", title: "09.6 불일치의 비용과 범위" },
];

export default function HydrationOverviewPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="React · Hydration"
        title="Hydration: 서버 HTML에 생명을 불어넣기"
        summary="서버가 그린 HTML은 보이기만 할 뿐 클릭에 반응하지 않는다. 하이드레이션은 브라우저에서 컴포넌트를 한 번 더 렌더해 그 결과를 이미 있는 DOM과 짝짓고 이벤트를 연결하는 과정이다. 짝짓기의 전제는 '서버와 브라우저의 첫 렌더가 같다'는 것이고, 이 전제가 깨지는 원인을 하나씩 살펴본다."
      />

      <Section title="왜 필요한가">
        <p>
          클라이언트 렌더링(CSR)만 쓰면 JS가 내려와 실행될 때까지 화면이 비어 있다. 서버에서 HTML을 미리 그려 보내면
          내용은 빨리 보이지만, 그 HTML에는 <code>onClick</code> 같은 이벤트 핸들러도, state도 없다. 서버가 보낸 것은
          문자열이기 때문이다.
        </p>
        <p>
          두 장점을 합치려면 브라우저가 서버 HTML을 버리지 않고 &quot;이어받아야&quot; 한다. 처음부터 다시 그리면 화면이
          한 번 깜빡이고, 그동안 사용자가 입력한 값이나 스크롤 위치가 사라진다. 그래서 React는{" "}
          <Term description="react-dom/client의 API. createRoot와 달리 컨테이너 안의 기존 HTML을 지우지 않고, 렌더 결과를 그 HTML과 짝지어 재사용한다. Next.js는 첫 로드 때 이 API로 앱을 시작한다.">
            hydrateRoot
          </Term>
          로 앱을 시작해 기존 DOM을 그대로 재사용한다.
        </p>
      </Section>

      <Section title="한눈에 보기: 첫 로드에서 하이드레이션까지">
        <HydrationTimeline />
        <CodeBlock title="React가 하는 일 (개념 코드)">{`
// createRoot: 컨테이너를 비우고 새로 그린다
createRoot(container).render(<App />);

// hydrateRoot: 이미 있는 HTML을 재사용한다
hydrateRoot(document, <App />); // [!code highlight]
// 1. <App />을 브라우저에서 렌더한다 (서버와 같은 코드, 같은 props)
// 2. 결과 트리를 순서대로 걸으며 기존 DOM 노드와 짝짓는다
// 3. 짝이 맞으면 그 노드에 이벤트 핸들러와 ref를 연결한다
// 4. 이후 useEffect가 실행된다 (서버에서는 실행되지 않았던 코드)
`}</CodeBlock>
      </Section>

      <Section title="언제 일어나는가">
        <p>
          하이드레이션은 <strong>서버 HTML이 있는 첫 문서 로드</strong>에서만 일어난다. Next.js App Router에서 이동은
          대부분 클라이언트 렌더라서, 같은 컴포넌트라도 새로고침했을 때만 하이드레이션 문제가 드러나는 경우가 많다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">상황</th>
                <th className="py-2 pr-4 font-medium">하이드레이션</th>
                <th className="py-2 font-medium">설명</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {WHEN.map((row) => (
                <tr key={row.situation}>
                  <td className="py-3 pr-4 align-top">{row.situation}</td>
                  <td className="py-3 pr-4 align-top font-medium whitespace-nowrap">{row.hydrate}</td>
                  <td className="py-3 align-top text-neutral-600 dark:text-neutral-400">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Callout title="Server Component도 하이드레이션 비교 대상이다">
          Server Component에는 하이드레이션할 코드가 없지만, 그 결과(RSC 페이로드)는 React 트리의 일부로 브라우저에
          전달된다. React는 클라이언트 컴포넌트뿐 아니라 서버 컴포넌트가 만든 요소도 DOM과 비교한다. 그래서 인라인
          스크립트로 서버 컴포넌트가 그린 텍스트를 바꿔도 불일치가 된다(09.1).
        </Callout>
      </Section>

      <Section title="불일치(Hydration Mismatch)가 나면">
        <MismatchFlow />
        <p>
          짝짓기 도중 텍스트나 요소 구조가 다르면 React는 그 자리를 고치지 않는다. 어디까지가 잘못됐는지 알 수
          없으므로, 가장 가까운{" "}
          <Term description="하이드레이션에서는 '한 번에 포기하고 다시 그릴 단위'로도 쓰인다. 경계 안에서 불일치가 나면 그 경계의 서버 HTML만 버린다.">
            Suspense 경계
          </Term>
          의 서버 HTML을 통째로 버리고 클라이언트 렌더로 바꾼다. 경계가 없으면 페이지 전체다. 화면은 대체로 같아
          보이지만, 그 사이 사용자가 입력한 값, 포커스, 스크롤, 인라인 스크립트로 고친 내용이 사라진다(09.6에서 측정한다).
        </p>
        <p>
          프로덕션에서는 오류 메시지가 <code>Minified React error #418</code>처럼 번호로만 나온다. 개발 모드에서는 서버
          값과 클라이언트 값의 차이(diff)가 함께 표시되므로 원인을 찾을 때는 개발 모드로 재현하는 것이 빠르다.
        </p>
      </Section>

      <Section title="불일치의 원인">
        <p>
          원인은 모두 &quot;서버와 브라우저가 같은 코드로 다른 결과를 낸다&quot;로 요약된다. 환경이 다르거나(시간대, 전역
          객체), 렌더가 순수하지 않거나(난수, 카운터), 서버가 보낸 HTML이 도중에 바뀐다(파서, 확장 프로그램).
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">원인</th>
                <th className="py-2 pr-4 font-medium">예</th>
                <th className="py-2 font-medium">글</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {CAUSES.map((row) => (
                <tr key={row.slug}>
                  <td className="py-3 pr-4 align-top font-medium">{row.cause}</td>
                  <td className="py-3 pr-4 align-top font-mono text-xs">{row.example}</td>
                  <td className="py-3 align-top whitespace-nowrap">
                    <Link href={`/topics/hydration/${row.slug}`} className="underline underline-offset-4">
                      {row.page}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="주의할 점">
        <Callout title="useEffect로 옮기는 것은 해결이 아니라 회피다">
          불일치가 나는 값을 useEffect에서 setState하면 오류는 사라진다. 대신 서버 값으로 한 번 그렸다가 바뀌는
          깜빡임과 렌더 한 번이 추가된다. 첫 화면부터 맞아야 하는 값은 서버에서 정하거나 인라인 스크립트로 먼저 맞추고,
          늦게 보여도 되는 값은 <code>use(browser())</code>와 Suspense fallback으로 분리한다(09.1, 09.2).
        </Callout>
        <Callout title="suppressHydrationWarning은 고치지 않는다">
          이 속성은 그 요소 한 단계의 텍스트·속성 차이에 대한 경고를 끄고, React가 서버 값을 그대로 둔다. 자식 요소에는
          적용되지 않는다. 인라인 스크립트로 일부러 값을 바꾸는 경우처럼 &quot;다른 것이 의도된&quot; 자리에만 쓴다.
        </Callout>
        <Callout title="로컬에서는 안 보이는 불일치가 많다">
          개발 기기에서는 서버와 브라우저의 시간대·로케일이 같고, 확장 프로그램 구성도 사용자와 다르다. 서버를{" "}
          <code>TZ=UTC</code>로 실행하고, 확장이 없는 시크릿 창으로도 확인한다. 이 주제의 측정도 서버 <code>TZ=UTC</code>,
          브라우저 <code>ko-KR</code>·<code>Asia/Seoul</code>로 했다.
        </Callout>
      </Section>

      <Section title="실습">
        <p>
          원인 다섯 가지를 하나씩 재현하고, 마지막 글에서 불일치가 사용자에게 주는 비용과 피해 범위를 줄이는 방법을
          측정한다. 데모는 각각 독립된 페이지를 iframe으로 띄워, 한 데모의 불일치가 글 전체에 영향을 주지 않게 했다.
        </p>
        <ol className="space-y-2">
          {PAGES.map((page) => (
            <li key={page.slug}>
              <Link href={`/topics/hydration/${page.slug}`} className="underline underline-offset-4">
                {page.title}
              </Link>
            </li>
          ))}
        </ol>
      </Section>
    </article>
  );
}
