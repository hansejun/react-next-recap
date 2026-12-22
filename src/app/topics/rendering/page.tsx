import Link from "next/link";
import { Callout, CodeBlock, PostHeader, Section } from "@/components/post";
import { Term } from "@/components/term";
import { MeasuredTimeline } from "./_components/measured-timeline";
import { FRESHNESS, JS_BYTES, MEASUREMENT_ENV, METRIC, RAW, VARIANT, ms, type VariantKey } from "./_components/metric-definitions";

const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const ORDER: VariantKey[] = ["csr", "csrShell", "ssrBlocking", "ssrStreaming", "ssg", "isr", "ppr"];

// 방식별 요약: HTML을 언제, 어디서 만드는가
const SUMMARY: { name: string; when: string; weak: string; fix: string }[] = [
  { name: "CSR", when: "요청 후, 브라우저에서", weak: "JS를 받아 실행할 때까지 빈 화면", fix: "프리렌더한 셸(스켈레톤)을 먼저 보냄" },
  { name: "SSR", when: "요청할 때마다, 서버에서", weak: "가장 느린 데이터가 끝날 때까지 아무것도 못 보냄", fix: "스트리밍: 준비된 부분부터 보냄" },
  { name: "SSG", when: "빌드할 때 한 번", weak: "다시 빌드하기 전까지 데이터가 고정됨", fix: "ISR: 주기적으로 또는 필요할 때 다시 만듦" },
  { name: "ISR", when: "빌드 때 + 재검증 때", weak: "재검증 주기만큼 데이터가 낡고, 사용자별 내용을 담지 못함", fix: "부분 프리렌더링: 요청 시 데이터만 스트리밍" },
];

const FRESH: Record<VariantKey, string> = {
  csr: "0초",
  csrShell: "0초",
  ssrBlocking: "0초",
  ssrStreaming: FRESHNESS.ssrStreaming,
  ssg: FRESHNESS.ssg,
  isr: FRESHNESS.isr,
  ppr: "가격 0초 · 리뷰 최대 1시간",
};

// 이 프로젝트(Cache Components)에서 각 방식을 표현하는 방법
const HOW: { name: string; code: string; build: string }[] = [
  { name: "CSR", code: "dynamic(() => import(...), { ssr: false })", build: "○ (빈 셸만 정적)" },
  { name: "CSR + 프리렌더 셸", code: "\"use client\" 컴포넌트를 그대로 렌더 + useEffect에서 fetch", build: "○" },
  { name: "SSR (blocking)", code: "Suspense 없이 await connection() + export const instant = false", build: "ƒ" },
  { name: "스트리밍 SSR", code: "<Suspense> 안에서 await connection() 후 조회", build: "◐" },
  { name: "SSG", code: "\"use cache\" + cacheLife(\"max\")", build: "○ 30d" },
  { name: "ISR", code: "\"use cache\" + cacheLife({ revalidate: 10, ... }) + cacheTag", build: "○ 10s" },
  { name: "부분 프리렌더링", code: "캐시할 컴포넌트는 \"use cache\", 요청 시 데이터는 <Suspense>", build: "◐ 1h" },
];

