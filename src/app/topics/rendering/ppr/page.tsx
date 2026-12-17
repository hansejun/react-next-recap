import Link from "next/link";
import { Callout, CodeBlock, MetricTable, PostFooter, PostHeader, Section } from "@/components/post";
import { Term } from "@/components/term";
import { DemoFrame } from "../_components/demo-frame";
import { MeasuredTimeline } from "../_components/measured-timeline";
import { MEASUREMENT_ENV, METRIC, RAW, bytes, compareMetrics, ms } from "../_components/metric-definitions";
import { StreamViewer } from "../_components/stream-viewer";

const STALE_METRIC = {
  name: "실제 가격과 다른 응답",
  description:
    "응답에 담긴 가격이 그 순간의 실제 가격과 달랐던 횟수. 실제 가격은 10초마다 바뀐다. 60초 동안 2초 간격으로 30번 요청했다.",
};

const vsStreaming = [
  ...compareMetrics("ssrStreaming", "ppr", ["fcp", "price", "reviews", "lcp", "interactive", "htmlBytes"]),
  { ...STALE_METRIC, before: "0 / 30", after: "0 / 30" },
];

const vsIsr = [
  { ...STALE_METRIC, before: "22 / 30", after: "0 / 30" },
  { ...METRIC.dataAge, name: "가격 데이터 나이 (중앙값)", before: "7.4초", after: "0초" },
  ...compareMetrics("isr", "ppr", ["fcp", "price", "reviews", "lcp", "htmlBytes"]),
];

