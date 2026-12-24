import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { ReducerDemo, SeparateDemo } from "./_components/product-demos";

const link = "underline underline-offset-4";

export default function RelatedStatePage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="useReducer · 30.1"
        title="함께 바뀌는 state를 reducer로 모으기"
        summary="3쪽을 보다가 세일 필터를 켜면 세일 상품이 있는데도 빈 목록이 나옵니다. 필터를 바꾸는 버튼이 페이지를 되돌리지 않았기 때문입니다. 두 값을 reducer 하나로 옮기면 어느 버튼에서 바꿔도 함께 바뀝니다."
      />

      <Section label="문제" title="세일 필터를 켰더니 빈 목록이 나온다">
        <p>상품 9개를 한 쪽에 3개씩 보여 주는 목록입니다. 필터와 페이지를 <code>useState</code> 두 개로 나눠 저장합니다.</p>
        <SeparateDemo />
        <p>
          세일 상품은 3개라 1쪽에 모두 들어갑니다. 그런데 화면은 여전히 3쪽을 보여 줍니다. 필터 버튼이 <code>setPage(1)</code>을
          부르지 않았습니다.
        </p>
        <CodeBlock title="use-reducer/related-state/_components/product-demos.tsx (개선 전)">{`
const [saleOnly, setSaleOnly] = useState(false);
const [page, setPage] = useState(1);

// "세일 상품만" 버튼. setPage(1)을 빠뜨렸다
onToggle={() => setSaleOnly(!saleOnly)}
`}</CodeBlock>
        <p>
          <code>setPage(1)</code> 한 줄을 넣으면 이 버튼은 고쳐집니다. 하지만 정렬이나 검색 버튼을 추가할 때마다 같은 줄을
          기억해야 합니다.
        </p>
      </Section>

      <Section label="해결" title="필터를 바꾸면 페이지도 바뀐다는 규칙을 reducer에 적는다">
        <SubSection title="1. 두 값을 한 객체로 묶고 규칙을 적는다">
          <CodeBlock title="use-reducer/related-state/_components/product-demos.tsx">{`
interface ListState { saleOnly: boolean; page: number }
type ListAction = { type: "toggleSale" } | { type: "nextPage" } | { type: "reset" };

const INITIAL: ListState = { saleOnly: false, page: 1 };

function listReducer(state: ListState, action: ListAction): ListState {
  switch (action.type) {
    case "toggleSale":
      return { saleOnly: !state.saleOnly, page: 1 }; // [!code highlight]
    case "nextPage":
      return { ...state, page: state.page + 1 };
    case "reset":
      return INITIAL;
  }
}
`}</CodeBlock>
          <p>
            <code>ListState</code> 타입을 돌려주기로 했으므로 <code>toggleSale</code>에서 <code>page</code>를 빼면 타입 오류가
            납니다. 처리하지 않은 <code>type</code>이 있어도 TypeScript가 알려 줍니다.
          </p>
        </SubSection>
        <SubSection title="2. 버튼은 일어난 일만 알린다">
          <CodeBlock title="use-reducer/related-state/_components/product-demos.tsx (개선 후)">{`
const [state, dispatch] = useReducer(listReducer, INITIAL);

onToggle={() => setSaleOnly(!saleOnly)} // [!code --]
onToggle={() => dispatch({ type: "toggleSale" })} // [!code ++]
`}</CodeBlock>
          <ReducerDemo />
          <p>같은 순서로 누르면 1쪽으로 돌아가고 세일 상품 3개가 보입니다.</p>
        </SubSection>
      </Section>

      <Section label="성과" title="어느 쪽에서 필터를 켜도 상품이 보인다">
        <OutcomeTable
          columns={["setter를 따로 부름", "reducer"]}
          rows={[
            {
              action: "3쪽에서 세일 필터를 켠다",
              results: ["세일 상품이 있어도 빈 목록이 보입니다", "1쪽으로 돌아가 세일 상품 3개가 보입니다"],
            },
            {
              action: "필터 버튼을 하나 더 만든다",
              results: ["새 버튼에서도 페이지를 되돌리는 코드를 적어야 합니다", "reducer에 case를 하나 추가합니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              reducer에서 <code>page: 1</code>을 잘못 적으면 여전히 틀립니다. 대신 규칙이 한 함수에 있어 단위 테스트로 확인하기
              쉽습니다.
            </li>
            <li>
              페이지가 범위를 벗어나는 다른 경우도 있습니다. 상품이 지워져 마지막 쪽이 없어질 수 있으므로, 서버 데이터라면 받은
              쪽수에 맞춰 한 번 더 확인합니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/use-reducer" className={link}>
          ← 개요: useReducer
        </Link>
        <Link href="/topics/use-effect" className={link}>
          다음 주제: useEffect →
        </Link>
      </PostFooter>
    </article>
  );
}
