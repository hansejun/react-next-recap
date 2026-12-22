import Link from "next/link";
import { Callout, CodeBlock, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { PipelineDiagram } from "./_components/pipeline-diagram";

const link = "underline underline-offset-4";
const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const POUR: { name: string; question: string; examples: string; page: string }[] = [
  {
    name: "인식의 용이성 (Perceivable)",
    question: "볼 수 없거나 들을 수 없어도 정보를 받을 수 있는가",
    examples: "대체 텍스트, 자막, 명암비, 색에만 기대지 않기, 모션 줄이기",
    page: "12.1, 12.6",
  },
  {
    name: "운용의 용이성 (Operable)",
    question: "마우스 없이도 모든 기능을 쓸 수 있는가",
    examples: "키보드 조작, 포커스 표시와 순서, 건너뛰기 링크, 충분한 시간",
    page: "12.2, 12.3",
  },
  {
    name: "이해의 용이성 (Understandable)",
    question: "동작을 예측할 수 있고, 실수를 바로잡을 수 있는가",
    examples: "label, 오류 안내, 예측 가능한 포커스 이동",
    page: "12.5",
  },
  {
    name: "견고성 (Robust)",
    question: "보조 기술이 역할·이름·상태를 정확히 읽을 수 있는가",
    examples: "시맨틱 마크업, 올바른 ARIA, 접근성 트리",
    page: "12.1, 12.4",
  },
];

const ARIA: { kind: string; meaning: string; examples: string }[] = [
  {
    kind: "역할 (role)",
    meaning: "이것이 무엇인가. 대부분의 HTML 요소에는 이미 있다",
    examples: 'button, link, heading, dialog / HTML에 없는 것: role="tab", "switch", "combobox"',
  },
  {
    kind: "상태 (state)",
    meaning: "사용자 조작에 따라 바뀌는 값",
    examples: "aria-expanded, aria-selected, aria-pressed, aria-invalid, aria-checked",
  },
  {
    kind: "속성 (property)",
    meaning: "잘 바뀌지 않는 성질과 요소 사이의 관계",
    examples: "aria-label, aria-labelledby, aria-describedby, aria-controls, aria-activedescendant",
  },
];

const CASES: { company: string; title: string; href: string; lesson: string; page: string }[] = [
  {
    company: "토스",
    title: "A11y Fundamentals 소개",
    href: "https://toss.tech/article/A11y_Fundamentals",
    lesson: "버튼 안의 버튼, 표 행의 onClick, 이름 없는 대화형 요소처럼 자주 하는 실수를 공개 문서로 정리했습니다",
    page: "12.1",
  },
  {
    company: "토스",
    title: "귀로 듣는 챗봇의 탄생 (접근성 업무일지 #3)",
    href: "https://toss.tech/article/38743",
    lesson: "새 선택지가 나타나도 포커스가 그대로라 스크린 리더 사용자가 변화를 모르는 문제를 포커스 이동과 aria-live로 해결했습니다",
    page: "12.5",
  },
  {
    company: "우아한형제들",
    title: "웹 접근성 준수를 통한 모두에게 배달되는 일상의 행복",
    href: "https://techblog.woowahan.com/15541/",
    lesson: "다 만든 뒤에 고치니 구조를 크게 바꿔야 했습니다. 그래서 처음부터 button, alt=\"\", aria-modal을 씁니다",
    page: "12.1, 12.3",
  },
  {
    company: "카카오페이",
    title: "모두를 위한 접근성 이야기",
    href: "https://tech.kakaopay.com/post/accessibility-stories-for-everyone/",
    lesson: "DevTools 접근성 트리, WAVE, eslint-plugin-jsx-a11y로 점검하고, 표준만으로 부족한 부분도 적었습니다",
    page: "12.1, 12.7",
  },
  {
    company: "네이버 널리",
    title: "스크린 리더를 위한 올바른 상태 정보 적용하기",
    href: "https://nuli.navercorp.com/community/article/1133239",
    lesson: "상태를 글자 변경으로만 알리면 스크린 리더가 읽지 않습니다. 네이티브 상태 속성과 live region을 구분해 씁니다",
    page: "12.4, 12.5",
  },
  {
    company: "LINE",
    title: "Tech-Verse 2022 웹 접근성 향상을 위한 노력",
    href: "https://engineering.linecorp.com/ko/blog/tech-verse2022-web-a11y",
    lesson: "색으로만 구분하던 카테고리에 글자를 붙이고 AA 명암비를 맞췄습니다. 해결하지 못한 문제도 함께 적었습니다",
    page: "12.2, 12.6",
  },
];

const PAGES = [
  { slug: "semantic", title: "12.1 시맨틱 마크업과 접근성 트리" },
  { slug: "keyboard-focus", title: "12.2 키보드 탐색과 포커스 표시" },
  { slug: "modal-dialog", title: "12.3 모달의 포커스 관리" },
  { slug: "aria-widget", title: "12.4 ARIA 위젯과 roving tabindex" },
  { slug: "form-feedback", title: "12.5 폼 오류와 동적 알림" },
  { slug: "color", title: "12.6 색 대비와 색에 기대지 않는 표시" },
  { slug: "testing", title: "12.7 접근성 테스트 자동화" },
  { slug: "ai-audit", title: "12.8 AI로 접근성 검증하기" },
  { slug: "dialog-limits", title: "12.9 네이티브 요소의 한계와 직접 구현할 때" },
];

export default function A11yOverviewPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="웹 플랫폼 · 웹 접근성"
        title="웹 접근성: 스크린 리더가 읽는 접근성 트리"
        summary="웹 접근성은 장애 여부나 기기, 입력 방식과 상관없이 누구나 웹을 쓸 수 있게 만드는 일입니다. 브라우저는 같은 마크업을 화면과 접근성 트리 두 곳으로 보내고, 스크린 리더 같은 보조 기술은 접근성 트리만 읽습니다. 이 주제에서는 데모 옆에 접근성 트리를 띄워 두고 흔한 문제를 고칩니다. 이어서 AI로 검증하는 방법과 그 결과를 평가하는 기준을 정리합니다."
      />

      <Section title="왜 필요한가">
        <SubSection title="화면만 보면 문제가 보이지 않는다">
          <p>
            <code>div</code>에 <code>onClick</code>을 단 버튼, 테두리를 지운 포커스, 빨간 테두리로만 알리는 오류는 화면에서
            보면 모두 정상입니다. 하지만 문제는 화면이 아니라 접근성 트리에 있습니다. 접근성 트리는 브라우저가 DOM에서
            역할·이름·상태만 뽑아 스크린 리더에 넘기는 구조입니다. 마우스로 개발하고 눈으로 확인하면 이 문제를 알아채기
            어렵습니다. WebAIM은 해마다 상위 100만 개 사이트의 첫 화면을 검사하는{" "}
            <a href="https://webaim.org/projects/million/" className={link}>
              WebAIM Million
            </a>
            을 발표합니다. 2026년에도 낮은 명암비 하나만으로 83.9%의 페이지에서 오류가 나왔습니다.
          </p>
        </SubSection>

        <SubSection title="장애인만을 위한 기능이 아니다">
          <p>
            FEConf 2025 발표{" "}
            <a href="https://www.youtube.com/watch?v=KkXKh7cm1is" className={link}>
              「중요하지만 긴급하지 않은 일, 그럼에도 계획해야 하는 웹 접근성」
            </a>
            (김무훈, A11YKR)은 흔한 오해 두 가지에서 시작합니다. 하나는 접근성이 장애 사용자만을 위한 특수한 경험이라는
            오해입니다. 다른 하나는 보조 기술용 UI를 따로 만들어야 해서 구현량이 늘어난다는 오해입니다. 발표는 둘 다 사실이
            아니라고 말합니다.
          </p>
          <ul className="list-disc pl-5">
            <li>
              웹을 만든 팀 버너스리는 &quot;웹의 힘은 보편성에 있다&quot;고 했습니다. 노안이 온 사용자, 팔을 다친 사용자,
              햇빛 아래에서 화면을 보는 사용자도 같은 혜택을 받습니다.
            </li>
            <li>
              어떤 정보를 보여 줄지 정하는 기획 단계의 고민이 이미 접근성 기준과 맞닿아 있습니다. 접근성은 사용자 중심
              설계를 다른 관점에서 다룹니다.
            </li>
            <li>
              보조 기술용 UI를 따로 만들 필요는 없습니다. 한 벌의 마크업에 역할·이름·상태를 정확히 적고 그 상태 속성에
              스타일까지 걸면, 화면과 접근성 트리가 함께 맞습니다(
              <Link href="/topics/a11y/aria-widget" className={link}>
                12.4
              </Link>
              ).
            </li>
            <li>
              접근성을 나중으로 미루는 것은 보안을 나중으로 미루는 것과 같습니다. 우아한형제들도 다 만든 화면을 고치느라
              구조를 크게 바꿔야 했다고 적었습니다.
            </li>
          </ul>
        </SubSection>

        <SubSection title="법과 기준">
          <p>
            국내에서는 장애인차별금지법이 웹 접근성 보장을 요구하고, 기준은{" "}
            <Term description="한국형 웹 콘텐츠 접근성 지침. WCAG를 바탕으로 만든 국가 표준(KS X OT0003)입니다. 2022년 개정된 2.2판은 4개 원칙, 14개 지침, 33개 검사 항목으로 이루어집니다.">
              KWCAG 2.2
            </Term>
            입니다. 국제 기준은 W3C의{" "}
            <Term description="Web Content Accessibility Guidelines. W3C가 만든 웹 콘텐츠 접근성 지침. 성공 기준마다 A, AA, AAA 수준이 있고, 보통 AA를 목표로 합니다. 최신판은 2.2(2023)입니다.">
              WCAG 2.2
            </Term>
            입니다. 둘 다 아래의 네 원칙(POUR)으로 묶입니다. 이 글들에서 &quot;WCAG 1.4.3&quot;처럼 적는 번호는 WCAG의 성공
            기준 번호입니다.
          </p>
        </SubSection>
      </Section>

      <Section title="한눈에 보기: 마크업이 화면과 접근성 트리로 전달되는 과정">
        <PipelineDiagram />
        <p>
          Chrome DevTools의 Elements 패널에서 Accessibility 탭을 열면 요소마다 계산된 역할과 이름을 볼 수 있습니다. 이
          주제의 데모는 오른쪽에 같은 정보를 계속 띄워 둡니다. Testing Library의 <code>getByRole</code>이 쓰는{" "}
          <code>dom-accessibility-api</code>로 계산한 값입니다. 모양은 Playwright의 ARIA 스냅샷과 같게 보여 줍니다. 아래는 상품
          카드 하나를 그 형식으로 나타낸 접근성 트리입니다.
        </p>
        <CodeBlock title="접근성 트리 (ARIA 스냅샷 형식)" lang="yaml">{`
- article "무선 키보드":
  - img "검은색 무선 키보드 정면 사진"
  - heading "무선 키보드" [level=3]
  - text: 39,000원
  - button "찜하기" [pressed=false]
  - button "담기"
`}</CodeBlock>
      </Section>

      <Section title="핵심 개념">
        <SubSection title="네 가지 원칙 (POUR)">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="py-2 pr-4 font-medium">원칙</th>
                  <th className="py-2 pr-4 font-medium">묻는 것</th>
                  <th className="py-2 pr-4 font-medium">예</th>
                  <th className="py-2 font-medium">글</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {POUR.map((row) => (
                  <tr key={row.name}>
                    <td className="py-3 pr-4 align-top font-medium text-foreground">{row.name}</td>
                    <td className="py-3 pr-4 align-top">{row.question}</td>
                    <td className="py-3 pr-4 align-top text-neutral-600 dark:text-neutral-400">{row.examples}</td>
                    <td className="py-3 align-top font-mono text-xs whitespace-nowrap">{row.page}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SubSection>

        <SubSection title="WAI-ARIA: 역할, 상태, 속성">
          <p>
            HTML에 없는 위젯(탭, 콤보 상자, 스위치)을 만들 때는 W3C의 WAI-ARIA로 접근성 트리에 정보를 직접 적습니다. ARIA는
            HTML 속성을 늘려 접근성 정보만 바꿉니다. 키보드 처리나 포커스 같은 동작은 하나도 더하지 않습니다.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[32rem] text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="py-2 pr-4 font-medium">종류</th>
                  <th className="py-2 pr-4 font-medium">뜻</th>
                  <th className="py-2 font-medium">예</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {ARIA.map((row) => (
                  <tr key={row.kind}>
                    <td className="py-3 pr-4 align-top font-medium whitespace-nowrap text-foreground">{row.kind}</td>
                    <td className="py-3 pr-4 align-top">{row.meaning}</td>
                    <td className="py-3 align-top font-mono text-xs text-neutral-600 dark:text-neutral-400">{row.examples}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <CodeBlock title="역할·상태·속성이 함께 쓰인 콤보 상자 (FEConf 2025 발표 예제를 옮김)">{`
<h2 id="brand-label">신발 브랜드</h2>
<div
  role="combobox"                         // 역할: 콤보 상자
  aria-labelledby="brand-label"           // 속성: 이름은 h2의 글자 → "신발 브랜드"
  aria-controls="brand-list"              // 속성: 이 상자가 여는 목록
  aria-expanded="true"                    // 상태: 지금 펼쳐져 있다
  aria-activedescendant="brand-nike"      // 속성: 가상 포커스가 있는 항목
  tabIndex={0}
/>
<ul role="listbox" id="brand-list">
  <li role="option" id="brand-nike" aria-selected="true">나이키</li>
  <li role="option" id="brand-nb">뉴발란스</li>
</ul>
`}</CodeBlock>
        </SubSection>

        <SubSection title="국내 기업 사례">
          <p>이 주제의 하위 글은 아래 글들에서 반복해 나온 문제를 골라 재현합니다.</p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="py-2 pr-4 font-medium">회사</th>
                  <th className="py-2 pr-4 font-medium">글</th>
                  <th className="py-2 pr-4 font-medium">배울 점</th>
                  <th className="py-2 font-medium">관련 글</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {CASES.map((row) => (
                  <tr key={row.href}>
                    <td className="py-3 pr-4 align-top font-medium whitespace-nowrap text-foreground">{row.company}</td>
                    <td className="py-3 pr-4 align-top">
                      <a href={row.href} className={link}>
                        {row.title}
                      </a>
                    </td>
                    <td className="py-3 pr-4 align-top text-neutral-600 dark:text-neutral-400">{row.lesson}</td>
                    <td className="py-3 align-top font-mono text-xs whitespace-nowrap">{row.page}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SubSection>
      </Section>

      <Section title="주의할 점">
        <Callout title="잘못된 ARIA는 ARIA가 없는 것보다 나쁘다">
          ARIA 사용의 첫 번째 규칙은 &quot;맞는 HTML 요소가 있으면 그것을 쓰라&quot;입니다.{" "}
          <code>div role=&quot;button&quot;</code>은 스크린 리더가 버튼이라고 읽지만, Tab으로 이동할 수도 Enter로 누를
          수도 없습니다. 사용자는 버튼이라는 말을 믿고 눌렀다가 아무 일도 일어나지 않는 것을 겪습니다. WebAIM Million
          조사에서도 ARIA를 쓴 페이지가 쓰지 않은 페이지보다 평균 오류가 많았습니다.
        </Callout>
        <Callout title="검사 도구가 통과시켰다고 접근 가능한 것은 아니다">
          자동 검사 도구는 규칙으로 판정할 수 있는 것만 찾습니다. <code>alt</code>가 있는지는 알아도 그 내용이 맞는지는
          모르고, Tab 순서가 화면과 맞는지도 모릅니다. W3C는 &quot;평가 도구는 접근성을 판정하지 못하고 도울 뿐&quot;이라고
          적습니다. 검사를 어디까지 도구에 맡기고 무엇을 사람이 확인해야 하는지는{" "}
          <Link href="/topics/a11y/testing" className={link}>
            12.7
          </Link>
          과{" "}
          <Link href="/topics/a11y/ai-audit" className={link}>
            12.8
          </Link>
          에서 다룹니다.
        </Callout>
        <Callout title="브라우저와 보조 기술이 함께 지원해야 의미가 있다">
          ARIA를 정확히 적어도 브라우저가 접근성 트리로 옮기지 않거나 스크린 리더가 읽지 않으면 사용자에게 전달되지
          않습니다. 같은 트리도 스크린 리더마다 다르게 들립니다. 토스는 VoiceOver가 역할(&quot;버튼&quot;)을 이름 뒤에
          읽어서, 빨리 넘기는 사용자가 놓치기 쉽다고 관찰했습니다. 데모의 &quot;스크린 리더&quot; 줄은 스크린 리더가 읽을
          문장을 흉내 냅니다. 마지막 확인은 VoiceOver, NVDA, 센스리더 같은 실제 스크린 리더로 하세요.
        </Callout>
      </Section>

      <Section title="실습">
        <p>
          흔한 문제 여섯 가지를 문제 → 해결 → 성과 순서로 고친 뒤, 테스트로 지키는 방법과 AI로 검증하는 방법을 봅니다.
          12.8은 AI가 만든 코드·대체 텍스트·검사 결과를 어떤 기준으로 평가할지 정리하고, 12.9는 네이티브 요소가 맡지
          않아 직접 구현해야 하는 부분을 다룹니다.
        </p>
        <ol className="space-y-2">
          {PAGES.map((page) => (
            <li key={page.slug}>
              <Link href={`/topics/a11y/${page.slug}`} className={link}>
                {page.title}
              </Link>
            </li>
          ))}
        </ol>
      </Section>
    </article>
  );
}
