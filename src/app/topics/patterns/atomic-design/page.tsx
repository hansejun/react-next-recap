import Link from "next/link";
import {
  Callout,
  CodeBlock,
  PostFooter,
  PostHeader,
  Section,
} from "@/components/post";
import { Term } from "@/components/term";
import { AtomicDiagram } from "./_components/atomic-diagram";
import { AtomicViewer } from "./_components/tree-viewer";

const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const TRADEOFFS = [
  {
    label: "장점",
    items: "공통 용어(atoms, organisms)로 디자이너와 개발자가 소통할 수 있습니다. 작은 컴포넌트를 쌓아 올려 UI의 일관성을 유지합니다. Storybook으로 단계별 문서화가 쉽습니다.",
  },
  {
    label: "단점",
    items:
      "molecule인지 organism인지 분류를 두고 논쟁하는 데 시간이 듭니다. 지나치게 잘게 나누면 prop drilling이 늘어납니다. 폴더 기준이 기능이 아니라 크기라서, 기능 하나를 고칠 때 여러 폴더를 오가야 합니다.",
  },
  {
    label: "대안",
    items:
      "기능 기준으로 나누는 Feature-Sliced Design(08.3)이 있습니다. atoms·molecules는 디자인 시스템 라이브러리(shadcn/ui, Radix)에 맡기고 나머지는 기능 폴더로 나누는 방법도 있습니다.",
  },
];

