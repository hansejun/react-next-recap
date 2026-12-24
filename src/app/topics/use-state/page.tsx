import Link from "next/link";
import { BookSource } from "@/components/book-source";
import { Callout, CodeBlock, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { RenderSnapshotDiagram } from "./_components/render-snapshot-diagram";

const link = "underline underline-offset-4";

export default function UseStatePage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="React · Next.js · useState"
        title="useState"
        summary="컴포넌트 안의 일반 변수를 바꿔도 화면은 그대로입니다. useState에 값을 맡기면 React가 값을 보관하고, 바뀔 때 화면을 다시 그립니다. 값을 몇 개로 나누고 무엇을 state로 두지 않을지 정하는 기준을 정리합니다."
      />

      <Section title="왜 필요한가">
        <p>
          일반 변수로는 화면을 바꿀 수 없습니다. 이유는 두 가지입니다. 첫째, 변수를 바꿔도 React는 다시 렌더할 이유를 알지
          못합니다. 둘째, 다시 렌더하면 함수가 처음부터 실행되어 변수도 처음 값으로 돌아갑니다.
        </p>
        <CodeBlock title="화면이 바뀌지 않는 코드">{`
function CategoryTabs() {
  let category = "회의실"; // 렌더할 때마다 "회의실"로 다시 시작한다

  return <button onClick={() => { category = "장비"; }}>{category}</button>;
}
`}</CodeBlock>
        <p>
          <code>useState</code>는 값을 컴포넌트 밖, React 안에 저장합니다. 컴포넌트는 렌더할 때마다 저장된 값을 돌려받습니다.
          값을 바꾸는 함수를 부르면 React가 그 컴포넌트를 다시 렌더합니다.
        </p>
        <RenderSnapshotDiagram />
      </Section>

      <Section title="핵심 개념">
        <SubSection title="값과 setter를 배열로 돌려받는다">
          <p>
            배열이므로 이름은 받는 쪽이 정합니다. 한 컴포넌트에서 여러 번 불러도 되고, React는 부른 순서로 어느 값인지
            구분합니다.
          </p>
          <CodeBlock title="사용 예" highlightLines={[2, 3]}>{`
function RentalList() {
  const [category, setCategory] = useState("회의실");
  const [showDetails, setShowDetails] = useState(false);

  return (
    <>
      <button onClick={() => setCategory("장비")}>{category}</button>
      <input type="checkbox" checked={showDetails} onChange={(e) => setShowDetails(e.target.checked)} />
    </>
  );
}
`}</CodeBlock>
        </SubSection>

        <SubSection title="setter는 이전 값을 통째로 바꾼다">
          <p>
            클래스의 <code>this.setState</code>는 넘긴 객체를 이전 state에 합칩니다. <code>useState</code>의 setter는 합치지 않고
            넘긴 값으로 바꿉니다. 그래서 객체를 state로 두면 바꾸지 않은 필드도 함께 넘겨야 합니다.{" "}
            <Link href="/topics/use-state/object-state" className={link}>
              29.2
            </Link>
            에서 필드가 사라지는 화면을 확인합니다.
          </p>
        </SubSection>

        <SubSection title="처음 값의 계산이 오래 걸리면 함수를 넘긴다">
          <p>
            <code>useState(readCart())</code>는 렌더할 때마다 <code>readCart</code>를 부릅니다. 돌려받은 값은 처음 한 번만 쓰이고
            그 뒤로는 버려집니다. 함수 자체를 넘기면 React가 처음 렌더할 때만 부릅니다.
          </p>
          <CodeBlock title="지연 초기화">{`
// readCart(): localStorage의 장바구니를 읽어 배열로 돌려주는 함수
const [cart, setCart] = useState(readCart()); // [!code --]
const [cart, setCart] = useState(readCart); // [!code ++]
`}</CodeBlock>
          <p>
            Next.js에서는 이 컴포넌트의 첫 렌더가 서버에서도 실행됩니다. 서버에는 <code>localStorage</code>가 없으므로 위 코드를
            그대로 쓰면 오류가 납니다. 대신 쓸 방법은{" "}
            <Link href="/topics/hydration/browser-only" className={link}>
              09.2 브라우저에만 있는 값
            </Link>
            에 있습니다.
          </p>
        </SubSection>

        <SubSection title="state를 나누는 기준">
          <p>
            따로 바뀌는 값은 <code>useState</code>를 나눠 부릅니다. 항상 함께 바뀌는 값은 객체 하나나 reducer로 묶습니다. 다른
            값에서 계산할 수 있으면 state로 두지 않습니다. 예를 들어 목록과 검색어가 있으면 걸러 낸 목록은 렌더하면서 계산합니다.
          </p>
        </SubSection>
      </Section>

      <Section title="주의할 점">
        <Callout title="setter를 부른 직후에도 변수는 이전 값이다">
          <code>setCategory(&quot;장비&quot;)</code> 다음 줄에서 <code>category</code>를 읽으면 아직 &quot;회의실&quot;입니다. 바뀐
          값은 다음 렌더에서 나옵니다. 이전 값을 바탕으로 여러 번 바꿀 때는 업데이트 함수를 넘깁니다.{" "}
          <Link href="/topics/micro-state-management/bailout" className={link}>
            17.1 bailout과 업데이트 함수
          </Link>
          에서 두 방식을 비교했습니다.
        </Callout>
        <Callout title="함수를 state로 저장할 때는 한 번 더 감싼다">
          setter는 함수를 받으면 업데이트 함수로 보고 실행합니다. 함수 자체를 저장하려면{" "}
          <code>{"setFormatter(() => formatPrice)"}</code>처럼 감쌉니다.
        </Callout>
        <Callout title="props로 받은 값을 state에 복사하지 않는다">
          <code>useState(props.name)</code>은 처음 값만 가져옵니다. 부모가 <code>name</code>을 바꿔도 state는 그대로입니다. 편집
          폼처럼 처음 값으로만 쓸 때가 아니면 props를 그대로 읽습니다.
        </Callout>
      </Section>

      <Section title="실습">
        <ol className="space-y-2">
          <li>
            <Link href="/topics/use-state/derived-value" className={link}>
              29.1 파생 값: 계산할 수 있는 값은 state로 두지 않기
            </Link>
          </li>
          <li>
            <Link href="/topics/use-state/object-state" className={link}>
              29.2 객체 state: 바꾸지 않은 필드 유지하기
            </Link>
          </li>
        </ol>
        <BookSource book="hooks-in-action" chapter={2} title="useState 훅으로 컴포넌트 상태 관리하기">
          책은 회사의 자원을 예약하는 앱 하나를 장마다 고쳐 나갑니다. 이 글의 대여 목록은 같은 개념을 작게 다시 만든 예제입니다.
        </BookSource>
      </Section>

      <PostFooter>
        <Link href="/topics/react-hooks" className={link}>
          ← 이전 주제: React 훅
        </Link>
        <Link href="/topics/use-state/derived-value" className={link}>
          다음: 파생 값 →
        </Link>
      </PostFooter>
    </article>
  );
}
