import Link from "next/link";
import { Callout, CodeBlock, MetricTable, PostFooter, PostHeader, Section } from "@/components/post";
import { Term } from "@/components/term";
import { DemoFrame } from "../_components/demo-frame";
import { MeasuredTimeline } from "../_components/measured-timeline";
import { FRESHNESS, MEASUREMENT_ENV, METRIC, RAW, change, ms } from "../_components/metric-definitions";

const speedMetrics = (["htmlStart", "fcp", "reviews", "lcp", "interactive"] as const).map((key) => ({
  ...METRIC[key],
  before: ms(RAW.ssrStreaming[key]),
  after: ms(RAW.ssg[key]),
  change: change(RAW.ssrStreaming[key], RAW.ssg[key]),
}));

const freshnessMetrics = [
  { ...METRIC.dataAge, before: FRESHNESS.ssg, after: FRESHNESS.isr },
  {
    name: "실제 가격과 다른 응답",
    description:
      "응답에 담긴 가격이 그 순간의 실제 가격과 달랐던 횟수. 실제 가격은 10초마다 바뀐다. 60초 동안 2초 간격으로 30번 요청했다.",
    before: "25 / 30",
    after: "22 / 30",
  },
  {
    ...METRIC.onDemandAge,
    before: "갱신 불가 (다시 빌드)",
    after: `${FRESHNESS.onDemandBefore} → ${FRESHNESS.onDemandAfter}`,
  },
  { ...METRIC.fcp, before: ms(RAW.ssg.fcp), after: ms(RAW.isr.fcp), change: change(RAW.ssg.fcp, RAW.isr.fcp) },
  {
    ...METRIC.reviews,
    before: ms(RAW.ssg.reviews),
    after: ms(RAW.isr.reviews),
    change: change(RAW.ssg.reviews, RAW.isr.reviews),
  },
];

