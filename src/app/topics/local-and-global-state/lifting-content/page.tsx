import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { ChildrenBannerDemo, InlineBannerDemo } from "./_components/filter-demos";

const OVERVIEW = "/topics/local-and-global-state";
const MEMO = "/topics/patterns/memoization";
const link = "underline underline-offset-4";

export default function LiftingContentPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="지역 상태와 전역 상태 · 18.1"
        title="내용 끌어올리기: JSX를 children으로 넘기기"
        summary="state를 부모로 올리면 그 값과 무관한 자식도 함께 렌더됩니다. 무관한 자식의 JSX를 더 위에서 만들어 children으로 넘기면 memo 없이 렌더 대상에서 빠집니다. 다만 JSX를 만든 컴포넌트가 렌더되면 다시 렌더됩니다."
      />

      <Section label="문제" title="가격 상한을 바꾸면 안내 배너도 다시 렌더된다">
        <p>
          상품 필터에 카드가 세 개 있습니다. 가격 상한과 상품 수는 <code>limit</code> state를 함께 씁니다. 그래서{" "}
          <Link href={OVERVIEW} className={link}>
            state를 부모로 끌어올렸습니다
          </Link>
          . 안내 배너는 <code>limit</code>을 받지 않습니다.
        </p>
        <InlineBannerDemo />
        <p>
          배너의 값은 그대로인데 &quot;값은 그대로인데 렌더&quot;가 표시됩니다. <code>InlineBannerFilter</code>가 다시
          렌더될 때 <code>&lt;DeliveryBanner /&gt;</code>도 다시 실행하기 때문입니다.
        </p>
        <CodeBlock title="local-and-global-state/lifting-content/_components/filter-demos.tsx" highlightLines={[7]}>{`
function InlineBannerFilter() {
  const [limit, setLimit] = useState(20000);
  return (
    <div>
      <PriceControl limit={limit} onRaise={() => setLimit(nextLimit)} />
      <MatchCount limit={limit} />
      <DeliveryBanner />
    </div>
  );
}
`}</CodeBlock>
        <p>
          <code>PriceControl</code>은 상한과 &quot;상한 바꾸기&quot; 버튼을 보여 주고, <code>MatchCount</code>는 상한 이하인 상품 수를
          셉니다. <code>nextLimit</code>은 상한을 1만, 2만, 3만 원 순서로 바꾸는 함수입니다. 렌더 횟수를 세는 코드는
          생략했습니다.
        </p>
      </Section>

      <Section label="해결" title="배너의 JSX를 위에서 만들어 children으로 넘긴다">
        <p>
          state는 그대로 두고 <code>&lt;DeliveryBanner /&gt;</code>를 쓰는 자리만 한 단계 위로 옮깁니다. 필터 컴포넌트는
          받은 <code>children</code>을 놓기만 합니다.
        </p>
        <CodeBlock title="local-and-global-state/lifting-content/_components/filter-demos.tsx">{`
function ChildrenBannerFilter({ children }) {
  const [limit, setLimit] = useState(20000);
  return (
    <div>
      <PriceControl limit={limit} onRaise={() => setLimit(nextLimit)} />
      <MatchCount limit={limit} />
      {children} {/* 부모가 만든 element를 그대로 놓는다 */}
    </div>
  );
}

function StorePage() {
  const [store, setStore] = useState("성수점");
  return (
    <div>
      {/* ... 매장 이름과 '매장 바꾸기' 버튼 */}
      <ChildrenBannerFilter>
        <DeliveryBanner />
      </ChildrenBannerFilter>
    </div>
  );
}
`}</CodeBlock>
        <ChildrenBannerDemo />
        <p>
          &quot;상한 바꾸기&quot;에서는 배너가 &quot;렌더 안 됨&quot;으로 남습니다. &quot;매장 바꾸기&quot;에서는 배너도
          다시 렌더됩니다.
        </p>

        <SubSection title="React가 배너를 건너뛰는 이유">
          <p>
            JSX는 컴포넌트를 바로 실행하지 않습니다. 타입과 props를 담은{" "}
            <Term description="JSX 식이 만드는 객체. 어떤 컴포넌트를 어떤 props로 그릴지 담습니다. 만든 뒤에는 바꾸지 않습니다.">
              element
            </Term>{" "}
            객체를 만듭니다. <code>&lt;DeliveryBanner /&gt;</code>를 실행할 때마다 element와 <code>props</code> 객체가 새로
            생깁니다. 내용이 같아도 참조는 다릅니다.
          </p>
          <p>
            <code>limit</code>이 바뀌면 React는 <code>ChildrenBannerFilter</code>만 다시 실행합니다.{" "}
            <code>StorePage</code>는 실행하지 않습니다. 그래서 <code>children</code>은 지난 렌더와 같은 element 객체입니다.
          </p>
          <p>
            같은 element 객체는 <code>props</code> 객체의 참조도 같습니다. React는 이전 <code>props</code>와 새{" "}
            <code>props</code>가 같은 참조이고, 그 컴포넌트에 처리할 state 업데이트나 바뀐 Context가 없으면 렌더를
            건너뜁니다. <code>memo</code>처럼 props의 필드를 하나씩 비교하지 않습니다.
          </p>
          <CodeBlock title="같은 element와 새 element">{`
const banner = <DeliveryBanner />;
banner.props === banner.props;                          // true: 같은 객체를 다시 넘긴 경우
<DeliveryBanner />.props === <DeliveryBanner />.props;  // false: 다시 만든 경우
`}</CodeBlock>
          <p>
            react.dev의{" "}
            <a href="https://react.dev/reference/react/useMemo#memoizing-individual-jsx-nodes" className={link}>
              useMemo 문서
            </a>
            도 같은 JSX 객체를 다시 받으면 React가 다시 렌더하지 않는다고 설명합니다. <code>children</code>은 이 규칙을
            메모이제이션 없이 쓰는 방법입니다.
          </p>
        </SubSection>

        <SubSection title="children이 아닌 prop으로 넘겨도 같다">
          <p>
            건너뛰는 조건은 element 객체가 같은지입니다. prop 이름은 상관없습니다. 넘길 element가 여러 개면 이름을 붙인
            prop이 읽기 쉽습니다. 아래는 배너와
            하단 안내를 따로 받는 컴포넌트를 가정한 코드입니다.
          </p>
          <CodeBlock title="이름 있는 prop으로 넘기는 모양">{`
<ProductFilter banner={<DeliveryBanner />} footer={<StoreNotice />} />
`}</CodeBlock>
          <p>
            이름 있는 자리를 설계하는 방법은{" "}
            <Link href="/topics/patterns/slot" className={link}>
              Slot 패턴
            </Link>
            에 있습니다.
          </p>
        </SubSection>
      </Section>

      <Section label="성과" title="필터 값이 바뀔 때 안내 배너는 렌더되지 않는다">
        <p>두 데모에서 같은 버튼을 누르고 안내 배너의 렌더 표시를 확인했습니다.</p>
        <OutcomeTable
          columns={["필터 안에서 만든 배너", "children으로 받은 배너"]}
          rows={[
            {
              action: "가격 상한을 바꿉니다",
              results: ["값이 그대로인데 함께 렌더됩니다", "렌더되지 않습니다"],
            },
            {
              action: "바깥 컴포넌트의 매장을 바꿉니다",
              results: ["이 데모에는 바깥 state가 없습니다", "element가 새로 만들어져 다시 렌더됩니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              element를 만든 컴포넌트가 렌더되면 배너도 렌더됩니다. 데모의 &quot;매장 바꾸기&quot;가 그 경우입니다. 이때
              가격 상한과 상품 수 카드도 값이 그대로인데 렌더됩니다.
            </li>
            <li>
              배너가 <code>limit</code>을 읽어야 하면 이 방법을 쓸 수 없습니다. 위에서 만든 element에는 필터의 state를 넣을
              수 없습니다.
            </li>
            <li>배너가 자기 state를 바꾸거나 읽고 있는 Context가 바뀌면 다시 렌더됩니다.</li>
          </ul>
        </Callout>
        <Callout title="memo와 React Compiler">
          부모가 자주 렌더되고 구조를 바꾸기 어려우면{" "}
          <Link href={MEMO} className={link}>
            08.8 메모이제이션
          </Link>
          의 <code>memo</code>를 검토합니다. state를 아래로 내리는 방법도 그 글에 있습니다. React Compiler를 켜면 JSX가
          자동으로 메모이제이션되어 첫 번째 데모의 결과가 달라질 수 있습니다. 책에는 컴파일러 얘기가 없고, 이 프로젝트는
          컴파일러를 켜지 않았습니다.
        </Callout>
      </Section>

      <PostFooter>
        <Link href={OVERVIEW} className={link}>
          ← 개요: 지역 상태와 전역 상태
        </Link>
        <Link href="/topics/context-state" className={link}>
          다음 주제: Context로 상태 공유하기 →
        </Link>
      </PostFooter>
    </article>
  );
}
