import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { AiReviewDemo } from "./_components/ai-review-demo";
import { VerifyLoopDiagram } from "./_components/verify-loop-diagram";

const link = "underline underline-offset-4";
const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

// 자동 검사가 잡는 비율. 출처마다 세는 단위가 다르다.
const COVERAGE: { source: string; href: string; value: string; unit: string }[] = [
  {
    source: "GOV.UK (2017)",
    href: "https://accessibility.blog.gov.uk/2017/02/24/what-we-found-when-we-tested-tools-on-the-worlds-least-accessible-webpage/",
    value: "도구 10개를 합쳐 71%, 하나로는 최대 41%",
    unit: "일부러 넣은 장벽 143개 중 찾은 수입니다. 29%는 어느 도구도 찾지 못했습니다",
  },
  {
    source: "Deque (2021)",
    href: "https://www.deque.com/blog/automated-testing-study-identifies-57-percent-of-digital-accessibility-issues",
    value: "57%",
    unit: "실제 감사 2,000여 건에서 나온 이슈 건수 기준입니다. axe를 만든 회사의 연구입니다",
  },
  {
    source: "GitHub (2026)",
    href: "https://blog.github.com/ai-and-ml/github-copilot/building-a-general-purpose-accessibility-agent-and-what-we-learned-in-the-process/",
    value: "WCAG A·AA 성공 기준 55개 중 35개",
    unit: "규칙 기반 도구(deterministic tool)로 검출할 수 있는 성공 기준 수입니다. 약 36%는 자동으로 찾을 수 없습니다",
  },
];

// 결과물 종류별 평가 기준
const RUBRIC: { artifact: string; check: string[]; how: string }[] = [
  {
    artifact: "AI가 만든 코드",
    check: [
      "네이티브 요소를 먼저 썼는가. 새로 넣은 role·aria-*는 APG 패턴과 맞는가",
      "키보드만으로 같은 작업을 끝낼 수 있는가",
      "고치는 동안 기능이 그대로인가",
    ],
    how: "axe 위반 0개, ARIA 스냅샷 비교, 키보드 시나리오 테스트, 기존 기능 테스트",
  },
  {
    artifact: "AI가 쓴 대체 텍스트",
    check: [
      "사진에 있는 것만 말하는가 (없는 것을 지어내지 않았는가)",
      "이 자리에서 필요한 정보인가 (상품 사진이면 색·모양, 차트면 결론)",
      "옆 글자를 되풀이하지 않는가. 장식이면 alt=\"\"인가",
    ],
    how: "도구로는 판정할 수 없습니다. 사람이 사진과 함께 읽고 고칩니다",
  },
  {
    artifact: "AI의 검사 리포트",
    check: [
      "지적마다 요소(선택자), 성공 기준 번호, 근거, 재현 방법이 있는가",
      "근거를 도구로 다시 돌렸을 때 같은 결과가 나오는가",
      "자동 판정과 사람이 판단할 항목을 나눴는가",
    ],
    how: "지적을 axe·트리로 재확인해 근거 없는 지적을 버리고, 도구가 찾은 누락을 더합니다",
  },
];

// 대체 텍스트 후보 평가 예시
const ALT_CANDIDATES: { alt: string; verdict: string; why: string }[] = [
  { alt: "image", verdict: "탈락", why: "아무 정보가 없습니다. 그래도 alt가 있으므로 axe는 통과시킵니다" },
  {
    alt: "나무 책상 위에 놓인 검은색 무선 키보드와 커피잔",
    verdict: "탈락",
    why: "사진에 책상도 커피잔도 없습니다. 그럴듯하게 지어낸 묘사입니다",
  },
  {
    alt: "무선 키보드 상품 이미지입니다",
    verdict: "고칠 것",
    why: "상품명은 바로 옆 제목과 겹치고, “이미지”는 스크린 리더가 이미 알려 줍니다",
  },
  { alt: "검은색 무선 키보드 정면 사진", verdict: "통과", why: "사진에 있는 것만, 구매 판단에 필요한 색과 모양을 짧게 말합니다" },
];

