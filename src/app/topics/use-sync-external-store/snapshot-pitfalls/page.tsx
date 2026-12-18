import Link from "next/link";
import {
  Callout,
  CodeBlock,
  MeasureNote,
  OutcomeTable,
  PostFooter,
  PostHeader,
  Section,
} from "@/components/post";
import { Term } from "@/components/term";
import { LoopDemo } from "./_components/loop-demo";
import { MutateDemo } from "./_components/mutate-demo";
import { SubscribeDemo } from "./_components/subscribe-demo";

const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const CHECKLIST = [
  {
    pitfall: "getSnapshot이 매번 새 값을 반환",
    symptom: "무한 재렌더, Maximum update depth exceeded, 개발 모드 경고(should be cached)",
    fix: "변경 시에만 새 객체를 만들고 getSnapshot은 그 참조를 반환. 파생값은 마지막 입력·출력을 캐시",
  },
  {
    pitfall: "subscribe를 컴포넌트 안에서 인라인 선언",
    symptom: "렌더마다 구독 해제·재구독. 해제와 구독 사이에 온 알림을 놓칠 위험, 불필요한 비용",
    fix: "컴포넌트 밖에 선언. 인자에 따라 달라질 때만 useCallback",
  },
  {
    pitfall: "같은 참조를 유지한 채 내부만 변경",
    symptom: "알림을 보내도 화면이 갱신되지 않음 (Object.is가 같다고 판단)",
    fix: "불변 업데이트: 새 배열·새 객체로 교체한 뒤 알림",
  },
  {
    pitfall: "getServerSnapshot 누락",
    symptom: "서버 렌더·하이드레이션 중 Missing getServerSnapshot 에러, 클라이언트 렌더링으로 되돌아감",
    fix: "세 번째 인자로 서버·하이드레이션용 스냅샷 함수를 준다",
  },
];

