import Link from "next/link";
import { BookSource } from "@/components/book-source";
import { Callout, CodeBlock, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { ChoiceMap } from "./_components/choice-map";
import { StockDemo } from "./_components/stock-demo";

const link = "underline underline-offset-4";
const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 align-top dark:divide-neutral-800";

export default function GlobalStateLibrariesPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="상태 관리 · 전역 상태 라이브러리"
        title="전역 상태 라이브러리를 고르는 기준"
        summary="전역 상태 라이브러리는 무관한 렌더를 줄이는 일과 값의 변경을 감지하는 일을 대신 해 줍니다. 라이브러리마다 상태를 두는 위치와 렌더를 줄이는 방식이 다릅니다. 같은 재고 수량을 세 방식으로 읽고 어느 컴포넌트가 다시 렌더되는지 확인합니다."
      />

      <Section title="왜 필요한가">
        <p>
          전역 상태를 직접 만들면 두 가지를 풀어야 합니다. 값을 읽는 쪽의 렌더와, 값을 쓰는 쪽의 변경 감지입니다.
        </p>
        <SubSection title="읽기: 쓰지 않는 값이 바뀌어도 렌더된다">
          <p>
            전역 상태는 보통 여러 값을 담은 객체입니다. 컴포넌트는 그중 일부만 씁니다. 그런데 객체 전체를 구독하면
            관계없는 값이 바뀌어도 다시 렌더됩니다.
          </p>
          <CodeBlock title="이름만 보여 주는데 stock이 바뀌어도 렌더되는 모양">{`
// useWholeState는 전역 객체 전체를 구독한다고 가정한 훅이다
// { name: "머그컵", stock: 12 }
function ProductName() {
  const product = useWholeState(); // [!code highlight]
  return <h2>{product.name}</h2>;
}
`}</CodeBlock>
        </SubSection>
        <SubSection title="쓰기: 객체를 직접 바꾸면 React가 모른다">
          <p>
            컴포넌트 밖의 객체에 값을 대입하면 값은 바뀝니다. 하지만 React에 알리는 코드가 없어 화면은 그대로입니다.
          </p>
          <CodeBlock title="직접 대입과 알림을 보내는 함수">{`
let product = { name: "머그컵", stock: { seoul: 12, busan: 4 } };
const listeners = new Set<() => void>(); // 화면을 다시 읽게 할 구독자

product.stock.seoul = 11; // 값만 바뀌고 아무에게도 알리지 않는다

// 새 객체로 바꾼 뒤 구독자를 부른다
function setSeoulStock(seoul: number) {
  product = { ...product, stock: { ...product.stock, seoul } };
  listeners.forEach((listener) => listener()); // [!code highlight]
}
`}</CodeBlock>
          <p>
            그래서 라이브러리는 변경을 감지할 수 있는 갱신 수단을 정해 둡니다. Zustand는 <code>setState</code> 같은
            함수를, Jotai는 atom의 setter를 씁니다. Valtio는 객체를{" "}
            <Term description="객체의 속성을 읽거나 쓸 때 끼어들 수 있는 JavaScript 내장 기능.">Proxy</Term>로 감싸 대입
            자체를 감지합니다. 구독의 구조는{" "}
            <Link href="/topics/module-state" className={link}>
              모듈 상태와 구독
            </Link>
            에서 다룹니다.
          </p>
        </SubSection>
      </Section>

      <Section title="한눈에 보기: 상태 위치와 렌더 최적화 방식">
        <p>아래 표는 두 기준을 겹쳐 놓았습니다. 세로는 상태를 두는 위치, 가로는 렌더를 줄이는 방식입니다.</p>
        <ChoiceMap />
      </Section>

      <Section title="상태를 두는 위치">
        <p>
          위치는 상태가 언제 생기고 언제 사라지는지를 정합니다. 저자는 이 선택을 데이터 중심과 컴포넌트 중심이라는 두
          접근으로 설명합니다.
        </p>
        <SubSection title="데이터 중심: 모듈 상태">
          <p>
            데이터가 컴포넌트보다 먼저 있거나 React 밖에서도 바뀌면 모듈 상태가 맞습니다. 모듈 상태는 JavaScript 모듈의
            변수입니다. 첫 렌더 전에도, 모든 컴포넌트가 unmount된 뒤에도 남습니다. 대신 값이 하나뿐이라 서버에서는 요청
            사이에 공유되지 않게 주의해야 합니다.
          </p>
        </SubSection>
        <SubSection title="컴포넌트 중심: Provider 아래의 상태">
          <p>
            화면의 컴포넌트를 먼저 정하고 그 컴포넌트가 함께 쓸 값을 만든다면 컴포넌트 생명 주기에 두는 편이 맞습니다.
            Provider가 unmount되면 상태도 사라집니다. Provider를 두 곳에 두면 하위 트리마다 다른 값을 가집니다. 이
            방법은{" "}
            <Link href="/topics/context-with-subscription" className={link}>
              Context와 구독 함께 쓰기
            </Link>
            에서 다룹니다.
          </p>
          <p>두 접근은 한 앱에서 함께 쓸 수 있습니다. 모듈 상태도 하위 트리마다 여러 개 만들 수 있습니다.</p>
        </SubSection>
      </Section>

      <Section title="렌더를 줄이는 세 방식">
        <p>
          세 방식의 차이는 컴포넌트가 상태의 어느 부분을 쓰는지 누가 알려 주느냐입니다. 아래 예는 모두 재고가 10개
          미만인지를 읽습니다.
        </p>
        <SubSection title="1. selector: 읽을 값을 함수로 지정한다">
          <p>
            selector는 상태를 받아 필요한 값만 돌려주는 함수입니다. 라이브러리는 상태가 바뀔 때마다 selector의 결과를
            이전 결과와 비교합니다. 결과가 같으면 렌더하지 않습니다.
          </p>
          <CodeBlock title="global-state-libraries/_components/stock-demo.tsx: Zustand의 selector">{`
import { create } from "zustand";

const useStockStore = create(() => ({ stock: 12 }));

// SelectorCard 안에서. 결과인 true/false가 달라질 때만 렌더한다
const isLow = useStockStore((state) => state.stock < 10); // [!code highlight]
`}</CodeBlock>
          <p>
            범위를 직접 적으므로 수동 방식입니다. 객체나 배열을 새로 만들어 돌려주면 매번 다른 값이 됩니다. 이 문제와
            고치는 방법은{" "}
            <Link href="/topics/zustand" className={link}>
              Zustand
            </Link>
            에서 다룹니다.
          </p>
        </SubSection>
        <SubSection title="2. 속성 접근 추적: 읽은 속성을 기록한다">
          <p>
            속성 접근 추적은 렌더하는 동안 읽은 속성을 Proxy로 기록합니다. 그 속성이 바뀔 때만 다시 렌더합니다.
            selector를 쓸 필요가 없습니다.
          </p>
          <CodeBlock title="global-state-libraries/_components/stock-demo.tsx: Valtio의 useSnapshot">{`
import { proxy, useSnapshot } from "valtio";

const stockState = proxy({ stock: 12 });

// TrackingCard 안에서
const snap = useSnapshot(stockState);
// 기록되는 것은 stock을 읽었다는 사실이다. 10과 비교한 결과는 기록하지 않는다
const isLow = snap.stock < 10; // [!code highlight]
`}</CodeBlock>
          <p>
            계산 결과만 필요하면 <code>useSnapshot</code> 대신 결과만 구독하는 방법이 있습니다. Valtio의{" "}
            <code>subscribe</code>를 React의 <code>useSyncExternalStore</code>에 넘기면 결과가 달라질 때만 렌더합니다. 아래
            코드는 데모에 넣지 않은 대안입니다.
          </p>
          <CodeBlock title="Valtio에서 파생 값만 구독하는 코드">{`
import { useSyncExternalStore } from "react";
import { proxy, subscribe } from "valtio";

const stockState = proxy({ stock: 12 });
const subscribeStock = (onChange: () => void) => subscribe(stockState, onChange);
const readIsLow = () => stockState.stock < 10;

function useIsLow() {
  // 세 번째 인자는 서버 렌더에서 값을 읽는 함수다
  return useSyncExternalStore(subscribeStock, readIsLow, readIsLow); // [!code highlight]
}
`}</CodeBlock>
          <p>
            자세한 동작은{" "}
            <Link href="/topics/valtio" className={link}>
              Valtio
            </Link>
            에서 다룹니다. 컴포넌트의 state에 같은 방식을 쓰는 도구는{" "}
            <Link href="/topics/react-tracked" className={link}>
              React Tracked
            </Link>
            입니다.
          </p>
        </SubSection>
        <SubSection title="3. atom: 상태를 작게 나누고 조합한다">
          <p>
            atom은 따로 구독할 수 있는 작은 상태 단위입니다. 다른 atom을 읽어 값을 계산하는 파생 atom도 만듭니다. 컴포넌트는
            파생 atom의 값이 달라질 때 다시 렌더됩니다.
          </p>
          <CodeBlock title="global-state-libraries/_components/stock-demo.tsx: Jotai의 파생 atom">{`
import { atom, createStore, useAtomValue } from "jotai";

const stockAtom = atom(12);
// get으로 읽은 atom이 의존성이 된다
const isLowAtom = atom((get) => get(stockAtom) < 10); // [!code highlight]
const jotaiStore = createStore(); // atom의 값을 보관하는 곳

// AtomCard 안에서
const isLow = useAtomValue(isLowAtom, { store: jotaiStore });
`}</CodeBlock>
          <p>
            atom은 직접 나누고, 의존성은 라이브러리가 추적합니다. 그래서 저자는 수동과 자동의 중간이라고 설명합니다.
            atom을 나누는 방법은{" "}
            <Link href="/topics/jotai" className={link}>
              Jotai
            </Link>
            에서 다룹니다.
          </p>
        </SubSection>
      </Section>

      <Section title="직접 눌러 비교한다">
        <p>
          아래 데모는 버튼 하나로 세 스토어의 재고 수량을 똑같이 바꿉니다. 세 카드는 수량이 아니라 10개 미만인지만
          보여 줍니다.
        </p>
        <StockDemo />
        <p>
          수량이 12에서 11, 10으로 줄 때는 속성 접근 추적 카드만 렌더됩니다. 화면의 글자는 그대로인데 <code>stock</code>
          을 읽었기 때문입니다. 9가 되는 클릭에서는 판정이 바뀌어 세 카드가 모두 렌더됩니다.
        </p>
      </Section>

      <Section title="주의할 점">
        <Callout title="자동 추적이 항상 더 적게 렌더하지는 않습니다">
          속성을 여러 개 골라 읽을 때는 selector나 메모이제이션을 신경 쓰지 않아도 되어 편합니다. 반대로 위 데모처럼 읽은
          값에서 참·거짓을 계산할 때는 selector가 덜 렌더합니다.
        </Callout>
        <Callout title="Redux와 XState는 비교 대상에 넣지 않았습니다">
          Redux의 단방향 데이터 흐름이나 XState의 상태 머신은 상태가 어떻게 바뀌는지를 설계하는 도구입니다. 지역 상태에도
          쓸 수 있어 이 비교와는 기준이 다릅니다.
        </Callout>
      </Section>

      <Section title="정리: 라이브러리를 고를 때 확인할 세 가지">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">확인할 것</th>
                <th className="py-2 pr-4 font-medium">선택지</th>
                <th className="py-2 font-medium">고를 때 볼 것</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              <tr>
                <td className="py-3 pr-4 font-medium text-foreground">읽고 쓰는 방법</td>
                <td className="py-3 pr-4">갱신 함수, atom setter, 직접 대입</td>
                <td className="py-3">팀이 불변 갱신과 직접 대입 중 어느 쪽에 익숙한지</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-foreground">상태를 두는 위치</td>
                <td className="py-3 pr-4">모듈, 컴포넌트 생명 주기</td>
                <td className="py-3">React 밖에서 바꾸는지, 하위 트리마다 다른 값이 필요한지</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-foreground">렌더를 줄이는 방식</td>
                <td className="py-3 pr-4">selector, 속성 접근 추적, atom</td>
                <td className="py-3">계산한 값을 자주 읽는지, 여러 속성을 골라 읽는지</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="실습">
        <ol className="space-y-2">
          <li>
            <Link href="/topics/zustand" className={link}>
              Zustand
            </Link>
          </li>
          <li>
            <Link href="/topics/jotai" className={link}>
              Jotai
            </Link>
          </li>
          <li>
            <Link href="/topics/valtio" className={link}>
              Valtio
            </Link>
          </li>
          <li>
            <Link href="/topics/react-tracked" className={link}>
              React Tracked
            </Link>
          </li>
          <li>
            <Link href="/topics/comparing-state-libraries" className={link}>
              Zustand · Jotai · Valtio 비교
            </Link>
          </li>
        </ol>
        <BookSource chapter={6} title="전역 상태 관리 라이브러리 소개">
          책은 가상의 훅으로 세 방식을 설명합니다. 이 글은 같은 방식을 Zustand, Valtio, Jotai의 실제 API로 옮겼습니다.
        </BookSource>
      </Section>

      <PostFooter>
        <Link href="/topics/context-with-subscription" className={link}>
          ← 이전 주제: Context와 구독 함께 쓰기
        </Link>
        <Link href="/topics/zustand" className={link}>
          다음 주제: Zustand →
        </Link>
      </PostFooter>
    </article>
  );
}