export default function AiAuditPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="웹 접근성 · 12.8"
        title="AI로 접근성 검증하기: 맡길 일, 확인할 일, 평가 기준"
        summary="AI는 접근성 코드를 빠르게 만들고 검토하지만, 그럴듯해 보이는 틀린 지적과 빠뜨린 위반이 함께 나옵니다. 그래서 AI의 판단 바로 뒤에, 같은 입력에 늘 같은 결과를 내는 규칙 기반 도구를 붙입니다. 도구가 판정할 수 없는 것은 사람이 확인합니다. 이 흐름과 함께 AI가 만든 코드·대체 텍스트·검사 리포트를 평가하는 기준을 정리합니다."
      />

      <Section title="AI가 만든 UI는 저절로 접근 가능하지 않다">
        <p>
          2026년 11월에 나온 연구{" "}
          <a href="https://arxiv.org/abs/2611.29822" className={link}>
            「Can Vibe Coding Produce Accessible Websites?」
          </a>
          는 코딩 에이전트 3종과 모델 4종으로 웹사이트 90개를 만들었습니다. 완전히 접근 가능한 사이트는 하나도 없었고,
          사이트마다 평균 80개가 넘는 요소가 기준을 어겼습니다. 많이 나온 문제는 명암비, label, 시맨틱 구조, 키보드였습니다.
          에이전트에 접근성 지침(Skill)을 주자 점수는 크게 올랐지만 위반이 사라지지는 않았고,{" "}
          <strong>기능 정확성은 오히려 떨어졌습니다</strong>.
        </p>
        <p>
          사람이 쓴 코드와 비교한 연구(
          <a href="https://arxiv.org/abs/2503.15885" className={link}>
            「Human or LLM?」
          </a>
          , 2025)에서는 LLM이 명암비나 대체 텍스트 같은 기본 항목은 오히려 더 잘 지켰지만, ARIA 속성처럼 복잡한 문제에서는
          어려움을 겪었습니다. 같은 연구에서 가장 효과가 컸던 방법은 결과를 다시 확인하고 고치는 피드백 루프를 돌리는
          방식이었습니다.
        </p>
        <p>
          정리하면 AI에게 &quot;접근성을 지켜 달라&quot;고 말하는 것만으로는 부족합니다. AI가 만든 것을{" "}
          <strong>무엇으로 확인할지</strong>가 함께 있어야 합니다.
        </p>
      </Section>

      <Section label="문제" title="AI 리뷰의 지적 중 무엇이 틀렸는지 문장만으로는 알 수 없다">
        <SubSection title="상황: AI가 만든 카드를 AI에게 리뷰받았다">
          <p>
            장바구니 카드를 AI로 만들고, 다른 AI 세션에 접근성 리뷰를 맡겼습니다. 리뷰는 지적 여섯 개를 WCAG 번호와 함께
            돌려줬습니다. 지적마다 선택자와 기준 번호가 붙어 있어 전문적으로 보입니다.
          </p>
          <AiReviewDemo mode="review" />
          <p>
            이 리뷰는 실제 모델 출력이 아니라, AI 리뷰에서 흔히 섞여 나오는 세 유형을 재현하려고 직접 쓴 예시입니다. 맞는
            지적, 코드에 없는 것을 가리키는 지적, 사람만 판단할 수 있는 지적입니다.
          </p>
        </SubSection>

        <SubSection title="무엇이 문제인가">
          <ul className="list-disc pl-5">
            <li>
              <strong>근거가 섞여 있습니다.</strong> 리뷰의 문장은 모두 자신 있는 말투입니다. 맞는 지적과{" "}
              <Term description="모델이 입력에 없는 내용을 사실처럼 만들어 내는 현상(hallucination). 접근성 리뷰에서는 존재하지 않는 요소나 일어나지 않는 위반을 지적하는 형태로 나타납니다.">
                환각
              </Term>
              을 문장만 보고 구분할 수 없습니다.
            </li>
            <li>
              <strong>빠진 것은 보이지 않습니다.</strong> 리뷰가 말하지 않은 위반은 목록 어디에도 없습니다. 리뷰를 그대로
              반영하면 그 위반은 남습니다.
            </li>
            <li>
              <strong>그대로 반영하면 다른 것이 깨집니다.</strong> 없는 h4를 고치려고 제목 구조를 바꾸거나, ARIA를 덧붙이다
              동작을 망가뜨릴 수 있습니다. 연구에서 지침을 준 에이전트의 기능 정확성이 떨어진 것과 같은 일입니다.
            </li>
          </ul>
        </SubSection>
      </Section>

      <Section label="해결" title="AI의 지적마다 도구로 근거를 확인한다">
        <p>
          기준은 하나입니다. <strong>AI가 판단한 것은 같은 입력에 늘 같은 결과를 내는 규칙 기반 도구가 다시 확인하고, 도구가
          판정할 수 없는 것은 사람이 확인합니다.</strong> 이 기준으로 작성부터 사람 확인까지 다섯 단계를 잇습니다.
        </p>
        <VerifyLoopDiagram />

        <SubSection title="만들 때: 에이전트 지침과 린트">
          <p>
            에이전트가 읽는 지침 파일(<code>CLAUDE.md</code>, <code>AGENTS.md</code>, 커서 규칙)에 접근성 규칙을 넣습니다.
            일반론보다 이 프로젝트에서 실제로 쓰는 요소와 검사 방법을 적는 편이 더 잘 지켜집니다. Next.js 기본 설정은{" "}
            <code>eslint-plugin-jsx-a11y</code> 규칙을 여섯 개만 켜 두므로 recommended 설정을 더하고(12.1), 에이전트가 경고를
            끄지 못하게 규칙으로 정해 둡니다. 아래는 지침 파일에 넣는 예시입니다.
          </p>
          <CodeBlock title="CLAUDE.md (예시)" lang="md">{`
## 접근성
- 누르는 것은 <button>, 이동은 <a href>. div·span에 onClick을 달지 않는다.
- 아이콘만 있는 버튼은 aria-label, 아이콘은 aria-hidden.
- ARIA는 HTML에 없는 위젯에만 쓰고, WAI-ARIA APG 패턴의 키보드 동작까지 구현한다.
- jsx-a11y 경고를 eslint-disable로 끄지 않는다.
- UI를 바꾸면 pnpm test:a11y(axe + ARIA 스냅샷)를 돌리고 결과를 보고한다.
`}</CodeBlock>
        </SubSection>

        <SubSection title="규칙으로 판정되는 것은 도구에 맡긴다">
          <p>
            label 누락, 명암비, 이름 없는 링크처럼 규칙으로 판정되는 위반은 axe-core가 찾습니다. axe는{" "}
            <a href="https://github.com/dequelabs/axe-core" className={link}>
              오탐을 내지 않는 것
            </a>
            을 원칙으로 해서, 확신하지 못한 항목은 위반이 아니라 <code>incomplete</code>로 사람에게 넘깁니다. 그래서 axe의
            위반은 AI 리뷰의 근거로 쓰기에 알맞습니다.
          </p>
          <p>
            에이전트가 직접 돌리게 하는 방법은 두 가지입니다. 테스트로 만들어 두고 실행하게 하거나,
            Deque의{" "}
            <a href="https://www.deque.com/blog/a-closer-look-at-axe-mcp-server/" className={link}>
              axe MCP 서버
            </a>
            를 연결해 Claude Code, Cursor, GitHub Copilot 같은 에이전트가 <code>analyze</code> 도구로 페이지를 검사하게
            합니다. 아래는 테스트로 만든 예입니다.
          </p>
          <CodeBlock title="tests/a11y.spec.ts (Playwright)" lang="ts">{`
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("장바구니 카드 접근성", async ({ page }) => {
  await page.goto("/cart");
  const card = page.getByRole("article", { name: "무선 키보드" });

  // 규칙 위반: WCAG A·AA 태그만 검사한다
  const { violations } = await new AxeBuilder({ page })
    .include("article")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(violations).toEqual([]); // [!code highlight]

  // 구조: 접근성 트리가 기준과 같은지
  await expect(card).toMatchAriaSnapshot(\`
    - heading "무선 키보드" [level=3]
    - button "수량 줄이기"
    - spinbutton "수량"
    - button "담기"
  \`);

  // 키보드: 도구가 못 보는 흐름은 시나리오로 고정한다
  await card.getByRole("button", { name: "수량 줄이기" }).focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(card.getByRole("button", { name: "담기" })).toBeFocused();
});
`}</CodeBlock>
        </SubSection>

        <SubSection title="AI 리뷰어는 화면 대신 접근성 트리를 본다">
          <p>
            <a href="https://github.com/microsoft/playwright-mcp" className={link}>
              Playwright MCP
            </a>
            는 에이전트에게 스크린샷 대신 접근성 스냅샷(역할과 이름의 트리)을 주고, 에이전트는 그 이름으로 요소를 찾아
            누릅니다. 스크린 리더 사용자와 같은 정보로 페이지를 쓰는 셈입니다. 에이전트가 &quot;담기 버튼을 찾을 수
            없다&quot;고 하면 그 자체가 접근성 문제의 신호입니다.
          </p>
          <p>
            리뷰어에게는 코드를 고칠 권한을 주지 않습니다. GitHub은{" "}
            <a
              href="https://blog.github.com/ai-and-ml/github-copilot/building-a-general-purpose-accessibility-agent-and-what-we-learned-in-the-process/"
              className={link}
            >
              범용 접근성 에이전트
            </a>
            를 만들며 리뷰하고 조사하는 서브에이전트와 고치는 서브에이전트를 나눴습니다. 이 에이전트는 PR 3,535건을 리뷰해
            68%를 해결했습니다. 드래그 앤 드롭, 토스트, 리치 텍스트 편집기, 트리 뷰, 데이터 그리드처럼 위험한 패턴은 코드를
            만들려고 하지 않고 안내만 하도록 했습니다.
          </p>
          <p>리뷰 결과는 다음 단계에서 확인할 수 있는 형식으로 받습니다. 아래는 리뷰 요청 프롬프트 예시입니다.</p>
          <CodeBlock title="리뷰 요청 프롬프트 (예시)" lang="md">{`
이 컴포넌트의 접근성을 리뷰해. 코드는 고치지 마.
지적마다 아래 JSON으로 답하고, 근거가 없으면 지적하지 마.
{
  "selector": "지적한 요소의 CSS 선택자",
  "wcag": "성공 기준 번호와 이름 (예: 4.1.2 이름·역할·값)",
  "evidence": "axe 규칙 id | 접근성 스냅샷의 해당 줄 | manual",
  "reproduce": "키보드·스크린 리더로 재현하는 순서",
  "fix": "가장 작은 수정. 네이티브 요소를 먼저 제안"
}
evidence가 manual인 항목은 사람이 확인할 목록으로 따로 모아.
`}</CodeBlock>
        </SubSection>

        <SubSection title="지적마다 근거를 다시 돌린다">
          <p>
            받은 지적을 하나씩 도구로 다시 확인합니다. axe 규칙이 근거면 axe를 다시 돌려 같은 위반이 나오는지 봅니다. 트리가
            근거면 그 요소의 역할·이름·포커스 가능 여부를 읽습니다. 가리킨 요소가 아예 없으면 근거 없는 지적입니다. 반대로
            axe가 찾았는데 리뷰에 없는 위반은 AI가 놓친 것으로 목록에 더합니다.
          </p>
          <p>
            데모에서는 지적 하나를 <code>Claim</code>으로 적습니다. <code>Claim</code>에는 가리킨 요소의 선택자, 성공 기준,
            문장, 그리고 무엇으로 확인할지(<code>evidence</code>: axe 규칙 id, 트리 검사 함수, 사람 확인 중 하나)를 담습니다.{" "}
            <code>AxeFinding</code>은 axe가 낸 위반 하나로, 규칙 id와 걸린 요소를 가집니다. 아래는 지적 하나를 확인하는
            함수입니다.
          </p>
          <CodeBlock title="a11y/ai-audit/_components/ai-review-demo.tsx">{`
function verify(claim: Claim, root: Element, violations: AxeFinding[]) {
  const elements = Array.from(root.querySelectorAll(claim.selector));
  // 가리킨 요소가 없다 → 환각
  if (elements.length === 0) return "unfounded"; // [!code highlight]
  const { evidence } = claim;
  // 도구로 판정할 수 없는 것은 사람에게
  if (evidence.kind === "manual") return "manual";
  // axe가 같은 규칙 위반을 냈는가
  if (evidence.kind === "axe") {
    return violations.some((v) => v.id === evidence.rule) ? "confirmed" : "unfounded";
  }
  // 접근성 트리를 직접 읽어 판정한다 (예: role=button인데 tabIndex < 0)
  return elements.some(evidence.check) ? "confirmed" : "unfounded";
}
`}</CodeBlock>
          <AiReviewDemo mode="verify" />
          <p>
            근거가 확인된 지적은 그대로 고치고, 근거 없는 지적은 버립니다. 이름 없는 공유 링크처럼 리뷰가 놓친 위반은 axe가
            찾아 목록에 더합니다. 남은 &quot;사람 확인&quot; 항목은 다음 단계에서 사람이 직접 확인합니다.
          </p>
        </SubSection>

        <SubSection title="사람이 작업을 직접 해 본다">
          <p>
            마지막으로 사람이 핵심 작업을 키보드만으로, 그리고 실제 스크린 리더로 끝까지 해 봅니다. &quot;수량을 2로 바꾸고
            담는다&quot;처럼 작업 단위로 해 보고, 이 단계에서 찾은 문제는 규칙으로 검사하는 시나리오 테스트로 옮겨 다시 깨지지 않게
            합니다.
          </p>
        </SubSection>
      </Section>

      <Section label="비교" title="AI 결과물을 평가하는 기준">
        <SubSection title="먼저 알아 둘 것: 자동 검사가 잡는 범위">
          <p>
            자동 검사가 접근성 문제의 몇 %를 잡는지는 출처마다 숫자가 다릅니다. 세는 단위가 다르기 때문입니다.
            성공 기준 수로 세면 낮고, 실제로 자주 나오는 이슈 건수로 세면 높습니다. 어느 쪽이든 나머지는 사람이 봐야 합니다.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="py-2 pr-4 font-medium">출처</th>
                  <th className="py-2 pr-4 font-medium">자동으로 잡은 비율</th>
                  <th className="py-2 font-medium">무엇을 셌나</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {COVERAGE.map((row) => (
                  <tr key={row.source}>
                    <td className="py-3 pr-4 align-top font-medium whitespace-nowrap text-foreground">
                      <a href={row.href} className={link}>
                        {row.source}
                      </a>
                    </td>
                    <td className="py-3 pr-4 align-top">{row.value}</td>
                    <td className="py-3 align-top text-neutral-600 dark:text-neutral-400">{row.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SubSection>

        <SubSection title="평가 질문 다섯 가지">
          <p>AI가 만든 결과물이 무엇이든 아래 질문을 차례로 던집니다. 하나라도 &quot;아니오&quot;면 받아들이지 않습니다.</p>
          <ol className="list-decimal pl-5">
            <li>
              <strong>근거가 있는가.</strong> 요소, 성공 기준 번호, 도구 결과나 재현 절차가 붙어 있어야 합니다.
              &quot;접근성이 개선되었습니다&quot;는 근거가 아닙니다.
            </li>
            <li>
              <strong>다시 돌려도 같은가.</strong> 같은 근거를 규칙 기반 도구로 다시 확인했을 때 같은 결과가 나와야 합니다.
              AI를 한 번 더 돌린 것은 재확인이 아닙니다.
            </li>
            <li>
              <strong>HTML이 먼저인가.</strong> 새로 생긴 <code>role</code>과 <code>aria-*</code>는 먼저 의심합니다. 네이티브
              요소로 바꿀 수 있는지, APG 패턴의 키보드 동작까지 있는지 봅니다.
            </li>
            <li>
              <strong>기능이 그대로인가.</strong> 접근성을 고친 코드가 기존 테스트와 키보드 시나리오를 모두 통과해야 합니다.
            </li>
            <li>
              <strong>사람이 볼 것을 나눴는가.</strong> 대체 텍스트의 뜻, 포커스 흐름, 낭독 순서처럼 도구가 판정할 수 없는
              것이 따로 표시되어 있어야 합니다.
            </li>
          </ol>
        </SubSection>

        <SubSection title="결과물 종류별 기준">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="py-2 pr-4 font-medium">결과물</th>
                  <th className="py-2 pr-4 font-medium">확인할 것</th>
                  <th className="py-2 font-medium">확인 방법</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {RUBRIC.map((row) => (
                  <tr key={row.artifact}>
                    <td className="py-3 pr-4 align-top font-medium whitespace-nowrap text-foreground">{row.artifact}</td>
                    <td className="py-3 pr-4 align-top">
                      <ul className="list-disc space-y-1 pl-4">
                        {row.check.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </td>
                    <td className="py-3 align-top text-neutral-600 dark:text-neutral-400">{row.how}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SubSection>

        <SubSection title="대체 텍스트는 사람이 고른다">
          <p>
            대체 텍스트는 AI가 초안을 쓰기 좋은 일이지만, 도구가 평가할 수 없는 일이기도 합니다. 12.1의 키보드 사진에 붙일
            수 있는 alt 후보 네 개를 위 기준으로 평가하면 아래와 같습니다.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[32rem] text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="py-2 pr-4 font-medium">alt 후보</th>
                  <th className="py-2 pr-4 font-medium">판정</th>
                  <th className="py-2 font-medium">이유</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {ALT_CANDIDATES.map((row) => (
                  <tr key={row.alt}>
                    <td className="py-3 pr-4 align-top font-mono text-xs">{row.alt}</td>
                    <td className="py-3 pr-4 align-top font-medium whitespace-nowrap text-foreground">{row.verdict}</td>
                    <td className="py-3 align-top text-neutral-600 dark:text-neutral-400">{row.why}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            네 후보 모두 axe를 통과합니다. 그래서 AI가 쓴 대체 텍스트는 사람이 사진과 함께 읽고 고르는 단계를 반드시
            거쳐야 합니다.
          </p>
        </SubSection>

        <SubSection title="검증 단계를 더할수록 남는 것">
          <OutcomeTable
            columns={["AI 리뷰를 그대로 반영", "도구로 근거 확인", "사람 확인까지"]}
            rows={[
              {
                action: "근거 없는 지적 (없는 h4)",
                results: ["없는 문제를 고치려고 제목 구조를 건드립니다", "가리킨 요소가 없어 버립니다", "버린 상태 그대로입니다"],
              },
              {
                action: "AI가 놓친 위반 (이름 없는 공유 링크)",
                results: ["리뷰에 없으니 그대로 남습니다", "axe가 찾아 목록에 더합니다", "고칩니다"],
              },
              {
                action: "키보드로 못 쓰는 − 버튼",
                results: ["리뷰대로 고칩니다", "axe는 통과시키지만 트리에서 포커스를 받지 않는 것을 확인합니다", "Tab으로 실제로 눌러 봅니다"],
              },
              {
                action: "alt=\"image\"",
                results: ["리뷰대로 고치지만, 새 alt가 맞는지는 알 수 없습니다", "axe는 통과시킵니다. 판정할 수 없습니다", "사진을 보고 알맞은 문장으로 고릅니다"],
              },
            ]}
          />
          <p>
            AI는 코드 작성과 리뷰를 빠르게 해 줍니다. 하지만 그 결과를 믿을 수 있게 만드는 것은 바로 뒤에 붙은 규칙 기반
            도구와 사람의 확인입니다. AI가 빨라질수록 이 확인을 자동화된 흐름 안에 넣어 두는 것이 중요합니다.
          </p>
        </SubSection>

        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              데모의 AI 리뷰는 직접 쓴 예시입니다. 실제 모델은 실행할 때마다 다른 지적을 내므로, 같은 컴포넌트에 리뷰를 여러
              번 돌려 결과가 흔들리는지도 봐야 합니다.
            </li>
            <li>
              트리로 확인하는 근거는 검사 함수를 사람이 미리 써 둬야 합니다. 새로운 유형의 지적은 근거를 자동으로 확인할 수
              없어서 사람 확인으로 넘어갑니다.
            </li>
            <li>
              axe 위반 0개와 ARIA 스냅샷 일치는 &quot;아는 문제가 없다&quot;는 뜻이지 &quot;접근 가능하다&quot;는 뜻이
              아닙니다. W3C도 평가 도구는 접근성을 판정하지 못하고 도울 뿐이라고 적습니다. 마지막 판단은 사람이 작업을 해 보고 내립니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/a11y/testing" className={link}>
          ← 12.7 접근성 테스트 자동화
        </Link>
        <Link href="/topics/a11y/dialog-limits" className={link}>
          12.9 네이티브 요소의 한계와 직접 구현할 때 →
        </Link>
      </PostFooter>
    </article>
  );
}