export default function RenderingPprPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="렌더링 방식 · 05.4"
        title="부분 프리렌더링: 정적 셸에 요청 시 데이터 끼우기"
        summary={`한 페이지 안에서 바뀌지 않는 부분과 캐시할 수 있는 부분은 미리 만들어 즉시 보내고, 항상 최신이어야 하는 부분만 요청 시 만들어 스트리밍한다. 스트리밍 SSR 대비 콘텐츠 완성이 ${ms(RAW.ssrStreaming.reviews)}에서 ${ms(RAW.ppr.price)}로 줄고, ISR과 달리 가격은 항상 최신이다.`}
      />

      <Section label="문제" title="페이지 전체에 한 가지 방식만 고르면 어느 쪽이든 손해다">
        <p>상품 페이지의 세 부분은 성격이 다르다.</p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700">
              <tr>
                <th className="py-2 pr-4 font-medium">부분</th>
                <th className="py-2 pr-4 font-medium">조회 시간</th>
                <th className="py-2 pr-4 font-medium">성격</th>
                <th className="py-2 font-medium">알맞은 방식</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              <tr>
                <td className="py-3 pr-4 font-medium">헤더</td>
                <td className="py-3 pr-4">없음</td>
                <td className="py-3 pr-4">바뀌지 않는다</td>
                <td className="py-3">정적 (SSG)</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">리뷰</td>
                <td className="py-3 pr-4">1,500ms</td>
                <td className="py-3 pr-4">느리지만 조금 늦게 반영돼도 된다</td>
                <td className="py-3">캐시 + 재검증 (ISR)</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">가격·재고</td>
                <td className="py-3 pr-4">300ms</td>
                <td className="py-3 pr-4">틀리면 안 된다</td>
                <td className="py-3">요청 시 (SSR)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>페이지 단위로 하나만 고르면 다음 중 하나를 감수해야 한다.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>전체를 스트리밍 SSR로</strong>: 가격은 정확하다. 하지만 캐시해도 되는 리뷰를 요청마다 1.5초씩
            다시 조회하고, 사용자는 그동안 스켈레톤을 본다.
          </li>
          <li>
            <strong>전체를 ISR로</strong>: 모든 것이 즉시 보인다. 하지만 가격이 낡는다. 앞 글의 측정에서 30번 중
            22번은 실제 가격과 달랐다.
          </li>
        </ul>
        <DemoFrame
          variants={["ssrStreaming", "isr"]}
          result="both"
          task="다시 불러오기를 눌러 두 페이지를 비교해 보세요. 리뷰가 얼마나 늦게 오는지, 가격이 실제와 맞는지 보세요."
          height={370}
        />
      </Section>

      <Section label="해결" title="조각마다 다른 방식을 쓴다">
        <p>
          <Term description="Partial Prerendering. 한 라우트의 정적인 부분은 빌드 때 셸로 만들어 두고, 요청 시 데이터가 필요한 부분만 Suspense 경계 단위로 스트리밍하는 방식. Cache Components에서는 기본 동작이다.">
            부분 프리렌더링
          </Term>
          은 한 라우트를 <strong>정적 셸</strong>과 <strong>동적 구멍</strong>으로 나눈다. 구분하는 방법은 앞의
          두 글에서 쓴 것 그대로다. 캐시할 컴포넌트에는 <code>&quot;use cache&quot;</code>를, 요청 시 만들
          컴포넌트는 <code>{"<Suspense>"}</code>로 감싼다.
        </p>
        <CodeBlock title="demo/rendering/ppr/page.tsx" highlightLines={[19, 20, 21, 22]}>{`
// 요청마다 새로 조회한다: 가격과 재고는 항상 최신이어야 한다
async function LivePrice() {
  await connection();
  return <PriceBox product={await getProduct()} />;
}

// 캐시한다: 리뷰는 조금 늦게 반영돼도 된다. 결과가 정적 셸에 포함된다.
async function CachedReviews() {
  "use cache";
  cacheLife("hours");
  return <ReviewList reviews={await getReviews()} />;
}

export default function PprPage() {
  return (
    <div>
      <ProductHeader />
      <Suspense fallback={<PriceSkeleton />}>
        <LivePrice />
      </Suspense>
      <CachedReviews />
    </div>
  );
}
`}</CodeBlock>
        <p>빌드할 때와 요청이 왔을 때 일어나는 일은 이렇다.</p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            <strong>빌드</strong>: Next.js가 페이지를 렌더링하다가 <code>connection()</code>을 만나면 그 경계에서
            멈추고 fallback을 남긴다. 헤더, 가격 스켈레톤, <strong>리뷰 전체</strong>가 담긴 HTML이 셸로 저장된다.
          </li>
          <li>
            <strong>요청 직후</strong>: 서버는 아무것도 계산하지 않고 셸을 보낸다. SSG와 같은 속도다. 동시에{" "}
            <code>LivePrice</code>의 렌더링을 시작한다.
          </li>
          <li>
            <strong>약 300ms 뒤</strong>: 가격 조각이 같은 응답에 이어서 도착하고, <code>$RC</code> 스크립트가
            스켈레톤과 교체한다. 스트리밍 SSR과 같은 방식이다.
          </li>
        </ol>
        <p>
          응답 조각으로 확인해 보자. 첫 조각에 리뷰가 이미 들어 있고, 나중에 오는 것은 가격 조각 하나뿐이다. 앞
          글의 스트리밍 SSR과 비교하면 1,500ms 뒤에 오던 리뷰 조각이 없다.
        </p>
        <StreamViewer variant="ppr" />
        <DemoFrame
          variants={["ppr"]}
          result="both"
          task="다시 불러오기를 누르고, 리뷰가 처음부터 보이는지 가격만 따로 늦게 오는지 보세요."
        />
        <Callout title="경계를 어디에 두느냐가 셸의 내용을 정한다">
          Suspense 경계 바깥에서 요청 시 데이터를 읽으면 셸에 담을 것이 없어져 빌드 오류가 난다. 반대로 경계를
          너무 크게 잡으면(페이지 전체를 하나의 Suspense로) 셸에는 스켈레톤만 남는다. 요청 시 데이터를 읽는
          컴포넌트를 가능한 한 작게 만들고, 바로 그 컴포넌트만 감싼다.
        </Callout>
        <Callout title="cookies()와 headers()도 동적 구멍을 만든다">
          로그인 사용자 이름, 장바구니 개수처럼 요청의 쿠키를 읽는 컴포넌트는 <code>connection()</code> 없이도 요청
          시 렌더링된다. 헤더의 사용자 메뉴만 Suspense로 감싸면 나머지 페이지는 정적 셸로 남는다.
        </Callout>
      </Section>

      <Section label="성과" title="리뷰는 ISR처럼 빠르게, 가격은 SSR처럼 정확하게">
        <MeasuredTimeline variants={["ssrStreaming", "isr", "ppr"]} />
        <p>스트리밍 SSR과 비교하면 정확도는 그대로 두고 느린 리뷰를 기다리지 않게 됐다.</p>
        <MetricTable metrics={vsStreaming} beforeLabel="스트리밍 SSR" afterLabel="부분 프리렌더링" />
        <p>ISR과 비교하면 가격이 0.07초 늦게 나타나는 대신 항상 맞는다.</p>
        <MetricTable metrics={vsIsr} beforeLabel="ISR (10초)" afterLabel="부분 프리렌더링" />
        <p className="text-xs text-neutral-500">
          측정 환경: {MEASUREMENT_ENV}. 가격 정확도는 60초 동안 2초 간격으로 30번 요청해 응답의 가격과 그 순간의
          실제 가격을 비교했다.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>
              리뷰 표시 {ms(RAW.ssrStreaming.reviews)} → {ms(RAW.ppr.reviews)}
            </strong>
            : 가장 큰 콘텐츠가 셸에 들어가면서 LCP도 {ms(RAW.ssrStreaming.lcp)}에서 {ms(RAW.ppr.lcp)}로 줄었다.
          </li>
          <li>
            <strong>서버가 요청마다 하는 일이 줄었다.</strong> 1,500ms짜리 리뷰 조회는 한 시간에 한 번이고, 요청마다
            실행되는 것은 300ms짜리 가격 조회뿐이다.
          </li>
          <li>
            <strong>실제 가격과 다른 응답 22 → 0</strong>: 가격은 캐시를 거치지 않는다.
          </li>
        </ul>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>가격 자체는 빨라지지 않았다</strong>({ms(RAW.ssrStreaming.price)} → {ms(RAW.ppr.price)}). 요청
              시 데이터는 여전히 조회 시간만큼 걸리고, 그동안 스켈레톤이 보인다. 동적 구멍은 작을수록 좋다.
            </li>
            <li>
              <strong>상호작용 가능 시점은 같다</strong>({ms(RAW.ssrStreaming.interactive)} →{" "}
              {ms(RAW.ppr.interactive)}). JS를 받아 하이드레이션하는 비용은 렌더링 방식과 무관하다.
            </li>
            <li>
              <strong>리뷰는 최대 1시간 낡는다.</strong> 캐시한 부분에는 ISR의 한계가 그대로 적용된다. 새 리뷰가
              등록될 때 <code>updateTag</code>로 무효화하는 식으로 보완한다.
            </li>
            <li>
              <strong>HTML 크기는 스트리밍 SSR과 비슷하다</strong>({bytes(RAW.ppr.htmlBytes)}). 스켈레톤과 교체
              스크립트가 붙는 것은 같다.
            </li>
            <li>
              <strong>스트리밍의 제약을 그대로 가진다.</strong> 셸을 보낸 뒤에는 상태 코드를 바꿀 수 없고, 응답을
              버퍼링하는 프록시 뒤에서는 가격이 올 때까지 셸도 도착하지 않는다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/rendering/ssg-isr" className="underline underline-offset-4">
          ← 이전: SSG와 ISR
        </Link>
        <Link href="/topics/rendering" className="underline underline-offset-4">
          렌더링 방식 개요 →
        </Link>
      </PostFooter>
    </article>
  );
}
