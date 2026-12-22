import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { TestMethodsDemo } from "./_components/test-methods-demo";

const link = "underline underline-offset-4";

export default function TestingPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="웹 접근성 · 12.7"
        title="접근성 테스트 자동화: getByRole, ARIA 스냅샷, axe"
        summary="CSS 클래스나 data-testid로 요소를 찾는 테스트는 버튼이 div로 바뀌어도 통과합니다. 그래서 세 가지 방법을 같은 상품 카드에 돌려 비교합니다. 접근성 트리로 요소를 찾고(getByRole), 트리 전체를 기준선과 비교하고(ARIA 스냅샷), 규칙으로 위반을 찾습니다(axe-core). 각 방법이 무엇을 잡고 무엇을 놓치는지 확인합니다."
      />

      <Section label="문제" title="접근성이 깨져도 테스트는 통과한다">
        <SubSection title="상황: 화면 기준으로 짠 테스트">
          <p>
            <Link href="/topics/a11y/semantic" className={link}>
              12.1
            </Link>
            의 상품 카드에 E2E 테스트가 있다고 가정합니다. 이 테스트는 담기 버튼을 찾아 누르고 장바구니 수가 늘었는지
            확인합니다. 버튼은 <code>data-testid</code>로 찾습니다. 디자인이 바뀌어도 테스트가 깨지지 않게 하려는 흔한 방법입니다.
          </p>
          <CodeBlock title="cart.spec.ts (예시)" lang="ts">{`
import { test, expect } from "@playwright/test";

test("담기를 누르면 장바구니가 늘어난다", async ({ page }) => {
  await page.goto("/products/keyboard");
  // 화면 구조와 상관없이 찾으려고 data-testid를 쓴다
  await page.getByTestId("add").click(); // [!code highlight]
  await expect(page.getByTestId("cart-count")).toHaveText("1");
});
`}</CodeBlock>
          <p>
            누군가 리팩터링하며 <code>button</code>을 <code>div onClick</code>으로 바꿔도 이 테스트는 통과합니다.{" "}
            <code>click()</code>은 마우스로 누르는 동작이고, <code>data-testid</code>는 그대로 남아 있기 때문입니다.
            키보드와 스크린 리더로는 쓸 수 없는 카드가 테스트를 통과해 배포됩니다.
          </p>
        </SubSection>

        <SubSection title="직접 확인하기">
          <p>
            아래 데모는 같은 카드를 세 버전으로 만들고 네 가지 테스트를 브라우저에서 돌립니다. 실제 Playwright가 아니라 같은
            규칙을 흉내 낸 테스트입니다. 역할과 이름은 Testing Library가 쓰는 <code>dom-accessibility-api</code>로 계산합니다.
            위반은 Playwright 연동이 내부에서 쓰는 <code>axe-core</code>로 계산합니다.
          </p>
          <TestMethodsDemo />
          <p>
            &quot;div로 만든 카드&quot;에서 <code>getByTestId</code>는 통과하고 나머지 셋은 실패합니다. 기존 테스트만 있었다면
            이 회귀(regression)를 발견하지 못했습니다.
          </p>
        </SubSection>
      </Section>

      <Section label="해결" title="접근성 트리로 요소를 찾고 구조를 검사한다">
        <p>
          FEConf 2025 발표 「중요하지만 긴급하지 않은 일, 그럼에도 계획해야 하는 웹 접근성」(김무훈)은 ARIA의 쓸모 하나로 UI
          테스트를 꼽습니다. 스크린 리더가 읽는 접근성 트리는 화면의 의미를 담은 데이터이므로, 테스트가 이 트리를 보면
          접근성과 기능을 한 번에 검사할 수 있습니다. 방법은 세 단계입니다.
        </p>

        <SubSection title="1. 요소를 역할과 이름으로 찾는다: getByRole">
          <p>
            Testing Library와 Playwright 모두 요소를 찾는 방법 중 <code>getByRole</code>을 가장 먼저 권합니다. 사용자가
            요소를 알아보는 방식(&quot;담기 버튼&quot;)과 같은 방식으로 찾기 때문입니다. 역할이 <code>button</code>이 아니거나
            이름이 없으면 요소를 찾지 못해 테스트가 실패합니다. 테스트 코드 한 줄을 바꿨을 뿐인데 접근성 검사가 함께 됩니다.
            아래는 앞의 테스트를 <code>getByRole</code>로 바꾼 코드입니다.
          </p>
          <CodeBlock title="cart.spec.ts (예시)" lang="ts">{`
test("담기를 누르면 장바구니가 늘어난다", async ({ page }) => {
  await page.goto("/products/keyboard");
  await page.getByTestId("add").click(); // [!code --]
  // 접근성 트리에서 역할이 button이고 이름이 "담기"인 요소를 찾는다
  await page.getByRole("button", { name: "담기" }).click(); // [!code ++]
  await expect(page.getByTestId("cart-count")).toHaveText("1");
});
`}</CodeBlock>
          <p>
            한계도 데모에서 확인할 수 있습니다. &quot;이름만 채운 카드&quot;는 찜 버튼 이름이 &quot;버튼&quot;, 사진이
            &quot;이미지&quot;인데도 통과합니다. <code>getByRole</code>은 테스트가 찾는 요소 하나만 확인하기 때문입니다.
          </p>
        </SubSection>

        <SubSection title="2. 트리 전체를 기준선과 비교한다: ARIA 스냅샷">
          <p>
            발표는 UI 테스트의 전통적인 방식을 둘로 나눕니다. 하나는 요소를 하나씩 찾아 확인하는{" "}
            <Term description="요소를 하나씩 찾아 값이나 상태를 확인하는 테스트. 확인할 요소가 많을수록 쿼리와 중복 코드가 늘어납니다.">
              단언(assertion) 테스트
            </Term>
            입니다. 확인할 것이 많을수록 코드가 길어집니다. 다른 하나는 화면을 이미지로 찍어 비교하는 시각 스냅샷입니다.
            글꼴이나 1px 차이에도 깨집니다. Playwright 1.49(2024년 11월)에 들어온 <code>toMatchAriaSnapshot</code>은 이 둘
            사이에 있습니다. 접근성 트리를 YAML로 덤프해 기준선과 비교합니다.
          </p>
          <CodeBlock title="product-card.spec.ts (예시)" lang="ts">{`
test("상품 카드의 접근성 구조", async ({ page }) => {
  await page.goto("/products/keyboard");
  // 사람이 검토한 트리를 기준선으로 남긴다. 이름이나 역할이 바뀌면 실패한다
  await expect(page.getByRole("article")).toMatchAriaSnapshot(\`
    - img "검은색 무선 키보드 정면 사진"
    - heading "무선 키보드" [level=3]
    - spinbutton "수량"
    - button "찜하기"
    - button "담기"
  \`); // [!code highlight]
});
`}</CodeBlock>
          <p>
            색이나 여백이 바뀌어도 트리가 같으면 통과하고, &quot;찜하기&quot;가 &quot;버튼&quot;으로 바뀌면 실패합니다.
            데모의 &quot;이름만 채운 카드&quot;에서 스냅샷만 실패한 이유입니다. 기준선은{" "}
            <code>npx playwright test --update-snapshots</code>로 만들 수 있습니다. 다만 만든 결과를 사람이 읽고 맞다고
            확인해야 기준선이 됩니다. 처음부터 틀린 트리를 기준선으로 저장하면, 틀린 상태를 지키는 테스트가 됩니다.
          </p>
        </SubSection>

        <SubSection title="3. 규칙으로 위반을 찾는다: axe-core">
          <p>
            Deque의 <code>axe-core</code>는 WCAG 성공 기준에 맞춘 규칙 100여 개로 페이지를 검사합니다. 검사 항목에는 버튼의 이름(
            <code>button-name</code>), 이미지의 대체 텍스트(<code>image-alt</code>), 입력 필드의 label(<code>label</code>),
            색 대비(<code>color-contrast</code>)가 있습니다. Playwright에서는 <code>@axe-core/playwright</code>로 돌립니다.
          </p>
          <CodeBlock title="a11y.spec.ts (예시)" lang="ts">{`
import AxeBuilder from "@axe-core/playwright";

test("상품 페이지에 자동 검사 위반이 없다", async ({ page }) => {
  await page.goto("/products/keyboard");
  const results = await new AxeBuilder({ page })
    // WCAG 2.x A·AA 규칙만 돌린다
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(results.violations).toEqual([]); // [!code highlight]
});
`}</CodeBlock>
          <p>
            axe는{" "}
            <Term description="문제가 아닌 것을 문제라고 보고하는 것. axe-core는 오탐을 내지 않는 것을 원칙으로 삼아, 확신할 수 없는 항목은 위반 대신 incomplete로 분류합니다.">
              오탐(false positive)
            </Term>
            을 내지 않는 것을 원칙으로 합니다. 확신할 수 없으면 위반(<code>violations</code>)이 아니라 판단 보류(
            <code>incomplete</code>)로 돌려 사람에게 넘깁니다. 그래서 axe가 낸 위반은 믿고 고쳐도 되지만, 위반 0개는
            &quot;axe가 확인할 수 있는 범위에서는 문제가 없다&quot;는 뜻일 뿐입니다. 데모의 &quot;이름만 채운 카드&quot;가
            그 예입니다. <code>alt=&quot;이미지&quot;</code>도 <code>alt</code>가 있으니 통과합니다.
          </p>
        </SubSection>

        <Callout title="린트는 코드를, 테스트는 렌더 결과를 검사한다">
          <code>eslint-plugin-jsx-a11y</code>는 JSX 코드만 보고 <code>div onClick</code>, <code>alt</code> 없는{" "}
          <code>img</code>를 잡습니다. 다만 Next.js 기본 설정은 <code>alt-text</code> 같은 여섯 개 규칙만 켜 두므로,{" "}
          <code>div onClick</code>까지 잡으려면 플러그인의 recommended 설정을 더해야 합니다. 그래도 컴포넌트 라이브러리가
          만든 최종 DOM이나, props로 이름이 비어 들어오는 경우는 잡지 못합니다. 그래서 렌더된 결과를 보는 위의 세 방법을
          함께 씁니다.
        </Callout>
      </Section>

      <Section label="비교" title="세 방법은 서로 다른 것을 잡는다">
        <OutcomeTable
          actionLabel="문제"
          columns={["getByRole", "ARIA 스냅샷", "axe-core"]}
          rows={[
            {
              action: "버튼을 div로 바꿨다",
              results: ["찾지 못해 실패합니다", "button 줄이 사라져 실패합니다", "button 대신 div라 이름 규칙 대상이 아닙니다. 아이콘 div는 놓칩니다"],
            },
            {
              action: "alt·label이 없다",
              results: ["테스트가 그 요소를 찾을 때만 실패합니다", "이름 없는 줄로 기준선과 달라 실패합니다", "image-alt, label 위반으로 잡습니다"],
            },
            {
              action: "alt=“이미지”, aria-label=“버튼”",
              results: ["찾는 요소가 아니면 통과합니다", "기준선의 이름과 달라 실패합니다", "이름이 있으니 통과합니다"],
            },
            {
              action: "글자와 배경의 대비가 낮다",
              results: ["통과합니다", "통과합니다(트리에 색은 없습니다)", "color-contrast 위반으로 잡습니다"],
            },
            {
              action: "Tab 순서가 화면과 다르다, 모달이 포커스를 가두지 못한다",
              results: [
                "통과합니다. 키보드 시나리오를 따로 써야 잡습니다",
                "통과합니다. 트리는 순서와 포커스 이동을 담지 않습니다",
                "대부분 통과합니다. tabindex 양수 같은 일부 신호만 봅니다",
              ],
            },
          ]}
        />
        <p>
          테스트는 이렇게 고릅니다. 새로 쓰는 테스트는 처음부터 <code>getByRole</code>로 찾습니다. 공용 컴포넌트와 핵심
          화면에는 사람이 검토한 ARIA 스냅샷을 둡니다. 페이지 단위로는 CI에서 axe를 돌려 규칙 위반을 막습니다. 셋 다 놓치는
          키보드와 포커스 흐름은{" "}
          <Link href="/topics/a11y/keyboard-focus" className={link}>
            12.2
          </Link>
          ,{" "}
          <Link href="/topics/a11y/modal-dialog" className={link}>
            12.3
          </Link>
          처럼 Tab과 Esc를 직접 누르는 시나리오 테스트로 확인합니다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              자동 검사가 찾을 수 있는 문제는 일부입니다. Deque는 실제 감사 결과에서 자동 검사가 이슈의 약 57%를 찾았다고
              밝혔습니다(이슈 건수 기준). 또 WCAG 2.1 AA 성공 기준 50개 중 자동으로 판정할 수 있는 것은 16개 정도입니다.
              대체 텍스트가 맞는 말인지, 읽는 순서가 자연스러운지는 사람이 판단합니다.
            </li>
            <li>
              데모의 트리는 <code>dom-accessibility-api</code>로 계산한 근사치입니다. Playwright의 실제 ARIA 스냅샷은
              브라우저의 접근성 트리를 읽으므로 줄 모양과 상태 표기가 다릅니다.
            </li>
            <li>
              테스트가 통과해도 실제 스크린 리더(VoiceOver, NVDA, 센스리더)가 같은 정보를 같은 순서로 읽는다는 보장은
              없습니다. 브라우저와 보조 기술이 모두 지원해야 사용자에게 전달되기 때문입니다. 이 확인을 AI와 나누는 방법은{" "}
              <Link href="/topics/a11y/ai-audit" className={link}>
                12.8
              </Link>
              에서 다룹니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/a11y/color" className={link}>
          ← 12.6 색 대비와 색에 기대지 않는 표시
        </Link>
        <Link href="/topics/a11y/ai-audit" className={link}>
          12.8 AI로 접근성 검증하기 →
        </Link>
      </PostFooter>
    </article>
  );
}
