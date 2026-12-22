import Link from "next/link";
import { Callout, CodeBlock, MeasureNote, MetricTable, PostFooter, PostHeader, Section, SubSection, type Metric } from "@/components/post";
import { Term } from "@/components/term";
import { MEASURED, METRIC } from "../_components/metric-definitions";
import { CouponDemo } from "./_components/coupon-widget";
import { PhotoGallery } from "./_components/photo-gallery";

const { photo, coupon } = MEASURED;

const photoMetrics: Metric[] = [
  { ...METRIC.mismatch, before: photo.plain.mismatch, after: photo.preload.mismatch, change: "-100%" },
  { ...METRIC.photoShow, before: photo.plain.photoShow, after: photo.preload.photoShow, change: "-95%" },
];

const couponMetrics: Metric[] = [
  { ...METRIC.unstyled, before: coupon.plain.unstyled, after: coupon.precedence.unstyled, change: "-100%" },
];

export default function ResourceLoadingPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="Suspense · 06.3"
        title="리소스 로딩: 이미지 미리 받기와 스타일시트"
        summary="이미지와 CSS 파일도 Suspense로 기다릴 수 있습니다. 이미지를 Promise로 감싸 use()로 읽고 다음 사진을 미리 받아 두면, 캡션과 사진이 어긋나는 시간이 712ms에서 0ms로, 사진이 바뀌는 데 걸리는 시간이 33ms로 줄어듭니다. 스타일시트에 precedence를 주면 스타일이 적용되지 않은 화면(FOUC)이 611ms에서 0ms가 됩니다."
      />

      <Section label="문제" title="캡션은 바뀌었는데 사진은 아직 나오지 않는다">
        <p>
          원두가 커피가 되는 과정을 넘겨 보는 갤러리입니다. 사진은 700ms 걸려 내려옵니다. &quot;다음 사진&quot;을 누르면
          캡션은 바로 &quot;2. 로스팅&quot;으로 바뀌지만, 사진 자리는 비어 있다가 나중에 채워집니다. React는 사진이
          준비되었는지 모르기 때문입니다. <code>{"<img>"}</code>를 DOM에 넣는 순간 React의 렌더는 끝나고, 이미지는 브라우저가 따로 받습니다.
        </p>
        <PhotoGallery variant="plain" />
        <p>
          스타일시트도 마찬가지입니다. 아래 쿠폰 위젯은 자기 스타일 파일(600ms)을 따로 가지고 있습니다. 위젯을 열면 스타일이 없는
          HTML이 먼저 보였다가 잠시 뒤 모양이 바뀝니다(
          <Term description="Flash Of Unstyled Content. 스타일시트가 적용되기 전에 스타일 없는 HTML이 잠깐 보이는 현상.">
            FOUC
          </Term>
          ).
        </p>
        <CouponDemo variant="plain" />
      </Section>

      <Section label="해결" title="리소스를 Promise로 만들어 Suspense로 기다린다">
        <SubSection title="1. 이미지를 Promise로 감싼다">
          <p>
            <code>new Image()</code>로 내려받고 <code>decode()</code>로 디코드까지 끝나면 이행되는 Promise를 만듭니다. 같은 주소에는 같은 Promise를
            돌려주도록 캐시합니다. 이 캐시가 미리 받은 이미지의 저장소가 됩니다. 아래 코드가 이 함수입니다.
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
            <code>use(loadImage(src))</code>는 이미지가 준비될 때까지 컴포넌트를 suspend시킵니다. 커밋되는 시점에는 이미지가 이미 디코드되어 있어서{" "}
            <code>{"<img>"}</code>가 즉시 그려집니다. 서버에서는 이미지를 받을 수 없으므로 <code>use(browser())</code>로 브라우저에서만 그립니다. 아래는 이미지를 읽는 컴포넌트입니다.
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
        <SubSection title="3. 트랜지션으로 사진을 바꾸고, 다음 사진은 미리 받는다">
          <p>
            트랜지션 안에서 사진을 바꾸면 새 사진이 준비될 때까지 이전 사진과 캡션을 함께 유지합니다(06.4에서 설명합니다). 지금 사진이 보이면 <code>loadImage(다음
            사진)</code>을 호출해 둡니다. 사용자가 넘길 때는 이미 이행된 Promise를 읽으므로 기다리지 않습니다. 아래 코드는 이 두 가지를 보여 줍니다.
          </p>
        </SubSection>
        <CodeBlock title="resource-loading/_components/photo-gallery.tsx">{`
const next = () => {
  // 새 사진이 준비될 때까지 지금 사진과 캡션을 그대로 둔다
  startTransition(() => setIndex(nextIndex)); // [!code highlight]
};

// 미리 받기: 지금 사진이 보이면 다음 사진을 미리 받아 둔다
useEffect(() => {
  loadImage(photoUrl(PHOTOS[index + 1].id)); // [!code ++]
}, [index]);
`}</CodeBlock>
        <p>왼쪽은 트랜지션만 쓴 갤러리이고, 오른쪽은 다음 사진 미리 받기까지 더한 갤러리입니다. 둘 다 캡션과 사진이 함께 바뀝니다.</p>
        <div className="grid gap-3 lg:grid-cols-2">
          <PhotoGallery variant="suspense" />
          <PhotoGallery variant="preload" />
        </div>

        <SubSection title="4. 스타일시트는 precedence를 주면 React가 기다린다">
          <p>
            React 19는 <code>{'<link rel="stylesheet">'}</code>에 <code>precedence</code>가 있으면 그 링크를{" "}
            <code>{"<head>"}</code>로 옮깁니다(같은 주소는 한 번만). 그리고 스타일시트를 다 받을 때까지 그 링크를 렌더한 Suspense 경계를 보여 주지 않습니다. 그래서 컴포넌트가 자기 CSS를
            직접 가질 수 있습니다. 아래는 쿠폰 위젯의 코드입니다.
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
        <Callout title="미리 받기 API: preload와 preinit">
          <code>react-dom</code>의 <code>preload(href, {"{ as }"})</code>는 리소스를 받아 두기만 하고,{" "}
          <code>preinit(href, {"{ as: \"style\", precedence }"})</code>는 받은 뒤 바로 적용합니다. 렌더 중이나 이벤트
          핸들러에서 호출할 수 있고, 서버 렌더링 중에 호출하면 HTML의 <code>{"<head>"}</code>에 태그로 들어갑니다. 위젯을
          열 가능성이 높다면 버튼에 마우스를 올릴 때 <code>preinit</code>을 호출해 스타일시트 대기도 줄일 수 있습니다.
        </Callout>
      </Section>

      <Section label="성과" title="어긋나는 시간과 FOUC가 사라지고, 다음 사진이 바로 나온다">
        <SubSection title="사진 갤러리">
          <p>
            사진 응답을 700ms 늦추고, 첫 사진이 보인 뒤 &quot;다음 사진&quot;을 한 번 눌러 쟀습니다.
          </p>
        </SubSection>
        <MetricTable metrics={photoMetrics} beforeLabel="<img>만 사용" afterLabel="Suspense + 미리 받기" />
        <SubSection title="쿠폰 위젯">
          <p>
            스타일시트 응답을 600ms 늦추고, 위젯을 열어 스타일이 없는 HTML이 보인 시간을 쟀습니다.
          </p>
        </SubSection>
        <MetricTable metrics={couponMetrics} beforeLabel="<link>" afterLabel="<link precedence>" />
        <MeasureNote />
        <ul className="list-disc space-y-1 pl-5">
          <li>
            트랜지션만 쓰면 어긋나는 시간은 0ms가 되지만, 사진이 바뀌는 데는 여전히 744ms가 걸립니다.
            기다리는 동안 이전 사진이 보일 뿐입니다. 기다리는 시간 자체를 없앤 것은 미리 받기입니다.
          </li>
          <li>
            precedence를 써도 위젯이 보이기까지의 시간은 같습니다(613ms → 608ms).
            스타일이 없는 화면이 보이던 600ms가 fallback이 보이는 600ms로 바뀐 것입니다. 같은 시간이라도 스타일이 깨진 위젯 대신 의도한 로딩 화면이 보입니다.
          </li>
        </ul>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>미리 받기는 데이터를 더 씁니다.</strong> 사용자가 넘기지 않으면 미리 받은 사진은 낭비입니다. 다음 한 장
              정도로 제한하고, 데이터 절약 모드(<code>navigator.connection.saveData</code>)에서는 끕니다.
            </li>
            <li>
              <strong>첫 사진은 빨라지지 않습니다.</strong> 미리 받기는 다음 사진을 위한 것입니다. 첫 화면의 큰 이미지(LCP
              후보)는 Suspense로 감추지 말고 서버 HTML에 그대로 두어 브라우저가 최대한 일찍 받게 합니다.
            </li>
            <li>
              <strong>캐시를 직접 관리해야 합니다.</strong> 이 예제의 <code>Map</code>은 항목을 지우지 않습니다. 사진이 많다면
              크기 제한(LRU)이 필요합니다.
            </li>
            <li>
              <strong>React가 기본으로 기다리는 리소스는 precedence가 있는 스타일시트뿐입니다.</strong> 이미지·폰트·스크립트는
              위처럼 Promise로 감싸야 Suspense가 기다릴 수 있습니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/suspense/streaming-hydration" className="underline underline-offset-4">
          ← 이전: 스트리밍 SSR과 하이드레이션
        </Link>
        <Link href="/topics/suspense/transition" className="underline underline-offset-4">
          다음: 트랜지션으로 이전 화면 유지하기 →
        </Link>
      </PostFooter>
    </article>
  );
}
