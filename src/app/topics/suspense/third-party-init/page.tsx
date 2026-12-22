import Link from "next/link";
import { Callout, CodeBlock, MeasureNote, MetricTable, PostFooter, PostHeader, Section, SubSection, type Metric } from "@/components/post";
import { MEASURED, METRIC } from "../_components/metric-definitions";
import { StoreLocatorDemo } from "./_components/store-locator";

const { effect, preload } = MEASURED.sdk;

const metrics: Metric[] = [
  { ...METRIC.sdkReady, before: effect.sdkReady, after: preload.sdkReady, change: "-35%" },
];

export default function ThirdPartyInitPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="Suspense · 06.5"
        title="서드파티 SDK의 비동기 초기화"
        summary="지도·결제·채팅 SDK는 스크립트를 받고 init()이 끝나야 쓸 수 있습니다. 컴포넌트마다 useEffect로 초기화하면 init이 중복 호출되고, 준비 여부를 확인하는 분기가 곳곳에 생깁니다. 초기화를 하나의 Promise로 만들어 use()로 읽으면 init이 2회에서 1회로 줄어듭니다. 컴포넌트 밖에서 미리 시작할 수도 있어서, 지도가 뜨는 시각이 915ms에서 592ms로 앞당겨집니다."
      />

      <Section label="문제" title="컴포넌트마다 SDK를 따로 초기화한다">
        <p>
          매장 찾기 화면입니다. 지도와 주소 검색 두 컴포넌트가 같은 지도 SDK를 씁니다. SDK는 스크립트를 내려받는 데
          500ms, <code>init()</code>에 400ms가 걸립니다. 흔한 구현은 SDK를 준비하는 훅을 만들어 각 컴포넌트에서 쓰는
          방식입니다. 아래 코드가 그 예입니다.
        </p>
        <CodeBlock title="third-party-init/_components/store-locator.tsx">{`
function useMapsSdk() {
  const [sdk, setSdk] = useState<MapsSdk | null>(null);
  useEffect(() => {
    // 마운트된 "뒤에" 시작한다. 이 훅을 쓰는 컴포넌트마다 init이 따로 실행된다.
    initMapsSdk().then(setSdk); // [!code highlight]
  }, []);
  return sdk;
}

function StoreMap() {
  const sdk = useMapsSdk();
  // 준비되지 않은 상태를 컴포넌트마다 직접 처리해야 한다
  if (!sdk) return <Spinner label="지도" />; // [!code highlight]
  // ...
}
`}</CodeBlock>
        <StoreLocatorDemo variant="effect" />
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>init이 두 번 실행됩니다.</strong> 훅의 state는 컴포넌트마다 따로라서, 두 컴포넌트가 각자 초기화합니다.
            스크립트 태그는 중복을 막았지만 <code>init()</code> 호출은 막지 못했습니다. SDK에 따라 중복 과금, 이벤트 리스너 중복,
            &quot;이미 초기화됨&quot; 에러로 이어집니다. 개발 모드의 StrictMode는 effect를 두 번
            실행하므로 호출 횟수가 더 늘어납니다.
          </li>
          <li>
            <strong>로딩 표시가 따로 나타납니다.</strong> 스피너가 두 개 따로 나타났다 따로 사라집니다.
          </li>
          <li>
            <strong>준비 여부를 확인하는 분기가 곳곳에 생깁니다.</strong> <code>sdk</code>가 <code>null</code>일 수 있으므로
            SDK를 쓰는 곳마다 분기가 필요합니다.
          </li>
          <li>
            <strong>초기화가 늦게 시작됩니다.</strong> effect는 컴포넌트가 화면에 그려진 뒤에 실행됩니다. 그래서 버튼을 누르기 전에는 초기화를 시작할
            방법이 없습니다.
          </li>
        </ul>
      </Section>

      <Section label="해결" title="초기화를 하나의 Promise로 만들어 use()로 읽는다">
        <SubSection title="1. 초기화를 모듈 수준의 Promise로 만든다">
          <p>
            처음 부를 때 스크립트 로드와 init을 시작하고, 그 Promise를 저장해 두었다가 이후 모든 호출에 같은 Promise를 돌려줍니다. 그래서 초기화는 컴포넌트가 아니라 모듈에 하나만 존재합니다. 아래 코드가 이 함수입니다.
          </p>
        </SubSection>
        <CodeBlock title="third-party-init/_components/maps-sdk.ts">{`
// (실제 데모는 '처음부터 다시'를 위해 회차별 Map에 보관한다)
let sdkPromise: Promise<MapsSdk> | null = null;

// 몇 번을 부르든, 어느 컴포넌트가 부르든 같은 Promise → init은 한 번
export function loadMapsSdk() {
  sdkPromise ??= initMapsSdk(); // [!code highlight]
  return sdkPromise;
}
`}</CodeBlock>
        <SubSection title="2. 컴포넌트는 준비된 SDK만 다룬다">
          <p>
            <code>use(loadMapsSdk())</code>는 준비될 때까지 suspend합니다. 그 아래 코드에서 <code>sdk</code>는 항상 준비된 값이라{" "}
            <code>null</code> 분기가 필요 없습니다. 지도와 주소 검색을 하나의 경계로 감싸면 둘이 함께 기다리고 함께 나타납니다.
          </p>
        </SubSection>
        <CodeBlock title="third-party-init/_components/store-locator.tsx" highlightLines={[14, 15, 16, 17]}>{`
function StoreMap() {
  // 준비될 때까지 suspend한다. 이 아래에서 sdk는 항상 준비되어 있다.
  const sdk = use(loadMapsSdk()); // [!code highlight]
  // ...
}

function AddressSearch() {
  // 같은 Promise를 읽으므로 init은 한 번만 실행된다
  const sdk = use(loadMapsSdk());
  // ...
}

// 하나의 경계 안에서 함께 기다리고 함께 나타난다
<Suspense fallback={<Spinner label="지도와 주소 검색" />}>
  <StoreMap />
  <AddressSearch />
</Suspense>
`}</CodeBlock>
        <StoreLocatorDemo variant="suspense" />
        <SubSection title="3. 렌더보다 먼저 시작한다">
          <p>
            Promise가 컴포넌트 밖에 있으므로 어디서든 먼저 시작할 수 있습니다. 버튼에 마우스를 올릴 때, 라우트에 들어왔을 때, 브라우저가 한가할 때 <code>loadMapsSdk()</code>를
            호출해 두면, 렌더할 때는 이미 진행 중이거나 끝난 Promise를 읽습니다. 이 방식을 <strong>render-as-you-fetch</strong>라고 부릅니다. 반대로 effect 방식은 컴포넌트를 그린
            다음에 불러오는 fetch-on-render라서 미리 시작할 수 없습니다. 아래 코드는 버튼에 마우스를 올릴 때 초기화를 시작합니다.
          </p>
        </SubSection>
        <CodeBlock title="third-party-init/_components/store-locator.tsx">{`
<button
  // 열기 직전에 초기화를 시작한다
  onPointerEnter={() => loadMapsSdk()} // [!code ++]
  onClick={open}
>
  매장 찾기 열기
</button>
`}</CodeBlock>
        <StoreLocatorDemo variant="suspense" preload />
        <Callout title="처음부터 화면에 있는 위젯에는 use(browser())를 쓴다">
          SDK는 브라우저에만 있으므로 서버 렌더링 중에는 <code>loadMapsSdk()</code>를 부를 수 없습니다. 페이지가 열릴 때부터
          보이는 위젯이라면 컴포넌트 첫 줄에 <code>use(browser())</code>를 두세요. 그러면 서버에서는 fallback을, 브라우저에서는
          실제 위젯을 그립니다(React 19.3). SDK 모듈이 import할 때 <code>window</code>를 읽는다면{" "}
          <code>next/dynamic</code>의 <code>ssr: false</code>로 모듈 자체를 서버에서 빼야 합니다. 스크립트를 HTML 단계에서
          일찍 받게 하려면 <code>react-dom</code>의 <code>preinit(src, {"{ as: \"script\" }"})</code>을 씁니다.
        </Callout>
      </Section>

      <Section label="성과" title="init이 한 번으로 줄고, 미리 시작하면 지도가 더 일찍 뜬다">
        <p>
          SDK 내려받기 500ms와 init 400ms를 거치는 매장 찾기를 열고, 지도가 표시될 때까지의 시간을 쟀습니다. 오른쪽 열은 use와 Suspense에 미리 초기화를 더한 코드이고, 버튼에 마우스를 올리고 300ms 뒤 눌렀습니다.
        </p>
        <MetricTable metrics={metrics} beforeLabel="useEffect" afterLabel="use + Suspense + 미리 초기화" />
        <MeasureNote />
        <ul className="list-disc space-y-1 pl-5">
          <li>
            SDK를 쓰는 컴포넌트 두 개(지도와 주소 검색)가 각자 init하고 각자 로딩 표시를 띄웠습니다. 이제는 init이 한 번, 로딩
            표시가 하나입니다.
          </li>
          <li>
            Suspense로 바꾸는 것만으로는 지도가 빨리 뜨지 않습니다(915ms → 914ms). 초기화를 클릭 후에
            시작하는 것은 같기 때문입니다. 얻은 것은 중복 없는 초기화와 단순한 코드입니다.
          </li>
          <li>
            지도가 뜨는 시각은 초기화를 언제 시작하느냐에 달려 있습니다. 300ms 먼저 시작한 만큼 줄었습니다(592ms). 초기화를
            컴포넌트에서 분리했기 때문에 가능한 일입니다.
          </li>
        </ul>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>실패를 따로 처리해야 합니다.</strong> 저장해 둔 Promise가 거부되면 계속 거부된 Promise를 돌려줍니다.
              에러 바운더리로 실패를 보여 주고, 다시 시도할 때 저장된 Promise를 비우는 코드가 필요합니다.
            </li>
            <li>
              <strong>설정이 바뀌는 SDK에는 맞지 않습니다.</strong> 모듈에 하나만 두는 방식은 앱 전체가 같은 설정을 쓸 때
              맞습니다. 사용자마다 다른 키로 초기화해야 한다면 키별로 캐시해야 합니다.
            </li>
            <li>
              <strong>미리 시작하면 쓰지 않을 SDK를 받을 수 있습니다.</strong> 무거운 SDK라면 hover처럼 사용자의 의도가 분명한
              신호에서만 시작합니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/suspense/transition" className="underline underline-offset-4">
          ← 이전: 트랜지션으로 이전 화면 유지하기
        </Link>
        <Link href="/topics/suspense" className="underline underline-offset-4">
          Suspense 개요 →
        </Link>
      </PostFooter>
    </article>
  );
}
