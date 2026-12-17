import Link from "next/link";
import {
  Callout,
  CodeBlock,
  MetricTable,
  PostFooter,
  PostHeader,
  Section,
  type Metric,
  SubSection,
} from "@/components/post";
import { Term } from "@/components/term";
import { ContextDashboard } from "./_components/context-dashboard";
import { CHANGE, MEASURED, METRIC } from "./_components/metrics";
import { StoreDashboard } from "./_components/store-dashboard";
import { StoreDiagram } from "./_components/store-diagram";

const KEYS = ["widgetsPerChange", "totalRenders", "externalSetup"] as const;
const metrics: Metric[] = KEYS.map((k) => ({
  ...METRIC[k],
  before: MEASURED.context[k],
  after: MEASURED.store[k],
  change: CHANGE[k],
}));

const link = "underline underline-offset-4";

export default function GlobalStorePage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="useSyncExternalStore · 10.3"
        title="직접 만드는 전역 스토어: Context 대신 구독과 selector"
        summary="큰 객체를 Context로 내려 주면 필드 하나만 바뀌어도 그 Context를 쓰는 모든 컴포넌트가 다시 렌더된다. 리스너 Set과 useSyncExternalStore로 30줄짜리 스토어를 만들면 selector가 고른 값이 바뀐 컴포넌트만 렌더되고, React 밖에서도 상태를 바꿀 수 있다."
      />

      <Section title="언제 쓰나">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            여러 화면 영역이 함께 읽는 클라이언트 상태. 장바구니, 편집기 문서, 알림 목록, 검색 필터처럼 서로 멀리
            떨어진 컴포넌트가 같은 값을 본다.
          </li>
          <li>
            React 트리 밖에서도 읽고 써야 하는 상태. 웹소켓 핸들러, 타이머, 비React 코드가 컴포넌트를 거치지 않고
            상태를 바꾼다.
          </li>
          <li>
            값의 일부만 읽는 컴포넌트가 많아서, 관계없는 변경에는 렌더되지 않아야 하는 경우.
          </li>
        </ul>
        <p>
          실제 라이브러리도 같은 구조다. Zustand의 <code>create</code>가 만든 훅은 내부에서{" "}
          <code>useSyncExternalStore</code>를 쓰고, react-redux v8 이상의 <code>useSelector</code>도 마찬가지로
          스토어 구독에 이 훅을 쓴다. 이 글은 그 핵심만 남긴 버전을 직접 만들어 본다. 훅의 시그니처와 동작 원리는{" "}
          <Link href="/topics/use-sync-external-store" className={link}>
            개요 글
          </Link>
          을 참고한다.
        </p>
      </Section>

      <Section label="문제" title="하나만 바꿨는데 위젯 4개가 모두 렌더된다">
        <p>
          대시보드에 카운터, 사용자 이름, 테마, 알림 위젯이 있다. 상태는 객체 하나로 모아 Context로 내려 준다. 아래에서
          카운터의 +1만 눌러 보자. 이름·테마·알림은 값이 그대로인데도 렌더 횟수가 같이 올라간다.
        </p>
        <ContextDashboard />
        <CodeBlock title="use-sync-external-store/global-store/_components/context-dashboard.tsx" highlightLines={[4]}>{`
function DashboardProvider({ children }) {
  const [state, setState] = useState(INITIAL_STATE);
  // state가 바뀔 때마다 value는 새 객체가 된다
  return <DashboardContext value={{ state, update }}>{children}</DashboardContext>;
}

function NameWidget() {
  // name만 읽어도 Context 전체를 구독한다
  const { state, update } = useDashboard();
  // ...
}
`}</CodeBlock>
        <p>
          Context는 <code>value</code>가 바뀌었는지만 본다. 컴포넌트가 객체의 어느 필드를 읽는지는 알 수 없으므로,{" "}
          <code>useContext</code>를 부른 컴포넌트는 전부 렌더 대상이 된다.
        </p>
        <p>
          두 번째 어색함은 React 밖에서 상태를 바꿀 때다. 위의 &quot;1초마다 수신 시작&quot;은 타이머가 메시지를
          받는 상황을 흉내 낸다. setter는 Provider 안의 <code>useState</code>가 가지고 있으므로, 모듈 변수에 빼내는
          연결 코드가 필요하다.
        </p>
        <CodeBlock title="use-sync-external-store/global-store/_components/context-dashboard.tsx" highlightLines={[2, 7]}>{`
// React 밖 코드가 쓸 수 있도록 setter를 모듈 변수로 빼낸다
const bridge: { update: Update | null } = { update: null };

function DashboardProvider({ children }) {
  // ...
  useEffect(() => {
    bridge.update = update;
    return () => {
      bridge.update = null;
    };
  }, [update]);
}

function receiveFromOutside() {
  // Provider가 마운트되기 전에 호출되면 조용히 무시된다
  bridge.update?.(ACTIONS.receiveNotice);
}
`}</CodeBlock>
      </Section>

      <Section label="해결" title="상태를 React 밖에 두고, 읽는 값만 구독한다">
        <p>
          상태를 Provider의 <code>useState</code>가 아니라 모듈 최상위의 평범한 객체에 둔다. 스토어는 상태, 상태를
          읽는 <code>getState</code>, 바꾸는 <code>setState</code>, 변경을 알리는{" "}
          <code>subscribe</code> 세 가지만 가진다. 리스너는 <code>Set</code>에 모은다.
        </p>
        <CodeBlock title="use-sync-external-store/global-store/_components/store.ts" highlightLines={[10, 11]}>{`
export function createStore<T extends object>(initialState: T): Store<T> {
  let state = initialState;
  const listeners = new Set<() => void>();

  return {
    getState: () => state,
    setState(update) {
      const patch = typeof update === "function" ? update(state) : update;
      // 항상 새 객체를 만든다. 참조가 바뀌어야 Object.is로 변경을 감지한다.
      state = { ...state, ...patch };
      listeners.forEach((listener) => listener());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
`}</CodeBlock>
        <p>
          React와 연결하는 쪽은 훅 하나다. <code>getSnapshot</code>을 <code>selector(store.getState())</code>로 만드는
          것이 핵심이다. React는 리스너가 호출될 때마다 이 함수를 다시 불러 이전 결과와{" "}
          <code>Object.is</code>로 비교하고, 달라졌을 때만 그 컴포넌트를 다시 렌더한다.{" "}
          <Term description="서버 렌더링과 하이드레이션 중에 쓰는 스냅샷. 세 번째 인자로 넘기며, 클라이언트 컴포넌트도 서버에서 프리렌더되므로 필요하다.">
            getServerSnapshot
          </Term>
          에도 같은 함수를 넘긴다. 초기 상태가 서버와 클라이언트에서 같기 때문이다.
        </p>
        <CodeBlock title="use-sync-external-store/global-store/_components/store.ts" highlightLines={[2]}>{`
export function useStore<T extends object, S>(store: Store<T>, selector: (state: T) => S): S {
  const getSnapshot = () => selector(store.getState());
  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}
`}</CodeBlock>
        <StoreDiagram />
        <p>
          위젯은 자기가 쓰는 필드만 고른다. 알림 위젯은 배열 전체가 아니라 길이만 고른다. 스토어는 모듈 객체이므로 버튼
          핸들러도, 웹소켓 핸들러도 같은 <code>dashboardStore.setState</code>를 호출한다.
        </p>
        <CodeBlock title="use-sync-external-store/global-store/_components/store-dashboard.tsx" highlightLines={[5, 11]}>{`
const dashboardStore = createStore(INITIAL_STATE);

function NameWidget() {
  // userName이 바뀔 때만 이 컴포넌트가 렌더된다
  const userName = useStore(dashboardStore, (s) => s.userName);
  // ...
}

// React 밖 코드: 연결 코드 없이 스토어를 바로 호출한다
function receiveFromOutside() {
  dashboardStore.setState(ACTIONS.receiveNotice);
}
`}</CodeBlock>
        <StoreDashboard />
        <p>
          카운터 +1을 눌러도 이름·테마·알림 위젯의 렌더 횟수는 그대로다. 수신 시작을 눌러도 알림 위젯만 렌더된다.
        </p>

        <SubSection title="selector가 새 객체를 돌려주면">
          <p>
            selector의 결과가 매번 새 객체나 배열이면 <code>getSnapshot</code>을 부를 때마다 다른 값이 나온다. React는
            스냅샷이 렌더 중에도, 직후에도 같아야 한다고 가정하므로 개발 모드에서 &quot;The result of getSnapshot
            should be cached to avoid an infinite loop&quot;라고 경고하고, 계속 &quot;바뀌었다&quot;고 판단해 무한
            렌더에 빠진다.
          </p>
          <CodeBlock title="use-sync-external-store/global-store/_components/store-dashboard.tsx">{`
// 호출할 때마다 새 객체 → 항상 "바뀐 것"으로 보인다
const { count, userName } = useStore(dashboardStore, (s) => ({ count: s.count, userName: s.userName })); // [!code --]

// 원시값을 따로 고른다
const count = useStore(dashboardStore, (s) => s.count); // [!code ++]
const userName = useStore(dashboardStore, (s) => s.userName); // [!code ++]
`}</CodeBlock>
          <p>
            여러 값을 객체로 묶어서 받고 싶다면 결과를 캐시하고 얕은 비교로 &quot;같은 내용이면 이전 참조를 돌려주는&quot;
            방법이 있다. React 팀이 배포하는 <code>use-sync-external-store/with-selector</code>의{" "}
            <code>useSyncExternalStoreWithSelector</code>가 <code>isEqual</code> 인자로 이 방식을 제공한다. 아래는 그
            개념만 옮긴 예시다.
          </p>
          <CodeBlock title="use-sync-external-store/global-store/_components/store.ts (개념 예시)" highlightLines={[7]}>{`
function useStoreShallow<T extends object, S>(store: Store<T>, selector: (state: T) => S): S {
  const getSnapshot = useMemo(() => {
    let prev: { value: S } | null = null;
    return () => {
      const next = selector(store.getState());
      // 내용이 같으면 이전 참조를 그대로 돌려준다
      if (prev && shallowEqual(prev.value, next)) return prev.value;
      prev = { value: next };
      return next;
    };
  }, [store, selector]);
  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}
`}</CodeBlock>
          <p>
            이 함정은{" "}
            <Link href="/topics/use-sync-external-store/snapshot-pitfalls" className={link}>
              10.5 getSnapshot·subscribe 함정
            </Link>
            에서 더 자세히 다룬다.
          </p>
        </SubSection>

        <SubSection title="방식 비교">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <thead className="border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700">
                <tr>
                  <th className="py-2 pr-4 font-medium">방식</th>
                  <th className="py-2 pr-4 font-medium">렌더 범위</th>
                  <th className="py-2 pr-4 font-medium">React 밖 접근</th>
                  <th className="py-2 pr-4 font-medium">SSR</th>
                  <th className="py-2 font-medium">코드량</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 align-top dark:divide-neutral-800">
                <tr>
                  <td className="py-3 pr-4 font-medium text-foreground">Context 하나</td>
                  <td className="py-3 pr-4">value가 바뀌면 소비자 전체</td>
                  <td className="py-3 pr-4">setter를 밖으로 빼내는 연결 코드가 필요</td>
                  <td className="py-3 pr-4">Provider가 서버에서 그대로 렌더된다</td>
                  <td className="py-3">가장 적다</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-foreground">Context 분리</td>
                  <td className="py-3 pr-4">쪼갠 Context를 쓰는 컴포넌트만. 분리 단위가 곧 렌더 단위</td>
                  <td className="py-3 pr-4">Context마다 연결 코드가 필요</td>
                  <td className="py-3 pr-4">Provider가 서버에서 그대로 렌더된다</td>
                  <td className="py-3">Context·Provider가 늘어난다</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-foreground">직접 만든 스토어</td>
                  <td className="py-3 pr-4">selector 결과가 바뀐 컴포넌트만</td>
                  <td className="py-3 pr-4">getState·setState를 바로 호출</td>
                  <td className="py-3 pr-4">getServerSnapshot 필요. 모듈 상태는 서버 요청 사이에 공유된다</td>
                  <td className="py-3">약 30줄(주석·빈 줄 제외)</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-foreground">Zustand 등 라이브러리</td>
                  <td className="py-3 pr-4">selector 결과가 바뀐 컴포넌트만</td>
                  <td className="py-3 pr-4">스토어 객체에서 바로 호출</td>
                  <td className="py-3 pr-4">서버 스냅샷 처리는 라이브러리마다 다르다. 요청별 스토어는 직접 구성</td>
                  <td className="py-3">의존성 추가. devtools·미들웨어·shallow 비교 제공</td>
                </tr>
              </tbody>
            </table>
          </div>
        </SubSection>
      </Section>

      <Section label="성과" title="렌더가 상태를 읽는 위젯으로 좁혀졌다">
        <p>
          같은 대시보드에서 카운터 +1 10번, 이름 변경·테마 전환·외부 메시지 수신 각 1번(총 13번 조작)을 했을 때의
          렌더 횟수다. Context 버전은 어떤 조작이든 4개 위젯이 전부 렌더되고, 스토어 버전은 바뀐 필드를 읽는 위젯 1개만
          렌더된다.
        </p>
        <MetricTable metrics={metrics} beforeLabel="Context" afterLabel="스토어" />
        <p className="text-xs text-neutral-500">
          측정 환경: 프로덕션 빌드(<code>pnpm build &amp;&amp; next start</code>), Playwright(Chromium), 조작마다 350ms
          대기, 새 context 5회 반복의 중앙값. 렌더 횟수는 위젯의 effect에서 센 커밋된 렌더 수다. 연결 코드 줄 수는
          예제 코드에서 센 값이다(bridge 선언 1줄 + effect 7줄).
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              위젯이 읽는 필드가 바뀌면 렌더는 똑같이 일어난다. 줄어든 것은 관계없는 변경에 대한 렌더뿐이다. 위젯
              렌더 자체가 가벼우면 체감 차이는 거의 없다.
            </li>
            <li>
              스토어가 있어도 selector가 상태 전체나 큰 조각을 고르면 Context와 다르지 않다. 구독 범위는 selector가
              정한다.
            </li>
            <li>
              Context 분리로도 같은 목표를 이룰 수 있다. 상태가 적고 React 밖 접근이 필요 없다면 분리가 더 단순하다.
            </li>
          </ul>
        </Callout>
      </Section>

      <Section title="주의할 점">
        <Callout title="상태는 불변으로 바꾼다">
          <code>setState</code>가 기존 객체를 직접 고치면 <code>Object.is</code> 비교에서 &quot;같다&quot;고
          나와 구독 컴포넌트가 갱신되지 않는다. 예제의 <code>{"{ ...state, ...patch }"}</code>처럼 바뀐 경로의
          참조를 항상 새로 만든다. 알림 목록도 <code>push</code>가 아니라 <code>[...notices, item]</code>으로
          추가한다.
        </Callout>
        <Callout title="서버에서 모듈 스토어는 요청 사이에 공유된다">
          모듈 최상위의 스토어는 서버 프로세스에서 한 번만 만들어져 모든 요청이 같은 객체를 본다. 서버 렌더 중에
          스토어를 바꾸면 다른 사용자의 응답에 섞일 수 있다. 서버에서는 초기 상태를 읽기만 하고, 사용자별 초기 값이
          필요하면 요청마다 스토어를 만들어 Context로 내려 주는 방식을 쓴다. 서버와 클라이언트의 스냅샷이 다르면
          하이드레이션 불일치가 생기는 점은{" "}
          <Link href="/topics/hydration/browser-only" className={link}>
            09.2 브라우저 전용 값
          </Link>
          에서 다룬다.
        </Callout>
        <Callout title="selector는 싸야 한다">
          리스너가 호출되면 구독한 모든 컴포넌트의 selector가 실행된다. 목록을 <code>filter</code>·
          <code>map</code>하는 selector는 매번 새 배열이라 위의 함정에 걸리고, 비용도 구독 수만큼 곱해진다. 파생
          값은 스토어에 저장하거나 메모이즈한다. 동시성 렌더링 중 값이 어긋나는 문제와 이 훅이 필요한 이유는{" "}
          <Link href="/topics/use-sync-external-store/tearing" className={link}>
            10.2 tearing
          </Link>
          에서 볼 수 있다.
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/use-sync-external-store/tearing" className={link}>
          ← 이전: 동시성 렌더와 tearing
        </Link>
        <Link href="/topics/use-sync-external-store/storage-sync" className={link}>
          다음: localStorage 탭 간 동기화와 SSR →
        </Link>
      </PostFooter>
    </article>
  );
}
