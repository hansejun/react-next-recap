import Link from "next/link";
import { BookSource } from "@/components/book-source";
import { Callout, CodeBlock, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { PlacementDiagram } from "./_components/placement-diagram";

const LIFTING = "/topics/local-and-global-state/lifting-content";
const link = "underline underline-offset-4";
const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 align-top dark:divide-neutral-800";

export default function LocalAndGlobalStatePage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="상태 관리 · 지역 상태와 전역 상태"
        title="지역 상태와 전역 상태"
        summary="상태는 쓰는 컴포넌트 가까이에 두는 것에서 시작합니다. 여러 컴포넌트가 함께 쓰면 공통 부모로 올립니다. props로 넘기기 어렵거나 값의 원본이 React 밖에 있을 때 전역 상태를 씁니다."
      />

      <Section title="왜 필요한가">
        <p>
          상태를 둔 위치에 따라 두 가지가 정해집니다. 그 값을 읽고 바꿀 수 있는 컴포넌트와, 값이 바뀔 때 다시 렌더되는
          범위입니다. React는 state를 가진 컴포넌트가 업데이트되면 그 아래 컴포넌트도 기본으로 다시 렌더합니다.
        </p>
        <p>
          그래서 모든 값을 맨 위에 두면 어디서든 쓸 수 있지만 렌더 범위가 넓어집니다. 반대로 컴포넌트 안에만 두면 옆
          컴포넌트가 그 값을 읽을 방법이 없습니다.
        </p>
      </Section>

      <Section title="한눈에 보기: 상태 위치를 고르는 순서">
        <p>아래 흐름도는 값 하나를 놓고 위에서부터 묻는 순서입니다.</p>
        <PlacementDiagram />
      </Section>

      <Section title="지역 상태와 전역 상태의 정의">
        <p>
          지역 상태는 컴포넌트 하나에 속하고 밖에서 직접 접근할 수 없는 상태입니다. 전역 상태는 지역 상태가 아닌
          상태입니다. 즉 특정 컴포넌트에 속하지 않고 여러 컴포넌트가 함께 씁니다.
        </p>
        <CodeBlock title="지역 상태: 값과 setter가 컴포넌트 안에만 있다">{`
function SortSelect() {
  // 다른 컴포넌트는 sort를 읽거나 바꿀 수 없다
  const [sort, setSort] = useState("popular");
  return (
    <select value={sort} onChange={(e) => setSort(e.target.value)}>
      <option value="popular">인기순</option>
      <option value="price">가격순</option>
    </select>
  );
}
`}</CodeBlock>
        <SubSection title="전역 상태라는 말이 가리키는 두 가지">
          <p>
            저자는 전역 상태라는 말에 두 가지 뜻이 섞여 있다고 설명합니다. 하나는{" "}
            <Term description="프로그램 전체에 하나만 있는 객체나 값.">싱글턴</Term>이고, 다른 하나는 여러 컴포넌트가
            함께 쓰는 공유 상태입니다. 공유 상태는 하나일 필요가 없습니다.
          </p>
          <CodeBlock title="공유하지만 하나가 아닌 상태">{`
function createCoupon() {
  let rate = 0;
  return {
    apply: (price: number) => price * (1 - rate),
    change: (next: number) => { rate = next; },
  };
}

const foodCoupon = createCoupon();
const bookCoupon = createCoupon(); // foodCoupon과 rate를 따로 가진다

foodCoupon.change(0.1);
foodCoupon.apply(10000); // 9000
bookCoupon.apply(10000); // 10000
`}</CodeBlock>
          <p>
            React에서는 Context Provider를 두 곳에 두면 하위 트리마다 다른 값을 함께 씁니다. 이 구조는{" "}
            <Link href="/topics/context-state" className={link}>
              Context로 상태 공유하기
            </Link>
            에서 다룹니다.
          </p>
        </SubSection>
      </Section>

      <Section title="끌어올리기">
        <p>
          <Term description="두 컴포넌트가 함께 쓰는 state를 가장 가까운 공통 부모로 옮기고, 값과 변경 함수를 props로 내려 주는 방법. lifting state up이라고 부릅니다.">
            상태 끌어올리기
          </Term>
          는 함께 쓰는 state를 공통 부모에 두는 방법입니다. 가격 입력란과 결과 수가 같은 <code>maxPrice</code>를 쓰면
          부모가 값을 가집니다. 끌어올린 값은 여전히 부모 컴포넌트의 지역 상태입니다.
        </p>
        <CodeBlock title="상태를 공통 부모로 끌어올린 모양">{`
function SearchPage() {
  const [maxPrice, setMaxPrice] = useState(20000);
  return (
    <>
      <PriceInput value={maxPrice} onChange={setMaxPrice} />
      <ResultCount maxPrice={maxPrice} />
    </>
  );
}
`}</CodeBlock>
        <p>
          부모가 다시 렌더되면 그 값을 쓰지 않는 자식도 함께 렌더됩니다. 이 렌더는 내용(JSX)을 위에서 만들어 넘기면
          피할 수 있습니다.{" "}
          <Link href={LIFTING} className={link}>
            18.1 내용 끌어올리기: JSX를 children으로 넘기기
          </Link>
          에서 직접 눌러 비교합니다.
        </p>
      </Section>

      <Section title="prop drilling">
        <p>
          prop drilling은 값을 쓰지 않는 중간 컴포넌트가 아래로 전달하려고 props를 받는 상황입니다. 아래 코드에서{" "}
          <code>Sidebar</code>와 <code>FilterPanel</code>은 <code>maxPrice</code>를 화면에 쓰지 않습니다.
        </p>
        <CodeBlock title="중간 컴포넌트를 거쳐 값을 넘기는 코드">{`
function SearchPage() {
  const [maxPrice, setMaxPrice] = useState(20000);
  return <Sidebar maxPrice={maxPrice} setMaxPrice={setMaxPrice} />;
}

// 받은 값을 그대로 넘기기만 한다
function Sidebar({ maxPrice, setMaxPrice }) {
  return <FilterPanel maxPrice={maxPrice} setMaxPrice={setMaxPrice} />; // [!code highlight]
}

function FilterPanel({ maxPrice, setMaxPrice }) {
  return <PriceInput value={maxPrice} onChange={setMaxPrice} />; // [!code highlight]
}
`}</CodeBlock>
        <p>
          props 전달 자체는 잘못이 아닙니다. 값이 어디서 오는지 코드에 그대로 보입니다. 문제는 두 가지가 커질 때입니다.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>값이나 함수 이름이 바뀔 때 중간 컴포넌트까지 모두 고쳐야 합니다.</li>
          <li>값이 바뀌면 중간 컴포넌트도 다시 렌더됩니다.</li>
        </ul>
        <p>
          전역 상태를 쓰기 전에 합성을 먼저 시도할 수 있습니다. <code>SearchPage</code>가 <code>PriceInput</code>을 직접
          만들어 <code>Sidebar</code>에 <code>children</code>으로 넘기면 중간 컴포넌트는 값을 받지 않습니다.
        </p>
        <CodeBlock title="children으로 넘겨 중간 전달을 없앤 코드">{`
function SearchPage() {
  const [maxPrice, setMaxPrice] = useState(20000);
  return (
    <Sidebar>
      <PriceInput value={maxPrice} onChange={setMaxPrice} />
    </Sidebar>
  );
}

function Sidebar({ children }) {
  return <aside>{children}</aside>;
}
`}</CodeBlock>
        <p>
          이 코드는 props 전달 문제만 풉니다. state가 <code>SearchPage</code>에 있으므로 값이 바뀌면{" "}
          <code>SearchPage</code>와 <code>Sidebar</code>는 다시 렌더됩니다.
        </p>
      </Section>

      <Section title="상태가 이미 React 밖에 있는 경우">
        <p>
          값의 원본이 React 밖에 있을 때도 전역 상태를 씁니다. 예를 들어 인증 라이브러리가 React와 상관
          없이 로그인 정보를 받아 두면, 컴포넌트는 그 값을 가져다 써야 합니다. localStorage나 온라인 상태 같은 브라우저
          값도 같습니다.
        </p>
        <p>
          이런 값을 <code>useState</code>에 복사하면 원본과 복사본을 맞추는 코드가 필요합니다. React는 원본을 직접
          구독하는{" "}
          <Link href="/topics/use-sync-external-store" className={link}>
            useSyncExternalStore
          </Link>
          를 제공합니다. 컴포넌트 밖의 변수를 스토어로 만드는 방법은{" "}
          <Link href="/topics/module-state" className={link}>
            모듈 상태와 구독
          </Link>
          에서 다룹니다.
        </p>
      </Section>

      <Section title="주의할 점">
        <Callout title="여러 곳에서 쓴다고 바로 전역 상태가 되지는 않습니다">
          공통 부모가 가깝고 전달이 한두 단계면 props가 더 단순합니다. 저자도 지역 상태를 기본으로 쓰고 전역 상태는
          보조로 쓰라고 권합니다.
        </Callout>
        <Callout title="전역 상태는 바꾸는 곳을 찾기 어렵습니다">
          어느 컴포넌트든 값을 바꿀 수 있으면, 화면의 값이 왜 바뀌었는지 찾을 범위가 앱 전체가 됩니다. 값을 바꾸는 함수를
          몇 개로 정해 두면 찾을 곳이 줄어듭니다.
        </Callout>
        <Callout title="서버에서 받은 데이터는 따로 판단합니다">
          API 응답은 원본이 서버에 있습니다. 전역 상태에 복사하기 전에 캐시와 재요청을 맡는 도구(프레임워크의 데이터
          요청 기능, TanStack Query 등)가 필요한지 먼저 봅니다.
        </Callout>
      </Section>

      <Section title="정리">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">방법</th>
                <th className="py-2 pr-4 font-medium">쓸 때</th>
                <th className="py-2 font-medium">치르는 비용</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              <tr>
                <td className="py-3 pr-4 font-medium text-foreground">지역 state</td>
                <td className="py-3 pr-4">컴포넌트 하나가 쓰는 값</td>
                <td className="py-3">옆 컴포넌트가 읽을 수 없습니다</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-foreground">끌어올리기</td>
                <td className="py-3 pr-4">가까운 컴포넌트 몇 개가 함께 쓰는 값</td>
                <td className="py-3">부모 아래의 렌더 범위가 넓어집니다</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-foreground">전역 상태</td>
                <td className="py-3 pr-4">멀리 떨어진 컴포넌트가 함께 쓰거나 원본이 React 밖에 있는 값</td>
                <td className="py-3">값을 바꾸는 곳과 읽는 곳을 코드에서 따라가기 어렵습니다</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="실습">
        <ol className="space-y-2">
          <li>
            <Link href={LIFTING} className={link}>
              내용 끌어올리기: JSX를 children으로 넘기기
            </Link>
          </li>
        </ol>
        <BookSource chapter={2} title="지역 상태와 전역 상태 사용하기">
          책이 말하는 내용 중 저자의 견해는 본문에 저자의 설명이라고 적었습니다.
        </BookSource>
      </Section>

      <PostFooter>
        <Link href="/topics/micro-state-management" className={link}>
          ← 이전 주제: 마이크로 상태 관리
        </Link>
        <Link href={LIFTING} className={link}>
          다음: 내용 끌어올리기 →
        </Link>
      </PostFooter>
    </article>
  );
}