export default function AtomicDesignPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="디자인 패턴 · 08.1"
        title="아토믹 디자인: UI를 5단계로 나누기"
        summary="아토믹 디자인은 UI를 atoms에서 pages까지 5단계로 나누고, 아래 단계가 위 단계를 import하지 않게 하는 방식입니다. 핵심 규칙은 하나입니다. 도메인 지식은 organisms 이상에만 두고, atoms·molecules는 props만 받는 UI로 남깁니다."
      />

      <Section title="한눈에 보기: 구조">
        <p>
          Brad Frost가 제안한 방식입니다. 화학의 원자, 분자, 유기체에서 이름을 따와 UI를 다섯 단계로 나눕니다. 작은 컴포넌트를 조합해 큰 컴포넌트를 만들고, import는 위 단계에서 아래 단계로만 향합니다.
        </p>
        <AtomicDiagram />
      </Section>

      <Section title="언제 쓰는가">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>디자인 시스템을 구축할 때.</strong> 버튼, 입력창 같은 기본 컴포넌트를 한곳에서 관리합니다.
          </li>
          <li>
            <strong>디자이너와 공통 용어가 필요할 때.</strong> &quot;이건 molecule&quot;이라고 말해 컴포넌트의 범위를 맞춥니다.
          </li>
          <li>
            <strong>Storybook으로 문서화할 때.</strong> 단계별로 스토리를 나누면 컴포넌트 목록이 단계별로 정리됩니다.
          </li>
        </ul>
        <Callout title="지금도 쓰는 패턴인가">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>용어는 널리 쓰이지만 5단계를 엄격히 지키는 팀은 드뭅니다.</strong> 대개 atoms·molecules에 해당하는
              &quot;공용 UI&quot;와 나머지로 나눕니다.
            </li>
            <li>
              <strong>atoms·molecules는 라이브러리가 대신하는 추세입니다.</strong> shadcn/ui, Radix 같은 디자인
              시스템 라이브러리가 버튼, 다이얼로그, 입력창을 이미 제공합니다.
            </li>
            <li>
              <strong>templates·pages는 Next.js App Router와 겹칩니다.</strong> <code>layout.tsx</code>가 template,{" "}
              <code>page.tsx</code>가 page 역할을 합니다. 폴더를 따로 만들면 같은 개념이 두 곳에 생깁니다.
            </li>
            <li>
              <strong>분류를 두고 논쟁하는 데 시간이 듭니다.</strong> 검색창은 molecule인지 organism인지 같은 질문에 팀이 시간을
              씁니다. 정답이 없는 질문입니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <Section label="문제" title="폴더는 아토믹 디자인인데 하위 단계가 도메인을 안다">
        <p>
          상품 목록 화면을 아토믹 디자인 폴더로 나눴습니다. 폴더 이름은 단계에 맞지만 코드를 열어 보면 세 가지가 단계와 맞지 않습니다.
        </p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            molecule인 <code>SearchField</code>가 내부에서 상품 검색 API를 호출하고 장바구니 상태까지 다룹니다.
          </li>
          <li>
            atom인 <code>PriceText</code>가 회원 등급별 할인 정책을 계산합니다.
          </li>
          <li>
            Button을 복사해 <code>BuyButton</code>, <code>CartButton</code>을 따로 만들었습니다.
          </li>
        </ol>
        <CodeBlock title="patterns/atomic-design/molecules/search-field.tsx (bad)">{`
// molecule인데 API 호출과 장바구니 상태를 직접 안다
export function SearchField() {
  const [keyword, setKeyword] = useState("");
  const addRecent = useCartStore((s) => s.addRecentSearch); // [!code --]

  const search = async () => {
    const products = await fetch("/api/products?q=" + keyword); // [!code --]
    addRecent(keyword);
    // ...
  };
  // ...
}
`}</CodeBlock>
        <CodeBlock title="patterns/atomic-design/atoms/price-text.tsx (bad)">{`
// atom인데 회원 등급을 읽어 할인 정책을 적용한다
export function PriceText({ price }: { price: number }) {
  const grade = useMemberStore((s) => s.grade); // [!code --]
  const discounted = grade === "VIP" ? price * 0.9 : price; // [!code --]
  return <span>{discounted.toLocaleString()}원</span>;
}
`}</CodeBlock>
        <p>
          아래 뷰어는 이 구조의 컴포넌트 트리입니다. 분홍색 박스가 도메인을 아는 atoms·molecules입니다. &quot;검색 필드를
          관리자 페이지에서 재사용&quot;을 누르세요. 관리자 페이지는 검색 입력창만 필요한데 상품 검색 API와
          장바구니 store까지 함께 따라옵니다.
        </p>
        <AtomicViewer structure="bad" />
      </Section>

      <Section label="해결" title="atoms·molecules에서 도메인을 빼고 organisms로 올린다">
        <p>
          원인은 폴더 이름과 실제 책임이 다르다는 점입니다. 단계를 나누는 이유는 &quot;아래 단계일수록 아는 것이
          적다&quot;를 지키기 위해서입니다. 그래서 이 규칙을 코드에 적용합니다.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            atoms·molecules는 <strong>props만 받습니다</strong>. API, store, 정책을 import하지 않습니다.
          </li>
          <li>
            도메인 로직은 <strong>organisms 이상</strong>이나 그 안에서 호출하는 <Term description="use로 시작하는 함수에 상태·부수 효과 로직을 담은 것. 컴포넌트는 값과 콜백만 받는다.">커스텀 훅</Term>에 둡니다.
          </li>
          <li>
            버튼 종류가 여럿이면 컴포넌트를 복사하지 않고 <code>variant</code> prop으로 구분합니다.
          </li>
        </ul>
        <CodeBlock title="patterns/atomic-design/molecules/search-field.tsx (good)" highlightLines={[6]}>{`
// props만 받는 순수 UI. 어느 화면에서든 그대로 쓴다
export function SearchField({ value, onChange, onSearch }: SearchFieldProps) {
  return (
    <div>
      <Input value={value} onChange={onChange} />
      <Button onClick={onSearch}>검색</Button>
    </div>
  );
}
`}</CodeBlock>
        <CodeBlock title="patterns/atomic-design/atoms/button.tsx (good)">{`
// BuyButton, CartButton 대신 variant로 변형한다
type ButtonProps = { variant?: "primary" | "ghost" /* ... */ };
export function Button({ variant = "primary", ...rest }: ButtonProps) { // [!code highlight]
  // ...
}
`}</CodeBlock>
        <CodeBlock title="patterns/atomic-design/organisms/product-search-bar.tsx (good)">{`
// 도메인(검색 API)은 organism이 훅으로 감싼다
export function ProductSearchBar() {
  const { keyword, setKeyword, search } = useProductSearch(); // [!code highlight]
  return <SearchField value={keyword} onChange={setKeyword} onSearch={search} />;
}
`}</CodeBlock>
        <p>같은 뷰어로 개선한 구조를 확인합니다. 같은 버튼을 눌러도 따라오는 의존이 없습니다.</p>
        <AtomicViewer structure="good" />
        <Callout title="templates·pages는 어디에 두는가">
          App Router에서는 <code>layout.tsx</code>와 <code>page.tsx</code>가 이미 template과 page 역할을 합니다. 폴더를
          따로 만들지 않고, 데이터를 가져와 organisms에 내려 주는 일을 <code>page.tsx</code>(서버 컴포넌트)에 맡깁니다.
        </Callout>
      </Section>

      <Section label="비교" title="하위 단계가 도메인을 모르면 어느 화면에서나 그대로 쓸 수 있다">
        <p>
          관리자 페이지에서 검색 입력창을 재사용하는 코드를 나란히 놓았습니다. 도메인이 섞인 구조는 가져오는 순간 상품
          검색 API와 장바구니 store가 함께 따라옵니다. 순수 UI 구조는 필요한 값과 콜백만 넘기면 됩니다. 위 뷰어에서 버튼을 눌렀을 때 따라온 의존과 같은 결과입니다.
        </p>
        <CodeBlock title="관리자 페이지에서 SearchField를 재사용하는 코드 비교 (예시)">{`
// 도메인이 섞인 구조: 상품 API와 장바구니 store가 같이 딸려 온다
<SearchField /> // [!code --]

// 순수 UI 구조: 관리자 페이지가 원하는 동작만 넘긴다
<SearchField value={keyword} onChange={setKeyword} onSearch={searchUsers} /> // [!code ++]
`}</CodeBlock>
        <p>
          <strong>얻은 것.</strong> atoms·molecules를 어느 화면에서나 그대로 가져갈 수 있습니다. 버튼 종류는{" "}
          <code>variant</code> 하나로 구분하므로 복사한 변형을 하나씩 고칠 필요가 없습니다.
        </p>
        <p>
          <strong>치른 대가.</strong> 도메인 로직은 organisms로 옮겨졌을 뿐 사라지지 않았고, 값과 콜백을 내려 주는
          props가 늘었습니다. 자세한 내용은 아래 &quot;개선되지 않은 것&quot;에 적었습니다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>도메인 로직은 organisms로 옮겨졌을 뿐 사라지지 않았습니다.</strong> organisms 이상의 도메인 의존은
              그대로이고, 컴포넌트 수는 오히려 늘었습니다(ProductSearchBar 추가).
            </li>
            <li>
              <strong>prop drilling이 늘어납니다.</strong> atoms·molecules에 값과 콜백을 내려 줘야 해서 중간 단계에
              props가 쌓입니다. 이때는 Context나 컴포지션으로 props 전달을 줄여야 합니다.
            </li>
            <li>
              <strong>기능 하나를 고칠 때 여러 폴더를 오가는 문제는 그대로입니다.</strong> 폴더 기준이 크기이기 때문입니다.
              이 문제는 <Link href="/topics/patterns/fsd" className="underline underline-offset-4">08.3 FSD</Link>에서 다룹니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <Section title="트레이드오프">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="w-20 py-2 pr-4 font-medium">구분</th>
                <th className="py-2 font-medium">내용</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {TRADEOFFS.map((row) => (
                <tr key={row.label}>
                  <td className="py-3 pr-4 font-medium">{row.label}</td>
                  <td className="py-3">{row.items}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Callout title="이럴 땐 쓰지 않는다">
          <ul className="list-disc space-y-1 pl-5">
            <li>작은 앱이거나 공용 UI가 몇 개 안 될 때. 5단계 폴더가 형식에 그칩니다.</li>
            <li>shadcn/ui 같은 라이브러리로 기본 컴포넌트를 이미 해결했을 때. atoms·molecules를 다시 만들 이유가 없습니다.</li>
            <li>기능 단위로 팀이 나뉘어 일할 때. 크기 기준 폴더보다 기능 기준 구조가 맞습니다.</li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/patterns" className="underline underline-offset-4">
          ← 이전: 디자인 패턴 개요
        </Link>
        <Link href="/topics/patterns/presentational-container" className="underline underline-offset-4">
          다음: Presentational & Container →
        </Link>
      </PostFooter>
    </article>
  );
}
