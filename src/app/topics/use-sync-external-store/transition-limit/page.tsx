import Link from "next/link";
import { Callout, CodeBlock, MeasureNote, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { InputDemo } from "./_components/input-demo";
import { METRIC } from "./_components/metrics";
import { SuspenseDemo } from "./_components/suspense-demo";

const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

// 상태 종류별로 어디에 둘지 정리한 표
const WHERE: { kind: string; examples: string; where: string }[] = [
  {
    kind: "React가 소유할 수 있는 상태",
    examples: "검색어, 정렬, 열린 모달, 폼 입력",
    where: "useState, useReducer를 씁니다. 우선순위가 필요하면 startTransition이나 useDeferredValue를 함께 씁니다",
  },
  {
    kind: "트랜지션·Suspense와 엮이는 상태",
    examples: "선택된 탭, 필터, 페이지 번호(바뀌면 데이터를 새로 읽는 값)",
    where: "React state나 URL(searchParams)에 두고 useTransition을 씁니다. 이미 스토어에 있다면 useDeferredValue로 지연된 값을 만듭니다",
  },
  {
    kind: "React 밖에서 바뀌는 값",
    examples: "navigator.onLine, matchMedia, localStorage, WebSocket 연결 상태, 서드파티 스토어",
    where: "useSyncExternalStore를 씁니다. 값이 바뀌어도 화면을 늦출 이유가 없는 작은 값일 때 가장 잘 맞습니다",
  },
];

export default function TransitionLimitPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="useSyncExternalStore · 10.7"
        title="트랜지션과 함께 쓸 때의 한계"
        summary={
          <>
            외부 스토어 업데이트는 항상 긴급 업데이트입니다. <code>startTransition</code>으로 감싸도 스토어를 읽는 컴포넌트는
            동기 렌더됩니다. 그래서 무거운 목록 때문에 입력이 끊기고, 이미 보이던 내용이 fallback으로 바뀝니다. 우선순위가 필요한
            상태는 React state에 두세요. 스토어를 꼭 써야 한다면 읽은 값을 <code>useDeferredValue</code>로 늦춰서 씁니다.
          </>
        }
      />

      <Section title="언제 쓰나">
        <p>
          이미 <code>useSyncExternalStore</code>로 읽는 상태에 트랜지션을 적용하려는 때에 해당하는 글입니다.
          다음 상황에서 이 한계를 만납니다.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>검색어나 필터를 Zustand, Redux 같은 전역 스토어에 두고, 무거운 결과 목록이 그 값을 구독합니다.</li>
          <li>선택된 탭이나 카테고리 id가 스토어에 있고, 그 값으로 데이터를 읽는 컴포넌트가 Suspense 안에서 suspend합니다.</li>
          <li>
            기존 앱에서 <code>useState</code>를 전역 스토어로 옮겼더니, 잘 동작하던 <code>startTransition</code>이 갑자기
            효과가 없습니다.
          </li>
        </ul>
        <p>
          Zustand, react-redux 같은 라이브러리는 내부에서 <code>useSyncExternalStore</code>로 스토어를
          구독합니다. 그래서 아래 한계는 이런 라이브러리를 쓸 때도 그대로 적용됩니다. 스토어를 직접 만드는 방법은{" "}
          <Link href="/topics/use-sync-external-store/global-store" className="underline underline-offset-4">
            10.4
          </Link>
          , 동시성 렌더에서 스토어를 쓰는 이유는{" "}
          <Link href="/topics/use-sync-external-store/tearing" className="underline underline-offset-4">
            10.3
          </Link>
          를 참고하세요.
        </p>
      </Section>

      <Section label="문제" title="트랜지션으로 감싸도 입력이 끊긴다">
        <p>
          트랜지션으로 감싸도 외부 스토어를 구독한 느린 목록 때문에 입력란이 끊깁니다. 데모에서는 검색어를 외부 스토어에 두고, 느린 결과 목록(150행)이 그 값을 구독합니다. 입력할 때 스토어 업데이트를{" "}
          <code>startTransition</code>으로 감쌌습니다. React state였다면 입력은 즉시 반응하고 목록만 늦게 따라옵니다. 아래
          데모에서 빠르게 타이핑하세요. 입력란이 끊기며 글자가 늦게 나타납니다. 지표 패널의 {METRIC.inputDelay.name}과{" "}
          {METRIC.longTask.name}을 확인하세요.
        </p>
        <InputDemo variant="storeTransition" />
        <p>아래는 이 데모의 코드입니다. 입력창은 <code>draft</code> state로 그리고, 스토어 업데이트만 <code>startTransition</code>으로 감쌉니다.</p>
        <CodeBlock title="use-sync-external-store/transition-limit/_components/input-demo.tsx">{`
function StoreTransitionSearch() {
  const [draft, setDraft] = useState("");
  return (
    <>
      <SearchInput
        value={draft}
        onChange={(next) => {
          setDraft(next);
          // 트랜지션으로 감싼 스토어 업데이트
          startTransition(() => store.set(next)); // [!code highlight]
        }}
      />
      <StoreResults />
    </>
  );
}

function StoreResults() {
  // 스토어가 바뀌면 이 컴포넌트가 다시 렌더된다
  const query = useSyncExternalStore(store.subscribe, store.get, store.get); // [!code highlight]
  return <Results query={query} />; // 느린 목록
}
`}</CodeBlock>
        <p>
          <code>startTransition</code>은 콜백 안에서 일어난 <strong>React state 업데이트</strong>에 낮은 우선순위를
          표시합니다. 그런데 <code>store.set</code>은 React state가 아닙니다. 값을 바꾸고 구독자를 호출할 뿐이고, 호출받은
          쪽(<code>useSyncExternalStore</code>가 등록한 콜백)이 직접 렌더를 예약합니다. React 소스에서 이 콜백은{" "}
          <code>forceStoreRerender</code>를 부르고, 이 함수는 항상 <code>SyncLane</code>(가장 긴급한 레인)으로 렌더를
          예약합니다. React는 트랜지션 안에서 불렸는지 확인하지 않습니다.
        </p>
        <p>아래는 React 소스에서 이 부분을 발췌한 코드입니다. 호출 위치와 상관없이 항상 <code>SyncLane</code>(2)으로 예약하는 줄을 보세요.</p>
        <CodeBlock title="react-dom-client.development.js (발췌)">{`
function subscribeToStore(fiber, inst, subscribe) {
  return subscribe(function () {
    // 스냅샷이 바뀌었으면 곧바로 동기 렌더를 예약한다
    checkIfSnapshotChanged(inst) && forceStoreRerender(fiber); // [!code highlight]
  });
}

function forceStoreRerender(fiber) {
  // 2 = SyncLane. 호출 위치가 트랜지션 안이어도 같다
  scheduleUpdateOnFiber(root, fiber, 2); // [!code highlight]
}
`}</CodeBlock>
        <p>
          그래서 한 글자를 입력하면 입력 상태 업데이트와 스토어 업데이트가 같은 긴급 렌더에 합쳐지고, 150행이 전부 그
          렌더 안에서 다시 그려집니다. 입력란은 이 렌더가 끝날 때까지 이전 글자로 멈춰 있습니다.
        </p>

        <SubSection title="Suspense에서도 같은 문제가 생긴다">
          <p>
            Suspense에서도 같은 일이 일어납니다. 데모에서는 선택된 탭을 스토어에 두고, 패널이 <code>use(fetchTab(tab))</code>로 읽습니다.
            탭을 바꾸는 코드를 <code>startTransition</code>으로 감쌌지만,{" "}
            <Link href="/topics/suspense/transition" className="underline underline-offset-4">
              06.4
            </Link>
            에서 본 &quot;이전 화면 유지&quot;가 일어나지 않습니다. &quot;도구&quot; 탭을 누르세요.
          </p>
          <SuspenseDemo variant="storeTransition" />
          <p>
            긴급 렌더에서 suspend한 컴포넌트는 이미 화면에 있던 경계라도 내용을 숨기고 fallback을 보여 줍니다. 트랜지션이었다면
            이전 화면이 그대로 남아 있었을 것입니다.
          </p>
        </SubSection>
      </Section>

      <Section label="해결" title="우선순위가 필요한 상태는 React state에 둔다">
        <p>
          원인은 &quot;스토어 업데이트는 항상 SyncLane&quot;이라는 점입니다. 그래서 방법은 두 가지입니다. 상태를 React state로 옮기거나, 스토어를
          유지하되 읽은 값을 늦춰서 씁니다.
        </p>

        <SubSection title="1. 상태를 React state로 옮긴다">
          <p>
            검색어, 탭, 필터처럼 화면의 우선순위를 다뤄야 하는 UI 상태는 <code>useState</code>(또는 URL과{" "}
            <code>useTransition</code>)에 둡니다. 아래 코드는 같은 데모에서 스토어를 state로 바꾼 코드입니다.
          </p>
          <CodeBlock title="use-sync-external-store/transition-limit/_components/input-demo.tsx">{`
function StateTransitionSearch() {
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  return (
    <>
      <SearchInput
        value={draft}
        onChange={(next) => {
          setDraft(next);
          // React state라서 트랜지션 레인으로 처리된다
          startTransition(() => setQuery(next)); // [!code highlight]
        }}
      />
      <Results query={query} />
    </>
  );
}
`}</CodeBlock>
          <InputDemo variant="stateTransition" />
          <SuspenseDemo variant="stateTransition" />
          <p>
            입력은 긴급 렌더에서 즉시 커밋되고, 목록은 트랜지션 렌더에서 나중에 따라옵니다. 탭은 이전 화면을 유지한 채 새
            내용을 기다립니다.
          </p>
        </SubSection>

        <SubSection title="2. 스토어를 유지하고 읽은 값을 useDeferredValue로 늦춘다">
          <p>
            스토어를 꼭 써야 한다면(서드파티 라이브러리가 상태를 관리하는 경우 등) 스토어 값을 무거운 트리에 바로 내리지 않습니다.{" "}
            <code>useDeferredValue</code>가 돌려주는 지연된 값은 첫 렌더에서는 이전 값을 유지합니다. 새 값으로 다시 렌더하는 일은
            낮은 우선순위 렌더로 따로 예약합니다. 스토어를 읽는 컴포넌트의 렌더 자체는 여전히 동기이지만, 그 안에서 값이 바뀌지
            않은 무거운 자식은 <code>memo</code>가 건너뜁니다.
          </p>
          <CodeBlock title="use-sync-external-store/transition-limit/_components/input-demo.tsx">{`
function DeferredResults() {
  const query = useSyncExternalStore(store.subscribe, store.get, store.get);
  // 긴급 렌더에서는 이전 값, 이어서 낮은 우선순위로 새 값
  const deferredQuery = useDeferredValue(query); // [!code highlight]
  // Results는 memo라서 deferredQuery가 같으면 건너뛴다
  return <Results query={deferredQuery} />; // [!code highlight]
}
`}</CodeBlock>
          <InputDemo variant="storeDeferred" />
          <CodeBlock title="use-sync-external-store/transition-limit/_components/suspense-demo.tsx">{`
function StoreDeferredTabs() {
  const tab = useSyncExternalStore(store.subscribe, store.get, store.get);
  const deferredTab = useDeferredValue(tab); // [!code highlight]
  return (
    <>
      <TabBar current={tab} onSelect={(next) => store.set(next)} />
      <Suspense fallback={<PanelFallback />}>
        <Panel tab={deferredTab} />
      </Suspense>
    </>
  );
}
`}</CodeBlock>
          <SuspenseDemo variant="storeDeferred" />
          <p>
            탭 강조는 스토어 값으로 즉시 바뀌고, 패널은 지연된 값을 읽으므로 새 데이터를 기다리는 동안 이전 내용이 남습니다.
            지연된 렌더가 suspend해도 트랜지션과 마찬가지로, 이미 보이는 경계를 fallback으로 바꾸지 않습니다.
            다만 이 방법은 스토어 업데이트를 트랜지션으로 만드는 것이 아닙니다. 스토어 값을 읽는 쪽에서 우선순위를
            나눌 뿐이며, 스토어를 구독한 컴포넌트는 여전히 동기 렌더됩니다.
          </p>
        </SubSection>

        <SubSection title="상태 종류별로 어디에 둘지">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="py-2 pr-4 font-medium">상태의 종류</th>
                  <th className="py-2 pr-4 font-medium">예</th>
                  <th className="py-2 font-medium">어디에 둘까</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {WHERE.map((row) => (
                  <tr key={row.kind}>
                    <td className="py-3 pr-4 align-top font-medium">{row.kind}</td>
                    <td className="py-3 pr-4 align-top">{row.examples}</td>
                    <td className="py-3 align-top">{row.where}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SubSection>
      </Section>

      <Section label="비교" title="React state나 useDeferredValue를 쓸 때만 입력이 즉시 반응한다">
        <p>
          세 구성에서 같은 조작을 했습니다. 첫째는 검색어를 스토어에 두고 <code>startTransition</code>으로 감싼 구성입니다. 둘째는 검색어를 React state로 옮긴 구성입니다. 셋째는 스토어를 두고 <code>useDeferredValue</code>만 더한 구성입니다. 결과 목록 150행을 CPU 4배 느리게
          한 상태로 그리면서 10글자를 입력했습니다. 그리고 탭 데이터를 700ms 늦게 주고 &quot;도구&quot; 탭을 한 번 눌렀습니다.
        </p>
        <OutcomeTable
          actionLabel="측정한 것"
          columns={["스토어 + startTransition", "state + startTransition", "스토어 + useDeferredValue"]}
          rows={[
            {
              action: <Term description={METRIC.inputDelay.description}>{METRIC.inputDelay.name}</Term>,
              results: [
                "156ms. 입력란이 이전 글자에서 멈춰 있습니다",
                "0.8ms. 바로 반영됩니다",
                "0.9ms. 바로 반영됩니다",
              ],
            },
            {
              action: <Term description={METRIC.listDelay.description}>{METRIC.listDelay.name}</Term>,
              results: ["156ms", "162ms", "162ms"],
            },
            {
              action: <Term description={METRIC.fallbacks.description}>{METRIC.fallbacks.name}</Term>,
              results: [
                "탭을 바꾸면 보이던 내용이 fallback으로 바뀝니다(1회)",
                "이전 화면이 유지됩니다(0회)",
                "이전 화면이 유지됩니다(0회)",
              ],
            },
          ]}
        />
        <MeasureNote />
        <p>
          상태를 React state로 옮길 수 있으면 옮기고, 스토어를 그대로 써야 하면 읽는 쪽에서{" "}
          <code>useDeferredValue</code>로 지연된 값을 만드세요.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>
                Long Task는 줄지 않았습니다(세 구성 모두 약 156ms).
              </strong>{" "}
              목록 렌더가 무거운 것은 같고, 입력이 그 뒤로 밀리지 않을 뿐입니다. 목록을 그리는 동안 다른 클릭이나 스크롤은 여전히
              막힐 수 있습니다.
            </li>
            <li>
              <strong>전체 작업량은 줄지 않았습니다.</strong> 목록을 그리는 비용은 그대로입니다. 우선순위만 나눴을 뿐이라 결과
              목록 반영 시간은 156ms에서 162ms로 오히려 늘었습니다.
            </li>
            <li>
              <strong>useDeferredValue는 스토어 업데이트를 트랜지션으로 바꾸지 못합니다.</strong> 스토어를 구독한
              컴포넌트는 매번 동기 렌더됩니다. 그 컴포넌트 자체가 무겁다면 useDeferredValue로도 해결되지 않습니다. 무거운 부분을{" "}
              <code>memo</code> 자식으로 분리해야 효과가 있습니다.
            </li>
            <li>
              <strong>지연된 값은 한 단계 늦은 화면을 만듭니다.</strong> 탭 강조와 패널 내용이 잠시 서로 다른 탭을 가리킵니다. 그래서{" "}
              <code>deferredTab !== tab</code>일 때 패널을 흐리게 하는 등 표시를 달아야 합니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <Section title="주의할 점">
        <Callout title="트랜지션 중에 스토어가 바뀌면 React가 동기 렌더로 되돌린다">
          트랜지션 렌더는 중간에 양보할 수 있는 동시성 렌더입니다. 그 사이에 스토어 값이 바뀌면 화면의 일부만 새 값을 쓰는
          tearing이 생길 수 있습니다. 그래서 React는 렌더가 끝난 뒤 스냅샷이 렌더 중 읽은 값과 같은지 검사하고, 다르면 동기로 다시
          렌더합니다(
          <Link href="/topics/use-sync-external-store/tearing" className="underline underline-offset-4">
            10.3
          </Link>
          ). 스토어가 동시성 렌더와 안전하게 함께 동작하도록 이렇게 설계했고, 그 비용이 이 글의 한계입니다.
        </Callout>
        <Callout title="스토어 값으로 suspend하지 마세요">
          스토어 값을 읽어 <code>use(promise)</code>로 suspend하는 컴포넌트는 만들지 마세요. 그 값을 바꾸는 순간 이미 보이던
          내용이 fallback으로 바뀝니다. 탭이나 필터처럼 데이터 읽기를 일으키는 값은 React state나 URL에 두고 트랜지션과
          함께 바꾸세요.
        </Callout>
        <Callout title="라이브러리가 관리하는 상태라면 지연된 값을 만드세요">
          Zustand 같은 라이브러리 스토어를 이미 쓰고 있다면 상태를 옮기기 어렵습니다. 이때는 컴포넌트에서 읽은 값을{" "}
          <code>useDeferredValue</code>로 한 번 감싸 무거운 자식에게만 내려 주세요. 처음 로딩이 아니라 이미 보이는
          화면을 지키려는 경우에만 필요합니다.
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/use-sync-external-store/snapshot-pitfalls" className="underline underline-offset-4">
          ← 이전: getSnapshot과 subscribe의 함정
        </Link>
        <Link href="/topics/use-sync-external-store" className="underline underline-offset-4">
          useSyncExternalStore 개요 →
        </Link>
      </PostFooter>
    </article>
  );
}
