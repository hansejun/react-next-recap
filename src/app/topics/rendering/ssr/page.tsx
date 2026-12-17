import Link from "next/link";
import { Callout, CodeBlock, MetricTable, PostFooter, PostHeader, Section } from "@/components/post";
import { Term } from "@/components/term";
import { DemoFrame } from "../_components/demo-frame";
import { MeasuredTimeline } from "../_components/measured-timeline";
import { MEASUREMENT_ENV, RAW, bytes, compareMetrics, ms } from "../_components/metric-definitions";
import { StreamViewer } from "../_components/stream-viewer";

const metrics = compareMetrics("ssrBlocking", "ssrStreaming", [
  "htmlStart",
  "fcp",
  "price",
  "reviews",
  "lcp",
  "interactive",
  "htmlBytes",
]);

export default function RenderingSsrPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="렌더링 방식 · 05.2"
        title="SSR: 한 번에 보내기에서 스트리밍으로"
        summary={`서버가 모든 데이터를 기다린 뒤 HTML을 한 번에 보내면, 가장 느린 데이터가 페이지 전체를 붙잡는다. Suspense 경계 단위로 나눠 준비된 부분부터 보내면 첫 화면 표시가 ${ms(RAW.ssrBlocking.fcp)}에서 ${ms(RAW.ssrStreaming.fcp)}로, 상호작용 가능 시점이 ${ms(RAW.ssrBlocking.interactive)}에서 ${ms(RAW.ssrStreaming.interactive)}로 줄어든다.`}
      />

      <Section label="문제" title="리뷰 1.5초 때문에 헤더도 1.5초 늦는다">
        <p>
          SSR은 요청을 받은 서버가 데이터를 조회해 내용이 채워진 HTML을 보낸다. CSR과 달리 데이터 조회가 요청
          직후에 시작되고, HTML에 실제 내용이 들어 있다. 아래 페이지는 가격(300ms)과 리뷰(1,500ms)를 모두 기다린 뒤
          한 번에 보낸다. &quot;다시 불러오기&quot;를 누르면 1.5초 동안 아무것도 없다가 전부 한꺼번에 나타난다.
        </p>
        <DemoFrame
          variants={["ssrBlocking"]}
          task="다시 불러오기를 누르고, 가격과 리뷰가 언제 한꺼번에 나타나는지 보세요."
        />
        <CodeBlock title="demo/rendering/ssr-blocking/page.tsx">{`
export default async function SsrBlockingPage() {
  await connection();
  // 두 조회가 모두 끝나야 아래 JSX로 넘어간다. 느린 쪽(리뷰 1,500ms)이 전체를 결정한다.
  const [product, reviews] = await Promise.all([getProduct(), getReviews()]); // [!code highlight]

  return (
    <div>
      <ProductHeader />
      <PriceBox product={product} />
      <ReviewList reviews={reviews} />
    </div>
  );
}
`}</CodeBlock>
        <p>브라우저 쪽에서 보면 이렇다.</p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>요청을 보낸다. 서버가 데이터를 기다리는 1.5초 동안 HTML 본문은 한 바이트도 오지 않는다.</li>
          <li>
            완성된 HTML이 한 번에 도착한다({ms(RAW.ssrBlocking.htmlStart)}). 헤더, 가격, 리뷰가 동시에 그려진다.
          </li>
          <li>
            HTML 안의 스크립트 태그를 <strong>이제서야 발견해</strong> JS를 내려받기 시작한다.
          </li>
          <li>JS가 실행되어 하이드레이션이 끝나면({ms(RAW.ssrBlocking.interactive)}) 버튼이 동작한다.</li>
        </ol>
        <p>
          데이터가 전혀 필요 없는 헤더까지 1.5초를 기다리고, 그 1.5초 동안 브라우저는 JS를 미리 받아 둘 수도 없다.
          HTML이 와야 어떤 파일이 필요한지 알기 때문이다. 그래서 상호작용 가능 시점이 CSR(
          {ms(RAW.csr.interactive)})보다도 늦다.
        </p>
        <Callout title="이 프로젝트에서 blocking SSR은 예외 설정이 필요하다">
          Cache Components를 켠 Next.js는 Suspense 바깥에서 요청 시 데이터를 기다리는 페이지를 빌드 단계에서 오류로
          막는다. 이 데모는 비교를 위해 <code>export const instant = false</code>로 &quot;이 라우트는 응답이 막혀도
          된다&quot;고 선언해 둔 것이다. 프레임워크가 blocking SSR을 기본값이 아니라 예외로 취급한다는 뜻이다.
        </Callout>
      </Section>

      <Section label="해결" title="Suspense 경계마다 나눠서 보낸다">
        <p>
          느린 부분을 각각 <code>{"<Suspense>"}</code>로 감싸고, 데이터 조회를 그 안의 컴포넌트로 옮긴다. 서버는 경계
          바깥(헤더)과 fallback(스켈레톤)을 즉시 보내고, 각 경계의 내용은 준비되는 대로 같은 응답에 이어 붙여
          보낸다.
        </p>
        <CodeBlock title="demo/rendering/ssr-streaming/page.tsx" highlightLines={[16, 19]}>{`
async function Price() {
  await connection();
  return <PriceBox product={await getProduct()} />;
}

async function ProductReviews() {
  await connection();
  return <ReviewList reviews={await getReviews()} />;
}

// 페이지 컴포넌트는 더 이상 아무것도 기다리지 않는다
export default function SsrStreamingPage() {
  return (
    <div>
      <ProductHeader />
      <Suspense fallback={<PriceSkeleton />}>
        <Price />
      </Suspense>
      <Suspense fallback={<ReviewsSkeleton />}>
        <ProductReviews />
      </Suspense>
    </div>
  );
}
`}</CodeBlock>

        <p>
          <strong>브라우저에는 무엇이 도착하나.</strong> 스트리밍은 특별한 프로토콜이 아니다. 서버가 HTTP 응답을
          끝내지 않고 열어 둔 채 HTML을 여러 번에 나눠 쓰는 것이고(
          <Term description="응답의 전체 길이를 미리 알리지 않고 조각 단위로 보내는 HTTP 전송 방식. 브라우저는 받은 조각부터 차례로 파싱하고 그린다.">
            chunked transfer
          </Term>
          ), 브라우저는 원래 HTML을 받는 대로 파싱해 그린다. 아래 버튼으로 두 페이지의 응답이 실제로 몇 조각으로,
          언제 도착하는지 확인해 보자.
        </p>
        <StreamViewer variant="ssrBlocking" />
        <StreamViewer variant="ssrStreaming" />
        <p>스트리밍 응답은 세 단계로 도착한다.</p>
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            <strong>셸</strong>(즉시): 헤더와 함께, 아직 준비되지 않은 경계 자리에 fallback과 자리 표시가 온다.
            브라우저는 이것을 바로 그린다.
            <CodeBlock lang="html">{`
<!--$?--><template id="B:0"></template>
<div data-mark="skeleton">...스켈레톤...</div>
<!--/$-->
`}</CodeBlock>
          </li>
          <li>
            <strong>가격 조각</strong>(약 300ms 뒤): 실제 HTML이 <code>hidden</code> 속성이 붙은 div에 담겨 문서
            끝에 도착하고, 바로 뒤에 인라인 스크립트가 따라온다.
            <CodeBlock lang="html">{`
<div hidden id="S:0"><section data-mark="price">...31,000원...</section></div>
<script>$RC("B:0","S:0")</script>
`}</CodeBlock>
            <code>$RC</code>는 React가 응답에 함께 넣어 보낸 작은 함수다. <code>B:0</code> 자리의 fallback을 지우고{" "}
            <code>S:0</code>의 내용을 그 자리로 옮긴다. HTML은 위에서 아래로만 쓸 수 있어서, 늦게 도착한 내용을 앞쪽
            자리에 넣으려면 이런 스크립트가 필요하다.
          </li>
          <li>
            <strong>리뷰 조각</strong>(약 1,500ms 뒤): 같은 방식으로 <code>S:1</code>이 도착해 <code>B:1</code>을
            교체하고, 응답이 끝난다.
          </li>
        </ol>
        <p>여기서 중요한 점이 세 가지 있다.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>교체는 React 없이 일어난다.</strong> <code>$RC</code>는 인라인 스크립트라 JS 번들이 아직 내려오는
            중이어도 실행된다. 스켈레톤이 실제 내용으로 바뀌는 데 하이드레이션이 필요 없다.
          </li>
          <li>
            <strong>JS를 일찍 받기 시작한다.</strong> 셸에 스크립트 태그가 들어 있으므로, 서버가 리뷰를 기다리는
            동안 브라우저는 JS를 내려받고 이미 도착한 부분부터 하이드레이션한다. 상호작용 가능 시점이 1초 넘게
            당겨진 이유다.
          </li>
          <li>
            <strong>하이드레이션도 경계 단위다.</strong> 각 Suspense 경계는 따로 하이드레이션되고(
            <Term description="페이지 전체를 한 번에 하이드레이션하지 않고 Suspense 경계 단위로 나눠서 하며, 사용자가 클릭한 영역을 먼저 처리하는 React의 동작.">
              선택적 하이드레이션
            </Term>
            ), 사용자가 클릭한 영역이 있으면 그쪽을 먼저 처리한다.
          </li>
        </ul>
        <p>두 방식을 나란히 놓았다. 가격의 &quot;장바구니 담기&quot; 버튼을 리뷰가 오기 전에 눌러 보자.</p>
        <DemoFrame
          variants={["ssrBlocking", "ssrStreaming"]}
          task="다시 불러오기를 누르고, 리뷰가 나타나기 전에 가격의 장바구니 담기 버튼을 눌러 보세요. 어느 쪽이 먼저 반응하는지 비교해 보세요."
        />
      </Section>

      <Section label="성과" title="첫 화면 58%, 상호작용 가능 43% 단축">
        <MeasuredTimeline variants={["ssrBlocking", "ssrStreaming"]} />
        <MetricTable metrics={metrics} beforeLabel="SSR (blocking)" afterLabel="스트리밍 SSR" />
        <p className="text-xs text-neutral-500">측정 환경: {MEASUREMENT_ENV}</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>
              HTML 본문 도착 {ms(RAW.ssrBlocking.htmlStart)} → {ms(RAW.ssrStreaming.htmlStart)}
            </strong>
            : 헤더와 스켈레톤이 데이터를 기다리지 않는다.
          </li>
          <li>
            <strong>
              가격 표시 {ms(RAW.ssrBlocking.price)} → {ms(RAW.ssrStreaming.price)}
            </strong>
            : 300ms짜리 데이터가 1,500ms짜리 데이터에 묶여 있던 것이 풀렸다.
          </li>
          <li>
            <strong>
              상호작용 가능 {ms(RAW.ssrBlocking.interactive)} → {ms(RAW.ssrStreaming.interactive)}
            </strong>
            : JS 다운로드가 서버의 데이터 대기와 겹쳐서 진행됐다.
          </li>
        </ul>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>리뷰가 나타나는 시각은 같다</strong>({ms(RAW.ssrBlocking.reviews)} →{" "}
              {ms(RAW.ssrStreaming.reviews)}). 스트리밍은 데이터 조회를 빠르게 하지 않는다. 가장 큰 콘텐츠가
              리뷰여서 LCP도 그대로다.
            </li>
            <li>
              <strong>
                HTML이 {bytes(RAW.ssrBlocking.htmlBytes)} → {bytes(RAW.ssrStreaming.htmlBytes)}로 커졌다.
              </strong>{" "}
              스켈레톤, 교체용 스크립트, 조각마다 붙는 컴포넌트 페이로드가 추가된다.
            </li>
            <li>
              <strong>상태 코드를 바꿀 수 없다.</strong> 셸을 보낼 때 이미 200을 보냈다. 뒤늦게 리뷰 조회가 실패해도
              500으로 바꿀 수 없고, 에러 바운더리의 폴백을 스트리밍으로 보낼 수 있을 뿐이다.
            </li>
            <li>
              <strong>중간에서 모아 버리면 효과가 없다.</strong> 응답을 끝까지 버퍼링하는 프록시나 CDN 설정을 거치면
              조각이 한꺼번에 도착해 blocking SSR과 같아진다.
            </li>
            <li>
              <strong>요청마다 서버가 렌더링한다.</strong> 모든 사용자에게 같은 내용이라면 매번 1.5초짜리 조회를
              반복할 이유가 없다.{" "}
              <Link href="/topics/rendering/ssg-isr" className="underline underline-offset-4">
                다음 글
              </Link>
              에서 미리 만들어 두는 방식을 본다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/rendering/csr" className="underline underline-offset-4">
          ← 이전: CSR과 프리렌더 셸
        </Link>
        <Link href="/topics/rendering/ssg-isr" className="underline underline-offset-4">
          다음: SSG와 ISR →
        </Link>
      </PostFooter>
    </article>
  );
}
