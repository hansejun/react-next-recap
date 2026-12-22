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
    pitfall: "getSnapshot이 매번 새 값을 반환함",
    symptom: "무한 렌더가 일어나고 Maximum update depth exceeded 에러가 납니다. 개발 모드에서는 should be cached 경고도 뜹니다",
    fix: "값이 바뀔 때만 새 객체를 만들고, getSnapshot은 그 참조를 그대로 반환합니다. 파생값은 마지막 입력과 출력을 캐시합니다",
  },
  {
    pitfall: "subscribe를 컴포넌트 안에서 인라인으로 선언함",
    symptom: "렌더마다 구독을 해제하고 다시 구독합니다. 해제와 구독 사이에 온 알림을 놓칠 수 있고, 불필요한 비용이 듭니다",
    fix: "컴포넌트 밖에 선언합니다. 인자에 따라 달라질 때만 useCallback을 씁니다",
  },
  {
    pitfall: "같은 참조를 유지한 채 내부만 변경함",
    symptom: "알림을 보내도 화면이 갱신되지 않습니다 (Object.is가 같다고 판단합니다)",
    fix: "새 배열이나 새 객체로 교체한 뒤 알림을 보냅니다 (불변 업데이트)",
  },
  {
    pitfall: "getServerSnapshot을 넘기지 않음",
    symptom: "서버 렌더와 하이드레이션 중 Missing getServerSnapshot 에러가 나고, 클라이언트 렌더링으로 되돌아갑니다",
    fix: "세 번째 인자로 서버 렌더와 하이드레이션에서 쓸 스냅샷 함수를 넘깁니다",
  },
];

