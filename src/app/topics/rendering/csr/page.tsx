import Link from "next/link";
import { Callout, CodeBlock, MetricTable, PostFooter, PostHeader, Section } from "@/components/post";
import { Term } from "@/components/term";
import { DemoFrame } from "../_components/demo-frame";
import { MeasuredTimeline } from "../_components/measured-timeline";
import { MEASUREMENT_ENV, RAW, bytes, compareMetrics, ms } from "../_components/metric-definitions";

const metrics = compareMetrics("csr", "csrShell", ["htmlStart", "fcp", "price", "reviews", "lcp", "interactive", "htmlBytes"]);

export default function RenderingCsrPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="렌더링 방식 · 05.1"
        title="CSR: 빈 화면을 프리렌더한 셸로 채우기"
        summary={`브라우저에서 화면을 전부 만드는 CSR은 JS를 받아 실행할 때까지 빈 화면을 보여 준다. 같은 컴포넌트를 서버에서 한 번 프리렌더해 스켈레톤을 HTML에 담아 보내면, 첫 화면 표시가 ${ms(RAW.csr.fcp)}에서 ${ms(RAW.csrShell.fcp)}로 줄어든다.`}
      />

      <Section label="문제" title="JS가 실행되기 전에는 아무것도 없다">
        <p>
          아래는 서버가 빈 껍데기만 보내고 화면을 전부 브라우저에서 만드는 페이지다. &quot;다시 불러오기&quot;를
          눌러 보자. 로컬에서는 JS가 거의 즉시 내려오므로, 개발자 도구의 Network 탭에서 속도를 Slow 4G로 제한하면
          빈 화면이 뚜렷하게 보인다.
        </p>
        <DemoFrame variants={["csr"]} task="다시 불러오기를 누르고, 내용이 나타나기까지 화면이 얼마나 비어 있는지 보세요." />
        <p>브라우저에서는 다음 순서로 일이 일어난다.</p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            HTML({bytes(RAW.csr.htmlBytes)})이 도착한다. 본문에는 내용이 없고 스크립트 태그만 있다. 그릴 것이 없으니
            화면은 비어 있다.
          </li>
          <li>JS 번들(약 143KB)을 내려받아 파싱하고 실행한다. 느린 네트워크와 기기에서는 이 단계가 가장 길다.</li>
          <li>React가 컴포넌트를 렌더링해 DOM을 만든다. 여기서 처음으로 화면에 무언가(헤더와 스켈레톤)가 보인다.</li>
          <li>
            마운트된 뒤 <code>useEffect</code>가 실행되어 그제서야 데이터 요청을 시작한다.
          </li>
          <li>가격(300ms)과 리뷰(1,500ms) 응답이 오는 대로 다시 렌더링한다.</li>
        </ol>
        <p>
          문제는 1~3번 사이다. 측정 조건에서 사용자는 {ms(RAW.csr.fcp)} 동안 빈 화면을 봤다. 데이터와 무관한 헤더조차
          JS를 기다린다. 그리고 데이터 요청(4번)은 JS 실행 뒤에야 출발하므로 리뷰는 {ms(RAW.csr.reviews)}에 나타났다.
        </p>
        <CodeBlock title="demo/rendering/_components/client-only.tsx">{`
"use client";

// ssr: false → 서버에서는 아무것도 그리지 않는다. HTML에는 이 컴포넌트 자리가 비어 있다.
export const ClientOnlyProduct = dynamic(() => import("./client-product").then((mod) => mod.ClientProduct), {
  ssr: false, // [!code highlight]
});
`}</CodeBlock>
      </Section>

      <Section label="해결" title="같은 컴포넌트를 서버에서 한 번 먼저 그린다">
        <p>
          클라이언트 컴포넌트는 &quot;브라우저에서만 실행되는 컴포넌트&quot;가 아니다. Next.js는 클라이언트
          컴포넌트도 서버에서 한 번 렌더링해 HTML로 만든다(
          <Term description="요청이 오기 전에(빌드 시점 등) 페이지의 HTML을 미리 만들어 두는 것. 데이터가 필요 없는 부분은 이때 완성된다.">
            프리렌더
          </Term>
          ). 이때 <code>useState</code>의 초깃값으로 그린 결과, 즉 데이터가 없는 상태의 화면이 HTML에 담긴다.{" "}
          <code>ssr: false</code>를 빼기만 하면 된다.
        </p>
        <CodeBlock title="demo/rendering/csr-shell/page.tsx">{`
// 일반 CSR
export default function CsrPage() {
  return <ClientOnlyProduct />; // [!code --]
}

// 보완한 CSR: 같은 클라이언트 컴포넌트를 서버에서 한 번 프리렌더한다
export default function CsrShellPage() {
  return <ClientProduct />; // [!code ++]
}
`}</CodeBlock>
        <CodeBlock title="demo/rendering/_components/client-product.tsx" highlightLines={[20, 21]}>{`
"use client";

export function ClientProduct() {
  // 서버에서 프리렌더할 때는 이 초깃값(null)으로 그린다
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState(null);

  // effect는 서버에서 실행되지 않는다. 데이터는 여전히 브라우저에서 가져온다.
  useEffect(() => {
    fetch("/demo/rendering/api/product").then((res) => res.json()).then(setProduct);
    fetch("/demo/rendering/api/reviews").then((res) => res.json()).then(setReviews);
  }, []);

  return (
    <div>
      <ProductHeader />
      {product ? <PriceBox product={product} /> : <PriceSkeleton />}
      {reviews ? <ReviewList reviews={reviews} /> : <ReviewsSkeleton />}
    </div>
  );
}
`}</CodeBlock>
        <p>브라우저에서의 순서가 이렇게 바뀐다.</p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            HTML이 도착한다. 이번에는 헤더와 스켈레톤이 들어 있어 <strong>JS 없이 바로 그려진다</strong>.
          </li>
          <li>JS 번들을 내려받아 실행한다. 그동안 사용자는 빈 화면이 아니라 페이지의 뼈대를 보고 있다.</li>
          <li>
            React가 이미 있는 DOM에 이벤트 핸들러를 연결한다(하이드레이션). DOM을 새로 만들지 않는다.
          </li>
          <li>effect가 실행되어 데이터를 요청하고, 응답이 오면 스켈레톤을 실제 내용으로 바꾼다.</li>
        </ol>
        <p>두 방식을 나란히 놓았다.</p>
        <DemoFrame
          variants={["csr", "csrShell"]}
          task="다시 불러오기를 눌러 두 페이지를 비교해 보세요. 빈 화면을 본 시간이 어느 쪽이 짧은지 보세요."
        />
        <Callout title="서버와 브라우저의 첫 렌더 결과가 같아야 한다">
          하이드레이션은 서버가 만든 HTML과 브라우저의 첫 렌더 결과가 같다고 가정한다. 초기 렌더에서{" "}
          <code>window</code>, <code>localStorage</code>, 현재 시각처럼 브라우저에만 있는 값을 읽으면 둘이 달라져
          불일치 경고가 난다. 그런 값은 effect에서 읽어 state에 넣는다. 이 데모의 &quot;N초 전 데이터&quot; 표시도
          그렇게 만들었다.
        </Callout>
        <Callout title="스켈레톤은 실제 콘텐츠와 같은 크기로">
          스켈레톤이 실제 콘텐츠보다 작으면 데이터가 들어올 때 아래 내용이 밀린다(
          <Term description="Cumulative Layout Shift. 페이지를 보는 동안 요소가 예고 없이 움직인 정도. Core Web Vitals 지표이며 0.1 이하면 '좋음'이다.">
            CLS
          </Term>
          ). 자리를 미리 확보하는 것이 스켈레톤의 역할이다.
        </Callout>
      </Section>

      <Section label="성과" title="첫 화면 표시 58% 단축">
        <MeasuredTimeline variants={["csr", "csrShell"]} />
        <MetricTable metrics={metrics} beforeLabel="CSR" afterLabel="CSR + 프리렌더 셸" />
        <p className="text-xs text-neutral-500">측정 환경: {MEASUREMENT_ENV}</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>
              첫 화면 표시 {ms(RAW.csr.fcp)} → {ms(RAW.csrShell.fcp)}
            </strong>
            : 빈 화면을 보는 시간이 약 0.9초 줄었다. 헤더와 스켈레톤이 JS를 기다리지 않게 됐기 때문이다.
          </li>
          <li>
            <strong>HTML은 {bytes(RAW.csr.htmlBytes)} → {bytes(RAW.csrShell.htmlBytes)}</strong>: 셸을 담는 비용은
            0.2KB 남짓이다.
          </li>
          <li>
            가격·리뷰·상호작용 시각이 0.2초쯤 당겨진 것은 <code>ssr: false</code>로 분리된 청크를 따로 받는 단계가
            없어진 영향이다. 프리렌더 자체의 효과는 아니다.
          </li>
        </ul>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>실제 콘텐츠가 나타나는 시각은 거의 그대로다</strong>({ms(RAW.csr.reviews)} →{" "}
              {ms(RAW.csrShell.reviews)}). 데이터 요청이 여전히 JS 실행 뒤에 출발하기 때문이다. LCP도 2.9초로
              &apos;좋음&apos; 기준(2.5초)을 넘는다.
            </li>
            <li>
              <strong>검색 엔진과 링크 미리보기는 스켈레톤만 본다.</strong> HTML에 실제 내용이 없는 것은 같다.
            </li>
            <li>
              <strong>보이지만 누를 수 없는 구간이 생긴다.</strong> 셸은 0.7초에 보이지만 버튼은 JS가 실행된 뒤에야
              반응한다.
            </li>
          </ul>
          데이터까지 앞당기려면 서버가 요청을 받은 순간에 조회를 시작해야 한다.{" "}
          <Link href="/topics/rendering/ssr" className="underline underline-offset-4">
            다음 글
          </Link>
          의 SSR이 그 방법이다.
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/rendering" className="underline underline-offset-4">
          ← 렌더링 방식 개요
        </Link>
        <Link href="/topics/rendering/ssr" className="underline underline-offset-4">
          다음: SSR과 스트리밍 →
        </Link>
      </PostFooter>
    </article>
  );
}
