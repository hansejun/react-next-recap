import Link from "next/link";
import {
  Callout,
  CodeBlock,
  MetricTable,
  PostFooter,
  PostHeader,
  Section,
  SubSection,
  type Metric,
} from "@/components/post";
import { Term } from "@/components/term";
import { MEASURED, METRIC } from "./_components/metrics";
import { RealMediaDemo } from "./_components/real-media-demo";
import { ScenarioDemo } from "./_components/scenario-demo";
import { SubscribeDiagram } from "./_components/subscribe-diagram";

const KEYS = ["mountRenders", "wrongCommits", "missed", "listeners"] as const;
const { effectSync, lazyInit, store } = MEASURED;

const fromEffectSync: Metric[] = KEYS.map((k) => ({
  ...METRIC[k],
  before: effectSync[k],
  after: store[k],
  change: { mountRenders: "-50%", wrongCommits: "-5회", missed: "-", listeners: "-80%" }[k],
}));
const fromLazyInit: Metric[] = KEYS.map((k) => ({
  ...METRIC[k],
  before: lazyInit[k],
  after: store[k],
  change: { mountRenders: "-", wrongCommits: "-", missed: "-5개", listeners: "-80%" }[k],
}));

export default function BrowserApiPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="useSyncExternalStore · 10.1"
        title="브라우저 API 구독: useEffect + useState 대신"
        summary="matchMedia, navigator.onLine처럼 React 밖에서 값이 바뀌는 브라우저 API는 useState + useEffect로 구독하면 잘못된 값이 먼저 그려지거나 렌더와 구독 사이의 변경을 놓친다. useSyncExternalStore는 구독 직후 값을 다시 확인하고, 같은 API를 쓰는 컴포넌트가 리스너 하나를 공유하게 해 준다."
      />

      <Section title="언제 쓰나">
        <p>
          React가 모르는 곳에서 값이 바뀌고, 바뀔 때 알려 주는 이벤트가 있는 값이라면 대상이다. 브라우저가 가진
          상태를 화면에 반영하는 거의 모든 경우가 여기에 속한다.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            온라인 상태: <code>navigator.onLine</code> + <code>online</code>/<code>offline</code> 이벤트
          </li>
          <li>
            미디어 쿼리: <code>matchMedia</code>로 모바일 레이아웃, <code>prefers-color-scheme</code>,{" "}
            <code>prefers-reduced-motion</code>
          </li>
          <li>창 크기 구간(브레이크포인트), 문서 가시성(<code>visibilitychange</code>), 현재 URL과 hash</li>
          <li>배터리·네트워크 정보(<code>navigator.connection</code>) 같은 읽기 전용 상태</li>
        </ul>
        <p>
          직접 구독하는 코드를 쓰는 일은 드물어도, 이미 쓰고 있을 가능성이 높다. react-redux, Zustand, TanStack
          Query 같은 상태 라이브러리가 내부에서 <code>useSyncExternalStore</code>로 스토어를 구독한다(10.3에서
          직접 만든다). 기본 시그니처와 동작 원리는{" "}
          <Link href="/topics/use-sync-external-store" className="underline underline-offset-4">
            개요 글
          </Link>
          에서 다룬다.
        </p>
      </Section>

      <Section label="문제" title="첫 화면이 틀리고, 틈새의 변경을 놓친다">
        <p>
          가장 흔한 형태는 <code>useState</code>에 초기값을 두고 <code>useEffect</code>에서 이벤트를 구독하는
          것이다. 두 가지 변형이 있다.
        </p>
        <CodeBlock title="use-sync-external-store/browser-api/_components/scenario-hooks.ts">{`
// 변형 1: 값을 가정하고 effect에서 맞춘다
export function useMediaEffectSync(media: MediaLike) {
  const [matches, setMatches] = useState(false); // [!code highlight]
  useEffect(() => {
    setMatches(media.matches); // [!code highlight]
    const onChange = () => setMatches(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [media]);
  return matches;
}

// 변형 2: 렌더 중에 읽고, effect에서는 구독만 한다
export function useMediaLazyInit(media: MediaLike) {
  const [matches, setMatches] = useState(() => media.matches); // [!code highlight]
  useEffect(() => {
    const onChange = () => setMatches(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [media]);
  return matches;
}
`}</CodeBlock>

        <p>
          변형 1은 첫 렌더에 &quot;모바일&quot;이라고 가정한 값으로 화면을 그린다. 실제 값은 effect가 실행된 뒤에야
          반영되므로 데스크톱 사용자는 모바일 레이아웃이 먼저 커밋되고 렌더가 한 번 더 일어난다. 변형 2는 첫 화면은
          맞지만, 값을 읽은 렌더와 구독이 시작되는 effect 사이에 일어난 변경은 이벤트도 받지 못하고 다시 읽지도
          않는다. 화면이 틀린 채로 다음 변경 전까지 유지된다.
        </p>
        <SubscribeDiagram />
        <p>
          아래 시뮬레이터는 같은 값을 읽는 컴포넌트 {5}개를 세 방식으로 마운트한다. 브라우저 API는 값 변경 시점을
          정확히 제어하려고 직접 만든 가짜 객체다. &quot;마운트&quot;는 실제 값이 데스크톱인 상태로 마운트한다.
          &quot;마운트 직후 변경&quot;은 모바일로 렌더한 커밋의 layout 단계에서 값이 데스크톱으로 바뀐다(소비자의
          effect가 실행되기 전이다). 두 버튼을 눌러 세 카드를 비교해 보자. 카드마다 화면이 맞는지 글로 알려 준다.
        </p>
        <ScenarioDemo />
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>
              <Term description={METRIC.wrongCommits.description}>잘못된 값이 커밋된 횟수</Term>
            </strong>
            : &quot;마운트&quot;에서 첫 번째 방식만 0이 아니다. 소비자마다 모바일이 한 번 커밋됐다.
          </li>
          <li>
            <strong>
              <Term description={METRIC.missed.description}>놓친 변경 수</Term>
            </strong>
            : &quot;마운트 직후 변경&quot;에서 두 번째 방식만 0이 아니다. 실제 값은 데스크톱인데 화면은 모바일이다.
            &quot;실제 값 뒤집기&quot;를 눌러야 비로소 다시 맞는다.
          </li>
          <li>
            <strong>
              <Term description={METRIC.listeners.description}>리스너 수</Term>
            </strong>
            : 두 방식 모두 소비자마다 리스너와 state를 하나씩 가져 5개다. 컴포넌트가 늘면 그만큼 늘어난다.
          </li>
        </ul>
      </Section>

      <Section label="해결" title="useSyncExternalStore로 구독한다">
        <p>
          <code>useSyncExternalStore</code>는 값을 읽는 방법(<code>getSnapshot</code>)과 변경을 알려 받는
          방법(<code>subscribe</code>)을 따로 받는다. React가 구독을 시작한 직후 <code>getSnapshot</code>을 다시
          호출해 렌더 때 읽은 값과 비교하고, 달라졌으면 다시 렌더한다. 그래서 틈새의 변경을 놓치지 않는다. 첫
          렌더에서도 가정한 값이 아니라 <code>getSnapshot</code>이 읽은 실제 값을 쓴다.
        </p>
        <SubSection title="온라인 상태: 가장 단순한 형태">
          <p>
            세 인자가 각각 구독, 현재 값, 서버 값이다. <code>subscribe</code>는 컴포넌트 밖에 선언한다. 안에 선언하면
            렌더마다 새 함수가 되어 React가 매번 구독을 해제하고 다시 한다.
          </p>
          <CodeBlock title="use-sync-external-store/browser-api/_components/media-store.ts">{`
// 컴포넌트 밖에 선언해 참조가 바뀌지 않는다
function subscribeOnline(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

export function useOnlineStatus() {
  return useSyncExternalStore(
    // 1. 구독: 변경이 생기면 callback을 부른다
    subscribeOnline,
    // 2. 현재 값: 렌더 중과 변경 알림 때 읽는다
    () => navigator.onLine,
    // 3. 서버 값: 서버는 온라인이라고 가정한다
    () => true, // [!code highlight]
  );
}
`}</CodeBlock>
        </SubSection>

        <SubSection title="미디어 쿼리: 쓰는 쪽부터 보기">
          <p>컴포넌트가 쿼리를 넘기면 true나 false를 받는다. 이 값으로 데스크톱과 모바일 레이아웃을 고른다.</p>
          <CodeBlock title="사용 예">{`
function Layout() {
  const isDesktop = useMediaQuery("(min-width: 768px)");
  return isDesktop ? <DesktopLayout /> : <MobileLayout />;
}
`}</CodeBlock>
          <p>미디어 쿼리는 앞의 형태를 그대로 쓰기에 부족한 점이 두 가지 있다.</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              쿼리마다 <code>matchMedia</code> 객체가 따로 있어, 구독 함수 하나를 컴포넌트 밖에 선언해 두고 함께 쓸 수 없다.
            </li>
            <li>
              앞의 형태는 컴포넌트마다 리스너를 등록한다. 반응형 레이아웃처럼 같은 쿼리를 여러 곳에서 쓰면 리스너도 그만큼
              늘어난다.
            </li>
          </ul>
          <p>그래서 쿼리마다 스토어 하나를 두고 모든 컴포넌트가 공유한다.</p>
        </SubSection>

        <SubSection title="스토어: 리스너 하나를 여럿이 나눠 쓰기">
          <p>
            <code>MediaLike</code>는 <code>matchMedia</code>가 돌려주는 객체 중 쓰는 부분(<code>matches</code>와{" "}
            <code>addEventListener</code>, <code>removeEventListener</code>)만 적은 타입이다. 첫 구독자가 생길 때만
            브라우저 API에 리스너를 등록하고, 마지막 구독자가 사라지면 해제한다.
          </p>
          <CodeBlock title="use-sync-external-store/browser-api/_components/media-store.ts">{`
export function createMediaStore(getMedia: () => MediaLike) {
  const callbacks = new Set<() => void>();
  let media: MediaLike | undefined;
  // 실제 객체는 클라이언트에서 처음 필요할 때만 만든다 (서버에는 window가 없다)
  const read = () => (media ??= getMedia());
  const notify = () => callbacks.forEach((callback) => callback());

  // 컴포넌트 밖에 한 번만 만들어 참조가 바뀌지 않는다
  function subscribe(callback: () => void) {
    // 첫 구독자일 때만 브라우저 API에 리스너를 등록한다
    if (callbacks.size === 0) read().addEventListener("change", notify); // [!code highlight]
    callbacks.add(callback);
    return () => {
      callbacks.delete(callback);
      if (callbacks.size === 0) read().removeEventListener("change", notify);
    };
  }
  // 원시값(boolean)을 돌려주므로 값이 같으면 항상 같은 스냅샷이다
  const getSnapshot = () => read().matches; // [!code highlight]

  return { subscribe, getSnapshot };
}
`}</CodeBlock>
          <ul className="list-disc space-y-1 pl-5">
            <li><code>read</code>: 브라우저 객체를 처음 필요할 때 한 번만 만들어 돌려준다.</li>
            <li><code>notify</code>: 구독자 모두에게 변경을 알린다. 브라우저에는 이 함수 하나만 등록한다.</li>
            <li><code>subscribe</code>: 구독자를 추가하고, 구독 해제 함수를 돌려준다.</li>
            <li><code>getSnapshot</code>: 지금 쿼리가 맞는지(<code>matches</code>)를 읽는다.</li>
          </ul>
        </SubSection>

        <SubSection title="훅: 쿼리로 스토어를 찾아 연결하기">
          <p>
            <code>stores</code>는 쿼리 문자열마다 스토어를 하나씩 보관한다. <code>getMediaStore</code>는 없으면 만들고
            있으면 그대로 돌려주므로, 같은 쿼리를 쓰는 컴포넌트는 같은 스토어를 공유한다. <code>useMediaQuery</code>의
            세 번째 인자가 서버 값이다. 서버에는 <code>window</code>가 없으니 <code>serverValue</code>를 그대로 쓴다.
          </p>
          <CodeBlock title="use-sync-external-store/browser-api/_components/media-store.ts">{`
const stores = new Map<string, ReturnType<typeof createMediaStore>>();

function getMediaStore(query: string) {
  let store = stores.get(query);
  if (!store) {
    store = createMediaStore(() => window.matchMedia(query));
    stores.set(query, store);
  }
  return store;
}

export function useMediaQuery(query: string, serverValue = false) {
  const store = getMediaStore(query);
  return useSyncExternalStore(store.subscribe, store.getSnapshot, () => serverValue); // [!code highlight]
}
`}</CodeBlock>
          <p>창 너비가 768px을 넘으면 다음 순서로 진행된다.</p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>브라우저가 <code>change</code> 이벤트를 보낸다.</li>
            <li><code>notify</code>가 모든 구독자(React)에게 알린다.</li>
            <li>React가 <code>getSnapshot</code>으로 새 값을 읽어 이전 값과 비교한다.</li>
            <li>달라졌으면 그 컴포넌트만 다시 렌더한다.</li>
          </ol>
        </SubSection>

        <SubSection title="실제 브라우저에서 확인하기">
          <p>
            앞의 시뮬레이터에서 세 번째 열이 바로 이 방식이다. &quot;마운트&quot;에서는 잘못된 커밋이 없고,
            &quot;마운트 직후 변경&quot;에서는 첫 렌더 뒤 구독 직후 재확인으로 값이 바뀐 것을 알아내 한 번 더 렌더해
            맞춘다. 리스너는 소비자 수와 상관없이 1개다.
          </p>

          <p>
            이번에는 진짜 <code>matchMedia</code>다. 왼쪽 방식은{" "}
            <code>useState(false)</code> + effect, 오른쪽은 앞에서 만든 <code>useMediaQuery</code>다. 아래 표시는 커밋된
            값의 순서다. 처음 로딩에서는 두 방식 모두 서버 HTML과 같은 값으로 시작한다. 하이드레이션은 서버가
            그린 값과 맞아야 하기 때문이다. 아래 버튼으로 <strong>클라이언트에서 다시 마운트</strong>하면 서버
            렌더가 없으므로 차이가 드러난다.
          </p>
          <RealMediaDemo />
          <Callout title="서버 렌더가 있으면 첫 값은 서버가 정한다">
            <code>getServerSnapshot</code>은 서버에서 무엇을 가정할지 정하는 자리다. 서버 HTML을 보존하는
            하이드레이션 중에는 <code>getSnapshot</code>이 아니라 이 값으로 먼저 렌더하고, 클라이언트 값이 다르면
            그 뒤에 다시 렌더한다. 따라서 서버 렌더되는 화면에서 &quot;첫 화면이 실제 값&quot;이라는 이점은 없다.
            클라이언트에서만 마운트되는 컴포넌트에서 얻는 이점이다. 서버와 클라이언트 값이 다를 때 일어나는 일은{" "}
            <Link href="/topics/hydration/browser-only" className="underline underline-offset-4">
              09.2 브라우저 전용 값
            </Link>
            에서 다룬다.
          </Callout>
        </SubSection>
      </Section>

      <Section label="성과" title="잘못된 커밋 0회, 놓친 변경 0개, 리스너 1개">
        <p>가장 흔한 첫 번째 방식(useState(false) + effect)과 비교한 결과다.</p>
        <MetricTable metrics={fromEffectSync} beforeLabel="useState(false) + effect" afterLabel="useSyncExternalStore" />
        <p>렌더 중에 값을 읽는 두 번째 방식(useState(읽기) + effect)과 비교한 결과다.</p>
        <MetricTable metrics={fromLazyInit} beforeLabel="useState(읽기) + effect" afterLabel="useSyncExternalStore" />
        <p className="text-xs text-neutral-500">
          측정 환경: macOS(Apple Silicon) · Chrome(headless) · 프로덕션 빌드 · 시뮬레이터(소비자 5개)에서
          &quot;마운트&quot;와 &quot;마운트 직후 변경&quot;을 새 context로 5회 반복해 400ms 뒤 읽은 값의 중앙값.
          개발 모드는 Strict Mode가 렌더와 effect를 두 번 실행하므로 값이 다르다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>렌더 횟수가 항상 줄지는 않는다.</strong> 마운트 직후 값이 바뀌는 경우 구독 직후 재확인이
              재렌더를 일으킨다. 이것은 놓치는 대신 치르는 정당한 비용이다. 값이 안 바뀌는 일반 마운트에서만
              추가 렌더가 없다.
            </li>
            <li>
              <strong>서버 렌더에서는 첫 값이 서버 값이다.</strong> 데스크톱 사용자의 하이드레이션 첫 커밋은
              여전히 <code>getServerSnapshot</code>이 돌려준 가정 값이다. 레이아웃 깜빡임을 없애려면 CSS 미디어
              쿼리로 해결하거나 서버에서 알 수 있는 값(쿠키, Client Hints)을 써야 한다.
            </li>
            <li>
              <strong>리스너 1개는 스토어를 공유할 때만 성립한다.</strong> 위 훅이 query별로 스토어를 캐시했기
              때문이다. 컴포넌트마다 <code>useSyncExternalStore</code>에 서로 다른 subscribe를 넘기면
              리스너는 여전히 컴포넌트 수만큼이다.
            </li>
          </ul>
        </Callout>
      </Section>

      <Section title="주의할 점">
        <Callout title="getSnapshot은 값이 같으면 같은 값을 돌려줘야 한다">
          창 크기를 <code>{"{ width, height }"}</code> 객체로 돌려주면 호출할 때마다 새 객체라서 React가 &quot;값이
          바뀌었다&quot;고 보고 렌더를 반복한다. 원시값을 돌려주거나, 스토어가 값이 바뀔 때만 새 객체를 만들어
          캐시한 참조를 돌려줘야 한다. 자세한 함정은{" "}
          <Link href="/topics/use-sync-external-store/snapshot-pitfalls" className="underline underline-offset-4">
            10.5 getSnapshot·subscribe 함정
          </Link>
          에서 다룬다.
        </Callout>
        <Callout title="자주 발생하는 이벤트는 파생값만 스냅샷으로 둔다">
          <code>resize</code>는 드래그 중 초당 수십 번 발생한다. 픽셀 너비를 스냅샷으로 삼으면 그때마다 구독
          컴포넌트가 렌더된다. 필요한 것이 &quot;768px 이상인가&quot;라면 <code>matchMedia</code>를 쓰거나,
          스냅샷을 브레이크포인트(<code>&quot;sm&quot; | &quot;md&quot; | &quot;lg&quot;</code>) 문자열로 계산해 구간이
          바뀔 때만 렌더되게 한다. 이벤트 자체를 줄여야 한다면 구독 쪽(<code>notify</code> 호출)에서 쓰로틀한다.
        </Callout>
        <Callout title="CSS로 되는 일은 CSS로">
          모바일/데스크톱에 따라 스타일만 바뀐다면 Tailwind의 <code>md:</code> 같은 미디어 쿼리가 낫다. JS 값이
          필요한 경우(다른 컴포넌트를 렌더, 데이터를 다르게 요청)에만 구독한다.
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/use-sync-external-store" className="underline underline-offset-4">
          ← 이전: useSyncExternalStore 개요
        </Link>
        <Link href="/topics/use-sync-external-store/tearing" className="underline underline-offset-4">
          다음: 동시성 렌더와 tearing →
        </Link>
      </PostFooter>
    </article>
  );
}
