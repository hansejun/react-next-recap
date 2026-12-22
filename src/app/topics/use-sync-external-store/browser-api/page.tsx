import Link from "next/link";
import {
  Callout,
  CodeBlock,
  MeasureNote,
  OutcomeTable,
  PostFooter,
  PostHeader,
  Section,
  SubSection,
} from "@/components/post";
import { Term } from "@/components/term";
import { METRIC } from "./_components/metrics";
import { RealMediaDemo } from "./_components/real-media-demo";
import { ScenarioDemo } from "./_components/scenario-demo";
import { SubscribeDiagram } from "./_components/subscribe-diagram";

export default function BrowserApiPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="useSyncExternalStore · 10.2"
        title="브라우저 API 구독: useEffect + useState 대신"
        summary="matchMedia, navigator.onLine처럼 React 밖에서 값이 바뀌는 브라우저 API를 useState와 useEffect로 구독하면 두 가지 문제가 생깁니다. 틀린 값이 먼저 그려지거나, 렌더와 구독 사이의 변경을 놓칩니다. useSyncExternalStore는 구독 직후 값을 다시 확인해 이 문제를 막고, 같은 API를 쓰는 컴포넌트가 리스너 하나를 공유하게 해 줍니다."
      />

      <Section title="언제 쓰나">
        <p>
          React가 모르는 곳에서 값이 바뀌고, 바뀔 때 알려 주는 이벤트가 있는 값이라면 모두 대상입니다. 브라우저가 가진
          상태를 화면에 반영하는 거의 모든 경우가 여기에 속합니다.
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
          이 훅을 직접 쓰는 일은 드물어도, 이미 간접적으로 쓰고 있을 가능성이 높습니다. react-redux, Zustand, TanStack
          Query 같은 상태 라이브러리가 내부에서 이 훅으로 스토어를 구독하기 때문입니다(10.4에서 직접 만듭니다). 기본 시그니처와 동작 원리는{" "}
          <Link href="/topics/use-sync-external-store" className="underline underline-offset-4">
            개요 글
          </Link>
          에서 설명합니다.
        </p>
      </Section>

      <Section label="문제" title="첫 화면이 틀리거나, 구독 전에 일어난 변경을 놓친다">
        <p>
          <code>useState</code>에 초기값을 두고 <code>useEffect</code>에서 이벤트를 구독하는 방식이 가장 흔합니다.
          이 방식에는 두 가지 변형이 있습니다.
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
          변형 1은 첫 렌더에 &quot;모바일&quot;이라고 가정한 값으로 화면을 그립니다. 실제 값은 effect가 실행된 뒤에야
          반영됩니다. 그래서 데스크톱 사용자에게는 모바일 레이아웃이 먼저 커밋되고, 렌더가 한 번 더 일어납니다.
        </p>
        <p>
          변형 2는 첫 화면은 맞습니다. 하지만 값을 읽은 렌더와 구독을 시작하는 effect 사이에 값이 바뀌면, 이벤트도 받지 못하고 다시 읽지도
          않습니다. 그러면 화면은 틀린 채로 다음 변경이 올 때까지 유지됩니다.
        </p>
        <p>아래 도식은 세 방식이 값을 읽는 시점을 나란히 보여 줍니다. 노란색과 빨간색 부분이 문제가 생기는 지점입니다.</p>
        <SubscribeDiagram />
        <p>
          아래 시뮬레이터는 같은 값을 읽는 컴포넌트 {5}개를 세 방식으로 마운트합니다. 값이 바뀌는 시점을
          정확히 제어하려고 브라우저 API는 직접 만든 가짜 객체를 씁니다. &quot;마운트&quot;는 실제 값이 데스크톱인 상태로 마운트합니다.
          &quot;마운트 직후 변경&quot;은 모바일로 렌더한 커밋의 layout 단계에서 값이 데스크톱으로 바뀝니다. 이때는 컴포넌트의
          effect가 아직 실행되기 전입니다. 두 버튼을 눌러 세 카드를 비교하세요. 카드마다 화면이 맞는지 글로 알려 줍니다.
        </p>
        <ScenarioDemo />
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>
              <Term description={METRIC.wrongCommits.description}>잘못된 값이 커밋된 횟수</Term>
            </strong>
            : &quot;마운트&quot;에서 첫 번째 방식만 0이 아닙니다. 컴포넌트마다 모바일 레이아웃이 한 번 커밋됐습니다.
          </li>
          <li>
            <strong>
              <Term description={METRIC.missed.description}>놓친 변경 수</Term>
            </strong>
            : &quot;마운트 직후 변경&quot;에서 두 번째 방식만 0이 아닙니다. 실제 값은 데스크톱인데 화면은 모바일입니다.
            &quot;실제 값 뒤집기&quot;를 눌러야 다시 맞습니다.
          </li>
          <li>
            <strong>
              <Term description={METRIC.listeners.description}>리스너 수</Term>
            </strong>
            : 두 방식 모두 컴포넌트마다 리스너와 state를 하나씩 가지므로 5개입니다. 컴포넌트가 늘면 그만큼 늘어납니다.
          </li>
        </ul>
      </Section>

      <Section label="해결" title="useSyncExternalStore로 구독한다">
        <p>
          <code>useSyncExternalStore</code>는 값을 읽는 방법(<code>getSnapshot</code>)과 변경 알림을 받는
          방법(<code>subscribe</code>)을 따로 받습니다. React는 구독을 시작한 직후 <code>getSnapshot</code>을 다시
          호출해 렌더 때 읽은 값과 비교하고, 달라졌으면 다시 렌더합니다. 그래서 구독 전에 일어난 변경을 놓치지 않습니다. 첫
          렌더에서도 가정한 값이 아니라 <code>getSnapshot</code>이 읽은 실제 값을 씁니다.
        </p>
        <SubSection title="온라인 상태: 가장 단순한 형태">
          <p>
            세 인자는 각각 구독, 현재 값, 서버 값입니다. <code>subscribe</code>는 컴포넌트 밖에 선언합니다. 안에 선언하면
            렌더마다 새 함수가 만들어져 React가 매번 구독을 해제하고 다시 구독합니다.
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

        <SubSection title="미디어 쿼리: 쓰는 쪽 코드부터">
          <p>컴포넌트가 쿼리를 넘기면 true나 false를 받습니다. 이 값으로 데스크톱과 모바일 레이아웃을 고릅니다.</p>
          <CodeBlock title="사용 예">{`
function Layout() {
  const isDesktop = useMediaQuery("(min-width: 768px)");
  return isDesktop ? <DesktopLayout /> : <MobileLayout />;
}
`}</CodeBlock>
          <p>미디어 쿼리에는 앞의 온라인 상태 코드를 그대로 쓰기 어려운 점이 두 가지 있습니다.</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              쿼리마다 <code>matchMedia</code> 객체가 따로 있어서, 구독 함수 하나를 컴포넌트 밖에 선언해 모두가 함께 쓸 수 없습니다.
            </li>
            <li>
              앞의 코드는 컴포넌트마다 리스너를 등록합니다. 반응형 레이아웃처럼 같은 쿼리를 여러 곳에서 쓰면 리스너도 그만큼
              늘어납니다.
            </li>
          </ul>
          <p>그래서 쿼리마다 스토어 하나를 두고 모든 컴포넌트가 공유하게 만듭니다.</p>
        </SubSection>

        <SubSection title="스토어: 리스너 하나를 여러 컴포넌트가 공유">
          <p>
            <code>MediaLike</code>는 <code>matchMedia</code>가 돌려주는 객체 중 쓰는 부분(<code>matches</code>와{" "}
            <code>addEventListener</code>, <code>removeEventListener</code>)만 적은 타입입니다. 아래 스토어는 첫 구독자가 생길 때만
            브라우저 API에 리스너를 등록하고, 마지막 구독자가 사라지면 해제합니다.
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
            <li><code>read</code>: 브라우저 객체를 처음 필요할 때 한 번만 만들어 돌려줍니다.</li>
            <li><code>notify</code>: 구독자 모두에게 변경을 알립니다. 브라우저에는 이 함수 하나만 등록합니다.</li>
            <li><code>subscribe</code>: 구독자를 추가하고, 구독 해제 함수를 돌려줍니다.</li>
            <li><code>getSnapshot</code>: 지금 쿼리와 일치하는지(<code>matches</code>)를 읽습니다.</li>
          </ul>
        </SubSection>

        <SubSection title="훅: 쿼리에 맞는 스토어를 찾아 연결">
          <p>
            <code>stores</code>는 쿼리 문자열마다 스토어를 하나씩 보관합니다. <code>getMediaStore</code>는 스토어가 없으면 만들고
            있으면 그대로 돌려줍니다. 그래서 같은 쿼리를 쓰는 컴포넌트는 같은 스토어를 공유합니다. <code>useMediaQuery</code>의
            세 번째 인자가 서버 값입니다. 서버에는 <code>window</code>가 없으므로 <code>serverValue</code>를 그대로 씁니다.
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
          <p>창 너비가 768px을 넘으면 다음 순서로 화면이 바뀝니다.</p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>브라우저가 <code>change</code> 이벤트를 보냅니다.</li>
            <li><code>notify</code>가 모든 구독자(React)에게 알립니다.</li>
            <li>React가 <code>getSnapshot</code>으로 새 값을 읽어 이전 값과 비교합니다.</li>
            <li>달라졌으면 그 컴포넌트만 다시 렌더합니다.</li>
          </ol>
        </SubSection>

        <SubSection title="실제 브라우저에서 확인">
          <p>
            앞의 시뮬레이터에서 세 번째 열이 바로 이 방식입니다. &quot;마운트&quot;에서는 잘못 커밋된 값이 없습니다.
            &quot;마운트 직후 변경&quot;에서는 구독 직후 값을 다시 읽어 변경을 알아내고, 한 번 더 렌더해
            화면을 맞춥니다. 리스너는 컴포넌트 수와 상관없이 1개입니다.
          </p>

          <p>
            이번에는 가짜 객체가 아니라 실제 <code>matchMedia</code>를 씁니다. 왼쪽 방식은{" "}
            <code>useState(false)</code>와 effect를 쓰고, 오른쪽은 앞에서 만든 <code>useMediaQuery</code>를 씁니다. 표시된 값은 커밋된
            값의 순서입니다. 처음 로딩에서는 두 방식 모두 서버 HTML과 같은 값으로 시작합니다. 하이드레이션은 서버가
            그린 값과 맞아야 하기 때문입니다. 아래 버튼으로 <strong>클라이언트에서 다시 마운트</strong>하면 서버
            렌더가 없으므로 두 방식의 차이가 드러납니다.
          </p>
          <RealMediaDemo />
          <Callout title="서버 렌더가 있으면 첫 값은 getServerSnapshot이 정한다">
            <code>getServerSnapshot</code>은 서버에서 어떤 값을 가정할지 정하는 인자입니다. 서버 HTML을 유지하는
            하이드레이션 중에는 <code>getSnapshot</code>이 아니라 이 값으로 먼저 렌더하고, 클라이언트 값이 다르면
            그 뒤에 다시 렌더합니다. 따라서 서버 렌더되는 화면에서는 &quot;첫 화면이 실제 값&quot;이라는 이점이 없습니다.
            이 이점은 클라이언트에서만 마운트되는 컴포넌트에서 얻습니다. 서버와 클라이언트 값이 다를 때 일어나는 일은{" "}
            <Link href="/topics/hydration/browser-only" className="underline underline-offset-4">
              09.2 브라우저 전용 값
            </Link>
            에서 다룹니다.
          </Callout>
        </SubSection>
      </Section>

      <Section label="성과" title="useSyncExternalStore만 첫 화면과 마운트 직후 변경을 모두 맞췄다">
        <p>
          같은 값을 읽는 컴포넌트 5개를 세 방식으로 마운트하는 시나리오를 두 가지 실행했습니다. 400ms 뒤 화면의 값이 실제
          값과 같은지 확인했습니다.
        </p>
        <OutcomeTable
          columns={["useState(false) + effect", "useState(읽기) + effect", "useSyncExternalStore"]}
          rows={[
            {
              action: "실제 값이 데스크톱인 상태로 마운트함",
              results: [
                "5개 모두 모바일 레이아웃을 먼저 커밋한 뒤 데스크톱으로 바꿨습니다",
                "첫 화면이 맞았습니다",
                "첫 화면이 맞았습니다",
              ],
            },
            {
              action: "마운트 직후 값이 모바일에서 데스크톱으로 바뀜",
              results: [
                "변경을 받아 화면이 맞았습니다",
                "변경을 놓쳐 5개 모두 모바일인 채로 남았습니다",
                "변경을 받아 화면이 맞았습니다",
              ],
            },
          ]}
        />
        <MeasureNote />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>렌더가 한 번 더 일어날 수 있습니다.</strong> 마운트 직후 값이 바뀌면 구독 직후 재확인이
              다시 렌더를 일으킵니다. 변경을 놓치지 않는 대신 이 렌더를 한 번 더 합니다. 값이 바뀌지 않는 일반 마운트에서는
              추가 렌더가 없습니다.
            </li>
            <li>
              <strong>서버 렌더에서는 첫 값이 서버 값입니다.</strong> 데스크톱 사용자의 하이드레이션 첫 커밋은
              여전히 <code>getServerSnapshot</code>이 돌려준 가정 값입니다. 레이아웃 깜빡임을 없애려면 CSS 미디어
              쿼리를 쓰거나, 서버에서 알 수 있는 값(쿠키, Client Hints)을 써야 합니다.
            </li>
            <li>
              <strong>리스너 1개는 스토어를 공유할 때만 가능합니다.</strong> 위 훅이 쿼리별로 스토어를 캐시했기
              때문입니다. 컴포넌트마다 <code>useSyncExternalStore</code>에 서로 다른 subscribe를 넘기면
              리스너는 여전히 컴포넌트 수만큼 생깁니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <Section title="주의할 점">
        <Callout title="getSnapshot은 값이 같으면 같은 값을 돌려줘야 합니다">
          창 크기를 <code>{"{ width, height }"}</code> 객체로 돌려주면 호출할 때마다 새 객체가 만들어집니다. 그러면 React는 &quot;값이
          바뀌었다&quot;고 보고 렌더를 반복합니다. 원시값을 돌려주거나, 스토어가 값이 바뀔 때만 새 객체를 만들고
          그 참조를 돌려줘야 합니다. 자세한 내용은{" "}
          <Link href="/topics/use-sync-external-store/snapshot-pitfalls" className="underline underline-offset-4">
            10.6 getSnapshot과 subscribe의 함정
          </Link>
          에서 설명합니다.
        </Callout>
        <Callout title="자주 일어나는 이벤트는 파생값만 스냅샷으로 두세요">
          <code>resize</code>는 창을 드래그하는 동안 초당 수십 번 일어납니다. 픽셀 너비를 스냅샷으로 삼으면 그때마다 구독
          컴포넌트가 렌더됩니다. 필요한 것이 &quot;768px 이상인가&quot;라면 <code>matchMedia</code>를 쓰세요. 아니면
          스냅샷을 브레이크포인트(<code>&quot;sm&quot; | &quot;md&quot; | &quot;lg&quot;</code>) 문자열로 계산해, 구간이
          바뀔 때만 렌더되게 합니다. 이벤트 자체를 줄여야 한다면 구독 쪽(<code>notify</code> 호출)에서 쓰로틀(throttle)하세요.
        </Callout>
        <Callout title="CSS로 해결되는 일은 CSS로 처리하세요">
          모바일과 데스크톱에 따라 스타일만 바뀐다면 Tailwind의 <code>md:</code> 같은 CSS 미디어 쿼리가 낫습니다. JS 값이
          필요한 경우(다른 컴포넌트를 렌더하거나 데이터를 다르게 요청할 때)에만 구독하세요.
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/use-sync-external-store/workflow" className="underline underline-offset-4">
          ← 이전: 구현과 업데이트 흐름
        </Link>
        <Link href="/topics/use-sync-external-store/tearing" className="underline underline-offset-4">
          다음: 동시성 렌더와 tearing →
        </Link>
      </PostFooter>
    </article>
  );
}
