import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { RefactorDemo } from "./_components/refactor-demo";

const link = "underline underline-offset-4";
const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const PROVES: { kind: string; proves: string; notProves: string }[] = [
  {
    kind: "순수 함수 (배송비, 할인, 검증기)",
    proves: "주어진 입력에 대해 명세대로 계산하거나 분기함",
    notProves: "그 함수가 화면의 어디에서, 어떤 값으로 호출되는지",
  },
  {
    kind: "컴포넌트·훅 (서버 없이)",
    proves: "props와 사용자 조작에 따라 보이는 글자와 상태가 바뀜",
    notProves: "실제 API 응답 모양, 라우팅, 브라우저 렌더링, 런타임 에러",
  },
];

export default function UnitTestPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="프론트엔드 테스트 · 13.1"
        title="단위 테스트와 리팩터링 내성: 사용자가 보는 동작만 검증하기"
        summary="함수가 몇 번 호출됐는지, 어떤 CSS 클래스가 있는지를 확인하는 테스트는 동작이 같은 리팩터링에서 실패하고, 실제 버그는 통과시킵니다. 같은 결제 요약 컴포넌트를 세 가지로 구현해 두 종류의 테스트를 실행해 보고, 단위 테스트를 어디까지 쓰고 무엇을 검증할지 정합니다."
      />

      <Section label="문제" title="리팩터링에는 깨지고, 버그는 통과시키는 테스트">
        <SubSection title="상황: 결제 요약 컴포넌트의 테스트">
          <p>
            장바구니 아래의 결제 요약은 상품 금액, 배송비, 결제 금액을 보여 줍니다. 기획서의 규칙은 &quot;상품 금액이
            50,000원 이상이면 배송비 무료, 아니면 3,000원&quot;입니다. 배송비는 <code>shipping</code> 모듈의{" "}
            <code>getShippingFee</code>가 계산합니다.
          </p>
          <CodeBlock title="price-summary.tsx" lang="tsx">{`
import { getShippingFee } from "./shipping";

export function PriceSummary({ items }: { items: Item[] }) {
  const subtotal = sumPrices(items);
  const fee = getShippingFee(subtotal);
  return (
    <div className="summary">
      {/* ... 상품 금액 줄 생략 */}
      <div><span>배송비</span><span className="fee">{fee === 0 ? "무료" : won(fee)}</span></div>
      <div><span>결제 금액</span><span>{won(subtotal + fee)}</span></div>
    </div>
  );
}
`}</CodeBlock>
          <p>
            <code>sumPrices</code>는 가격과 수량을 곱해 더하고, <code>won</code>은 숫자를 &quot;50,000원&quot;으로 바꿉니다.
            이 컴포넌트에 흔히 쓰는 테스트는 구현을 확인합니다. 아래 테스트는 배송비 모듈을 <code>vi.mock</code>으로 모킹하고,
            그 함수가 올바른 인자로 호출됐는지와 <code>.fee</code> 요소의 글자를 확인합니다.
          </p>
          <CodeBlock title="price-summary.test.tsx (구현을 보는 테스트)" lang="tsx">{`
import { render } from "@testing-library/react";
import { vi } from "vitest";
import { getShippingFee } from "./shipping";
import { PriceSummary } from "./price-summary";

// 배송비 모듈을 통째로 모킹한다. 항상 0을 돌려준다
vi.mock("./shipping", () => ({ getShippingFee: vi.fn(() => 0) }));

const cart = [{ name: "키보드", price: 52_000, quantity: 1 }];

test("getShippingFee를 상품 금액으로 부른다", () => {
  render(<PriceSummary items={cart} />);
  expect(getShippingFee).toHaveBeenCalledWith(52_000); // [!code highlight]
});

test(".fee 요소에 무료가 보인다", () => {
  const { container } = render(<PriceSummary items={cart} />);
  expect(container.querySelector(".fee")).toHaveTextContent("무료"); // [!code highlight]
});
`}</CodeBlock>
          <p>
            두 테스트 모두 컴포넌트가 <em>어떻게</em> 만들어졌는지를 확인합니다. 어떤 모듈의 어떤 함수를 호출하는지, 배송비
            글자를 어떤 클래스의 요소에 넣는지는 사용자가 볼 수 없는 구현입니다.
          </p>
        </SubSection>

        <SubSection title="직접 확인하기">
          <p>
            아래 데모는 같은 컴포넌트를 세 가지로 구현해 두고, 위의 두 테스트와 사용자가 보는 글자만 확인하는 두 테스트를
            실행합니다. 테스트는 화면에 붙이지 않은 요소에 컴포넌트를 실제로 렌더해서 실행합니다. Vitest 대신 브라우저에서 바로
            실행되는 작은 실행기를 썼고, <code>vi.mock</code>은 Mock 모듈을 props로 넘기는 방식으로 흉내 냈습니다.
          </p>
          <RefactorDemo />
          <ul className="list-disc pl-5">
            <li>
              <strong>리팩터링한 구현</strong>은 금액 계산을 <code>getOrderSummary</code> 하나로 모으고 마크업을{" "}
              <code>dl</code>로 바꿨습니다. 화면은 한 글자도 다르지 않은데 구현을 확인하는 테스트가 둘 다 실패합니다.
            </li>
            <li>
              <strong>경계값 버그가 생긴 구현</strong>은 <code>getShippingFee</code>의 <code>&gt;=</code>가{" "}
              <code>&gt;</code>로 바뀌어 정확히 50,000원일 때 배송비가 붙습니다. 구현을 확인하는 테스트는 배송비 모듈을 모킹해서 이
              계산을 한 번도 실행하지 않으므로 통과합니다.
            </li>
          </ul>
          <p>
            구현을 확인하는 테스트는 실패해야 할 때 통과하고, 통과해야 할 때 실패합니다. 이런 테스트가 쌓이면 리팩터링할
            때마다 테스트를 고쳐야 합니다. 그러면 테스트 실패를 버그가 아니라 &quot;테스트를 고치라는 신호&quot;로 받아들이게
            됩니다.
          </p>
        </SubSection>
      </Section>

      <Section label="해결" title="명세를 입력과 출력 표로 옮기고, 화면에 보이는 글자로 확인한다">
        <p>
          토스페이먼츠는 좋은 테스트의 기준을{" "}
          <Term description="동작을 바꾸지 않고 코드 구조만 바꿨을 때 테스트가 깨지지 않는 성질. 블라디미르 코리코프가 좋은 테스트의 네 기둥(회귀 방지, 리팩터링 내성, 빠른 피드백, 유지 보수성) 중 하나로 꼽았습니다.">
            리팩터링 내성
          </Term>
          으로 정했습니다. &quot;제품 코드를 리팩토링할 때 테스트 코드를 변경하지 않고도 가능하며 실행 결과가 달라지지 않는다&quot;
          (
          <a href="https://toss.tech/article/restructuring" className={link}>
            토스페이먼츠, 2024
          </a>
          ). 아래에서는 이 기준을 지키는 방법을 네 단계로 정리하고, 디자인 시스템 라이브러리가 단위 테스트에서 접근성까지 확인하는 사례를 덧붙입니다.
        </p>

        <SubSection title="1. 입력과 출력이 분명한 코드를 단위 테스트 대상으로 정한다">
          <p>
            국내 사례가 꼽는 단위 테스트 대상은 일관됩니다. 카카오스타일은 우편번호·전화번호 검증, 배송지 지역 판별처럼
            &quot;입력과 출력이 명확한 순수 함수&quot;를 대상으로 삼습니다. 그리고 복잡한 로직은 컴포넌트에서 함수로 분리하라고
            권합니다(
            <a href="https://devblog.kakaostyle.com/ko/2023-08-04-3-frontend-testing-3-implement/" className={link}>
              카카오스타일, 2023
            </a>
            ). 우아한형제들 코어웹프론트개발팀의 기준은 세 가지입니다(
            <a href="https://techblog.woowahan.com/17721/" className={link}>
              우아한형제들, 2024
            </a>
            ).
          </p>
          <ul className="list-disc pl-5">
            <li>조건이 명확한 명세가 있으면 모두 테스트 케이스로 만듭니다.</li>
            <li>조건에 따라 UI가 보이거나 로직이 실행되는 코드를 테스트합니다.</li>
            <li>작성 비용보다 얻는 것이 큰지 따집니다. 분기 없는 표현 컴포넌트는 대상에서 뺍니다.</li>
          </ul>
          <p>
            배송비 규칙은 첫 번째 기준에 해당합니다. 기획서의 표를 그대로 옮기되, 규칙이 바뀌는 경계값을 빠뜨리지 않아야
            합니다. 50,000원 &quot;이상&quot;이라는 규칙은 50,000원과 49,999원을 둘 다 테스트해야 검증됩니다.
          </p>
          <CodeBlock title="shipping.test.ts" lang="ts">{`
import { getShippingFee } from "./shipping";

// 기획서의 표를 그대로 옮긴다. 기대값은 구현을 실행해서가 아니라 명세에서 가져온다
test.each([
  { subtotal: 0, fee: 3_000 },
  { subtotal: 49_999, fee: 3_000 },
  { subtotal: 50_000, fee: 0 }, // [!code highlight]
  { subtotal: 120_000, fee: 0 },
])("상품 금액 $subtotal원이면 배송비 $fee원", ({ subtotal, fee }) => {
  expect(getShippingFee(subtotal)).toBe(fee);
});
`}</CodeBlock>
        </SubSection>

        <SubSection title="2. 컴포넌트는 화면에 보이는 글자와 역할로 확인한다">
          <p>
            컴포넌트 테스트에서는 함수 호출 여부나 클래스 이름 대신 화면의 글자와 역할을 확인합니다. Testing Library의 원칙인
            &quot;테스트가 소프트웨어가 쓰이는 방식과 닮을수록 더 믿을 수 있다&quot;를 따르는 방식입니다. 아래 테스트는 배송비
            모듈을 모킹하지 않고 실제로 실행합니다. 데모의 &quot;동작을 보는 테스트&quot;가 이 코드입니다.
          </p>
          <CodeBlock title="price-summary.test.tsx (동작을 보는 테스트)" lang="tsx">{`
import { render, screen } from "@testing-library/react";
import { PriceSummary } from "./price-summary";

const cart = (price: number) => [{ name: "키보드", price, quantity: 1 }];

test("50,000원어치를 담으면 배송비가 무료다", () => {
  render(<PriceSummary items={cart(50_000)} />);
  // 마크업이 div든 dl이든, 사용자가 읽는 글자만 확인한다
  expect(document.body).toHaveTextContent(/배송비\\s*무료/); // [!code highlight]
  expect(document.body).toHaveTextContent(/결제 금액\\s*50,000원/);
});

test("49,000원어치를 담으면 배송비 3,000원이 붙는다", () => {
  render(<PriceSummary items={cart(49_000)} />);
  expect(document.body).toHaveTextContent(/배송비\\s*3,000원/);
  expect(document.body).toHaveTextContent(/결제 금액\\s*52,000원/);
});
`}</CodeBlock>
          <p>
            버튼이나 입력처럼 역할이 있는 요소는 <code>screen.getByRole(&quot;button&quot;, {"{"} name: &quot;담기&quot; {"}"})</code>
            으로 찾습니다. 역할과 이름으로 찾으면 접근성 검사도 함께 됩니다(
            <Link href="/topics/a11y/testing" className={link}>
              12.7
            </Link>
            ). 우아한형제들은 같은 기준을 &quot;<code>useQuery</code>의 <code>isFetching</code>을 <code>Suspense</code>로
            바꿔도 테스트가 통과해야 한다&quot;는 예로 설명하고, &quot;expect가 없는 테스트는 항상 통과한다&quot;는 경고도
            함께 남겼습니다. AI가 테스트를 대신 작성하는 지금은 이 경고가 더 중요합니다(
            <Link href="/topics/frontend-testing/ai-test-verification" className={link}>
              13.7
            </Link>
            ).
          </p>
        </SubSection>

        <SubSection title="3. 직접 작성하지 않은 외부 대상만 Mock으로 바꾼다">
          <p>
            토스페이먼츠는 <code>useUserResource</code> 훅의 <strong>파일 경로를 모킹</strong>하는 테스트를 반례로 듭니다.
            이 테스트는 파일을 옮기기만 해도 깨집니다. 직접 작성한 모듈(배송비 계산, 훅, Provider)은 실제로 실행하고,
            테스트에서 통제할 수 없는 대상(서버, 결제창 SDK, 현재 시각)만{" "}
            <Term description="테스트에서 실제 객체 대신 끼워 넣는 객체를 통틀어 부르는 말. 정해진 값만 돌려주는 stub, 호출을 기록하는 spy, 기대한 호출을 검증하는 mock, 간단히 동작하는 fake가 있습니다.">
              테스트 더블
            </Term>
            로 바꿉니다. 서버를 Mock으로 바꾸는 방법은 다음 글(
            <Link href="/topics/frontend-testing/integration-msw" className={link}>
              13.2
            </Link>
            )에서 다룹니다.
          </p>
          <p>
            &quot;단위&quot;의 범위는 회사마다 다릅니다. 우아한형제들은 컴포넌트와 훅 테스트도 단위 테스트라고 부르고, 카카오스타일은
            &quot;프론트엔드의 테스트는 대부분 통합 테스트로 간주될 수 있다&quot;고 씁니다. Martin Fowler는 이 차이를 협력
            객체를 실제로 쓰는{" "}
            <Term description="테스트 대상이 실제 협력 객체(다른 함수, 모듈)와 함께 실행되는 단위 테스트. 반대로 협력 객체를 모두 테스트 더블로 바꾸면 solitary 단위 테스트라고 부릅니다.">
              sociable
            </Term>
            과 모두 바꾸는 solitary의 차이로 정리했습니다. 그래서 테스트를 설명할 때는 &quot;단위냐 통합이냐&quot;보다 &quot;무엇을
            테스트 더블로 바꿨는가&quot;로 말하는 편이 정확합니다.
          </p>
        </SubSection>

        <SubSection title="4. 단위 테스트로 확인할 수 없는 것">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="py-2 pr-4 font-medium">대상</th>
                  <th className="py-2 pr-4 font-medium">확인할 수 있는 것</th>
                  <th className="py-2 font-medium">확인할 수 없는 것</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {PROVES.map((row) => (
                  <tr key={row.kind}>
                    <td className="py-3 pr-4 align-top font-medium text-foreground">{row.kind}</td>
                    <td className="py-3 pr-4 align-top">{row.proves}</td>
                    <td className="py-3 align-top text-neutral-600 dark:text-neutral-400">{row.notProves}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Next.js App Router 프로젝트에는 제약이 하나 더 있습니다. Next.js 공식 문서는 Vitest가 async 서버 컴포넌트를
            지원하지 않으니 E2E로 테스트하라고 안내합니다(
            <a href="https://nextjs.org/docs/app/guides/testing/vitest" className={link}>
              Next.js Docs
            </a>
            ). 데이터를 <code>await</code>하는 페이지, 라우팅, 캐시, 스트리밍은{" "}
            <Link href="/topics/frontend-testing/e2e" className={link}>
              13.4
            </Link>
            의 Playwright로 테스트합니다. 단위 테스트에서는 그 페이지의 계산과 분기를 순수 함수로 분리해, 서버 컴포넌트
            없이도 테스트할 수 있게 만듭니다.
          </p>
        </SubSection>

        <SubSection title="5. 사례: Mantine은 단위 테스트에서 접근성까지 확인한다">
          <p>
            디자인 시스템 라이브러리는 컴포넌트 하나가 수많은 화면에 쓰이므로, 접근성 결함도 그만큼 많은 화면에 퍼집니다. React
            컴포넌트 라이브러리 Mantine은 Jest, jsdom, Testing Library로 컴포넌트 단위 테스트를 씁니다. 같은 테스트 파일 안에서
            접근성도 세 가지로 확인합니다(
            <a href="https://github.com/mantinedev/mantine" className={link}>
              mantinedev/mantine
            </a>
            , 2026-12 기준).
          </p>
          <p>
            첫째는 규칙 검사입니다. 자체 테스트 패키지 <code>@mantine-tests/core</code>에 <code>tests.axe()</code> 헬퍼를 두고,
            컴포넌트 테스트 파일마다 한 줄로 호출합니다. 헬퍼는 넘긴 요소를 하나씩 렌더해 <code>jest-axe</code>로 접근성 위반이
            0개인지 확인하는 테스트를 만듭니다. 아래는 이 헬퍼의 구현입니다.
          </p>
          <CodeBlock title="packages/@mantine-tests/core/src/axe.tsx" lang="tsx">{`
import { axe as Axe, toHaveNoViolations } from "jest-axe";
import { renderWithAct } from "./render";

// 페이지 단위에서만 의미가 있는 규칙은 끈다
const config = {
  rules: { region: { enabled: false }, "autocomplete-valid": { enabled: false } },
};

export function axe(elements: React.ReactElement[]) {
  expect.extend(toHaveNoViolations);

  it("has no accessibility violations", async () => {
    for (const element of elements) {
      const { container } = await renderWithAct(element);
      expect(await Axe(container, config)).toHaveNoViolations(); // [!code highlight]
    }
  }, 30000);
}
`}</CodeBlock>
          <p>아래는 이 헬퍼를 Button 테스트 파일에서 호출하는 코드입니다.</p>
          <CodeBlock title="packages/@mantine/core/src/components/Button/Button.test.tsx" lang="tsx">{`
describe("@mantine/core/Button", () => {
  // 이름이 있는 버튼과 버튼 그룹이 axe 규칙을 어기지 않는지 확인한다
  tests.axe([
    <Button aria-label="test" key="1" />,
    <Button.Group aria-label="test" key="2">
      <Button aria-label="test-1" />
      <Button aria-label="test-2" />
    </Button.Group>,
  ]);
  // ... 포커스 이벤트, 스타일 props, 로딩 상태 테스트 생략
});
`}</CodeBlock>
          <p>
            둘째와 셋째는 역할로 요소를 찾는 쿼리와 키보드 시나리오입니다. axe는 역할·이름·속성처럼 정적인 규칙만 검사하므로, 메뉴를
            방향키로 이동할 수 있는지는 따로 테스트합니다. 아래 <code>TestContainer</code>는 &quot;test-target&quot; 버튼과 항목 세
            개(test-item-1~3)로 이루어진 메뉴를 렌더하는 테스트 도우미입니다.
          </p>
          <CodeBlock title="packages/@mantine/core/src/components/Menu/Menu.test.tsx" lang="tsx">{`
it("focuses the dropdown until the first item is focused with ArrowDown", async () => {
  render(<TestContainer />);
  // 역할이 button이고 이름이 "test-target"인 요소를 눌러 메뉴를 연다
  await userEvent.click(screen.getByRole("button", { name: "test-target" }));
  await waitFor(() => expect(screen.getByRole("menu")).toHaveFocus());

  await userEvent.keyboard("{ArrowDown}");
  expect(screen.getByRole("menuitem", { name: "test-item-1" })).toHaveFocus(); // [!code highlight]
});
`}</CodeBlock>
          <p>
            Tabs도 같은 방식으로 좌우 방향키 이동, 끝에서 처음으로 돌아가기(<code>loop</code>), 오른쪽에서 왼쪽으로 쓰는 언어(RTL),
            세로 방향을 각각 테스트합니다. 규칙 검사, 역할 쿼리, 키보드 시나리오는{" "}
            <Link href="/topics/a11y/testing" className={link}>
              12.7
            </Link>
            에서 다룬 구성과 같습니다. 다만 페이지가 아니라 컴포넌트 단위에서 실행합니다.
          </p>
          <p>이 방식으로도 확인할 수 없는 것이 세 가지 있습니다.</p>
          <ul className="list-disc pl-5">
            <li>
              jsdom은 레이아웃과 실제 색을 계산하지 않습니다. 글자와 배경의 명암비(<code>color-contrast</code>)처럼 화면을 그려야
              판정할 수 있는 규칙은 jest-axe로 확인할 수 없습니다.
            </li>
            <li>포커스 테두리가 실제로 보이는지, 화면에 보이는 순서와 Tab 순서가 같은지는 실제 브라우저에서 확인해야 합니다.</li>
            <li>
              라이브러리 테스트는 컴포넌트를 올바르게 썼을 때만 접근성을 보장합니다. 앱에서 아이콘 버튼에{" "}
              <code>aria-label</code>을 빠뜨리면 그 위반은 앱의 테스트가 잡아야 합니다.
            </li>
          </ul>
        </SubSection>

        <Callout title="커버리지 100%를 목표로 하나요?">
          이번에 확인한 국내 프론트엔드 기업 글(우아한형제들, 카카오스타일, 토스페이먼츠)에는 커버리지 목표치가 없습니다. 요즘IT의
          한 글은 목표를 90%로 공언했다가 중요하지 않은 코드로 숫자만 채운 사례를 들며 &quot;커버리지 지표가 목표가 되어버린다면
          이미 중요한 것을 놓치고 있는 것&quot;이라고 씁니다(
          <a href="https://yozm.wishket.com/magazine/detail/2471/" className={link}>
            요즘IT, 2024
          </a>
          ). 위 데모의 &quot;구현을 보는 테스트&quot;도 <code>PriceSummary</code>의 모든 줄을 실행합니다. 커버리지는 테스트가
          빠진 코드를 찾는 데 쓰고, 테스트가 버그를 잡는지는{" "}
          <Link href="/topics/frontend-testing/ai-test-verification" className={link}>
            13.7
          </Link>
          의 뮤테이션 테스트로 측정합니다.
        </Callout>
      </Section>

      <Section label="비교" title="동작을 보는 테스트만 리팩터링에는 통과하고 버그에는 실패한다">
        <OutcomeTable
          columns={["구현을 보는 테스트", "동작을 보는 테스트"]}
          rows={[
            {
              action: "계산을 한 함수로 모으고 마크업을 dl로 바꿈 (화면은 같음)",
              results: [
                "둘 다 실패합니다. 호출 기록이 비고 .fee 요소가 사라졌습니다",
                "둘 다 통과합니다. 화면의 글자가 같기 때문입니다",
              ],
            },
            {
              action: "배송비 비교를 >= 에서 > 로 바꿈 (50,000원에서 배송비가 붙음)",
              results: [
                "둘 다 통과합니다. 배송비를 0으로 모킹해서 실제 계산을 실행하지 않았습니다",
                "50,000원 테스트가 실패하고, 결제 금액이 53,000원이라고 알려 줍니다",
              ],
            },
          ]}
        />
        <p>
          테스트를 고르는 기준은 &quot;그 테스트가 실패하면 사용자에게 무슨 일이 생겼다는 뜻인가&quot;입니다. 이 질문에 답할 수 없는
          테스트(함수 호출 횟수, 클래스 이름, 내부 state)는 지웁니다. 계산과 분기는 순수 함수로 분리해 명세의 표로 테스트하고,
          컴포넌트는 사용자가 보는 글자와 역할로 테스트합니다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              동작을 보는 테스트도 명세가 틀리면 함께 틀립니다. 50,000원 경계값을 잡은 것은 기획서에 &quot;이상&quot;이라고 적혀
              있었기 때문입니다. 기대값을 어디서 가져왔는지에 따라 테스트의 신뢰도가 달라집니다.
            </li>
            <li>
              화면 글자로 찾는 테스트는 문구가 바뀌면 깨집니다. &quot;무료&quot;를 &quot;무료 배송&quot;으로 바꾸는 것은 사용자가
              보는 변화이므로 테스트를 고치는 것이 맞습니다. 다만 문구가 자주 바뀌는 곳이라면 역할과 이름(<code>getByRole</code>)으로
              찾는 편이 테스트가 덜 깨집니다.
            </li>
            <li>
              단위 테스트는 서버 응답의 모양이 바뀐 것을 알지 못합니다. 이 문제는{" "}
              <Link href="/topics/frontend-testing/integration-msw" className={link}>
                13.2
              </Link>
              와{" "}
              <Link href="/topics/frontend-testing/mock-contract" className={link}>
                13.3
              </Link>
              에서 다룹니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/frontend-testing" className={link}>
          ← 프론트엔드 테스트 개요
        </Link>
        <Link href="/topics/frontend-testing/integration-msw" className={link}>
          13.2 통합 테스트와 MSW →
        </Link>
      </PostFooter>
    </article>
  );
}
