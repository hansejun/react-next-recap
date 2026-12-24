import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { CopyDemo } from "./_components/copy-demo";
import { MissedDemo } from "./_components/missed-demo";
import { PlainDemo } from "./_components/plain-demo";
import { SubscribeDemo } from "./_components/subscribe-demo";

const link = "underline underline-offset-4";

export default function SubscriptionPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="모듈 상태와 구독 · 20.1"
        title="모듈 변수를 구독으로 화면과 연결하기"
        summary="모듈 변수에 장바구니 수량을 담으면 값은 늘어나도 화면은 그대로입니다. 구독 함수를 가진 스토어를 만들어 컴포넌트에 변경을 알립니다. 구독하기 전에 바뀐 값을 놓치지 않는 방법도 확인합니다."
      />

      <Section label="문제" title="변수는 늘어나는데 화면은 그대로다">
        <p>
          상품 카드의 &quot;담기&quot;가 컴포넌트 밖의 변수 <code>cartCount</code>를 1 늘립니다. React는 이 변수가 바뀐
          것을 모릅니다. 그래서 컴포넌트를 다시 렌더하지 않습니다.
        </p>
        <CodeBlock title="module-state/subscription/_components/plain-demo.tsx">{`
let cartCount = 0; // 컴포넌트 밖의 모듈 변수

// memo로 감싸서, 부모가 다시 렌더돼도 props가 같으면 건너뛴다
const PlainCard = memo(function PlainCard({ onAdd }) {
  return (
    <div>
      화면의 담은 수량 {cartCount}
      <button
        onClick={() => {
          cartCount += 1; // [!code highlight]
          onAdd(cartCount); // 데모의 결과 줄에 변수 값을 알린다
        }}
      >
        담기
      </button>
    </div>
  );
});

function PlainDemo() {
  const [variable, setVariable] = useState(null);
  // 참조를 고정한 함수. PlainDemo가 다시 렌더돼도 props가 같아 카드는 건너뛴다
  const report = useCallback((next) => setVariable(next), []); // [!code highlight]
  // ... 결과 줄과 "카드 다시 렌더" 버튼 생략
  return <PlainCard onAdd={report} />;
}
`}</CodeBlock>
        <p>담기를 누른 뒤 &quot;카드 다시 렌더&quot;를 누르면, 쌓여 있던 값이 그제야 화면에 나타납니다.</p>
        <PlainDemo />

        <SubSection title="useState에 복사하면 컴포넌트끼리 값이 어긋난다">
          <p>
            렌더를 일으키려면 React의 state를 바꿔야 합니다. 가장 쉬운 방법부터 해 봅니다. 컴포넌트마다 변수를{" "}
            <code>useState</code>에 복사합니다. 그리고 변수를 바꿀 때 자기 state도 함께 바꿉니다.
          </p>
          <CodeBlock title="module-state/subscription/_components/copy-demo.tsx" highlightLines={[5, 10]}>{`
let cartCount = 0;

function CopyCard() {
  // 처음 렌더할 때의 값만 state에 담는다
  const [count, setCount] = useState(cartCount);

  const add = () => {
    cartCount += 1;
    // 이 카드의 state만 바꾼다
    setCount(cartCount);
  };
  // ... 화면 생략
}
`}</CodeBlock>
          <p>
            상품 카드와 미니 장바구니는 모두 <code>CopyCard</code>입니다. 누른 카드만 새 값을 읽고, 다른 카드는 마지막으로
            자기 버튼을 눌렀을 때의 값에 머뭅니다.
          </p>
          <CopyDemo />
        </SubSection>
      </Section>

      <Section label="해결" title="바뀌면 알려 주는 subscribe를 스토어에 둔다">
        <SubSection title="1. 모든 컴포넌트의 setState를 모은다">
          <p>
            카드의 값이 어긋난 이유는 한 카드의 <code>setState</code>만 불렀기 때문입니다. 그래서 먼저 모든 카드의{" "}
            <code>setState</code>를 컴포넌트 밖의 <code>Set</code>에 모아 한꺼번에 부르는 방법을 떠올릴 수 있습니다.
          </p>
          <CodeBlock title="중간 단계" highlightLines={[8, 16]}>{`
let cartCount = 0;
const setters = new Set<(count: number) => void>();

function CartCard() {
  const [count, setCount] = useState(cartCount);

  useEffect(() => {
    setters.add(setCount);
    return () => {
      setters.delete(setCount);
    };
  }, []);

  const add = () => {
    cartCount += 1;
    setters.forEach((set) => set(cartCount));
  };
  // ... 화면 생략
}
`}</CodeBlock>
          <p>
            카드의 값은 맞지만 컴포넌트를 만들 때마다 같은 코드를 되풀이해야 합니다. 등록하고, 해제하고, 모두에게
            알리는 일은 값 쪽으로 옮길 수 있습니다. 책도 이 방식은 설명용 단계로만 다룹니다.
          </p>
        </SubSection>

        <SubSection title="2. 쓰는 쪽: 스토어를 만들고 useStore로 읽는다">
          <p>
            옮기고 나면 컴포넌트에는 읽기와 바꾸기만 남습니다. <code>createStore</code>와 <code>useStore</code>는 아래에서
            만듭니다.
          </p>
          <CodeBlock title="module-state/subscription/_components/subscribe-demo.tsx" highlightLines={[4]}>{`
const cartStore = createStore({ count: 0 });

function CartCard() {
  const [state, setState] = useStore(cartStore);
  const add = () => setState((prev) => ({ ...prev, count: prev.count + 1 }));
  // ... 화면 생략: state.count를 보여 주고 버튼에서 add를 부른다
}
`}</CodeBlock>
        </SubSection>

        <SubSection title="3. 스토어: 상태와 구독자 목록">
          <CodeBlock title="module-state/_components/create-store.ts" highlightLines={[14, 16]}>{`
export interface Store<T> {
  getState: () => T;
  setState: (next: T | ((prev: T) => T)) => void;
  subscribe: (listener: () => void) => () => void;
}

export function createStore<T extends object>(initialState: T): Store<T> {
  let state = initialState;
  const listeners = new Set<() => void>();

  return {
    getState: () => state,
    setState(next) {
      state = typeof next === "function" ? (next as (prev: T) => T)(state) : next;
      // 상태를 바꾼 다음 구독자에게 알린다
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
            <code>createStore</code>는 React를 import하지 않습니다. 호출 순서를 React 안쪽까지 따라가 보려면{" "}
            <Link href="/topics/use-sync-external-store/workflow" className={link}>
              10.1 구현과 업데이트 흐름
            </Link>
            을 보세요.
          </p>
        </SubSection>

        <SubSection title="4. 훅: 알림이 오면 state를 바꾼다">
          <p>
            <code>useStore</code>는 effect에서 구독합니다. 알림이 오면 스토어의 값을 <code>useState</code>에 넣고, React는
            그 컴포넌트를 다시 렌더합니다.
          </p>
          <CodeBlock title="module-state/_components/use-store.ts" highlightLines={[7]}>{`
export function useStore<T extends object>(store: Store<T>) {
  const [state, setState] = useState(() => store.getState());

  useEffect(() => {
    const unsubscribe = store.subscribe(() => setState(store.getState()));
    // 렌더와 구독 사이에 바뀐 값은 알림이 오지 않으므로 한 번 더 읽는다
    setState(store.getState());
    return unsubscribe;
  }, [store]);

  return [state, store.setState] as const;
}
`}</CodeBlock>
          <SubscribeDemo />
        </SubSection>

        <SubSection title="5. 구독한 직후에 한 번 더 읽는다">
          <p>
            <code>useEffect</code>는 컴포넌트를 렌더한 뒤에 실행됩니다. 렌더와 구독 사이에 스토어가 바뀌면, 그 알림을 받을
            콜백이 아직 없습니다. 예를 들어 저장해 둔 장바구니를 effect에서 복원하는 컴포넌트가 배지보다 앞에 있으면, 복원이
            배지의 구독보다 먼저 실행됩니다.
          </p>
          <CodeBlock title="module-state/subscription/_components/missed-demo.tsx" highlightLines={[15, 16]}>{`
// 이 배지가 구독하는 스토어
const onlyStore = createStore({ count: 0 });

// 마운트되면 저장된 수량 3을 스토어에 넣는다
function RestoreCart({ store }) {
  useEffect(() => {
    store.setState({ count: 3 });
  }, [store]);
  return null;
}

// 열린 장바구니. 형제의 effect는 앞에서부터 실행된다
{open && (
  <>
    <RestoreCart store={onlyStore} />
    <OnlySubscribeBadge />
  </>
)}
`}</CodeBlock>
          <p>
            <code>OnlySubscribeBadge</code>의 훅은 4단계의 <code>useStore</code>에서 한 번 더 읽는{" "}
            <code>setState</code> 줄만 없습니다. 아래에서 장바구니를 열어 두 배지를 비교해 보세요.
          </p>
          <MissedDemo />
          <p>
            <code>useSyncExternalStore</code>는 이 확인을 직접 합니다. 구독한 뒤 스냅샷을 다시 읽고, 렌더 때와 다르면 다시
            렌더합니다. 직접 <code>useEffect</code>로 구독한다면 이 줄을 빠뜨리지 않아야 합니다.
          </p>
        </SubSection>
      </Section>

      <Section label="비교" title="구독한 컴포넌트는 같은 값을 보여 준다">
        <p>세 방식에서 두 카드의 담기를 눌렀을 때의 결과입니다.</p>
        <OutcomeTable
          columns={["모듈 변수만 바꿈", "useState에 복사", "스토어 구독"]}
          rows={[
            {
              action: <>&quot;담기&quot;를 누름</>,
              results: [
                "변수만 늘고 화면은 그대로입니다",
                "누른 카드만 새 값을 보여 줍니다",
                "두 카드가 함께 바뀝니다",
              ],
            },
            {
              action: "컴포넌트를 하나 더 추가함",
              results: [
                "그 컴포넌트도 다시 렌더할 방법이 없습니다",
                "값이 따로 노는 곳이 하나 늘어납니다",
                <>
                  <code>useStore</code> 한 줄을 씁니다
                </>,
              ],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <p>
            이 <code>useStore</code>는 상태 객체 전체를 돌려줍니다. 그래서 컴포넌트가 쓰지 않는 필드가 바뀌어도 다시
            렌더됩니다. 필요한 값만 고르는 selector의 효과는{" "}
            <Link href="/topics/use-sync-external-store/global-store" className={link}>
              10.4 전역 스토어로 렌더 줄이기
            </Link>
            에서 확인할 수 있습니다. selector를 <code>useEffect</code> 방식으로 만들 때 생기는 문제는 다음 글에서 다룹니다.
          </p>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/module-state" className={link}>
          ← 개요: 모듈 상태와 구독
        </Link>
        <Link href="/topics/module-state/changing-selector" className={link}>
          다음: selector가 바뀔 때 →
        </Link>
      </PostFooter>
    </article>
  );
}
