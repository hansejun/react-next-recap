import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { ScopedStoreDemo } from "./_components/scoped-store-demo";
import { SharedStoreDemo } from "./_components/shared-store-demo";

const link = "underline underline-offset-4";

export default function ScopedStorePage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="Context와 구독 함께 쓰기 · 21.1"
        title="하위 트리마다 다른 스토어 쓰기"
        summary="상품 비교 화면의 두 패널이 모듈 스토어 하나를 읽으면 한쪽의 수량을 바꿀 때 다른 쪽도 바뀝니다. 패널마다 StoreProvider를 두면 같은 컴포넌트가 각자의 스토어를 읽습니다. 구독은 그대로이므로 값이 바뀐 컴포넌트만 렌더됩니다."
      />

      <Section label="문제" title="한 패널의 수량을 늘리면 다른 패널도 늘어난다">
        <p>
          패널 두 개는 같은 <code>Quantity</code>와 <code>Color</code> 컴포넌트를 씁니다. 두 컴포넌트는 파일 최상위의{" "}
          <code>productStore</code>를 읽습니다. 아래 코드에서 화면 부분인 <code>QuantityView</code>의 구현은 뺐습니다.
        </p>
        <CodeBlock title="context-with-subscription/scoped-store/_components/shared-store-demo.tsx" highlightLines={[5]}>{`
// 모듈에 하나뿐인 스토어. INITIAL_PRODUCT는 { quantity: 1, color: "검정" }
const productStore = createStore(INITIAL_PRODUCT);

function Quantity({ side }) {
  const quantity = useStoreSelector(productStore, selectQuantity);
  return (
    <QuantityView
      // ... side와 렌더 횟수 기록 생략
      quantity={quantity}
      onAdd={() => productStore.setState((prev) => ({ ...prev, quantity: prev.quantity + 1 }))}
    />
  );
}
`}</CodeBlock>
        <p>
          <code>createStore</code>는{" "}
          <Link href="/topics/module-state/subscription" className={link}>
            20.1
          </Link>
          의 스토어와 같은 구조입니다. <code>useStoreSelector(store, selector)</code>는 스토어에서 selector가 고른 값만
          구독하는 훅이고, 구현은 아래 &quot;훅: Context에서 스토어를 꺼내 구독한다&quot;에 있습니다. <code>selectQuantity</code>는{" "}
          <code>(state) =&gt; state.quantity</code>입니다.
        </p>
        <SharedStoreDemo />
        <p>
          상품 B를 누르지 않았는데 B의 수량 카드도 바뀝니다. 색상 카드는 그대로입니다. selector가 렌더를 줄이는 일은
          하지만, 두 패널이 읽는 값은 여전히 하나입니다.
        </p>

        <SubSection title="스토어를 하나 더 만들면 컴포넌트도 복제된다">
          <p>
            <code>Quantity</code>는 <code>productStore</code>라는 이름을 직접 씁니다. 그래서 스토어를 나누면 컴포넌트도
            나눠야 합니다. 패널이 셋, 넷으로 늘면 그만큼 되풀이됩니다.
          </p>
          <CodeBlock title="복제한 모습 (데모에는 없는 코드)">{`
const productStoreA = createStore(INITIAL_PRODUCT);
const productStoreB = createStore(INITIAL_PRODUCT);

// 읽는 스토어만 다르고 나머지는 같다
const QuantityA = () => <p>{useStoreSelector(productStoreA, selectQuantity)}</p>;
const QuantityB = () => <p>{useStoreSelector(productStoreB, selectQuantity)}</p>;
`}</CodeBlock>
          <p>
            스토어를 props로 넘기면 복제는 사라집니다. 대신 중간 컴포넌트가 쓰지도 않는 <code>store</code>를 계속 아래로
            넘겨야 합니다. 이렇게 props를 여러 단계 거쳐 전달하는 일을 prop drilling이라고 부릅니다.
          </p>
        </SubSection>
      </Section>

      <Section label="해결" title="Context로 스토어를 내려 주고 컴포넌트는 구독한다">
        <SubSection title="쓰는 쪽: 패널을 StoreProvider로 감싼다">
          <p>
            컴포넌트는 스토어 이름을 모릅니다. <code>useProductSelector</code>로 읽고{" "}
            <code>useSetProductState</code>로 바꿉니다. 어느 스토어인지는 감싼 <code>ProductStoreProvider</code>가
            정합니다.
          </p>
          <CodeBlock title="context-with-subscription/scoped-store/_components/scoped-store-demo.tsx" highlightLines={[2, 3]}>{`
function Quantity({ side }) {
  const quantity = useProductSelector(selectQuantity);
  const setState = useSetProductState();
  return (
    <QuantityView
      // ... side와 렌더 횟수 기록 생략
      quantity={quantity}
      onAdd={() => setState((prev) => ({ ...prev, quantity: prev.quantity + 1 }))}
    />
  );
}

// 패널마다 Provider 하나. Color는 같은 방법으로 color를 읽는다
{(["a", "b"] as const).map((side) => (
  <ProductStoreProvider key={side} initialState={INITIAL_PRODUCT}>
    <ProductPanel side={side}>
      <Quantity side={side} />
      <Color side={side} />
    </ProductPanel>
  </ProductStoreProvider>
))}
`}</CodeBlock>
        </SubSection>

        <SubSection title="Context에는 값이 아니라 스토어를 담는다">
          <p>
            <code>createStore</code>는 부를 때마다 값과 구독자 목록이 따로인 스토어를 만듭니다. Context의 타입은 상태가
            아니라 이 스토어입니다.
          </p>
          <CodeBlock title="context-with-subscription/scoped-store/_components/product-store.tsx">{`
export interface ProductState {
  quantity: number;
  color: string;
}

// createStore가 돌려주는 객체의 타입 (create-store.ts)
interface Store<T> {
  getState: () => T;
  setState: (next: T | ((prev: T) => T)) => void;
  subscribe: (listener: () => void) => () => void;
}

// null은 "Provider가 없다"는 표시다
const ProductStoreContext = createContext<Store<ProductState> | null>(null);
`}</CodeBlock>
        </SubSection>

        <SubSection title="Provider는 스토어를 한 번만 만든다">
          <p>
            Provider가 다시 렌더될 때마다 <code>createStore</code>를 부르면 값이 처음으로 돌아가고 구독도 새로 맺어야
            합니다. <code>useState</code>에 초기화 함수를 넘기면 처음 만든 스토어를 계속 돌려받습니다. setter는 쓰지
            않습니다.
          </p>
          <CodeBlock title="context-with-subscription/scoped-store/_components/product-store.tsx" highlightLines={[9]}>{`
export function ProductStoreProvider({
  initialState,
  children,
}: {
  initialState: ProductState;
  children: ReactNode;
}) {
  // 초기화 함수의 결과는 처음 렌더에서만 저장된다
  const [store] = useState(() => createStore(initialState));
  return <ProductStoreContext value={store}>{children}</ProductStoreContext>;
}
`}</CodeBlock>
          <p>
            책의 예제는 <code>useRef</code>에 스토어를 담습니다. 지금 코드에 그대로 옮기면 두 곳에서 걸립니다.
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              React 19의 타입에서는 <code>useRef()</code>처럼 인자 없이 부를 수 없습니다.
            </li>
            <li>
              <code>value={"{storeRef.current}"}</code>는 렌더 중에 ref를 읽는 코드라서 <code>react-hooks/refs</code> lint
              규칙이 오류를 냅니다. <code>ref.current === null</code>일 때 채우는 줄은 허용하지만, JSX에서 읽는 줄은
              허용하지 않습니다.
            </li>
          </ul>
        </SubSection>

        <SubSection title="훅: Context에서 스토어를 꺼내 구독한다">
          <p>
            아래 두 훅이 조합의 핵심입니다. <code>useContext</code>로 가장 가까운 스토어를 찾고,{" "}
            <code>useSyncExternalStore</code>로 그 스토어를 구독합니다.
          </p>
          <CodeBlock title="context-with-subscription/scoped-store/_components/use-store-selector.ts" highlightLines={[4]}>{`
export function useStoreSelector<T, S>(store: Store<T>, selector: (state: T) => S) {
  const getSnapshot = () => selector(store.getState());
  // 세 번째 인자는 서버 렌더와 hydration에서 쓴다
  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}
`}</CodeBlock>
          <CodeBlock title="context-with-subscription/scoped-store/_components/product-store.tsx" highlightLines={[8, 12]}>{`
function useProductStore() {
  const store = useContext(ProductStoreContext);
  if (store === null) throw new Error("ProductStoreProvider 안에서만 쓸 수 있습니다");
  return store;
}

export function useProductSelector<S>(selector: (state: ProductState) => S) {
  return useStoreSelector(useProductStore(), selector);
}

export function useSetProductState() {
  return useProductStore().setState;
}
`}</CodeBlock>
          <p>
            책은 <code>use-subscription</code> 패키지의 <code>useSubscription</code>을 씁니다. 이 패키지의 README에는{" "}
            <code>useSyncExternalStore</code>로 옮기라는 안내가 있습니다. 패키지는 더 업데이트되지 않습니다. 코드에서
            달라지는 점은 두 가지입니다.
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              책의 방식은 <code>getCurrentValue</code>와 <code>subscribe</code>를 묶은 객체를 <code>useMemo</code>로
              고정합니다. 그래서 selector를 컴포넌트 밖에 두거나 <code>useCallback</code>으로 감싸야 재구독을 막습니다.{" "}
              <code>useSyncExternalStore</code>는 <code>subscribe</code>의 참조가 바뀔 때 다시 구독합니다. 여기서는{" "}
              <code>store.subscribe</code>가 그대로라서 selector를 컴포넌트 안에 써도 재구독하지 않습니다.
            </li>
            <li>
              <code>use-subscription</code> 1.13.0은 서버 값을 읽는 세 번째 인자를 넘기지 않습니다. 서버 렌더에서 이
              인자가 없으면 React는 <code>Missing getServerSnapshot</code> 오류를 냅니다. 그래서 직접{" "}
              <code>useSyncExternalStore</code>를 부르고 세 번째 인자를 넘겼습니다.
            </li>
          </ul>
        </SubSection>

        <SubSection title="Provider가 없을 때 오류를 낼지 기본 스토어를 쓸지 정한다">
          <p>
            책은 <code>createContext</code>의 기본값에 스토어를 하나 만들어 넣습니다. 그러면 Provider 밖의 컴포넌트는
            모두 이 기본 스토어를 함께 읽습니다.
          </p>
          <CodeBlock title="기본 스토어를 두는 방식">{`
const ProductStoreContext = createContext<Store<ProductState>>(
  // Provider가 없는 컴포넌트가 함께 쓰는 스토어
  createStore<ProductState>({ quantity: 1, color: "검정" }),
);
`}</CodeBlock>
          <p>
            앱 전체가 쓰는 값이 있고 특정 영역만 다른 값을 쓴다면 이 방식이 맞습니다. 다만 Provider를
            빠뜨려도 오류가 나지 않고 다른 곳과 값이 섞입니다. 또 기본 스토어는 모듈 상태라서, 서버 렌더 중에 값을 바꾸면
            다른 요청에도 보입니다. 비교 화면은 패널마다 스토어가 있어야 하므로 이 글은 <code>null</code>과 오류를
            택했습니다. 이 검사를 함수로 묶는 방법은{" "}
            <Link href="/topics/context-state/state-context-factory" className={link}>
              19.2
            </Link>
            에 있습니다.
          </p>
        </SubSection>

        <SubSection title="+1을 누르면 일어나는 일">
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              상품 A의 <code>setState</code>가 A 스토어의 값을 바꿉니다.
            </li>
            <li>A 스토어가 자기를 구독한 수량 훅과 색상 훅에 알립니다.</li>
            <li>각 훅이 selector로 값을 다시 읽어 이전 값과 비교합니다.</li>
            <li>수량만 달라졌으므로 A의 수량 카드만 다시 렌더됩니다. B 스토어는 아무것도 알리지 않습니다.</li>
          </ol>
          <ScopedStoreDemo />
        </SubSection>
      </Section>

      <Section label="비교" title="Provider로 나누면 누른 패널의 바뀐 카드만 렌더된다">
        <OutcomeTable
          columns={["모듈 스토어 하나", "Provider마다 스토어"]}
          rows={[
            {
              action: "상품 A의 +1을 누른다",
              results: ["A와 B의 수량 카드가 함께 바뀌고 렌더됩니다", "A의 수량 카드만 바뀌고 렌더됩니다"],
            },
            {
              action: "상품 A의 색을 바꾼다",
              results: ["A와 B의 색상 카드가 함께 바뀝니다", "A의 색상 카드만 바뀝니다"],
            },
            {
              action: "패널을 하나 더 만든다",
              results: [
                "따로 관리하려면 스토어와 컴포넌트를 복제합니다",
                "Provider를 하나 더 두고 같은 컴포넌트를 씁니다",
              ],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              두 패널의 수량을 합산하는 컴포넌트는 만들기 어렵습니다. 컴포넌트는 가장 가까운 스토어 하나만 읽습니다.
            </li>
            <li>React 밖의 코드는 Provider 안에서 만든 스토어를 가져올 수 없습니다.</li>
            <li>
              Provider가 마운트 해제되면 스토어의 값도 사라집니다. 페이지를 옮겨도 남아야 하는 값은 Provider를 더 위에
              두어야 합니다.
            </li>
            <li>
              <code>initialState</code>는 처음 한 번만 쓰입니다. 나중에 prop을 바꿔도 스토어는 바뀌지 않습니다.
            </li>
            <li>
              selector가 호출할 때마다 새 객체를 돌려주면 무한 렌더가 일어납니다(
              <Link href="/topics/use-sync-external-store/snapshot-pitfalls" className={link}>
                10.6
              </Link>
              ).
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/context-with-subscription" className={link}>
          ← 개요: Context와 구독 함께 쓰기
        </Link>
        <span />
      </PostFooter>
    </article>
  );
}