export default function SnapshotPitfallsPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="useSyncExternalStore · 10.6"
        title="getSnapshot과 subscribe의 함정"
        summary="useSyncExternalStore는 세 인자의 규칙만 지키면 단순하지만, 어기면 무한 렌더나 화면 미갱신이 생깁니다. getSnapshot은 같은 상태에서 같은 참조를 돌려줘야 합니다. subscribe는 렌더가 반복돼도 같은 함수여야 합니다. 스토어는 바뀔 때 새 참조를 만들어야 합니다."
      />

      <Section title="언제 쓰나">
        <p>
          직접 스토어를 연결하는 모든 경우에 해당하는 글입니다. API 시그니처와 동작 원리는{" "}
          <Link href="/topics/use-sync-external-store" className="underline underline-offset-4">
            개요 글
          </Link>
          을 참고하세요.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>전역 스토어를 직접 구현할 때</strong>: Zustand, react-redux, Jotai 같은 라이브러리가 내부적으로 이
            훅이나 같은 규칙을 씁니다. 직접 만들면 아래 함정을 직접 피해야 합니다.
          </li>
          <li>
            <strong>브라우저 API를 구독할 때</strong>: 온라인 상태, 미디어 쿼리, 스토리지처럼 매번 새 값을 만들기 쉬운
            값을 읽을 때 (<Link href="/topics/use-sync-external-store/browser-api" className="underline underline-offset-4">10.2</Link>)
          </li>
          <li>
            <strong>파생값(필터, 변환)을 스냅샷으로 쓸 때</strong>: 이 함정이 가장 자주 생기는 경우입니다
          </li>
        </ul>
      </Section>

      <Section label="문제" title="getSnapshot이 매번 새 값을 반환하면 렌더가 끝없이 반복된다">
        <p>
          getSnapshot이 매번 새 객체를 돌려주면 렌더가 끝없이 반복되다가 <code>Maximum update depth exceeded</code> 에러로 멈춥니다.
        </p>
        <p>
          React는 <Term description="렌더 중에 외부 스토어의 현재 값을 읽는 함수. 상태가 같으면 반드시 같은 값(Object.is로 같은)을 돌려줘야 합니다.">getSnapshot</Term>
          을 렌더 중 두 번 호출해 결과를 <code>Object.is</code>로 비교합니다(개발 모드). 다르면{" "}
          <code>The result of getSnapshot should be cached to avoid an infinite loop</code> 경고를 한 번 남깁니다. 그다음
          effect에서도 스냅샷이 렌더 때와 달라졌는지 확인하는데, 매번 새 객체면 항상 &quot;달라졌다&quot;고 판단해 다시 렌더합니다.
          그 렌더에서 또 새 객체가 나오므로 이 과정이 끝없이 반복됩니다. React 소스의 중첩 업데이트 한도(<code>NESTED_UPDATE_LIMIT = 50</code>)를
          넘으면 React가 에러를 던지고 렌더가 멈춥니다.
        </p>
        <p>아래 코드는 이 함정에 걸리는 getSnapshot입니다. 호출할 때마다 객체를 새로 만듭니다.</p>
        <CodeBlock title="use-sync-external-store/snapshot-pitfalls/_components/loop-demo.tsx">{`
// 매번 새 객체 (JSON.parse, filter, map도 같은 문제)
const state = useSyncExternalStore(
  store.subscribe,
  () => ({ ...store.getState() }), // [!code highlight]
);
`}</CodeBlock>
        <p>
          왼쪽 &quot;실행&quot;을 누르면 나쁜 getSnapshot이 마운트됩니다. 브라우저가 멈추지 않도록 에러 경계로 감싸고,
          렌더가 200회를 넘으면 에러를 던지는 안전장치도 두었습니다. 실제로는 그 전에 React의 한도(중첩 업데이트 50회 초과)가 먼저 걸려
          Maximum update depth exceeded 메시지가 보입니다.
        </p>
        <LoopDemo />
      </Section>

      <Section label="해결" title="값이 바뀔 때만 새 참조를 만들고, 파생값은 캐시한다">
        <p>
          스토어가 상태를 <strong>불변 업데이트</strong>하면 getSnapshot은 저장된 참조를 그대로 반환하면 됩니다. 값이 바뀌지
          않았다면 참조도 같으므로 렌더가 반복되지 않습니다. 필터링 같은 파생값을 스냅샷으로 쓰려면 마지막 입력과 출력을
          기억해 두었다가, 입력 참조가 같을 때 같은 출력을 돌려줍니다. 위 오른쪽 데모가 이 방식입니다.
        </p>
        <p>아래 코드는 두 부분입니다. 스토어는 값이 바뀔 때만 새 객체를 만들고, <code>memoLast</code>는 입력이 같으면 이전 출력을 그대로 돌려줍니다.</p>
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

      <Section label="문제" title="subscribe를 컴포넌트 안에서 선언하면 렌더마다 다시 구독한다">
        <p>
          React는 <Term description="스토어가 바뀔 때 호출할 콜백을 받아 등록하고, 구독을 해제하는 함수를 반환하는 함수. useSyncExternalStore의 첫 번째 인자입니다.">subscribe</Term>
          를 effect의 의존성 배열에 넣습니다. 소스(<code>mountSyncExternalStore</code>의 <code>mountEffect(..., [subscribe])</code>,{" "}
          <code>updateSyncExternalStore</code>의 <code>updateEffectImpl(2048, Passive, create, [subscribe])</code>)에서
          확인할 수 있습니다. 그래서 컴포넌트 안에서 함수를 만들면 렌더마다 참조가 달라지고, React는 이전 구독을 해제한 뒤 다시
          구독합니다. 아래 데모에서 &quot;부모 리렌더&quot;를 누르고 subscribe 호출 횟수를 비교하세요.
        </p>
        <p>아래 코드는 렌더마다 새 subscribe 함수를 만드는 컴포넌트입니다.</p>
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
          스토어 하나를 구독한다면 <code>subscribe</code>는 렌더와 무관하므로 모듈 스코프에 둡니다. 인자에 따라
          달라질 때(예: 키에 따라 다른 스토어를 구독)만 <code>useCallback</code>으로 의존성을 지정합니다.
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
            이 프로젝트는 React Compiler를 켜지 않았습니다. 컴파일러를 켜면 인라인 함수도 자동으로 메모이제이션될 수
            있습니다. 그래도 컴파일러에 의존하지 말고 컴포넌트 밖에 두는 편이 의도가 분명합니다.
          </p>
        </Callout>
      </Section>

      <Section label="문제" title="스토어 안의 배열을 직접 바꾸면 화면이 갱신되지 않는다">
        <p>
          <code>store.items.push(x)</code>로 배열을 바꾸고 알림만 보내면, React는 getSnapshot을 다시 호출해 이전 스냅샷과{" "}
          <code>Object.is</code>로 비교합니다. 같은 배열 참조가 돌아오므로 &quot;바뀌지 않았다&quot;고 판단하고 렌더를 건너뜁니다.
          스토어에는 항목이 쌓이는데 화면은 그대로입니다.
        </p>
        <p>아래 데모에서 두 카드의 &quot;추가&quot;를 눌러 스토어의 항목 수와 화면에 보이는 항목 수를 비교하세요.</p>
        <MutateDemo />
      </Section>

      <Section label="해결" title="새 배열로 교체한 뒤 알림을 보낸다">
        <p>아래 코드는 항목을 추가하는 두 방식을 비교합니다. 위쪽 <code>push</code>는 참조가 그대로이고, 아래쪽은 새 배열을 만듭니다.</p>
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
          React가 상태를 비교하는 방식(<code>Object.is</code>)은 <code>useState</code>와 같습니다. 그래서 스토어도
          같은 규칙인 불변 업데이트를 따라야 합니다.
        </p>
      </Section>

      <Section title="getServerSnapshot을 넘기지 않은 경우">
        <p>
          클라이언트 컴포넌트도 서버에서 프리렌더됩니다. 서버 렌더나 하이드레이션 중에 <code>getServerSnapshot</code>이
          없으면 React는 <code>Missing getServerSnapshot, which is required for server-rendered content. Will revert
          to client rendering.</code> 에러를 던지고 클라이언트 렌더링으로 되돌아갑니다(React 소스의 메시지).
          서버에서는 브라우저 값을 읽을 수 없으므로, 서버 렌더와 하이드레이션 중에는 고정된 값을 돌려주면 됩니다. 브라우저 전용
          값 처리는{" "}
          <Link href="/topics/hydration/browser-only" className="underline underline-offset-4">
            09.2 브라우저 전용 값
          </Link>
          도 참고하세요. 위 데모 중 함정 2·3은 처음부터 프리렌더되므로 세 번째 인자를 넘겼습니다. 함정 1은 &quot;실행&quot;을 눌러야
          마운트되므로 서버 렌더가 없습니다.
        </p>
        <p>세 번째 인자는 아래처럼 넘깁니다.</p>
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
          함정마다 같은 조작을 두 코드에 하고 화면에서 일어난 일을 적었습니다. 구독이 몇 번 맺어졌는지는 부모 컴포넌트를
          20번 다시 렌더하는 동안 <code>subscribe</code>가 불린 횟수로 확인했습니다.
        </p>
        <OutcomeTable
          columns={["함정 코드", "고친 코드"]}
          rows={[
            {
              action: <>&quot;실행&quot;을 누름</>,
              results: [
                <>
                  끝없이 다시 렌더하다 <code>Maximum update depth exceeded</code> 에러로 멈춥니다
                </>,
                "한 번 렌더하고 끝납니다",
              ],
            },
            {
              action: "부모를 20번 다시 렌더함",
              results: [
                "렌더할 때마다 구독을 끊고 다시 맺습니다",
                "처음 맺은 구독을 그대로 씁니다",
              ],
            },
            {
              action: "항목을 10번 추가함",
              results: [
                "스토어에는 10개가 들어가지만 화면은 그대로입니다",
                "누를 때마다 화면에 항목이 나타납니다",
              ],
            },
          ]}
        />
        <MeasureNote />
        <Callout title="개선되지 않은 것">
          <p>
            이 글의 수정은 에러를 없앨 뿐 새 기능을 주지는 않습니다. 불변 업데이트는 큰 상태를 복사하는 비용이 들고,
            <code>memoLast</code> 캐시는 입력이 자주 바뀌면 이점이 없습니다. 개발 모드의 경고는 첫 한 번만 남는다는 점도
            기억하세요.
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
        <Callout title="경고는 한 번만 나옵니다">
          <p>
            개발 모드의 getSnapshot 캐시 경고는 React가 전역 플래그로 한 번만 출력합니다. 콘솔에서 놓쳤다면 새로고침하고
            다시 확인하세요.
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
