import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { EffectProductDemo, SyncProductDemo } from "./_components/product-demo";

const link = "underline underline-offset-4";

export default function ChangingSelectorPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="모듈 상태와 구독 · 20.2"
        title="selector가 바뀔 때 이전 값이 보이는 문제"
        summary="useState와 useEffect로 만든 useStoreSelector는 selector가 바뀐 첫 렌더에서 이전 selector의 결과를 돌려줍니다. 상품을 바꾸는 카드의 커밋 기록으로 확인하고, useSyncExternalStore로 바꿉니다."
      />

      <Section label="문제" title="상품을 바꾸면 새 이름과 이전 재고가 한 번 커밋된다">
        <p>
          재고 스토어에서 고른 상품의 재고만 읽는 카드가 있습니다. 상품 id가 바뀌면 selector도 바뀝니다.{" "}
          <code>useCallback</code>은 <code>productId</code>가 같을 때 같은 selector를 유지합니다. <code>useRecordCommit</code>은
          카드가 커밋한 상품 이름과 재고를 기록(<code>effectLog</code>)에 적는 훅입니다.
        </p>
        <CodeBlock title="module-state/changing-selector/_components/product-demo.tsx" highlightLines={[6, 7]}>{`
const inventory = createStore({ stock: { keyboard: 12, mouse: 30, monitor: 4 } });

function EffectStockCard({ productId }) {
  // productId가 바뀌면 selector도 새 함수가 된다
  const selectStock = useCallback((s) => s.stock[productId], [productId]);
  const stock = useStoreSelectorWithEffect(inventory, selectStock);
  useRecordCommit(effectLog, productId, stock); // 커밋한 값을 기록한다
  // ... 상품 이름과 stock을 보여 준다
}
`}</CodeBlock>
        <p>
          커밋은 React가 렌더 결과를 DOM에 반영하는 단계입니다. 아래 훅은 selector의 결과를 state에 담고, effect에서
          갱신합니다. <code>createStore</code>는{" "}
          <Link href="/topics/module-state/subscription" className={link}>
            20.1
          </Link>
          에서 만든 스토어이고, <code>Store</code>는 그 반환 타입입니다.
        </p>
        <CodeBlock title="module-state/changing-selector/_components/use-store-selector.ts" highlightLines={[11]}>{`
export function useStoreSelectorWithEffect<T extends object, S>(
  store: Store<T>,
  selector: (state: T) => S,
) {
  // 처음 마운트할 때의 selector 결과만 초깃값이 된다
  const [value, setValue] = useState(() => selector(store.getState()));

  useEffect(() => {
    const unsubscribe = store.subscribe(() => setValue(selector(store.getState())));
    // 새 selector의 결과는 여기, 커밋이 끝난 뒤에야 state에 들어간다
    setValue(selector(store.getState()));
    return unsubscribe;
  }, [store, selector]);

  return value;
}
`}</CodeBlock>
        <p><code>useRecordCommit</code>은 <code>useLayoutEffect</code>에서 값을 적습니다. 마우스를 눌러 보세요.</p>
        <EffectProductDemo />

        <SubSection title="마우스를 눌렀을 때의 순서">
          <ol className="list-decimal pl-5">
            <li>
              <code>productId</code>가 <code>mouse</code>로 바뀌고 카드가 렌더됩니다. <code>value</code>는 state에 남아
              있는 키보드의 재고 12입니다.
            </li>
            <li>React가 &quot;마우스 재고 12개&quot;를 DOM에 커밋합니다.</li>
            <li>
              selector가 바뀌었으므로 effect가 이전 구독을 해제하고 새로 구독한 뒤 <code>setValue(30)</code>을 부릅니다.
            </li>
            <li>카드가 다시 렌더되고 &quot;마우스 재고 30개&quot;를 커밋합니다.</li>
          </ol>
          <p>
            위 버튼처럼 클릭으로 바뀔 때는 React가 화면을 그리기 전에 effect를 실행할 수 있습니다. 그래서 눈에는 틀린
            값이 보이지 않을 수 있습니다. 그래도 DOM에는 틀린 값이 한 번 쓰였고, 그 커밋의{" "}
            <code>useLayoutEffect</code>는 그 값을 읽습니다. 타이머나 네트워크 응답처럼 클릭이 아닌 경로로 바뀌면 React는
            보통 화면을 먼저 그리고 effect를 실행합니다(<code>useEffect</code> 공식 문서). 이때는 틀린 값이 화면에 보일 수
            있습니다.
          </p>
        </SubSection>
      </Section>

      <Section label="해결" title="렌더할 때 지금의 selector로 스토어를 읽는다">
        <p>
          state에 결과를 저장해 두지 않으면 지난 selector의 결과가 남을 곳이 없습니다.{" "}
          <code>useSyncExternalStore</code>는 렌더할 때마다 <code>getSnapshot</code>을 불러 값을 읽습니다.{" "}
          <code>getSnapshot</code>이 이번 렌더의 selector를 쓰므로 첫 렌더부터 새 상품의 재고가 나옵니다.
        </p>
        <CodeBlock title="module-state/changing-selector/_components/use-store-selector.ts" highlightLines={[5]}>{`
export function useStoreSelector<T extends object, S>(
  store: Store<T>,
  selector: (state: T) => S,
) {
  const getSnapshot = () => selector(store.getState());
  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}
`}</CodeBlock>
        <p>
          카드는 <code>useCallback</code> 없이 인라인 selector를 넘깁니다. 구독은 <code>store.subscribe</code>의 참조가
          바뀔 때만 다시 맺기 때문입니다.
        </p>
        <CodeBlock title="module-state/changing-selector/_components/product-demo.tsx" highlightLines={[3]}>{`
// syncLog는 이 카드의 커밋 기록이다
function SyncStockCard({ productId }) {
  const stock = useStoreSelector(inventory, (s) => s.stock[productId]);
  useRecordCommit(syncLog, productId, stock);
  // ...
}
`}</CodeBlock>
        <SyncProductDemo />

        <SubSection title="use-subscription 패키지는 이제 감싸기만 한다">
          <p>
            책은 이 문제를 React 팀의 <code>use-subscription</code> 패키지로 피합니다. React 18 이전의 방법입니다. 지금
            배포된 1.13.0은 <code>use-sync-external-store</code>의 훅을 한 줄로 감싼 것이고, 패키지 설명은 더 갱신하지
            않는다고 밝힙니다. 새 코드에서는 <code>useSyncExternalStore</code>를 직접 씁니다.
          </p>
        </SubSection>

        <SubSection title="key로 카드를 새로 만드는 방법">
          <p>
            훅을 고칠 수 없다면 <code>{"<EffectStockCard key={productId} />"}</code>로 상품마다 새 카드를 만들 수
            있습니다. 새로 마운트하면 <code>useState</code>의 초깃값을 다시 계산합니다. 대신 카드 안의 다른 state도 함께
            초기화됩니다.
          </p>
        </SubSection>
      </Section>

      <Section label="비교" title="첫 커밋부터 새 상품의 재고가 담긴다">
        <OutcomeTable
          actionLabel="상황"
          columns={["useState와 useEffect", "useSyncExternalStore"]}
          rows={[
            {
              action: "키보드에서 마우스로 바꿈",
              results: [
                "마우스 12개를 커밋한 뒤 마우스 30개를 다시 커밋합니다",
                "마우스 30개를 한 번 커밋합니다",
              ],
            },
            {
              action: "selector를 인라인으로 넘김",
              results: [
                "렌더할 때마다 구독을 해제하고 다시 맺습니다",
                "구독은 그대로이고 렌더 중에 새 selector로 읽습니다",
              ],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              selector가 매번 새 객체나 배열을 돌려주면 <code>useSyncExternalStore</code>는 렌더를 끝없이 반복합니다.{" "}
              <Link href="/topics/use-sync-external-store/snapshot-pitfalls" className={link}>
                10.6 getSnapshot과 subscribe의 함정
              </Link>
              을 보세요.
            </li>
            <li>
              스토어 변경으로 생긴 렌더는 <code>startTransition</code>으로 감싸도 동기 렌더가 됩니다.{" "}
              <Link href="/topics/use-sync-external-store/transition-limit" className={link}>
                10.7 트랜지션과 함께 쓸 때의 한계
              </Link>
              에서 다룹니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/module-state/subscription" className={link}>
          ← 이전: 모듈 변수를 구독으로 연결하기
        </Link>
        <Link href="/topics/module-state" className={link}>
          개요: 모듈 상태와 구독 →
        </Link>
      </PostFooter>
    </article>
  );
}
