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
    proves: "주어진 입력에 대해 명세대로 계산하거나 분기한다",
    notProves: "그 함수가 화면의 어디에서, 어떤 값으로 불리는지",
  },
  {
    kind: "컴포넌트·훅 (서버 없이)",
    proves: "props와 사용자 조작에 따라 보이는 글자와 상태가 바뀐다",
    notProves: "실제 API 응답 모양, 라우팅, 브라우저 렌더링, 런타임 에러",
  },
];

export default function UnitTestPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="프론트엔드 테스트 · 13.1"
        title="단위 테스트와 리팩터링 내성: 구현이 아니라 동작을 검증한다"
        summary="함수가 몇 번 불렸는지, 어떤 CSS 클래스가 있는지를 확인하는 테스트는 동작이 같은 리팩터링에는 깨지고, 진짜 버그는 통과시킨다. 같은 결제 요약 컴포넌트를 세 구현으로 바꿔 가며 두 종류의 테스트를 돌려 보고, 단위 테스트를 어디까지 쓰고 무엇을 검증할지 정한다."
      />

      <Section label="문제" title="리팩터링에는 깨지고, 버그는 통과시키는 테스트">
        <SubSection title="상황: 결제 요약 컴포넌트의 테스트">
          <p>
            장바구니 아래의 결제 요약은 상품 금액, 배송비, 결제 금액을 보여 준다. 기획서의 규칙은 &quot;상품 금액이
            50,000원 이상이면 배송비 무료, 아니면 3,000원&quot;이다. 배송비 계산은 <code>shipping</code> 모듈의{" "}
            <code>getShippingFee</code>가 맡는다.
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
            <code>sumPrices</code>는 가격과 수량을 곱해 더하고, <code>won</code>은 숫자를 &quot;50,000원&quot;으로 바꾼다.
            이 컴포넌트에 흔히 보이는 테스트가 아래와 같다. 배송비 모듈을 <code>vi.mock</code>으로 바꿔 끼우고, 그 함수가
            올바른 인자로 불렸는지와 <code>.fee</code> 요소의 글자를 확인한다.
          </p>
          <CodeBlock title="price-summary.test.tsx (구현을 보는 테스트)" lang="tsx">{`
import { render } from "@testing-library/react";
import { vi } from "vitest";
import { getShippingFee } from "./shipping";
import { PriceSummary } from "./price-summary";

// 배송비 모듈을 통째로 가짜로 바꾼다. 항상 0을 돌려준다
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
            두 테스트 모두 컴포넌트가 <em>어떻게</em> 만들어졌는지를 확인한다. 어떤 모듈의 어떤 함수를 부르는지, 배송비
            글자를 어떤 클래스의 요소에 넣는지는 사용자가 볼 수 없는 구현이다.
          </p>
        </SubSection>

        <SubSection title="직접 확인하기">
          <p>
            아래 데모는 같은 컴포넌트를 세 가지로 구현해 두고, 위의 두 테스트와 사용자가 보는 글자만 확인하는 두 테스트를
            돌린다. 테스트는 화면에 붙이지 않은 요소에 컴포넌트를 실제로 렌더해 실행한다. Vitest 대신 브라우저에서 바로
            돌아가는 작은 실행기를 썼고, <code>vi.mock</code>은 가짜 모듈을 props로 넘기는 것으로 흉내 냈다.
          </p>
          <RefactorDemo />
          <ul className="list-disc pl-5">
            <li>
              <strong>리팩터링한 구현</strong>은 금액 계산을 <code>getOrderSummary</code> 하나로 모으고 마크업을{" "}
              <code>dl</code>로 바꿨다. 화면은 한 글자도 다르지 않은데 구현을 보는 테스트가 둘 다 실패한다.
            </li>
            <li>
              <strong>경계값 버그가 생긴 구현</strong>은 <code>getShippingFee</code>의 <code>&gt;=</code>가{" "}
              <code>&gt;</code>로 바뀌어 정확히 50,000원일 때 배송비가 붙는다. 구현을 보는 테스트는 배송비 모듈을 mock해서 이
              계산을 한 번도 돌리지 않으므로 통과한다.
            </li>
          </ul>
          <p>
            실패해야 할 때 통과하고, 통과해야 할 때 실패한다. 이런 테스트가 쌓이면 리팩터링할 때마다 테스트를 고치는 일이
            늘고, 팀은 빨간불을 &quot;테스트를 고치라는 신호&quot;로 읽기 시작한다.
          </p>
        </SubSection>
      </Section>

      <Section label="해결" title="명세를 입력과 출력으로 옮기고, 사용자가 보는 것을 확인한다">
        <p>
          토스페이먼츠는 좋은 테스트의 기준을{" "}
          <Term description="동작을 바꾸지 않고 코드 구조만 바꿨을 때 테스트가 깨지지 않는 성질. 블라디미르 코리코프가 좋은 테스트의 네 기둥(회귀 방지, 리팩터링 내성, 빠른 피드백, 유지 보수성) 중 하나로 꼽았다.">
            리팩터링 내성
          </Term>
          으로 정했다. &quot;제품 코드를 리팩토링할 때 테스트 코드를 변경하지 않고도 가능하며 실행 결과가 달라지지 않는다&quot;
          (
          <a href="https://toss.tech/article/restructuring" className={link}>
            토스페이먼츠, 2024
          </a>
          ). 이 기준을 지키는 방법을 네 단계로 정리하고, 디자인 시스템 라이브러리가 단위 테스트에서 접근성까지 확인하는 사례를 덧붙인다.
        </p>

        <SubSection title="1. 단위 테스트의 대상은 입력과 출력이 분명한 것이다">
          <p>
            국내 사례가 꼽는 단위 테스트 대상은 일관된다. 카카오스타일은 우편번호·전화번호 검증, 배송지 지역 판별처럼
            &quot;입력과 출력이 명확한 순수 함수&quot;를 대상으로 삼고, 복잡한 로직은 컴포넌트에서 함수로 떼어 내라고
            권한다(
            <a href="https://devblog.kakaostyle.com/ko/2023-08-04-3-frontend-testing-3-implement/" className={link}>
              카카오스타일, 2023
            </a>
            ). 우아한형제들 코어웹프론트개발팀의 기준은 세 가지다(
            <a href="https://techblog.woowahan.com/17721/" className={link}>
              우아한형제들, 2024
            </a>
            ).
          </p>
          <ul className="list-disc pl-5">
            <li>조건이 명확한 명세가 있으면 모두 테스트 케이스로 만든다.</li>
            <li>조건에 따라 UI가 보이거나 로직이 실행되는 코드를 테스트한다.</li>
            <li>작성 비용보다 얻는 것이 큰지 따진다. 분기 없는 표현 컴포넌트는 대상에서 뺀다.</li>
          </ul>
          <p>
            배송비 규칙은 첫 번째 기준에 딱 맞는다. 기획서의 표를 그대로 옮기되, 규칙이 바뀌는 자리(경계값)를 빠뜨리지
            않는다. 50,000원 &quot;이상&quot;이라는 말은 50,000원과 49,999원을 둘 다 적어야 검증된다.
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

        <SubSection title="2. 컴포넌트는 사용자가 보는 것으로 확인한다">
          <p>
            컴포넌트 테스트는 함수 호출이나 클래스 대신 화면의 글자와 역할을 본다. Testing Library의 원칙인 &quot;테스트가
            소프트웨어가 쓰이는 방식과 닮을수록 더 믿을 수 있다&quot;를 따르는 것이다. 배송비 모듈은 mock하지 않고 실제로
            돌린다. 데모의 &quot;동작을 보는 테스트&quot;가 이 코드다.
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
            으로 찾는다. 역할과 이름으로 찾으면 접근성 검사까지 함께 된다(
            <Link href="/topics/a11y/testing" className={link}>
              12.7
            </Link>
            ). 우아한형제들은 같은 기준을 &quot;<code>useQuery</code>의 <code>isFetching</code>을 <code>Suspense</code>로
            바꿔도 테스트가 통과해야 한다&quot;는 예로 설명하고, &quot;expect가 없는 테스트는 항상 통과한다&quot;는 경고도
            함께 남겼다. AI가 테스트를 대신 쓰는 지금 다시 중요해진 말이다(
            <Link href="/topics/frontend-testing/ai-test-verification" className={link}>
              13.7
            </Link>
            ).
          </p>
        </SubSection>

        <SubSection title="3. mock은 소유하지 않은 경계에만 둔다">
          <p>
            토스페이먼츠는 <code>useUserResource</code> 훅의 <strong>파일 경로를 mock</strong>하는 테스트를 반례로 든다.
            파일을 옮기기만 해도 테스트가 깨진다. 우리가 쓴 모듈(배송비 계산, 훅, Provider)은 실제로 돌리고,
            우리가 통제하지 못하는 것(서버, 결제창 SDK, 현재 시각)만{" "}
            <Term description="테스트에서 진짜 대신 끼워 넣는 객체를 통틀어 부르는 말. 정해진 값만 돌려주는 stub, 호출을 기록하는 spy, 기대한 호출을 검증하는 mock, 간단히 동작하는 fake가 있다.">
              테스트 더블
            </Term>
            로 바꾼다. 서버를 바꾸는 방법은 다음 글(
            <Link href="/topics/frontend-testing/integration-msw" className={link}>
              13.2
            </Link>
            )에서 다룬다.
          </p>
          <p>
            &quot;단위&quot;의 경계는 회사마다 다르다. 우아한형제들은 컴포넌트와 훅 테스트도 단위라고 부르고, 카카오스타일은
            &quot;프론트엔드의 테스트는 대부분 통합 테스트로 간주될 수 있다&quot;고 쓴다. Martin Fowler는 이 차이를 협력
            객체를 실제로 쓰는{" "}
            <Term description="테스트 대상이 실제 협력 객체(다른 함수, 모듈)와 함께 실행되는 단위 테스트. 반대로 협력 객체를 모두 테스트 더블로 바꾸면 solitary 단위 테스트라고 부른다.">
              sociable
            </Term>
            과 모두 바꾸는 solitary의 차이로 정리했다. 그래서 테스트를 설명할 때는 &quot;단위냐 통합이냐&quot;보다 &quot;무엇을
            가짜로 두었냐&quot;로 말하는 편이 정확하다.
          </p>
        </SubSection>

        <SubSection title="4. 단위 테스트가 증명하지 못하는 것을 안다">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="py-2 pr-4 font-medium">대상</th>
                  <th className="py-2 pr-4 font-medium">증명하는 것</th>
                  <th className="py-2 font-medium">증명하지 못하는 것</th>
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
            Next.js App Router 프로젝트에는 제약이 하나 더 있다. Next.js 공식 문서는 async Server Component를 Vitest가
            지원하지 않으니 E2E로 테스트하라고 안내한다(
            <a href="https://nextjs.org/docs/app/guides/testing/vitest" className={link}>
              Next.js Docs
            </a>
            ). 데이터를 <code>await</code>하는 페이지, 라우팅, 캐시와 스트리밍은{" "}
            <Link href="/topics/frontend-testing/e2e" className={link}>
              13.4
            </Link>
            의 Playwright가 맡는다. 단위 테스트 쪽에서 할 일은 그 페이지에서 계산과 분기를 순수 함수로 떼어 내, 서버
            컴포넌트 없이도 테스트할 수 있게 만드는 것이다.
          </p>
        </SubSection>

        <SubSection title="5. 사례: Mantine은 단위 테스트에서 접근성까지 확인한다">
          <p>
            디자인 시스템 라이브러리는 컴포넌트 하나가 수많은 화면에 쓰이므로, 접근성 결함도 그만큼 퍼진다. React 컴포넌트
            라이브러리 Mantine은 Jest, jsdom, Testing Library로 컴포넌트 단위 테스트를 쓰면서, 같은 테스트 파일 안에서 접근성을 세
            층으로 확인한다(
            <a href="https://github.com/mantinedev/mantine" className={link}>
              mantinedev/mantine
            </a>
            , 2026-12 기준).
          </p>
          <p>
            첫째 층은 규칙 검사다. 자체 테스트 패키지 <code>@mantine-tests/core</code>에 <code>tests.axe()</code> 헬퍼를 두고,
            컴포넌트 테스트 파일마다 한 줄로 부른다. 헬퍼는 넘긴 요소를 하나씩 렌더해 <code>jest-axe</code>로 위반이 0개인지
            확인하는 테스트를 만든다.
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
            둘째와 셋째 층은 역할로 요소를 찾는 쿼리와 키보드 시나리오다. axe는 역할·이름·속성처럼 정적인 규칙만 보므로, 메뉴를
            방향키로 이동할 수 있는지는 따로 테스트한다. 아래 <code>TestContainer</code>는 &quot;test-target&quot; 버튼과 항목 세
            개(test-item-1~3)로 이루어진 메뉴를 렌더하는 테스트 도우미다.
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
            세로 방향을 각각 테스트한다. 규칙 검사, 역할 쿼리, 키보드 시나리오는{" "}
            <Link href="/topics/a11y/testing" className={link}>
              12.7
            </Link>
            에서 다룬 구성과 같고, 이를 페이지가 아니라 컴포넌트 단위로 내린 것이다.
          </p>
          <p>이 방식으로도 확인하지 못하는 것이 있다.</p>
          <ul className="list-disc pl-5">
            <li>
              jsdom은 레이아웃과 실제 색을 계산하지 않는다. 글자와 배경의 명암비(<code>color-contrast</code>)처럼 화면을 그려야
              판정할 수 있는 규칙은 jest-axe에서 확인되지 않는다.
            </li>
            <li>포커스 테두리가 실제로 보이는지, 화면에 보이는 순서와 Tab 순서가 같은지는 실제 브라우저가 필요하다.</li>
            <li>
              라이브러리 테스트는 컴포넌트를 바르게 썼을 때만 보장한다. 앱에서 아이콘 버튼에 <code>aria-label</code>을 빠뜨리면 그
              위반은 앱 쪽 테스트가 잡아야 한다.
            </li>
          </ul>
        </SubSection>

        <Callout title="커버리지 100%를 목표로 하나요?">
          이번에 확인한 국내 프론트엔드 기업 글(우아한형제들, 카카오스타일, 토스페이먼츠)에는 커버리지 목표치가 없다. 요즘IT의
          한 글은 목표를 90%로 공언했다가 중요하지 않은 코드로 숫자만 채운 사례를 들며 &quot;커버리지 지표가 목표가 되어버린다면
          이미 중요한 것을 놓치고 있는 것&quot;이라고 쓴다(
          <a href="https://yozm.wishket.com/magazine/detail/2471/" className={link}>
            요즘IT, 2024
          </a>
          ). 위 데모의 &quot;구현을 보는 테스트&quot;도 <code>PriceSummary</code>의 모든 줄을 실행한다. 커버리지는 테스트가
          빠진 곳을 찾는 데 쓰고, 테스트가 버그를 잡는지는{" "}
          <Link href="/topics/frontend-testing/ai-test-verification" className={link}>
            13.7
          </Link>
          의 뮤테이션 테스트로 잰다.
        </Callout>
      </Section>

      <Section label="비교" title="동작을 보는 테스트만 두 변화에 맞게 답했다">
        <OutcomeTable
          columns={["구현을 보는 테스트", "동작을 보는 테스트"]}
          rows={[
            {
              action: "계산을 한 함수로 모으고 마크업을 dl로 바꾼다 (화면은 같다)",
              results: [
                "둘 다 실패한다. 호출 기록이 비고 .fee 요소가 사라졌다",
                "둘 다 통과한다. 화면의 글자가 같기 때문이다",
              ],
            },
            {
              action: "배송비 비교를 >= 에서 > 로 바꾼다 (50,000원에서 배송비가 붙는다)",
              results: [
                "둘 다 통과한다. 배송비를 0으로 mock해서 실제 계산을 돌리지 않았다",
                "50,000원 테스트가 실패하고, 결제 금액이 53,000원이라고 알려 준다",
              ],
            },
          ]}
        />
        <p>
          고르는 기준은 &quot;그 테스트가 실패하면 사용자에게 무슨 일이 생겼다는 뜻인가&quot;다. 답할 수 없는 테스트(함수가 불린
          횟수, 클래스 이름, 내부 state)는 지운다. 계산과 분기는 순수 함수로 떼어 명세의 표로 테스트하고, 컴포넌트는 사용자가
          보는 글자와 역할로 테스트한다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              동작을 보는 테스트도 명세가 틀리면 함께 틀린다. 50,000원 경계값을 잡은 것은 기획서에 &quot;이상&quot;이라고 적혀
              있었기 때문이다. 기대값을 어디서 가져왔는지가 테스트의 가치를 정한다.
            </li>
            <li>
              화면 글자로 찾는 테스트는 문구가 바뀌면 깨진다. &quot;무료&quot;를 &quot;무료 배송&quot;으로 바꾸는 것은 사용자가
              보는 변화이므로 테스트를 고치는 것이 맞지만, 문구가 자주 바뀌는 곳이라면 역할과 이름(<code>getByRole</code>)으로
              찾는 편이 덜 흔들린다.
            </li>
            <li>
              단위 테스트는 서버 응답의 모양이 바뀐 것을 모른다. 그 경계는{" "}
              <Link href="/topics/frontend-testing/integration-msw" className={link}>
                13.2
              </Link>
              와{" "}
              <Link href="/topics/frontend-testing/mock-contract" className={link}>
                13.3
              </Link>
              에서 다룬다.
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
