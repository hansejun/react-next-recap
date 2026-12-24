import Link from "next/link";
import { BookSource } from "@/components/book-source";
import { Callout, CodeBlock, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { StoreDiagram } from "./_components/store-diagram";

const link = "underline underline-offset-4";

const COMPARE = [
  ["값이 있는 곳", "Provider 컴포넌트의 state", "JavaScript 모듈의 변수"],
  ["값의 범위", "Provider마다 다른 값을 내려 줄 수 있습니다", "모듈을 import한 모든 곳이 하나를 씁니다"],
  ["React 밖에서 읽고 쓰기", "Provider 안의 함수를 따로 꺼내야 합니다", "함수를 그대로 호출합니다"],
  ["바뀌었을 때 렌더", "React가 그 Context를 읽는 컴포넌트를 렌더합니다", "구독과 비교를 직접 만들어야 합니다"],
];

export default function ModuleStatePage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="상태 관리 · 모듈 상태와 구독"
        title="모듈 상태와 구독"
        summary="컴포넌트 밖의 변수는 어느 컴포넌트에서나 읽고 쓸 수 있지만, 바뀌어도 화면은 그대로입니다. 구독을 더해 스토어를 만들면 값이 바뀔 때 React가 컴포넌트를 다시 렌더합니다."
      />

      <Section title="왜 필요한가">
        <p>
          모듈 상태는 컴포넌트 함수 바깥, JavaScript 모듈의 최상위에 선언한 변수에 담은 값입니다. 파일이 한 번 실행될
          때 만들어지고, 그 파일을 import한 코드가 모두 같은 값을 봅니다.
        </p>
        <p>
          로그인한 사용자나 장바구니처럼 앱 전체에 하나만 있으면 되는 값을 생각해 봅니다. Context로도 내려 줄 수 있지만,
          Context의 장점은 하위 트리마다 다른 값을 줄 수 있다는 데 있습니다. 값이 하나뿐이라면 이 장점은 쓰이지 않습니다.
          책의 저자는 이런 값에는 모듈 상태가 더 맞을 수 있다고 봅니다.
        </p>
        <p>
          문제는 React가 모듈 변수의 변경을 모른다는 점입니다. 그래서 변수를 바꾼 뒤 컴포넌트에 알리는 장치가 필요합니다.
        </p>
      </Section>

      <Section title="핵심 개념">
        <SubSection title="스토어와 구독">
          <p>
            스토어는 상태 하나와 함수 세 개를 묶은 객체입니다. 구독(subscribe)은 값이 바뀌면 불러 달라고 콜백을
            등록하는 일입니다.
          </p>
          <StoreDiagram />
          <p>
            컴포넌트에서는 값을 읽고 바꾸기만 합니다. 아래 코드의 <code>useStore</code>가 구독을 대신 맡습니다. <code>createStore</code>와 <code>useStore</code>는 20.1에서 만듭니다.
          </p>
          <CodeBlock title="사용 예">{`
// 컴포넌트 밖: 초깃값으로 스토어를 만든다
const cartStore = createStore({ count: 0 });

function CartButton() {
  const [state, setState] = useStore(cartStore);
  return (
    <button onClick={() => setState((prev) => ({ ...prev, count: prev.count + 1 }))}>
      담기 {state.count}
    </button>
  );
}
`}</CodeBlock>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[26rem] text-left text-sm">
              <thead className="border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700">
                <tr>
                  <th className="py-2 pr-4 font-medium">함수</th>
                  <th className="py-2 font-medium">하는 일</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                <tr>
                  <td className="py-3 pr-4"><code>getState()</code></td>
                  <td className="py-3">지금 상태를 돌려줍니다</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4"><code>setState(next)</code></td>
                  <td className="py-3">값이나 업데이트 함수를 받아 상태를 바꾸고 구독자에게 알립니다</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4"><code>subscribe(listener)</code></td>
                  <td className="py-3">콜백을 등록하고, 구독 해제 함수를 돌려줍니다</td>
                </tr>
              </tbody>
            </table>
          </div>
        </SubSection>

        <SubSection title="selector">
          <p>
            selector는 상태 전체를 받아 컴포넌트가 쓸 값만 돌려주는 함수입니다. 상태 전체를 구독하면 그 컴포넌트가 쓰지
            않는 필드가 바뀌어도 렌더됩니다. selector의 결과를 구독하면 결과가 달라질 때만 렌더됩니다. 아래의 <code>useStoreSelector</code>는 20.2에서 만듭니다.
          </p>
          <CodeBlock title="사용 예">{`
const shopStore = createStore({ count: 0, coupon: "없음" });

function CartBadge() {
  // coupon만 바뀌면 이 컴포넌트는 다시 렌더되지 않는다
  const count = useStoreSelector(shopStore, (state) => state.count);
  return <span>{count}</span>;
}
`}</CodeBlock>
        </SubSection>

        <SubSection title="Context와 비교">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead className="border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700">
                <tr>
                  <th className="py-2 pr-4 font-medium">항목</th>
                  <th className="py-2 pr-4 font-medium">Context</th>
                  <th className="py-2 font-medium">모듈 상태</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 align-top dark:divide-neutral-800">
                {COMPARE.map(([item, context, moduleState]) => (
                  <tr key={item}>
                    <td className="py-3 pr-4 font-medium text-foreground">{item}</td>
                    <td className="py-3 pr-4">{context}</td>
                    <td className="py-3">{moduleState}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SubSection>

        <SubSection title="지금은 useSyncExternalStore로 구독한다">
          <p>
            책은 React 18 이전을 기준으로 <code>useState</code>와 <code>useEffect</code>로 구독을 만들고,{" "}
            <code>use-subscription</code> 패키지를 소개합니다. React 18부터는 외부 스토어를 구독하는 훅{" "}
            <code>useSyncExternalStore</code>가 React에 들어 있습니다. 새 코드에서는 이 훅을 씁니다. 하위 글에서는 두
            방식의 차이를 직접 확인합니다. 훅의 사용법은{" "}
            <Link href="/topics/use-sync-external-store" className={link}>
              10. useSyncExternalStore
            </Link>
            에 있습니다.
          </p>
        </SubSection>
      </Section>

      <Section title="주의할 점">
        <Callout title="서버에서는 모듈 상태를 요청끼리 공유한다">
          <p>
            Client Component도 서버에서 HTML로 미리 렌더됩니다. 서버 프로세스는 모듈을 한 번 불러와 여러 요청에 다시
            씁니다. 서버에서 실행되는 코드가 사용자별 값을 모듈 변수에 쓰면 다른 사용자의 요청에서 그 값이 보일 수
            있습니다. 모듈 스토어는 브라우저의 이벤트 핸들러와 effect에서만 바꾸고, 요청마다 다른 값은 스토어를 요청마다
            만들어 Context로 내려 줍니다.
          </p>
        </Callout>
        <Callout title="상태는 새 객체로 바꾼다">
          <p>
            <code>state.count += 1</code>처럼 객체를 직접 고치면 참조가 그대로입니다. 그러면 React는 값이 바뀌지 않았다고
            판단해 렌더를 건너뜁니다. <code>{"{ ...state, count: state.count + 1 }"}</code>처럼 새 객체를 만듭니다. 직접
            고쳤을 때의 화면은{" "}
            <Link href="/topics/use-sync-external-store/snapshot-pitfalls" className={link}>
              10.6 getSnapshot과 subscribe의 함정
            </Link>
            에서 볼 수 있습니다.
          </p>
        </Callout>
      </Section>

      <Section title="실습 목록">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <Link href="/topics/module-state/subscription" className={link}>
              20.1 모듈 변수를 구독으로 화면과 연결하기
            </Link>
            : 변수만 바꾸기, <code>useState</code>에 복사하기, 구독하기를 차례로 눌러 봅니다.
          </li>
          <li>
            <Link href="/topics/module-state/changing-selector" className={link}>
              20.2 selector가 바뀔 때 이전 값이 보이는 문제
            </Link>
            : 상품을 바꿀 때 카드가 커밋한 값을 기록으로 확인합니다.
          </li>
        </ul>
        <BookSource chapter={4} title="구독을 이용한 모듈 상태 공유" />
      </Section>

      <PostFooter>
        <span />
        <Link href="/topics/module-state/subscription" className={link}>
          다음: 모듈 변수를 구독으로 연결하기 →
        </Link>
      </PostFooter>
    </article>
  );
}