export default function RenderingSsgIsrPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="렌더링 방식 · 05.3"
        title="SSG와 ISR: 고정된 페이지를 다시 만들기"
        summary={`미리 만들어 둔 HTML을 보내는 SSG는 가장 빠르지만 빌드한 순간의 데이터에 멈춰 있다. ISR은 같은 속도를 유지하면서 정해 둔 주기로, 또는 데이터가 바뀐 순간에 페이지를 다시 만든다. 측정에서 데이터 나이는 ${FRESHNESS.ssg.split(" ")[0]}에서 ${FRESHNESS.isr}로 줄었다.`}
      />

      <Section label="문제" title="SSG: 빠르지만 빌드한 순간에 멈춰 있다">
        <p>
          리뷰와 가격이 모든 사용자에게 같다면 요청마다 1.5초짜리 조회를 반복할 필요가 없다.{" "}
          <Term description="Static Site Generation. 빌드할 때 데이터를 조회해 HTML을 만들어 두고, 요청이 오면 그 파일을 그대로 보내는 방식.">
            SSG
          </Term>
          는 빌드할 때 한 번 렌더링한 결과를 모든 요청에 그대로 보낸다. 요청 시점에 서버가 하는 일은 파일을 꺼내
          보내는 것뿐이다.
        </p>
        <CodeBlock title="demo/rendering/ssg/page.tsx">{`
export default async function SsgPage() {
  // 이 컴포넌트의 실행 결과를 캐시한다. 요청 시 데이터를 읽지 않으므로 빌드 때 프리렌더된다.
  "use cache"; // [!code highlight]
  // 30일 동안 다시 만들지 않는다 = 사실상 다음 배포까지 고정
  cacheLife("max");

  const [product, reviews] = await Promise.all([getProduct(), getReviews()]);

  return (
    <div>
      <ProductHeader />
      <PriceBox product={product} />
      <ReviewList reviews={reviews} />
    </div>
  );
}
`}</CodeBlock>
        <p>
          스트리밍 SSR과 비교하면 콘텐츠 완성 시각이 {ms(RAW.ssrStreaming.reviews)}에서 {ms(RAW.ssg.reviews)}로
          줄어든다. 스켈레톤도 없다. 첫 HTML에 모든 내용이 들어 있기 때문이다.
        </p>
        <MeasuredTimeline variants={["ssrStreaming", "ssg"]} />
        <MetricTable metrics={speedMetrics} beforeLabel="스트리밍 SSR" afterLabel="SSG" />
        <p>
          대신 데이터가 멈춘다. 이 데모의 가격은 10초마다 바뀌도록 만들었고, 가격 아래에 &quot;몇 초 전 데이터인지,
          지금의 실제 가격과 같은지&quot;를 표시한다. 아래 SSG 페이지는 몇 번을 다시 불러와도 빌드한 순간의 가격을
          보여 주고, 데이터 나이만 계속 늘어난다.
        </p>
        <DemoFrame
          variants={["ssg"]}
          result="freshness"
          task="다시 불러오기를 몇 번 눌러 보세요. 가격은 그대로인데 데이터 나이만 늘어나는지 보세요."
        />
        <p>
          고치려면 다시 빌드해 배포해야 한다. 상품이 수만 개라면 가격 하나를 바꾸려고 전체를 다시 빌드하는 셈이다.
        </p>
      </Section>

      <Section label="해결" title="ISR: 보내던 페이지는 그대로 보내고, 뒤에서 다시 만든다">
        <p>
          <Term description="Incremental Static Regeneration. 정적으로 만들어 둔 페이지를 전체 재빌드 없이 페이지 단위로 다시 생성하는 방식.">
            ISR
          </Term>
          은 SSG에 유효 기간을 붙인 것이다. 캐시 수명을 정해 두면 서버가 그 페이지만 다시 만든다.
        </p>
        <CodeBlock title="demo/rendering/isr/page.tsx">{`
export default async function IsrPage() {
  "use cache";
  // 만든 지 10초가 지나면 "낡았다"고 본다. 1시간이 지나면 낡은 것도 보내지 않는다.
  cacheLife({ stale: 30, revalidate: 10, expire: 3600 }); // [!code highlight]
  // 온디맨드 재검증에서 이 캐시를 가리킬 이름
  cacheTag("rendering-demo-product"); // [!code highlight]

  const [product, reviews] = await Promise.all([getProduct(), getReviews()]);
  // ...
}
`}</CodeBlock>
        <p>
          <strong>시간 기반 재검증.</strong> 핵심은 낡은 페이지를 받은 사용자가 기다리지 않는다는 점이다(
          <Term description="낡은(stale) 캐시를 일단 응답으로 보내고, 그 뒤에서 새 데이터를 받아 캐시를 갱신하는(revalidate) 전략. 응답 속도와 신선도를 함께 얻는다.">
            stale-while-revalidate
          </Term>
          ).
        </p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>만든 지 10초 이내의 요청: 캐시된 페이지를 그대로 보낸다.</li>
          <li>
            10초가 지난 뒤의 <strong>첫 요청</strong>: 낡은 페이지를 일단 보낸다. 동시에 서버가 백그라운드에서
            페이지를 다시 만든다(1.5초).
          </li>
          <li>다시 만들기가 끝난 뒤의 요청: 새 페이지를 받는다.</li>
        </ol>
        <p>응답 헤더에서 확인할 수 있다. 6초 간격으로 세 번 요청한 결과다.</p>
        <CodeBlock title="curl -sD - localhost:3000/demo/rendering/isr" lang="text">{`
# 1번째 요청: 10초가 지난 캐시. 낡은 31,000원을 받고, 이 요청이 재생성을 일으킨다
x-nextjs-cache: STALE
Cache-Control: s-maxage=10, stale-while-revalidate=3590

# 2번째 요청(6초 뒤): 새로 만든 33,000원
x-nextjs-cache: HIT

# 3번째 요청(12초 뒤): 다시 10초가 지나 STALE
x-nextjs-cache: STALE
`}</CodeBlock>
        <p>
          <strong>온디맨드 재검증.</strong> 시간 기반만으로는 &quot;방금 가격을 바꿨는데 최대 10초(+다음 요청까지)
          반영이 안 된다&quot;는 문제가 남는다. 데이터가 바뀌는 시점을 서버가 알 수 있다면, 그때 태그로 캐시를
          직접 무효화한다.
        </p>
        <CodeBlock title="demo/rendering/_lib/actions.ts">{`
"use server";

// 가격을 수정한 직후에 호출한다. 시간을 기다리지 않고 해당 태그의 캐시를 즉시 무효화한다.
export async function revalidateProduct() {
  updateTag("rendering-demo-product"); // [!code highlight]
}
`}</CodeBlock>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700">
              <tr>
                <th className="py-2 pr-4 font-medium">API</th>
                <th className="py-2 pr-4 font-medium">어디서 호출</th>
                <th className="py-2 font-medium">동작</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              <tr>
                <td className="py-3 pr-4 font-mono text-xs">updateTag(tag)</td>
                <td className="py-3 pr-4">Server Action</td>
                <td className="py-3">즉시 만료. 수정한 사용자가 다음 화면에서 바로 새 데이터를 본다.</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-mono text-xs">revalidateTag(tag, &quot;max&quot;)</td>
                <td className="py-3 pr-4">Server Action, Route Handler(웹훅)</td>
                <td className="py-3">낡은 것으로 표시. 다음 요청은 기존 페이지를 받고 뒤에서 다시 만든다.</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-mono text-xs">revalidatePath(path)</td>
                <td className="py-3 pr-4">Server Action, Route Handler</td>
                <td className="py-3">태그 대신 경로 단위로 무효화한다.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          아래에서 두 방식을 비교해 보자. 10초 이상 기다린 뒤 &quot;다시 불러오기&quot;를 두 번 누르면 ISR 쪽만
          가격과 데이터 나이가 갱신된다(첫 번째는 낡은 페이지, 두 번째가 새 페이지). ISR 페이지 안의 &quot;지금
          재검증&quot; 버튼은 기다리지 않고 바로 갱신한다.
        </p>
        <DemoFrame
          variants={["ssg", "isr"]}
          result="freshness"
          task="10초 이상 기다린 뒤 다시 불러오기를 두 번 눌러, 두 페이지의 가격과 데이터 나이를 비교해 보세요."
          height={370}
        />
        <Callout title="너무 짧은 수명은 정적으로 만들어지지 않는다">
          Cache Components에서 <code>revalidate: 0</code>이거나 <code>expire</code>가 5분 미만인 캐시, 그리고{" "}
          <code>cacheLife(&quot;seconds&quot;)</code> 프로필은 프리렌더에서 제외되어 요청마다 실행된다. 그 정도로
          자주 바뀌는 데이터는 캐시가 아니라 요청 시 데이터로 다루라는 뜻이다. 이 데모가 <code>expire: 3600</code>을
          준 이유다.
        </Callout>
        <Callout title="경로가 많을 때: generateStaticParams">
          <code>/products/[id]</code>처럼 동적 경로라면 <code>generateStaticParams</code>로 인기 상품만 빌드 때 만들어
          둔다. 목록에 없는 상품은 첫 요청 때 만들어 캐시에 넣고, 그 뒤로는 정적 페이지처럼 보낸다. &quot;증분
          (Incremental)&quot;이라는 이름이 여기서 왔다.
        </Callout>
      </Section>

      <Section label="성과" title="속도는 그대로, 데이터 나이는 203초에서 7.4초로">
        <MetricTable metrics={freshnessMetrics} beforeLabel="SSG" afterLabel="ISR (10초)" />
        <p className="text-xs text-neutral-500">
          측정 환경: {MEASUREMENT_ENV}. 데이터 나이는 빌드 약 3분 뒤부터 60초 동안 2초 간격으로 30번 요청해 응답에
          담긴 생성 시각으로 계산했다. 수정 직후 데이터 나이는 12초 대기 후 페이지에 표시된 값과 &quot;지금
          재검증&quot;을 누른 뒤 표시된 값이다.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>속도는 SSG와 같다.</strong> 첫 화면 표시와 콘텐츠 완성 시각의 차이는 측정 오차 수준이다. 재생성은
            응답 뒤에서 일어나므로 어떤 사용자도 1.5초를 기다리지 않는다.
          </li>
          <li>
            <strong>데이터 나이가 재검증 주기 근처에 묶인다.</strong> SSG는 빌드 후 지난 시간만큼 계속 늘어난다.
          </li>
          <li>
            <strong>온디맨드 재검증은 주기와 무관하게 즉시 반영된다</strong>({FRESHNESS.onDemandBefore} →{" "}
            {FRESHNESS.onDemandAfter}).
          </li>
        </ul>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>30번 중 22번은 여전히 실제 가격과 달랐다.</strong> 가격이 10초마다 바뀌는데 재검증 주기도
              10초여서, 대부분의 응답이 한 단계 전 가격이다. ISR은 &quot;조금 낡아도 되는&quot; 데이터를 위한
              방식이고, 주기를 줄여도 0이 되지는 않는다.
            </li>
            <li>
              <strong>방문이 뜸한 페이지는 주기보다 훨씬 낡는다.</strong> 재생성은 요청이 와야 시작된다. 측정에서도
              한동안 요청이 없다가 온 첫 요청은 {FRESHNESS.isrIdleFirst} 전 데이터를 받았다.
            </li>
            <li>
              <strong>사용자별 내용을 담을 수 없다.</strong> 캐시된 페이지는 모든 사용자에게 같다. 로그인 정보,
              장바구니, 실시간 재고는 넣을 수 없다.
            </li>
          </ul>
          &quot;리뷰는 캐시하고 싶지만 가격만은 항상 최신이어야 한다&quot;면 한 페이지 안에서 둘을 섞어야 한다.{" "}
          <Link href="/topics/rendering/ppr" className="underline underline-offset-4">
            다음 글
          </Link>
          의 부분 프리렌더링이 그 방법이다.
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/rendering/ssr" className="underline underline-offset-4">
          ← 이전: SSR과 스트리밍
        </Link>
        <Link href="/topics/rendering/ppr" className="underline underline-offset-4">
          다음: 부분 프리렌더링 →
        </Link>
      </PostFooter>
    </article>
  );
}
