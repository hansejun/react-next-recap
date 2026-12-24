import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { ConditionalHookDemo, SplitComponentDemo } from "./_components/order-demos";

const link = "underline underline-offset-4";

export default function RulesOfHooksPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="custom hook · 36.1"
        title="훅의 규칙: 조건문 안에서 부르면 생기는 오류"
        summary="주문서에서 쿠폰 칸을 켜는 순간 화면이 오류로 바뀝니다. 쿠폰을 쓸 때만 useState를 불러서 훅의 개수가 달라졌기 때문입니다. React는 훅을 부른 순서로 값을 찾으므로, 조건은 별도 컴포넌트나 effect 안으로 옮깁니다."
      />

      <Section label="문제" title="쿠폰 칸을 켜면 주문서가 사라진다">
        <p>쿠폰을 쓸 때만 쿠폰 번호 state가 필요하다고 생각해 조건문 안에서 <code>useState</code>를 불렀습니다.</p>
        <ConditionalHookDemo />
        <p>
          쿠폰 쓰기를 누르면 이전 렌더보다 훅이 많다는 오류가 납니다. 입력하던 배송 메모도 함께 사라집니다.
        </p>
        <CodeBlock title="custom-hooks/rules-of-hooks/_components/order-demos.tsx (개선 전)">{`
function OrderForm({ withCoupon }: { withCoupon: boolean }) {
  const [memo, setMemo] = useState("");
  if (withCoupon) {
    const [code, setCode] = useState(""); // [!code highlight]
    // ... 쿠폰 번호 입력 칸
  }
  // ... 배송 메모 입력 칸
}
`}</CodeBlock>
      </Section>

      <Section label="해결" title="훅은 항상 같은 순서로 부르고, 조건은 다른 자리로 옮긴다">
        <SubSection title="1. React는 부른 순서로 값을 찾는다">
          <p>
            <code>useState(&quot;&quot;)</code>에는 이름이 없습니다. React는 첫 번째로 부른 훅에 첫 번째 저장 칸을, 두 번째 훅에 두
            번째 칸을 돌려줍니다. 조건에 따라 앞의 훅을 건너뛰면 뒤의 훅이 다른 칸의 값을 받습니다. 개수가 달라지면 React가 오류를
            냅니다.
          </p>
          <OutcomeTable
            actionLabel="부른 순서"
            columns={["쿠폰을 쓰지 않는 렌더", "쿠폰을 쓰는 렌더"]}
            rows={[
              { action: "첫 번째", results: ["배송 메모", "배송 메모"] },
              { action: "두 번째", results: ["없음", "쿠폰 번호: 저장된 칸이 없어 오류"] },
            ]}
          />
        </SubSection>
        <SubSection title="2. 조건이 있는 부분을 컴포넌트로 나눈다">
          <p>컴포넌트마다 훅 순서를 따로 셉니다. 쿠폰 칸을 컴포넌트로 나누면 나타날 때 훅도 함께 생깁니다.</p>
          <CodeBlock title="custom-hooks/rules-of-hooks/_components/order-demos.tsx (개선 후)">{`
function CouponField() {
  const [code, setCode] = useState(""); // [!code highlight]
  return <input value={code} onChange={(event) => setCode(event.target.value)} />;
}

function OrderForm({ withCoupon }: { withCoupon: boolean }) {
  const [memo, setMemo] = useState("");
  return (
    <>
      <input value={memo} onChange={(event) => setMemo(event.target.value)} />
      {withCoupon && <CouponField />}
    </>
  );
}
`}</CodeBlock>
          <SplitComponentDemo />
          <p>쿠폰 칸을 켜도 배송 메모가 남습니다. 끄면 쿠폰 번호 state는 사라집니다.</p>
        </SubSection>
        <SubSection title="3. effect는 조건을 안으로 옮긴다">
          <p>effect를 조건에 따라 실행하려면 훅은 항상 부르고, effect 함수 안에서 조건을 검사합니다.</p>
          <CodeBlock title="사용 예">{`
if (isOpen) useEffect(() => subscribe(), []); // [!code --]
useEffect(() => { // [!code ++]
  if (!isOpen) return; // [!code ++]
  return subscribe(); // 구독하고 해제 함수를 돌려준다
}, [isOpen]); // [!code ++]
`}</CodeBlock>
        </SubSection>
        <SubSection title="4. 부르는 자리의 규칙">
          <ul className="list-disc space-y-1 pl-5">
            <li>조건문, 반복문, 중첩 함수, <code>try</code> 블록 안에서 부르지 않습니다.</li>
            <li><code>return</code>보다 앞에서 부릅니다. 일찍 끝나는 <code>return</code> 뒤의 훅도 조건부 호출입니다.</li>
            <li>함수 컴포넌트와 custom hook 안에서만 부릅니다.</li>
          </ul>
          <p>
            책이 나온 뒤 예외가 하나 생겼습니다. React 19의 <code>use()</code>는 조건문과 반복문 안에서 부를 수 있습니다.{" "}
            <Link href="/topics/suspense-data-fetching/use-promise" className={link}>
              39.1
            </Link>
            에서 다룹니다.
          </p>
        </SubSection>
      </Section>

      <Section label="성과" title="쿠폰 칸을 켜고 꺼도 주문서가 남는다">
        <OutcomeTable
          columns={["조건문 안의 훅", "컴포넌트로 나눔"]}
          rows={[
            {
              action: "쿠폰 쓰기를 누른다",
              results: ["React 오류로 주문서가 사라집니다", "쿠폰 칸이 나타나고 배송 메모가 남습니다"],
            },
            {
              action: "린트를 실행한다",
              results: [
                <>
                  <code>react-hooks/rules-of-hooks</code>가 오류를 냅니다
                </>,
                "통과합니다",
              ],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              쿠폰을 껐다 켜면 입력한 번호가 사라집니다. 남겨야 한다면 state를 <code>OrderForm</code>에 두고 항상 부릅니다.
            </li>
            <li>
              린트를 끄면 실행하기 전에는 알 수 없습니다. 훅의 개수가 같고 순서만 바뀌면 오류 없이 값이 뒤바뀌기도 합니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/custom-hooks" className={link}>
          ← 개요: custom hook 만들기
        </Link>
        <Link href="/topics/custom-hooks/use-fetch" className={link}>
          다음: useFetch →
        </Link>
      </PostFooter>
    </article>
  );
}
