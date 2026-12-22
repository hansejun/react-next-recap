import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { FlowTraceDemo } from "./_components/flow-trace-demo";
import { UpdateFlowDiagram } from "./_components/update-flow-diagram";

const link = "underline underline-offset-4";
const TITLE = "use-sync-external-store/workflow/_components/store.ts";

export default function WorkflowPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="useSyncExternalStore · 10.1"
        title="구현과 업데이트 흐름: setState 한 번이 화면에 반영되기까지"
        summary="useStore 훅 한 줄만 봐서는 setState 한 번이 화면까지 가는 과정을 알 수 없습니다. 30줄짜리 스토어를 직접 만들고, 리스너 호출, getSnapshot 비교, 동기 렌더, 커밋으로 이어지는 단계를 React 소스와 실제 호출 기록으로 확인합니다."
      />

      <Section label="문제" title="훅 한 줄만 봐서는 누가 무엇을 호출하는지 알 수 없다">
        <p>
          <code>useStore(store, selector)</code> 한 줄이면 값을 읽고, 값이 바뀌면 화면이 갱신됩니다. 하지만 이 한 줄만
          봐서는 언제 누가 무엇을 호출하는지 알 수 없습니다. 그래서 다음 질문에 답하기 어렵습니다.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>스토어는 분명히 바뀌었는데 왜 이 컴포넌트는 다시 렌더되지 않을까요?</li>
          <li>
            <code>setState</code>를 두 번 불렀는데 렌더는 왜 한 번일까요?
          </li>
          <li>같은 값으로 <code>setState</code>하면 렌더가 일어날까요?</li>
        </ul>
        <p>
          답은 스토어 구현과 React 내부 동작에 있습니다. 아래에서 스토어를 만들고, React 안에서 일어나는 일을 단계로 나눈 다음, 실제 호출을 기록하는 데모로 확인합니다.
        </p>
      </Section>

      <Section label="해결" title="스토어는 리스너 Set이고, 값 비교는 React가 한다">
        <SubSection title="스토어 구현">
          <p>
            먼저 스토어를 쓰는 쪽 코드입니다. 스토어를 만들고, 컴포넌트에서 필요한 값만 골라 구독하고, 이벤트 핸들러에서 값을 바꿉니다.
          </p>
          <CodeBlock title="사용 예" highlightLines={[6, 9]}>{`
// 초기 상태로 스토어를 만든다
const counterStore = createStore({ count: 0, step: 1 });

function Counter() {
  // selector가 고른 count만 구독한다
  const count = useStore(counterStore, (s) => s.count);

  // 버튼에서 값을 바꾼다. 이 호출이 아래 흐름의 출발점이다
  const increase = () => counterStore.setState((s) => ({ count: s.count + s.step }));
  return <button onClick={increase}>{count}</button>;
}
`}</CodeBlock>
          <p>
            위 코드의 <code>createStore</code>와 <code>useStore</code>는 아래에서 구현합니다. 구현은 세 부분입니다. 첫째는 상태 하나와 리스너 <code>Set</code>을 가진 객체입니다.{" "}
            <code>getState</code>는 현재 상태를 돌려주고, <code>subscribe</code>는 리스너를 등록한 뒤 등록을 취소하는
            함수를 돌려줍니다.
          </p>
          <CodeBlock title={TITLE}>{`
// 스토어가 밖으로 내놓는 세 가지. T는 상태의 모양이다
export interface Store<T> {
  getState: () => T;
  setState: (update: Partial<T> | ((state: T) => Partial<T>)) => void;
  subscribe: (listener: () => void) => () => void;
}

export function createStore<T extends object>(initialState: T): Store<T> {
  let state = initialState; // 현재 상태. 직접 고치지 않고 setState가 새 객체로 바꾼다
  const listeners = new Set<() => void>(); // 구독한 리스너 목록

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      // 구독 취소 함수
      return () => {
        listeners.delete(listener);
      };
    },
    // setState는 아래에서 설명
  };
}
`}</CodeBlock>
          <p>
            둘째는 <code>setState</code>입니다. 상태를 고치지 않고 새 객체로 바꾼 뒤, 등록된 리스너를 그 자리에서 동기로
            호출합니다. 새 객체여야 참조가 달라지므로 <code>Object.is</code> 비교로 변경을 알 수 있습니다.
          </p>
          <CodeBlock title={TITLE} highlightLines={[6]}>{`
setState(update) {
  // 함수로 받으면 현재 상태를 넘겨 변경분(patch)을 얻는다
  const patch = typeof update === "function" ? update(state) : update;
  state = { ...state, ...patch };
  // 리스너는 이 줄에서 동기로 호출된다. 렌더는 아직 시작 전이다
  listeners.forEach((listener) => listener());
},
`}</CodeBlock>
          <p>
            셋째는 <code>useStore</code>입니다. <code>getSnapshot</code>은 selector로 고른 현재 값을 읽는 함수입니다. 이 함수를{" "}
            <code>useSyncExternalStore</code>에 <code>subscribe</code>와 함께 넘기면 끝입니다. 서버 렌더에서도 같은
            함수를 씁니다.
          </p>
          <CodeBlock title={TITLE} highlightLines={[4]}>{`
export function useStore<T extends object, S>(store: Store<T>, selector: (state: T) => S): S {
  // 스토어에서 지금 값을 읽어 selector로 고른다
  const getSnapshot = () => selector(store.getState());
  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}
`}</CodeBlock>
          <p>
            스토어는 React를 전혀 모릅니다. React가 <code>subscribe</code>로 리스너를 넘겨 주고, 값이 바뀌면 스토어가 그
            리스너를 부를 뿐입니다. 그다음 일은 전부 React 안에서 일어납니다.
          </p>
        </SubSection>

        <SubSection title="React 안에서 일어나는 일">
          <p>
            아래 단계는 이 프로젝트가 쓰는 React 19.3의 <code>react-dom</code> 개발 빌드 소스를 읽고 정리했습니다.
            함수 이름은 소스에 있는 그대로입니다.
          </p>
          <UpdateFlowDiagram />
          <ol className="list-decimal space-y-2 pl-5">
            <li>
              <strong>첫 렌더.</strong> <code>mountSyncExternalStore</code>가 <code>getSnapshot()</code>을 불러 값을 읽고
              hook에 저장합니다. 개발 모드에서는 값이 캐시되는지 확인하려고 <code>getSnapshot()</code>을 한 번 더 부릅니다.
            </li>
            <li>
              <strong>구독.</strong> 커밋이 끝난 뒤 passive effect에서 <code>subscribeToStore</code>가{" "}
              <code>subscribe(handleStoreChange)</code>를 호출합니다. 구독은 렌더 중이 아니라 커밋 뒤에 생깁니다.
            </li>
            <li>
              <strong>setState.</strong> 스토어가 리스너를 동기로 호출합니다. 이때 React가 등록한 리스너가 실행됩니다.
            </li>
            <li>
              <strong>비교.</strong> 리스너 안에서 <code>checkIfSnapshotChanged</code>가 <code>getSnapshot()</code>을 다시
              불러 저장된 값과 <code>Object.is</code>로 비교합니다. 같으면 아무 일도 일어나지 않습니다. 컴포넌트는 실행되지
              않고 렌더도 예약되지 않습니다.
            </li>
            <li>
              <strong>예약.</strong> 다르면 <code>forceStoreRerender</code>가 SyncLane(lane 2)으로 업데이트를 예약합니다.
              같은 이벤트 안에서 <code>setState</code>를 여러 번 불러도 리스너마다 예약만 하고, 렌더는 이벤트가 끝난 뒤
              한 번으로 묶입니다.
            </li>
            <li>
              <strong>다시 렌더.</strong> <code>updateSyncExternalStore</code>가 <code>getSnapshot()</code>을 읽어 저장된
              값과 비교하고, 새 값으로 컴포넌트를 실행합니다.
            </li>
            <li>
              <strong>커밋.</strong> 화면에 반영된 뒤 passive effect에서 <code>updateStoreInstance</code>가 최신 값을
              기록합니다. 그 사이 스토어가 또 바뀌었다면 이때 다시 비교해 렌더를 한 번 더 예약합니다.
            </li>
          </ol>
          <p>
            <code>subscribe</code> 함수의 참조가 바뀌면 effect의 의존성이 <code>[subscribe]</code>라서 구독을 끊고 다시
            맺습니다. 위 구현에서 <code>store.subscribe</code>는 한 번 만들어진 함수라 바뀌지 않습니다.
          </p>
        </SubSection>

        <SubSection title="실제 호출 기록으로 확인">
          <p>
            아래 데모는 같은 구조의 스토어에 기록 기능만 더했습니다. 스토어의 <code>setState</code>, React가 넘긴 리스너,{" "}
            <code>getSnapshot</code>, 컴포넌트 렌더 본문, <code>useLayoutEffect</code>가 실제로 호출될 때마다 줄이 쌓입니다.
            컴포넌트 A는 <code>s.count</code>를, B는 <code>s.step</code>을 구독합니다.
          </p>
          <FlowTraceDemo />
          <p>
            개발 모드에서는 Strict Mode가 렌더 본문을 두 번 실행하므로, 한 렌더의 중복 기록은 한 줄로 합쳤습니다.
            프로덕션에서는 본문이 한 번만 실행됩니다.
          </p>
        </SubSection>
      </Section>

      <Section label="비교" title="렌더는 값이 달라졌을 때만, 이벤트마다 한 번 일어난다">
        <p>데모의 네 버튼이 보여 준 결과를 버튼별로 나란히 정리했습니다.</p>
        <OutcomeTable
          actionLabel="누른 버튼"
          columns={["스토어와 리스너", "비교", "렌더"]}
          rows={[
            {
              action: "count +1 (값이 바뀜)",
              results: [
                "setState가 한 번 호출되고 리스너 2개(A, B)가 호출됩니다",
                "A는 다름, B는 같음",
                "A만 다시 렌더됩니다",
              ],
            },
            {
              action: "step 바꾸기 (다른 필드가 바뀜)",
              results: [
                "리스너는 똑같이 2개가 호출됩니다",
                "A는 같음, B는 다름",
                "B만 다시 렌더됩니다. A는 스토어가 바뀌었어도 실행되지 않습니다",
              ],
            },
            {
              action: "같은 값으로 set",
              results: [
                "새 객체를 만들고 리스너 2개를 호출합니다",
                "둘 다 같음",
                "아무도 다시 렌더되지 않습니다",
              ],
            },
            {
              action: "한 클릭에 setState 두 번",
              results: [
                "리스너가 두 번씩 호출됩니다 (총 4번)",
                "A는 두 번 다 다름, B는 두 번 다 같음",
                "A는 한 번만 렌더됩니다. 두 번의 변경이 한 렌더로 묶입니다",
              ],
            },
          ]}
        />
        <p>
          리스너 호출은 값과 상관없이 항상 일어나고, 렌더 여부는 그다음 비교가 정합니다. 그래서 selector는 가벼워야 하고, 같은 값이면 같은
          참조를 돌려줘야 합니다. 이 두 가지가 이 훅을 쓸 때 지켜야 할 핵심 조건입니다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>비교는 참조 비교입니다.</strong> selector가 매번 새 객체나 배열을 돌려주면 비교 결과가 항상 &quot;다름&quot;이어서
              매번 렌더가 예약됩니다. 이 문제와 해결 방법은{" "}
              <Link href="/topics/use-sync-external-store/snapshot-pitfalls" className={link}>
                10.6 getSnapshot과 subscribe의 함정
              </Link>
              에서 다룹니다.
            </li>
            <li>
              <strong>스토어 변경은 항상 동기 렌더입니다.</strong> 예약되는 레인이 SyncLane이라 <code>startTransition</code>으로
              감싸도 긴급 렌더가 됩니다.{" "}
              <Link href="/topics/use-sync-external-store/transition-limit" className={link}>
                10.7 트랜지션과 함께 쓸 때의 한계
              </Link>
              에서 이유와 대안을 설명합니다.
            </li>
            <li>
              <strong>모든 리스너가 호출됩니다.</strong> 스토어는 어느 컴포넌트가 무엇을 구독하는지 모릅니다. 구독자가 많으면
              값이 바뀔 때마다 그만큼 <code>getSnapshot</code>과 selector가 실행됩니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/use-sync-external-store" className={link}>
          ← 개요: useSyncExternalStore
        </Link>
        <Link href="/topics/use-sync-external-store/browser-api" className={link}>
          다음: 브라우저 API 구독 →
        </Link>
      </PostFooter>
    </article>
  );
}
