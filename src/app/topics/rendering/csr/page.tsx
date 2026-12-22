import Link from "next/link";
import { Callout, CodeBlock, MeasureNote, MetricTable, PostFooter, PostHeader, Section } from "@/components/post";
import { Term } from "@/components/term";
import { DemoFrame } from "../_components/demo-frame";
import { MeasuredTimeline } from "../_components/measured-timeline";
import { RAW, bytes, compareMetrics, ms } from "../_components/metric-definitions";

const metrics = compareMetrics("csr", "csrShell", ["fcp", "reviews", "interactive"]);

export default function RenderingCsrPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="렌더링 방식 · 05.1"
        title="CSR: 빈 화면을 프리렌더한 셸로 채우기"
        summary={`CSR(Client-Side Rendering)은 브라우저에서 화면을 전부 만드는 방식이어서, JS를 받아 실행할 때까지 빈 화면이 보입니다. 같은 컴포넌트를 서버에서 한 번 프리렌더해 스켈레톤을 HTML에 담아 보내면 첫 화면 표시가 ${ms(RAW.csr.fcp)}에서 ${ms(RAW.csrShell.fcp)}로 줄어듭니다. 두 방식을 측정해 비교합니다.`}
      />

      <Section label="문제" title="JS가 실행되기 전에는 아무것도 없다">
        <p>
          CSR 페이지는 서버가 빈 HTML만 보내고 화면을 전부 브라우저에서 만듭니다. 아래 데모가 그런 페이지입니다.
          &quot;다시 불러오기&quot;를 눌러 보세요. 로컬에서는 JS가 거의 즉시 내려오므로, 개발자 도구의 Network 탭에서
          속도를 Slow 4G로 제한하면 빈 화면이 뚜렷하게 보입니다.
        </p>
        <DemoFrame variants={["csr"]} task="다시 불러오기를 누르고, 내용이 나타나기까지 화면이 얼마나 비어 있는지 보세요." />
        <p>이 페이지를 열면 브라우저에서 다음 순서로 일이 일어납니다.</p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            HTML({bytes(RAW.csr.htmlBytes)})이 도착합니다. 본문에는 내용이 없고 스크립트 태그만 있으므로 그릴 것이 없어
            화면이 비어 있습니다.
          </li>
          <li>JS 번들(약 143KB)을 내려받아 파싱하고 실행합니다. 느린 네트워크와 기기에서는 이 단계가 가장 오래 걸립니다.</li>
          <li>React가 컴포넌트를 렌더링해 DOM을 만듭니다. 이때 처음으로 헤더와 스켈레톤이 화면에 보입니다.</li>
          <li>
            마운트된 뒤 <code>useEffect</code>가 실행되고, 그제야 데이터 요청을 시작합니다.
          </li>
          <li>가격(300ms)과 리뷰(1,500ms) 응답이 오는 대로 다시 렌더링합니다.</li>
        </ol>
        <p>
          문제는 1~3번 사이에 있습니다. 측정 조건에서 사용자는 {ms(RAW.csr.fcp)} 동안 빈 화면을 봤습니다. 데이터와 상관없는
          헤더도 JS를 기다립니다. 게다가 데이터 요청(4번)은 JS 실행 뒤에야 시작하므로 리뷰는 {ms(RAW.csr.reviews)}에 나타났습니다.
          아래는 이 페이지가 서버에서 아무것도 그리지 않게 만드는 코드입니다.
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
          클라이언트 컴포넌트는 브라우저에서만 실행되는 컴포넌트가 아닙니다. Next.js는 클라이언트
          컴포넌트도 서버에서 한 번 렌더링해 HTML로 만듭니다(
          <Term description="요청이 오기 전에(빌드 시점 등) 페이지의 HTML을 미리 만들어 두는 것. 데이터가 필요 없는 부분은 이때 완성됩니다.">
            프리렌더
          </Term>
          ). 이때 <code>useState</code>의 초깃값으로 그린 결과, 즉 데이터가 없는 상태의 화면이 HTML에 담깁니다.{" "}
          그래서 <code>ssr: false</code>만 빼면 셸이 만들어집니다. 아래 코드는 두 페이지의 차이를 보여 줍니다.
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
        <p>위 코드에서 <code>ClientProduct</code>의 초깃값 상태가 HTML에 들어가므로, 브라우저에서의 순서가 이렇게 바뀝니다.</p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            HTML이 도착합니다. 이번에는 헤더와 스켈레톤이 들어 있어 <strong>JS 없이 바로 그려집니다</strong>.
          </li>
          <li>JS 번들을 내려받아 실행합니다. 그동안 사용자는 빈 화면이 아니라 헤더와 스켈레톤을 봅니다.</li>
          <li>
            React가 이미 있는 DOM에 이벤트 핸들러를 연결합니다. 이 과정이 하이드레이션입니다. DOM을 새로 만들지 않습니다.
          </li>
          <li>effect가 실행되어 데이터를 요청하고, 응답이 오면 스켈레톤을 실제 내용으로 바꿉니다.</li>
        </ol>
        <p>아래 데모는 두 방식을 나란히 보여 줍니다.</p>
        <DemoFrame
          variants={["csr", "csrShell"]}
          task="다시 불러오기를 누르고, 두 페이지 중 어느 쪽이 빈 화면을 본 시간이 짧은지 보세요."
        />
        <Callout title="서버와 브라우저의 첫 렌더 결과가 같아야 한다">
          하이드레이션은 서버가 만든 HTML과 브라우저의 첫 렌더 결과가 같다고 가정합니다. 초기 렌더에서{" "}
          <code>window</code>, <code>localStorage</code>, 현재 시각처럼 브라우저에만 있는 값을 읽으면 둘이 달라져
          불일치 경고가 납니다. 그런 값은 effect에서 읽어 state에 넣어야 합니다. 이 데모의 &quot;N초 전 데이터&quot; 표시도
          그렇게 만들었습니다.
        </Callout>
        <Callout title="스켈레톤은 실제 콘텐츠와 같은 크기로 만든다">
          스켈레톤이 실제 콘텐츠보다 작으면 데이터가 들어올 때 아래 내용이 밀립니다(
          <Term description="Cumulative Layout Shift. 페이지를 보는 동안 요소가 예고 없이 움직인 정도. Core Web Vitals 지표이며 0.1 이하면 '좋음'입니다.">
            CLS
          </Term>
          ). 스켈레톤은 실제 콘텐츠가 들어올 자리를 미리 확보하는 역할을 합니다.
        </Callout>
      </Section>

      <Section label="성과" title="빈 화면을 보는 시간이 1.6초에서 0.7초로 줄었다">
        <p>두 방식의 상품 페이지를 느린 네트워크(Slow 4G 수준)와 CPU 4배 감속 조건에서 열어 각 시각을 쟀습니다. 이 페이지는 가격 조회에 300ms, 리뷰 조회에 1,500ms가 걸립니다.</p>
        <MeasuredTimeline variants={["csr", "csrShell"]} />
        <MetricTable metrics={metrics} beforeLabel="CSR" afterLabel="CSR + 프리렌더 셸" />
        <MeasureNote />
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>첫 화면 표시 1.6초 → 0.7초</strong>: 빈 화면을 보는 시간이 약 0.9초 줄었습니다. 헤더와 스켈레톤이 JS를 기다리지 않게 됐기 때문입니다.
          </li>
          <li>
            <strong>HTML은 3.4KB → 3.6KB</strong>: 셸을 담는 비용은 0.2KB 남짓입니다.
          </li>
          <li>
            가격·리뷰·상호작용 시각이 0.2초쯤 당겨진 것은 <code>ssr: false</code>로 분리된 청크를 따로 받는 단계가
            없어졌기 때문입니다. 프리렌더 자체의 효과는 아닙니다.
          </li>
        </ul>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>실제 콘텐츠가 나타나는 시각은 거의 그대로입니다</strong>(3.1초 → 2.9초). 데이터 요청이 여전히 JS 실행 뒤에 시작하기 때문입니다. LCP도 2.9초로
              &apos;좋음&apos; 기준(2.5초)을 넘습니다.
            </li>
            <li>
              <strong>검색 엔진과 링크 미리보기는 스켈레톤만 봅니다.</strong> HTML에 실제 내용이 없는 것은 같기 때문입니다.
            </li>
            <li>
              <strong>보이지만 누를 수 없는 구간이 생깁니다.</strong> 셸은 0.7초에 보이지만 버튼은 JS가 실행된 뒤에야
              반응합니다.
            </li>
          </ul>
          데이터까지 앞당기려면 서버가 요청을 받은 순간에 조회를 시작해야 합니다.{" "}
          <Link href="/topics/rendering/ssr" className="underline underline-offset-4">
            다음 글
          </Link>
          의 SSR이 그 방법입니다.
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