export default function SnapshotPitfallsPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="useSyncExternalStore · 10.6"
        title="getSnapshot과 subscribe의 함정"
        summary="useSyncExternalStore는 인자 세 개의 계약만 지키면 단순하지만, 어기면 증상이 크다. getSnapshot은 같은 상태에서 같은 참조를 돌려줘야 하고, subscribe는 렌더 사이에 안정적이어야 하며, 스토어는 바뀔 때 새 참조를 만들어야 한다."
      />

      <Section title="언제 쓰나">
        <p>
          이 글은 직접 스토어를 연결하는 모든 사례에 해당한다. API 시그니처와 동작 원리는{" "}
          <Link href="/topics/use-sync-external-store" className="underline underline-offset-4">
            개요 글
          </Link>
          을 본다.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>전역 스토어를 직접 구현할 때</strong>: Zustand, Redux의 react-redux, Jotai 같은 라이브러리가 내부적으로 이
            훅(또는 같은 계약)을 쓴다. 직접 만들면 아래 함정을 직접 피해야 한다.
          </li>
          <li>
            <strong>브라우저 API를 구독할 때</strong>: 온라인 상태, 미디어 쿼리, 스토리지처럼 매번 새 값을 만들기 쉬운
            값을 읽는 경우 (<Link href="/topics/use-sync-external-store/browser-api" className="underline underline-offset-4">10.2</Link>)
          </li>
          <li>
            <strong>파생값(필터, 변환)을 스냅샷으로 쓰고 싶을 때</strong>: 가장 흔히 함정에 빠지는 지점
          </li>
        </ul>
      </Section>

      <Section label="문제" title="getSnapshot이 매번 새 값을 반환하면 무한 루프에 빠진다">
        <p>
          React는 <Term description="렌더 중에 외부 스토어의 현재 값을 읽는 함수. 상태가 같으면 반드시 같은 값(Object.is로 같은)을 돌려줘야 한다.">getSnapshot</Term>
          을 렌더 중 두 번 호출해 결과를 <code>Object.is</code>로 비교한다(개발 모드). 다르면{" "}
          <code>The result of getSnapshot should be cached to avoid an infinite loop</code> 경고를 한 번 남긴다. 그다음
          effect에서도 스냅샷이 렌더 때와 달라졌는지 확인하는데, 매번 새 객체면 항상 &quot;달라졌다&quot;고 판단해 다시 렌더하고,
          그 렌더에서 또 새 객체가 나오는 일이 끝없이 반복된다. 결국 <code>Maximum update depth exceeded</code>로
          멈춘다. React 소스의 중첩 업데이트 한도(<code>NESTED_UPDATE_LIMIT = 50</code>)를 넘으면 에러를 던진다.
        </p>
        <CodeBlock title="use-sync-external-store/snapshot-pitfalls/_components/loop-demo.tsx">{`
// 매번 새 객체 (JSON.parse, filter, map도 같은 문제)
const state = useSyncExternalStore(
  store.subscribe,
  () => ({ ...store.getState() }), // [!code highlight]
);
`}</CodeBlock>
        <p>
          왼쪽 &quot;실행&quot;을 누르면 나쁜 getSnapshot이 마운트된다. 독자의 브라우저가 멈추지 않도록 에러 경계로 감싸고,
          렌더가 200회를 넘으면 에러를 던지는 안전장치도 두었다. 실제로는 그 전에 React의 한도(중첩 업데이트 50회 초과)가 먼저 걸려
          Maximum update depth exceeded 메시지가 보인다.
        </p>
        <LoopDemo />
      </Section>

      <Section label="해결" title="바뀔 때만 새 참조를 만들고, 파생값은 캐시한다">
        <p>
          스토어가 상태를 <strong>불변 업데이트</strong>하면 getSnapshot은 저장된 참조를 그대로 반환하면 된다. 값이 바뀌지
          않았다면 참조도 같으니 루프가 생기지 않는다. 필터링 같은 파생값을 스냅샷으로 쓰려면 마지막 입력과 출력을
          기억해 입력 참조가 같을 때 같은 출력을 돌려준다. 위 오른쪽 데모가 이 방식이다.
        </p>
        <CodeBlock title="use-sync-external-store/snapshot-pitfalls/_components/stores.ts">{`
// 바뀔 때만 새 객체를 만든다
increment() {
  state = { count: state.count + 1 }; // [!code highlight]
  listeners.forEach((listener) => listener());
},

// 마지막 입력과 출력을 기억한다
export function memoLast<I, O>(getInput: () => I, compute: (input: I) => O) {
  // ...
  return () => {
    const input = getInput();
    if (!hasCache || input !== lastInput) { // [!code highlight]
      lastInput = input;
      lastOutput = compute(input);
      hasCache = true;
    }
    return lastOutput;
  };
}
`}</CodeBlock>
      </Section>

      <Section label="문제" title="subscribe를 인라인으로 선언하면 렌더마다 재구독한다">
        <p>
          React는 <Term description="스토어가 바뀔 때 호출할 콜백을 받아 등록하고, 구독을 해제하는 함수를 반환한다.">subscribe</Term>
          를 effect의 의존성 배열로 쓴다. 소스(<code>mountSyncExternalStore</code>의 <code>mountEffect(..., [subscribe])</code>,{" "}
          <code>updateSyncExternalStore</code>의 <code>updateEffectImpl(2048, Passive, create, [subscribe])</code>)에서
          확인할 수 있다. 그래서 컴포넌트 안에서 함수를 만들면 렌더마다 참조가 달라져 이전 구독을 해제하고 다시
          구독한다. 아래에서 &quot;부모 리렌더&quot;를 눌러 subscribe 호출 수를 비교해 보자.
        </p>
        <CodeBlock title="use-sync-external-store/snapshot-pitfalls/_components/subscribe-demo.tsx" highlightLines={[3]}>{`
function BadChild() {
  // 렌더마다 새 함수
  const subscribe = (listener: () => void) => {
    counters.subscribes.bad += 1;
    return store.subscribe(listener);
  };
  const value = useSyncExternalStore(subscribe, store.getSnapshot, store.getSnapshot);
  // ...
}
`}</CodeBlock>
        <SubscribeDemo />
      </Section>

      <Section label="해결" title="subscribe는 컴포넌트 밖에 선언한다">
        <p>
          스토어 하나에 구독하는 경우 <code>subscribe</code>는 렌더와 무관하므로 모듈 스코프에 둔다. 값이 인자에 따라
          달라질 때(예: 키에 따라 다른 스토어 구독)만 <code>useCallback</code>으로 의존성을 지정한다.
        </p>
        <CodeBlock title="use-sync-external-store/snapshot-pitfalls/_components/subscribe-demo.tsx">{`
// 컴포넌트 밖에 선언: 렌더가 반복돼도 같은 함수
function subscribeGood(listener: () => void) { // [!code highlight]
  counters.subscribes.good += 1;
  return store.subscribe(listener);
}

function GoodChild() {
  const value = useSyncExternalStore(subscribeGood, store.getSnapshot, store.getSnapshot);
  // ...
}
`}</CodeBlock>
        <Callout title="React Compiler">
          <p>
            이 프로젝트는 React Compiler를 켜지 않았다. 컴파일러가 켜져 있으면 인라인 함수도 자동으로 메모이즈될 수
            있지만, 의존하지 말고 컴포넌트 밖에 두는 편이 의도가 분명하다.
          </p>
        </Callout>
      </Section>

      <Section label="문제" title="스토어를 직접 변경하면 화면이 갱신되지 않는다">
        <p>
          <code>store.items.push(x)</code> 후 알림만 보내면, 구독 콜백은 getSnapshot을 다시 호출해 이전 스냅샷과{" "}
          <code>Object.is</code>로 비교한다. 같은 배열 참조를 돌려주므로 &quot;바뀌지 않았다&quot;고 판단하고 렌더를 건너뛴다.
          스토어에는 항목이 쌓이는데 화면은 그대로다.
        </p>
        <MutateDemo />
      </Section>

      <Section label="해결" title="새 배열로 교체한 뒤 알림을 보낸다">
        <CodeBlock title="use-sync-external-store/snapshot-pitfalls/_components/stores.ts">{`
add() {
  const next = items.length + 1;
  if (mutate) {
    // 같은 참조를 유지한 채 내부만 바꾼다
    items.push(next); // [!code --]
  } else {
    items = [...items, next]; // [!code ++]
  }
  listeners.forEach((listener) => listener());
}
`}</CodeBlock>
        <p>
          React가 상태를 비교하는 방식(<code>Object.is</code>)은 <code>useState</code>와 같다. 스토어도 같은 규칙, 즉
          불변 업데이트를 따라야 한다.
        </p>
      </Section>

      <Section title="getServerSnapshot 누락">
        <p>
          클라이언트 컴포넌트도 서버에서 프리렌더된다. 서버 렌더나 하이드레이션 중에 <code>getServerSnapshot</code>이
          없으면 React는 <code>Missing getServerSnapshot, which is required for server-rendered content. Will revert
          to client rendering.</code> 에러를 던지고 클라이언트 렌더링으로 되돌아간다(React 소스의 메시지).
          서버에서는 브라우저 값을 읽을 수 없으므로 서버·하이드레이션 중에는 고정된 값을 돌려주면 된다. 브라우저 전용
          값 처리는{" "}
          <Link href="/topics/hydration/browser-only" className="underline underline-offset-4">
            09.2 브라우저 전용 값
          </Link>
          도 참고한다. 위 데모 중 함정 2·3은 마운트 시점부터 프리렌더되므로 세 번째 인자를 넘겼고, 함정 1은 &quot;실행&quot;을 눌러야
          마운트되어 서버 렌더가 없다.
        </p>
        <CodeBlock title="일반 형태">{`
const value = useSyncExternalStore(
  subscribe,
  getSnapshot,
  () => initialValue, // [!code highlight]
);
`}</CodeBlock>
      </Section>

      <Section label="성과" title="세 함정 모두 고친 코드에서는 일어나지 않았다">
        <p>
          함정마다 같은 조작을 두 코드에 해 보고 화면에서 일어난 일을 적었다. 구독이 몇 번 맺어졌는지는 부모 컴포넌트를
          20번 다시 렌더하는 동안 <code>subscribe</code>가 불린 횟수로 확인했다.
        </p>
        <OutcomeTable
          columns={["함정 코드", "고친 코드"]}
          rows={[
            {
              action: <>&quot;실행&quot;을 누른다</>,
              results: [
                <>
                  끝없이 다시 렌더하다 <code>Maximum update depth exceeded</code> 오류로 화면이 멈춘다
                </>,
                "한 번 렌더하고 끝난다",
              ],
            },
            {
              action: "부모를 20번 다시 렌더한다",
              results: [
                "렌더할 때마다 구독을 끊고 다시 맺는다",
                "처음 맺은 구독을 그대로 쓴다",
              ],
            },
            {
              action: "항목을 10번 추가한다",
              results: [
                "스토어에는 10개가 들어가지만 화면은 그대로다",
                "누를 때마다 화면에 항목이 나타난다",
              ],
            },
          ]}
        />
        <MeasureNote />
        <Callout title="개선되지 않은 것">
          <p>
            이 글의 수정은 오류를 없앨 뿐 새 기능을 주는 것이 아니다. 불변 업데이트는 큰 상태에서 복사 비용이 들 수
            있고, <code>memoLast</code> 캐시는 입력이 자주 바뀌면 이점이 없다. 개발 모드의 경고는 첫 한 번만 남는다는 점도
            기억하자.
          </p>
        </Callout>
      </Section>

      <Section title="주의할 점">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">함정</th>
                <th className="py-2 pr-4 font-medium">증상</th>
                <th className="py-2 font-medium">해결</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {CHECKLIST.map((row) => (
                <tr key={row.pitfall}>
                  <td className="py-3 pr-4 align-top font-medium">{row.pitfall}</td>
                  <td className="py-3 pr-4 align-top">{row.symptom}</td>
                  <td className="py-3 align-top">{row.fix}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Callout title="경고는 한 번만 나온다">
          <p>
            개발 모드의 getSnapshot 캐시 경고는 React가 전역 플래그로 한 번만 출력한다. 콘솔에서 놓쳤다면 새로고침해서
            다시 확인한다.
          </p>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/use-sync-external-store/storage-sync" className="underline underline-offset-4">
          ← 이전: localStorage 탭 간 동기화와 SSR
        </Link>
        <Link href="/topics/use-sync-external-store/transition-limit" className="underline underline-offset-4">
          다음: 트랜지션과 함께 쓸 때의 한계 →
        </Link>
      </PostFooter>
    </article>
  );
}
