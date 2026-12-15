import Link from "next/link";
import { Callout, CodeBlock, PostHeader, Section } from "@/components/post";
import { Term } from "@/components/term";
import { SuspenseDiagram } from "./_components/suspense-diagram";

const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

// Suspense와 함께 쓰는 API
const APIS: { api: string; role: string; when: string }[] = [
  { api: "<Suspense fallback>", role: "기다림을 받아 주는 경계", when: "어디까지를 한 덩어리로 보여 줄지 정할 때" },
  { api: "lazy(() => import())", role: "컴포넌트 코드를 기다린다", when: "처음 화면에 없는 큰 컴포넌트를 나눌 때" },
  { api: "use(promise)", role: "Promise의 결과를 기다린다", when: "데이터, 이미지, SDK 등 Promise로 표현되는 모든 것" },
  { api: "async 서버 컴포넌트", role: "서버에서 데이터를 기다린다", when: "Next.js App Router에서 느린 데이터를 스트리밍할 때" },
  { api: "<link precedence>", role: "스타일시트를 기다린다", when: "컴포넌트가 자기 CSS 파일을 가질 때" },
  { api: "startTransition", role: "이미 보이는 내용을 fallback으로 가리지 않는다", when: "탭·페이지 전환처럼 이전 화면을 잠시 유지해도 될 때" },
];

const PAGES = [
  { slug: "code-splitting", title: "06.1 코드 스플리팅: 차트 코드를 필요할 때 받기" },
  { slug: "streaming-hydration", title: "06.2 스트리밍 SSR과 선택적 하이드레이션" },
  { slug: "resource-loading", title: "06.3 리소스 로딩: 이미지 선캐싱과 스타일시트" },
  { slug: "transition", title: "06.4 전환 중 화면 유지" },
  { slug: "third-party-init", title: "06.5 서드파티 SDK의 비동기 초기화" },
];

