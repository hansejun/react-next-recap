import Link from "next/link";
import { Callout, CodeBlock, MetricTable, PostFooter, PostHeader, Section, SubSection, type Metric } from "@/components/post";
import { Term } from "@/components/term";
import { INLINE_ENV, MEASURED, METRIC } from "../_components/metric-definitions";
import { CouponDemo } from "./_components/coupon-widget";
import { PhotoGallery } from "./_components/photo-gallery";

const { photo, coupon } = MEASURED;

const photoMetrics: Metric[] = [
  { ...METRIC.mismatch, before: photo.plain.mismatch, after: photo.preload.mismatch, change: "-100%" },
  { ...METRIC.photoShow, before: photo.plain.photoShow, after: photo.preload.photoShow, change: "-95%" },
];

const couponMetrics: Metric[] = [
  { ...METRIC.unstyled, before: coupon.plain.unstyled, after: coupon.precedence.unstyled, change: "-100%" },
  { ...METRIC.widgetOpen, before: coupon.plain.widgetOpen, after: coupon.precedence.widgetOpen, change: "-" },
];

export default function ResourceLoadingPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="Suspense · 06.3"
        title="리소스 로딩: 이미지 선캐싱과 스타일시트"
        summary={`이미지와 CSS 파일도 '준비될 때까지 기다릴 것'이다. 이미지를 Promise로 감싸 use()로 읽고 다음 사진을 미리 받아 두면 캡션과 사진이 어긋나는 시간이 ${photo.plain.mismatch}에서 0ms로, 사진이 바뀌는 데 걸리는 시간이 ${photo.preload.photoShow}로 줄어든다. 스타일시트에 precedence를 주면 스타일 없는 화면(FOUC)이 ${coupon.plain.unstyled}에서 사라진다.`}
      />

      <Section label="문제" title="글은 바뀌었는데 사진은 비어 있다">
        <p>
          원두가 커피가 되는 과정을 넘겨 보는 갤러리다. 사진은 700ms 걸려 내려온다. &quot;다음 사진&quot;을 누르면
          캡션은 바로 &quot;2. 로스팅&quot;으로 바뀌지만 사진 자리는 비어 있다가 나중에 채워진다. React는 사진이
          준비됐는지 모른다. <code>{"<img>"}</code>를 DOM에 넣는 순간 렌더는 끝났고, 이미지를 받는 것은 브라우저의 일이다.
        </p>
        <PhotoGallery variant="plain" />
        <p>
          스타일시트도 마찬가지다. 아래 쿠폰 위젯은 자기 스타일 파일(600ms)을 따로 가진다. 열면 스타일 없는 날것의
          HTML이 먼저 보였다가 잠시 뒤 모양이 바뀐다(
          <Term description="Flash Of Unstyled Content. 스타일시트가 적용되기 전에 스타일 없는 HTML이 잠깐 보이는 현상.">
            FOUC
          </Term>
          ).
        </p>
        <CouponDemo variant="plain" />
      </Section>

      <Section label="해결" title="리소스를 Promise로 만들어 Suspense가 기다리게 한다">
        <SubSection title="1. 이미지를 Promise로 감싼다">
          <p>
            <code>new Image()</code>로 내려받고 <code>decode()</code>로 디코드까지 끝나면 이행되는 Promise를 만든다. 같은 주소에는 같은 Promise를
            돌려주도록 캐시한다. 이 캐시가 곧 선캐싱 저장소가 된다.
          </p>
        </SubSection>
        <CodeBlock title="resource-loading/_components/image-resource.ts">{`
const cache = new Map<string, Promise<string>>();

export function loadImage(src: string) {
  let promise = cache.get(src);
  if (!promise) {
    const image = new Image();
    image.src = src;
    // 내려받기 + 디코드까지 끝나면 이행된다
    promise = image.decode().then(() => src, () => src); // [!code highlight]
    cache.set(src, promise);
  }
  return promise;
}
`}</CodeBlock>
        <SubSection title="2. 렌더에서 읽는다">
          <p>
            <code>use(loadImage(src))</code>는 이미지가 준비될 때까지 컴포넌트를 suspend시킨다. 커밋되는 시점에는 이미지가 이미 디코드되어 있어{" "}
            <code>{"<img>"}</code>가 즉시 그려진다. 서버에는 이미지를 받을 수단이 없으므로 <code>use(browser())</code>로 브라우저에서만 그리게 한다.
          </p>
        </SubSection>
        <CodeBlock title="resource-loading/_components/photo-gallery.tsx">{`
function SuspenseImage({ src, alt }) {
  // 서버 HTML에는 fallback을 넣고, 브라우저에서만 그린다
  use(browser("이미지는 브라우저에서 불러온다"));
  // 이미지가 준비될 때까지 가장 가까운 Suspense에 기다림을 맡긴다
  use(loadImage(src)); // [!code highlight]
  return <img src={src} alt={alt} />;
}
`}</CodeBlock>
        <SubSection title="3. 트랜지션으로 넘기고, 다음 사진은 미리 받는다">
          <p>
            트랜지션 안에서 사진을 바꾸면 새 사진이 준비될 때까지 이전 사진과 캡션을 함께 유지한다(06.4에서 자세히 다룬다). 지금 사진이 보이면 <code>loadImage(다음
            사진)</code>을 호출해 둔다. 사용자가 넘길 때는 이미 이행된 Promise를 읽으므로 기다리지 않는다.
          </p>
        </SubSection>
        <CodeBlock title="resource-loading/_components/photo-gallery.tsx">{`
const next = () => {
  // 새 사진이 준비될 때까지 지금 사진과 캡션을 그대로 둔다
  startTransition(() => setIndex(nextIndex)); // [!code highlight]
};

// 선캐싱: 지금 사진이 보이면 다음 사진을 미리 받아 둔다
useEffect(() => {
  loadImage(photoUrl(PHOTOS[index + 1].id)); // [!code ++]
}, [index]);
`}</CodeBlock>
        <p>왼쪽은 트랜지션만, 오른쪽은 선캐싱까지 더했다. 둘 다 캡션과 사진이 함께 바뀐다.</p>
        <div className="grid gap-3 lg:grid-cols-2">
          <PhotoGallery variant="suspense" />
          <PhotoGallery variant="preload" />
        </div>

        <SubSection title="4. 스타일시트는 React가 직접 기다린다">
          <p>
            React 19는 <code>{'<link rel="stylesheet">'}</code>에 <code>precedence</code>가 있으면 그 링크를{" "}
            <code>{"<head>"}</code>로 옮기고(같은 주소는 한 번만), 스타일시트를 다 받을 때까지 그 링크를 렌더한 Suspense 경계를 보여 주지 않는다. 컴포넌트가 자기 CSS를
            함께 들고 다닐 수 있게 된다.
          </p>
        </SubSection>
        <CodeBlock title="resource-loading/_components/coupon-widget.tsx" highlightLines={[5]}>{`
function CouponWidget({ href }) {
  // precedence: <head>로 옮기고, 다 받을 때까지 이 경계를 보여 주지 않는다
  return (
    <>
      <link rel="stylesheet" href={href} precedence="suspense-demo" />
      <div className="coupon-card">...</div>
    </>
  );
}

// 위젯을 여는 쪽: 스타일시트를 기다리는 동안 fallback을 보여 준다
<Suspense fallback={<WidgetFallback />}>
  <CouponWidget href={href} />
</Suspense>
`}</CodeBlock>
        <CouponDemo variant="precedence" />
        <Callout title="미리 받기 API: preload, preinit">
          <code>react-dom</code>의 <code>preload(href, {"{ as }"})</code>는 리소스를 받아 두기만 하고,{" "}
          <code>preinit(href, {"{ as: \"style\", precedence }"})</code>는 받은 뒤 바로 적용한다. 렌더 중이나 이벤트
          핸들러에서 호출할 수 있고, 서버 렌더링 중에 호출하면 HTML의 <code>{"<head>"}</code>에 태그로 들어간다. 위젯을
          열 가능성이 높다면 버튼에 마우스를 올릴 때 <code>preinit</code>을 호출해 스타일시트 대기도 줄일 수 있다.
        </Callout>
      </Section>

      <Section label="성과" title="어긋난 화면 0ms, 다음 사진 95% 빠르게, FOUC 제거">
        <p>사진 갤러리: 아무 처리 없는 <code>{"<img>"}</code>와 Suspense + 트랜지션 + 선캐싱을 비교한 결과다.</p>
        <MetricTable metrics={photoMetrics} beforeLabel="<img>만 사용" afterLabel="Suspense + 선캐싱" />
        <p>쿠폰 위젯: precedence가 없는 링크와 있는 링크를 비교한 결과다.</p>
        <MetricTable metrics={couponMetrics} beforeLabel="<link>" afterLabel="<link precedence>" />
        <p className="text-xs text-neutral-500">
          측정 환경: {INLINE_ENV} · 사진 응답 700ms, CSS 응답 600ms 지연 · 사진은 첫 사진이 보인 뒤 &quot;다음 사진&quot;
          1회
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            트랜지션만 쓰면 어긋남은 0ms가 되지만 사진이 바뀌는 데는 여전히 {photo.suspense.photoShow}가 걸린다.
            기다리는 동안 이전 사진이 보일 뿐이다. 기다림 자체를 없앤 것은 선캐싱이다.
          </li>
          <li>
            precedence를 쓰면 위젯이 보이기까지의 시간은 같다({coupon.plain.widgetOpen} → {coupon.precedence.widgetOpen}).
            스타일 없는 600ms가 fallback 600ms로 바뀐 것이다. 같은 시간이라도 깨진 화면 대신 의도한 로딩 화면을 본다.
          </li>
        </ul>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>선캐싱은 데이터를 더 쓴다.</strong> 사용자가 넘기지 않으면 미리 받은 사진은 낭비다. 다음 한 장
              정도로 제한하고, 데이터 절약 모드(<code>navigator.connection.saveData</code>)에서는 끈다.
            </li>
            <li>
              <strong>첫 사진은 빨라지지 않는다.</strong> 선캐싱은 &quot;다음&quot;을 위한 것이다. 첫 화면의 큰 이미지(LCP
              후보)는 Suspense로 숨기지 말고 서버 HTML에 그대로 두어 브라우저가 최대한 일찍 받게 한다.
            </li>
            <li>
              <strong>캐시를 직접 관리해야 한다.</strong> 이 예제의 <code>Map</code>은 지워지지 않는다. 사진이 많다면
              크기 제한(LRU)이 필요하다.
            </li>
            <li>
              <strong>React가 기본으로 기다려 주는 리소스는 precedence가 있는 스타일시트다.</strong> 이미지·폰트·스크립트는
              위처럼 Promise로 감싸야 Suspense가 기다릴 수 있다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/suspense/streaming-hydration" className="underline underline-offset-4">
          ← 이전: 스트리밍 SSR과 하이드레이션
        </Link>
        <Link href="/topics/suspense/transition" className="underline underline-offset-4">
          다음: 전환 중 화면 유지 →
        </Link>
      </PostFooter>
    </article>
  );
}