export default function RenderingOverviewPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="Next.js · 렌더링 방식"
        title="CSR · SSR · SSG · ISR과 그 보완책"
        summary="CSR, SSR, SSG, ISR은 HTML을 누가, 언제 만드는지가 서로 다릅니다. 그래서 방식마다 약점도 다릅니다. 같은 상품 페이지를 일곱 가지 방식으로 만들어 같은 조건에서 측정하고, 프리렌더 셸, 스트리밍, 재검증, 부분 프리렌더링이 각 방식의 약점을 얼마나 줄이는지 비교합니다."
      />

      <Section title="왜 방식이 여러 개인가">
        <p>
          사용자가 페이지를 보려면 브라우저에 HTML(DOM)이 있어야 합니다. 그 HTML을 만들려면 데이터와 시간이 필요합니다.
          렌더링 방식은 이 작업을 언제 어디서 하느냐에 따라 나뉩니다. 브라우저에서 만드는 방식이 CSR(Client-Side
          Rendering)입니다. 요청할 때 서버에서 만드는 방식이 SSR(Server-Side Rendering)이고, 빌드할 때 한 번 만드는
          방식이 SSG(Static Site Generation)입니다. ISR(Incremental Static Regeneration)은 SSG로 만든 페이지를 나중에
          다시 만드는 방식입니다.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>미리 만들어 둘수록</strong> 응답이 빠르고 서버 비용이 적습니다. 대신 데이터가 낡고, 사용자마다
            다른 내용을 담을 수 없습니다.
          </li>
          <li>
            <strong>요청할 때 만들수록</strong> 데이터가 최신이고 사용자별로 다른 내용을 담을 수 있습니다. 대신 데이터를
            기다리는 시간이 그대로 사용자의 대기 시간이 됩니다.
          </li>
          <li>
            <strong>브라우저에서 만들면</strong> 서버가 단순해집니다. 대신 JS를 받아 실행한 뒤에야 HTML을 만들기 시작합니다.
          </li>
        </ul>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">방식</th>
                <th className="py-2 pr-4 font-medium">HTML을 만드는 시점</th>
                <th className="py-2 pr-4 font-medium">약점</th>
                <th className="py-2 font-medium">보완</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {SUMMARY.map((row) => (
                <tr key={row.name}>
                  <td className="py-3 pr-4 font-medium">{row.name}</td>
                  <td className="py-3 pr-4">{row.when}</td>
                  <td className="py-3 pr-4">{row.weak}</td>
                  <td className="py-3">{row.fix}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="같은 페이지를 일곱 가지 방식으로 측정한 결과">
        <p>
          헤더(정적), 가격·재고(조회 300ms), 리뷰(조회 1,500ms)로 이루어진 상품 페이지를 일곱 방식으로 만들어 느린
          네트워크 조건에서 측정했습니다. 아래 타임라인에서 회색은 사용자가 빈 화면을 보는 시간입니다.
        </p>
        <MeasuredTimeline variants={ORDER} />
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>보완책은 회색 구간을 줄입니다.</strong> CSR에 프리렌더 셸을 더하면 1.6초가 0.7초로, SSR을
            스트리밍으로 바꾸면 1.6초가 0.7초로 줄어듭니다.
          </li>
          <li>
            <strong>보완책이 데이터 조회를 빠르게 하지는 않습니다.</strong> 보라색 점(콘텐츠 완성)은 CSR 두 방식에서,
            SSR 두 방식에서 거의 같은 자리에 있습니다. 달라지는 것은 기다리는 동안 사용자가 보는 화면입니다.
          </li>
          <li>
            <strong>미리 만든 방식만 모든 점이 왼쪽에 모입니다.</strong> SSG, ISR, 부분 프리렌더링은 콘텐츠가 첫
            HTML에 들어 있기 때문입니다.
          </li>
          <li>
            <strong>노란 점(상호작용 가능)은 어느 방식에서도 1.4초보다 앞서지 못합니다.</strong> 어느 방식이든
            JS({JS_BYTES})를 받아 실행해야 하기 때문입니다.
          </li>
        </ul>
      </Section>

      <Section title="측정 결과">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-3 font-medium">방식</th>
                {(["htmlStart", "fcp", "reviews", "interactive"] as const).map((key) => (
                  <th key={key} className="py-2 pr-3 text-right font-medium">
                    <Term description={METRIC[key].description}>{METRIC[key].name}</Term>
                  </th>
                ))}
                <th className="py-2 text-right font-medium">
                  <Term description={METRIC.dataAge.description}>데이터 나이</Term>
                </th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {ORDER.map((variant) => (
                <tr key={variant}>
                  <td className="py-3 pr-3 font-medium">{VARIANT[variant].label}</td>
                  <td className="py-3 pr-3 text-right font-mono tabular-nums">{ms(RAW[variant].htmlStart)}</td>
                  <td className="py-3 pr-3 text-right font-mono tabular-nums">{ms(RAW[variant].fcp)}</td>
                  <td className="py-3 pr-3 text-right font-mono tabular-nums">{ms(RAW[variant].reviews)}</td>
                  <td className="py-3 pr-3 text-right font-mono tabular-nums">{ms(RAW[variant].interactive)}</td>
                  <td className="py-3 text-right text-xs">{FRESH[variant]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-neutral-500">측정 환경: {MEASUREMENT_ENV}</p>
      </Section>

      <Section title="이 프로젝트에서 각 방식을 만드는 법">
        <p>
          이 프로젝트는 Next.js 16의{" "}
          <Term description="next.config의 cacheComponents 옵션. 켜면 페이지 단위 설정(dynamic, revalidate) 대신 컴포넌트·함수 단위로 'use cache'와 Suspense를 써서 무엇을 미리 만들고 무엇을 요청 시 만들지 정합니다.">
            Cache Components
          </Term>
          를 켜 두었습니다. 이 모드에서는 <code>export const dynamic</code>, <code>export const revalidate</code> 같은
          페이지 단위 설정을 쓰지 않습니다. 대신 &quot;캐시할 것&quot;에는 <code>&quot;use cache&quot;</code>를,
          &quot;요청할 때 만들 것&quot;에는 <code>{"<Suspense>"}</code>를 붙입니다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">방식</th>
                <th className="py-2 pr-4 font-medium">표현</th>
                <th className="py-2 font-medium">빌드 표시</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {HOW.map((row) => (
                <tr key={row.name}>
                  <td className="py-3 pr-4 font-medium">{row.name}</td>
                  <td className="py-3 pr-4 font-mono text-xs">{row.code}</td>
                  <td className="py-3 font-mono text-xs">{row.build}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>아래는 <code>pnpm build</code> 결과 중 데모 라우트 부분입니다. 라우트 앞 기호가 각 방식이 어떤 렌더링으로 빌드됐는지 보여 줍니다.</p>
        <CodeBlock title="pnpm build" lang="text">{`
Route (app)                          Revalidate  Expire
├ ○ /demo/rendering/csr
├ ○ /demo/rendering/csr-shell
├ ○ /demo/rendering/isr                     10s      1h
├ ◐ /demo/rendering/ppr                      1h      1d
├ ○ /demo/rendering/ssg                     30d      1y
├ ƒ /demo/rendering/ssr-blocking
├ ◐ /demo/rendering/ssr-streaming

○  (Static)             prerendered as static content
◐  (Partial Prerender)  prerendered as static HTML with dynamic server-streamed content
ƒ  (Dynamic)            server-rendered on demand
`}</CodeBlock>
      </Section>

      <Section title="주의할 점">
        <Callout title="TTFB만으로는 방식 간 차이가 드러나지 않는다">
          첫 바이트 도착 시각(responseStart)은 일곱 방식 모두 151ms였습니다. 1.5초 동안 아무것도 그리지 못하는
          blocking SSR도 같았습니다. Next.js가 응답 헤더를 먼저 보내기 때문입니다. 그래서 이 글에서는 헤더가 아니라
          HTML 본문의 첫 조각이 도착한 시각을 따로 측정했습니다. 방식을 비교할 때는 FCP, LCP처럼 사용자가 실제로 본
          화면을 기준으로 하는 지표를 함께 봐야 합니다.
        </Callout>
        <Callout title="화면이 보이는 것과 쓸 수 있는 것은 다르다">
          서버에서 만든 HTML은 JS가 실행되기 전에도 보이지만, 버튼은{" "}
          <Term description="서버가 만든 HTML에 React가 이벤트 핸들러와 state를 연결해 상호작용할 수 있게 만드는 과정입니다.">
            하이드레이션
          </Term>
          이 끝나야 동작합니다. SSG에서는 콘텐츠가 0.55초에 도착하지만 버튼은 1.4초에야 반응합니다. 그 사이에 누른
          클릭은 무시됩니다. 이 간격은 렌더링 방식을 바꿔서는 줄지 않고, JS의 양을 줄여야 줄어듭니다(서버 컴포넌트, 코드 분할).
        </Callout>
        <Callout title="렌더링 방식은 페이지가 아니라 컴포넌트 단위로 고른다">
          이전에는 &quot;이 페이지는 SSR&quot;처럼 페이지 전체에 방식 하나를 골랐습니다. 지금은 한 페이지 안에서
          헤더는 정적으로, 리뷰는 캐시로, 가격은 요청 시 스트리밍으로 섞을 수 있습니다. 그래서 CSR, SSR, SSG, ISR은
          페이지가 아니라 페이지의 각 부분에 적용하는 선택지로 이해해야 합니다.
        </Callout>
        <Callout title="개발 모드에서는 차이가 보이지 않는다">
          <code>next dev</code>는 모든 페이지를 요청할 때마다 새로 렌더링하고 프리렌더와 캐시를 쓰지 않습니다. 이
          주제의 데모는 <code>pnpm build &amp;&amp; pnpm start</code>로 띄운 프로덕션 서버에서 실행해야 글의
          설명과 같게 동작합니다.
        </Callout>
      </Section>

      <Section title="방식을 고르는 기준">
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            <strong>모든 사용자에게 같고 거의 안 바뀌는 내용</strong>(소개, 문서, 블로그 글)은 미리 만듭니다(SSG).
          </li>
          <li>
            <strong>모든 사용자에게 같지만 가끔 바뀌는 내용</strong>(상품 설명, 목록, 리뷰)은 캐시하고 재검증합니다(ISR).
            수정 시점을 알 수 있으면 온디맨드 재검증을 씁니다.
          </li>
          <li>
            <strong>요청마다 다르거나 항상 최신이어야 하는 내용</strong>(재고, 장바구니, 로그인 사용자 정보)은 요청 시
            만들고 스트리밍합니다. 페이지의 나머지는 1, 2번으로 미리 만들고, 이 부분만 요청 시 채웁니다.
          </li>
          <li>
            <strong>검색 노출이 필요 없고 상호작용이 대부분인 화면</strong>(대시보드, 에디터)은 브라우저에서 조회해도
            됩니다. 이때도 셸은 프리렌더해 빈 화면을 없앱니다.
          </li>
        </ol>
      </Section>

      <Section title="실습">
        <ol className="space-y-2">
          <li>
            <Link href="/topics/rendering/csr" className="underline underline-offset-4">
              05.1 CSR: 빈 화면을 프리렌더한 셸로 채우기
            </Link>
          </li>
          <li>
            <Link href="/topics/rendering/ssr" className="underline underline-offset-4">
              05.2 SSR: 한 번에 보내기에서 스트리밍으로
            </Link>
          </li>
          <li>
            <Link href="/topics/rendering/ssg-isr" className="underline underline-offset-4">
              05.3 SSG와 ISR: 고정된 페이지를 다시 만들기
            </Link>
          </li>
          <li>
            <Link href="/topics/rendering/ppr" className="underline underline-offset-4">
              05.4 부분 프리렌더링: 정적 셸에 요청 시 데이터 끼우기
            </Link>
          </li>
        </ol>
      </Section>
    </article>
  );
}