export default function SuspenseOverviewPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="React · Suspense"
        title="Suspense: 준비되지 않은 것을 기다리는 경계"
        summary="Suspense는 데이터 로딩 전용 기능이 아니다. 렌더 도중 '아직 준비 안 됨'을 만나면 가장 가까운 경계가 fallback을 맡는 범용 장치다. 코드, 서버 HTML, 이미지, 스타일시트, 서드파티 SDK처럼 Promise로 표현할 수 있는 것은 모두 같은 방식으로 기다릴 수 있다."
      />

      <Section title="왜 필요한가">
        <p>
          Suspense가 없으면 &quot;아직 준비되지 않음&quot;은 컴포넌트 각자의 문제다. 컴포넌트마다{" "}
          <code>isLoading</code> state를 두고, <code>useEffect</code>에서 불러오기를 시작하고, 준비되지 않은 경우를
          분기해서 스피너를 그린다. 이 방식에는 세 가지 한계가 있다.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>로딩 UI가 흩어진다.</strong> 한 화면에 준비 상태가 다섯 개면 스피너도 다섯 개가 따로 나타났다
            사라진다. &quot;이 영역은 다 준비되면 한 번에 보여 준다&quot;를 표현하기 어렵다.
          </li>
          <li>
            <strong>시작이 늦다.</strong> effect는 화면이 그려진 뒤에 실행되므로, 불러오기는 항상 렌더 → 커밋 →
            effect를 거친 뒤에 시작된다(
            <Term description="부모가 불러오기를 끝내야 자식이 렌더되고, 그제야 자식의 불러오기가 시작되어 요청이 차례로 줄지어 일어나는 현상.">
              워터폴
            </Term>
            ).
          </li>
          <li>
            <strong>준비되지 않은 상태가 모든 코드에 퍼진다.</strong> <code>data?.items ?? []</code>,{" "}
            <code>if (!sdk) return</code> 같은 분기가 컴포넌트 곳곳에 생긴다.
          </li>
        </ul>
        <p>
          Suspense는 기다림을 컴포넌트 바깥의 <strong>경계</strong>로 옮긴다. 컴포넌트는 &quot;준비된 값&quot;만
          다루고, 준비되지 않았다면 렌더를 멈춘다. 무엇을 보여 줄지는 경계가 정한다.
        </p>
      </Section>

      <Section title="한눈에 보기: suspend에서 다시 렌더까지">
        <SuspenseDiagram />
        <p>
          핵심은 3번이다. fallback은 <strong>경계 하나의 자리</strong>에만 나타나고, 경계 밖은 영향을 받지 않는다.
          경계를 어디에 두느냐가 &quot;무엇을 먼저 보여 주고 무엇을 함께 보여 줄지&quot;를 결정한다.
        </p>
      </Section>

      <Section title="핵심 개념 1: 기다릴 수 있는 것은 Promise다">
        <p>
          React는 렌더 중에 <code>use(promise)</code>를 만나면 Promise의 상태를 확인한다. 이행되어 있으면 값을 바로
          돌려주고, 대기 중이면 렌더를 멈추고 가장 가까운 Suspense 경계에 fallback을 맡긴다. Promise가 이행되면 그
          경계를 다시 렌더한다. <code>lazy</code>도 내부적으로 <code>import()</code>가 돌려주는 Promise를 같은 방식으로
          기다린다.
        </p>
        <CodeBlock title="Suspense의 기본 형태">{`
// 무엇을 기다리든 모양은 같다: 준비된 값을 읽기만 하고, 기다림은 경계가 맡는다
function Chart() {
  const data = use(salesPromise); // [!code highlight]
  return <AreaChart data={data} />;
}

<Suspense fallback={<ChartSkeleton />}>
  <Chart />
</Suspense>
`}</CodeBlock>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">API</th>
                <th className="py-2 pr-4 font-medium">역할</th>
                <th className="py-2 font-medium">쓰는 때</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {APIS.map((row) => (
                <tr key={row.api}>
                  <td className="py-3 pr-4 font-mono text-xs font-medium">{row.api}</td>
                  <td className="py-3 pr-4">{row.role}</td>
                  <td className="py-3">{row.when}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="핵심 개념 2: 경계는 세 가지 일을 한다">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>로딩 UI의 자리:</strong> 경계 안의 무엇이 기다리든 fallback 하나로 보여 준다. 안쪽 컴포넌트가
            여러 개 suspend해도 모두 준비되면 한 번에 나타난다.
          </li>
          <li>
            <strong>스트리밍의 단위:</strong> 서버에서는 경계 바깥을 먼저 HTML로 보내고, 경계 안의 내용은 준비되는 대로
            이어 보낸다.
          </li>
          <li>
            <strong>하이드레이션의 단위:</strong> 브라우저에서는 경계마다 따로 하이드레이션하고, 사용자가 누른 경계를
            먼저 처리한다(
            <Term description="페이지 전체를 한 번에 하이드레이션하지 않고 Suspense 경계 단위로 나눠서 하며, 사용자가 클릭한 영역을 먼저 처리하는 React의 동작.">
              선택적 하이드레이션
            </Term>
            ).
          </li>
        </ul>
        <p>
          그리고 <strong>트랜지션</strong>이 경계의 동작을 바꾼다. <code>startTransition</code> 안에서 일어난 업데이트가
          이미 보이는 경계를 suspend시키면, React는 fallback으로 바꾸지 않고 이전 화면을 유지한 채 준비를 기다린다.
        </p>
      </Section>

      <Section title="주의할 점">
        <Callout title="Promise는 렌더 밖에서 만들고 재사용한다">
          <code>use(fetch(url))</code>처럼 렌더 중에 Promise를 만들면, 다시 렌더할 때마다 새 Promise가 생겨 영원히
          기다린다. Promise는 캐시(<code>Map</code>), 서버 컴포넌트, 라이브러리(React Query 등)처럼 렌더 바깥에서
          만들고 같은 요청에는 같은 Promise를 돌려줘야 한다.
        </Callout>
        <Callout title="useEffect 안의 불러오기는 Suspense가 모른다">
          Suspense는 렌더 중에 <code>use</code>나 <code>lazy</code>로 읽힌 Promise만 감지한다. effect에서{" "}
          <code>fetch</code>하고 state에 넣는 코드는 경계로 감싸도 fallback이 나타나지 않는다.
        </Callout>
        <Callout title="fallback은 너무 빨리 사라지지 않는다">
          React는 fallback이 보인 뒤 내용이 매우 빨리 준비되어도 깜빡임을 줄이려고 약 300ms 동안 공개를 묶어서
          처리한다. 이미 받아 둔 코드라도 fallback을 거치면 300ms가 걸릴 수 있다(06.1에서 측정한다). 기다림이 짧을
          것 같다면 트랜지션으로 fallback 자체를 건너뛴다.
        </Callout>
        <Callout title="처음 마운트되는 트리가 suspend하면 state는 남지 않는다">
          처음 마운트되던 중에 suspend한 컴포넌트는 아직 커밋된 적이 없어서 state가 보존되지 않는다. 준비되면
          처음부터 다시 렌더한다. 이미 보이던 트리가 다시 suspend하면 state는 유지되고 DOM만 숨겨진다.
        </Callout>
        <Callout title="에러는 Suspense가 아니라 에러 바운더리가 받는다">
          Promise가 거부되면 가장 가까운 에러 바운더리가 처리한다. 경계마다 &quot;기다리는 중&quot;과 &quot;실패&quot;를
          짝지어 설계한다(
          <Link href="/topics/error-boundary" className="underline underline-offset-4">
            에러 바운더리 주제
          </Link>
          ).
        </Callout>
      </Section>

      <Section title="실습">
        <p>
          데이터 패칭이 아닌 다섯 가지 상황에서 Suspense가 무엇을 기다리고 무엇이 좋아지는지 측정한다. 모든 글은 문제 →
          해결 → 성과 순서로 진행한다.
        </p>
        <ol className="space-y-2">
          {PAGES.map((page) => (
            <li key={page.slug}>
              <Link href={`/topics/suspense/${page.slug}`} className="underline underline-offset-4">
                {page.title}
              </Link>
            </li>
          ))}
        </ol>
      </Section>
    </article>
  );
}
