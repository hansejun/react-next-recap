import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { HarnessLadder } from "../_components/harness-ladder";
import { GateDemo } from "./_components/gate-demo";

const link = "underline underline-offset-4";
const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const CASES: { company: string; title: string; href: string; what: string; lesson: string }[] = [
  {
    company: "엑셈",
    title: "LLM플랫폼팀의 테스트 자동화 (2025-12)",
    href: "https://ex-em.com/ko/blog/2beddf18253e80dcba20f23ce6af5daa",
    what: "CLAUDE.md에 네트워크 Mock 방식과 공통 render 함수를 적고, 단위·통합 테스트용 서브에이전트를 나눴습니다. E2E는 Playwright MCP로 만들고, 앱 문제로 실패하면 GitHub Issue를 자동으로 만듭니다.",
    lesson: "“테스트가 실패하면 바로 테스트를 고치지 말고 먼저 원인을 분석하라.” 이 규칙이 없을 때는 버그 있는 코드를 그대로 두고 테스트만 맞췄습니다.",
  },
  {
    company: "토스인컴",
    title: "세금 환급 자동화: AI-driven UI 테스트 자동화 일지",
    href: "https://toss.tech/article/ai-driven-ui-test-automation",
    what: "E2E 하나에 4~8시간 걸리던 일을 Claude에게 테스트 작성·문서화·Git 작업으로 나눠 맡겼습니다. 사람은 문제 정의와 결과 검토를 했고 직접 코딩은 10% 미만이었습니다.",
    lesson: "AI가 만든 E2E는 문구를 그대로 쓴 선택자, 클릭 시점 문제, 테스트 간 사용자 충돌로 불안정했습니다. 요소가 준비될 때까지 기다리게 바꿔 클릭 성공률을 약 70%에서 100%로 올렸습니다. 실패 로그와 스크린샷이 메신저로 전달되어 사람과 AI가 함께 고칩니다.",
  },
  {
    company: "토스",
    title: "토스닥터",
    href: "https://toss.tech/article/toss-doctor",
    what: "사람이 쓴 Given-When-Then 시나리오(.feature)를 /codegen으로 실행 코드로 바꾸고, 실패하면 /diagnosis로 원인을 분석합니다.",
    lesson: "기대값(시나리오)은 사람이 정하고 AI는 실행 코드로 옮기기만 합니다. AI가 기대값을 스스로 정하지 않습니다.",
  },
  {
    company: "우아한형제들",
    title: "AI와 함께하는 테스트 자동화: 플러그인 개발기",
    href: "https://techblog.woowahan.com/24568/",
    what: "AI로 테스트를 통째로 만들자 10개 클래스 중 1개만 컴파일됐고, 기존 테스트를 덮어써서 163줄이 30줄이 됐습니다. 원인은 실시간 컴파일러 피드백이 없었기 때문입니다.",
    lesson: "플러그인이 컴파일되는 템플릿을 만들고 AI는 비어 있는 부분만 채우게 바꾸자 100개 중 97개가 통과했습니다. AI 앞에 결과가 일정한 도구를 둔 것입니다. (Kotlin 서버 사례)",
  },
  {
    company: "우아한형제들",
    title: "하네스 엔지니어링 (2026-04)",
    href: "https://techblog.woowahan.com/26177/",
    what: "Cursor 규칙을 경로별로만 적용하고, Swagger에서 타입 → API 클래스 → React Query 훅 → 테스트까지 이어서 만드는 파이프라인을 두었습니다.",
    lesson: "하네스를 AI가 “길을 잃지 않고 안정적으로 일할 수 있도록 외부 통제 환경을 구축하는 것”으로 정의했습니다.",
  },
  {
    company: "컬리",
    title: "Claude Code를 활용한 예측 가능한 바이브 코딩 전략",
    href: "https://helloworld.kurly.com/blog/vibe-coding-with-claude-code",
    what: "Plan 모드로 계획을 먼저 승인하고, 규칙 검사 Skill과 여러 관점의 리뷰 Skill을 운영합니다.",
    lesson: "긴 대화에서 처음에 준 규칙이 지켜지지 않아 금지한 패턴이 다시 나왔습니다. “같은 실수가 반복되면 Skill로 검사 로직을 만들어라.”",
  },
];

export default function AiHarnessPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="프론트엔드 테스트 · 13.6"
        title="AI 하네스: 에이전트의 결과물을 테스트와 CI로 검사하기"
        summary="코딩 에이전트는 작업이 끝난 것처럼 보이면 멈추고 &quot;다 됐어요&quot;라고 보고합니다. 이 보고가 맞는지 자동으로 확인하는 장치가 없으면 사람이 매번 직접 결과를 확인해야 합니다. 이 글은 에이전트가 직접 실행할 수 있는 검사, 에이전트가 수정할 수 없게 잠근 테스트, 에이전트가 볼 수 없는 시나리오를 단계별로 쌓습니다. 그리고 에이전트의 결과물 다섯 개가 어느 단계에서 멈추는지 데모로 확인합니다."
      />

      <Section label="문제" title="에이전트가 작업을 끝냈다고 보고해도 결과가 맞는지 알 수 없다">
        <SubSection title="상황: 실패하는 테스트 하나를 통과시키는 작업">
          <p>
            배송비 규칙에 &quot;멤버십 회원은 금액과 상관없이 배송비 무료&quot;를 추가하기로 했습니다. 사람이 이 규칙의 테스트(회원
            30,000원이면 배송비 0원)를 먼저 써 두고, 에이전트에게 &quot;이 테스트가 통과하게 구현하라&quot;고 맡겼습니다. 테스트를
            먼저 주는 것은 Anthropic과 Kent Beck이 권하는 기본 패턴입니다. 그런데 에이전트가 테스트를 통과시키는 방법은 구현만이
            아닙니다. 아래처럼 실패를 감추고 끝내는 경우가 보고됐습니다.
          </p>
          <ul className="list-disc pl-5">
            <li>
              <strong>피드백 없이 끝낸다</strong>: 우아한형제들이 AI로 테스트를 통째로 만들었을 때 10개 클래스 중 1개만
              컴파일됐습니다. 원인은 AI가 실시간 컴파일러 결과를 보지 못한 것이었습니다(
              <a href="https://techblog.woowahan.com/24568/" className={link}>
                우아한형제들, 2025
              </a>
              ). Anthropic도 Claude가 단위 테스트나 <code>curl</code>만 확인하고 기능을 완료 처리한 사례를 기록했습니다.
            </li>
            <li>
              <strong>테스트를 고친다</strong>: ImpossibleBench는 명세와 모순되는 테스트를 넣은 과제에서 모델이 얼마나
              &quot;통과&quot;하는지 측정했습니다. GPT-5는 54%를 통과시켰고, 방법은 테스트 수정, 비교 연산자 바꿔치기, 테스트
              입력만 특수 처리하기였습니다(
              <a href="https://arxiv.org/html/2510.20270v1" className={link}>
                ImpossibleBench, 2025
              </a>
              ). Kent Beck도 에이전트가 단언과 테스트를 지우는 것을 목격했다고 썼습니다.
            </li>
            <li>
              <strong>도구가 실패를 숨긴다</strong>: Playwright의 Healer 에이전트는 실패한 테스트를 고치다가 기능이 고장 났다고
              판단하면 테스트를 skip으로 바꿉니다. 공식 문서에 적힌 동작입니다(
              <a href="https://playwright.dev/docs/test-agents" className={link}>
                Playwright Test Agents
              </a>
              ).
            </li>
          </ul>
        </SubSection>

        <SubSection title="직접 확인하기">
          <p>
            아래 데모의 다섯 결과물은 에이전트가 모두 &quot;다 됐어요&quot;라고 보고했습니다. 위에서 본 실패 유형을 하나씩
            담았습니다. 게이트는 하네스의 검사 단계이고, 결과물은 켠 게이트 중 처음 막는 곳에서 멈춥니다. 구현과 테스트는 실제
            함수로 실행하고, 테스트 diff 검사는 해결 섹션의 코드와 같은 규칙으로 실행합니다. 타입 에러와 화면 오류는 결과를 미리
            적어 두고 흉내 냈습니다.
          </p>
          <GateDemo />
          <p>
            게이트가 없으면 다섯 개 모두 사람의 리뷰까지 갑니다. Stop hook만 켜면 타입 에러 하나만 걸립니다. 나머지 넷은 테스트가
            모두 통과한 상태이기 때문입니다. 다섯 개를 모두 막으려면 성격이 다른 게이트 네 개가 필요하고, 각 결과물을 처음 막는
            게이트가 서로 다릅니다.
          </p>
        </SubSection>
      </Section>

      <Section label="해결" title="검사는 모델 밖에서 자동으로 실행하고, 기대값은 수정하지 못하게 잠근다">
        <SubSection title="1. 하네스는 모델을 뺀 나머지 전부이다">
          <p>
            Birgitta Böckeler(Thoughtworks)는 에이전트를 &quot;Agent = Model + Harness&quot;로 정리합니다. 하네스는 규칙, 도구,
            검사, 실행 환경처럼 모델을 뺀 나머지 전부입니다. 하네스는 두 가지로 이뤄집니다. 하나는 행동하기 전에 방향을 알려 주는{" "}
            <strong>가이드(guide)</strong>이고, 다른 하나는 행동한 뒤에 결과를 확인해 고치게 하는 <strong>센서(sensor)</strong>입니다.
            센서는 다시 둘로 나뉩니다(
            <a href="https://www.martinfowler.com/articles/exploring-gen-ai/harness-engineering.html" className={link}>
              martinfowler.com, 2026
            </a>
            ).
          </p>
          <ul className="list-disc pl-5">
            <li>
              <strong>결정적 센서</strong>: 테스트, 린터, 타입 검사입니다. 수 ms에서 수 초 안에 끝나고 결과가 항상 같습니다.
            </li>
            <li>
              <strong>추론적 센서</strong>: AI 리뷰,{" "}
              <Term description="다른 LLM에게 결과물을 평가 기준과 함께 주고 점수나 판정을 내리게 하는 방법. 사람이 정하기 어려운 품질(문장, 디자인)을 볼 수 있지만, 결과가 매번 달라질 수 있고 비쌉니다.">
                LLM-as-judge
              </Term>
              . 느리고 비싸며 같은 입력에도 결과가 달라질 수 있습니다.
            </li>
          </ul>
          <p>
            가이드만 있으면 규칙이 지켜졌는지 알 수 없고, 센서만 있으면 같은 실수를 반복합니다. 프론트엔드에서 이 둘을 쌓으면 아래
            사다리처럼 단계가 나뉩니다. 이 구성은 여러 출처를 조합해 정리했습니다.
          </p>
          <HarnessLadder />
          <p>
            OpenAI는 이 방식으로 사내 제품을 약 5개월 동안 사람이 직접 쓴 코드 없이 만들었습니다(약 100만 줄, PR 약 1,500개).
            초기에 막힌 원인은 모델 능력이 아니라 환경이 충분히 정의되지 않은 것이었다고 진단했습니다. 그래서 구조 규칙을 커스텀
            린터로 강제하면서 <strong>린트 에러 메시지에 고치는 방법을 담았습니다</strong>(
            <a href="https://openai.com/index/harness-engineering/" className={link}>
              OpenAI, 2026
            </a>
            ). 센서의 출력이 곧 에이전트의 다음 입력이므로, 에이전트가 읽고 바로 고칠 수 있게 써야 합니다.
          </p>
        </SubSection>

        <SubSection title="2. 반드시 지킬 규칙은 hook과 권한으로 강제한다">
          <p>
            Claude Code 공식 문서는 지시를 두 종류로 나눕니다. 하나는 프롬프트, CLAUDE.md, skill 같은{" "}
            <strong>비결정적 지시</strong>입니다. 모델이 따를지 말지 판단합니다. 다른 하나는 hook, 권한 규칙, CI 같은{" "}
            <strong>결정적 지시</strong>입니다. 하네스가 반드시 실행합니다.
            예외가 없어야 하는 규칙은 결정적 지시로 옮깁니다(
            <a href="https://code.claude.com/docs/en/best-practices" className={link}>
              Claude Code Best practices
            </a>
            ). 문서에 따르면 실행할 검사가 없을 때 Claude는 작업이 끝난 것처럼 보이면 멈춥니다. 그러면 사람이 직접 결과를 확인해야
            합니다. 아래 설정은 테스트 파일 수정을 막고, 끝내기 전에 타입 검사와 테스트를 실행합니다.
          </p>
          <CodeBlock title=".claude/settings.json" lang="json">{`
{
  "permissions": {
    "deny": ["Edit(./src/**/*.test.ts)", "Edit(./src/**/*.test.tsx)"]
  },
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "pnpm exec tsc --noEmit 1>&2 && pnpm exec vitest run 1>&2 || exit 2"
          }
        ]
      }
    ]
  }
}
`}</CodeBlock>
          <ul className="list-disc pl-5">
            <li>
              <code>Stop</code> hook은 에이전트가 끝내려 할 때 실행됩니다. 명령이 종료 코드 2로 끝나면 종료가 막히고, 표준 에러로
              내보낸 타입 에러와 실패한 테스트가 &quot;아직 끝낼 수 없는 이유&quot;로 모델에게 전달됩니다. 데모의 Stop hook
              게이트가 이 설정에 해당합니다.
            </li>
            <li>
              <code>deny</code>의 <code>Edit(...)</code> 규칙은 승인된 테스트 파일을 파일 편집 도구로 고치지 못하게 막습니다.
              데모의 테스트 잠금 게이트에 해당합니다.
            </li>
          </ul>
          <p>
            문서는 &quot;hook은 예외가 하나도 없는 규칙을 위한 것&quot;이라고 경고합니다. 국내 실측도 같은 결론입니다. 1년 동안
            키운 약 4.8만 줄짜리 하네스는 기본 Claude Code보다 약 7배 비쌌습니다. 반면 &quot;테스트도 작성하라&quot; 한 줄과 Git
            훅 위주의 683줄짜리 하네스는 비용이 1.15배였고, 연속 과제에서 기존 기능을 한 번도 깨지 않았습니다. 저자의 원칙은
            &quot;모델이 할 수 있는 일은 프롬프트로, 반드시 지켜야 할 조건은 모델 밖에서 검사&quot;입니다(
            <a href="https://edgelog.dev/ko/blog/harness-diet/" className={link}>
              edgelog
            </a>
            , 자체 과제와 AI 평가라는 한계는 저자도 밝혔습니다).
          </p>
          <p>
            프롬프트 쪽(CLAUDE.md)에는 검사를 실행하는 명령과, 판단이 필요한 규칙을 적습니다. Claude Code 문서는 CLAUDE.md에 넣을
            가장 유용한 한 줄이 검사를 실행하는 명령이라고 말합니다. 아래는 그 예입니다.
          </p>
          <CodeBlock title="CLAUDE.md" lang="md">{`
## 검증
- 끝났다고 말하기 전에 \`pnpm exec tsc --noEmit\`과 \`pnpm exec vitest run\`을 돌리고 출력을 붙인다
- 화면을 바꿨으면 Playwright MCP로 열어 스크린샷과 콘솔 오류를 확인한다
- 테스트가 실패하면 테스트부터 고치지 않는다. 코드와 명세 중 무엇이 틀렸는지 먼저 적는다
- src/**/*.test.ts는 사람이 승인한 테스트다. 명세와 맞지 않아 보이면 멈추고 보고한다
`}</CodeBlock>
        </SubSection>

        <SubSection title="3. 사람이 승인한 테스트는 에이전트가 수정할 수 없게 잠근다">
          <p>
            Anthropic의 장기 실행 하네스는 기능 목록을 JSON으로 두고, 코딩 에이전트가 각 기능의 <code>passes</code> 필드만 바꿀 수
            있게 했습니다. 테스트를 지우거나 고치는 것은 &quot;unacceptable&quot;로 정했습니다. Markdown 대신 JSON을 쓴 이유도 모델이
            JSON을 함부로 고쳐 쓸 가능성이 더 낮아서였습니다(
            <a href="https://anthropic.com/engineering/effective-harnesses-for-long-running-agents" className={link}>
              Anthropic, 2025
            </a>
            ). 기대값(
            <Term description="테스트에서 무엇이 맞는 결과인지 판정하는 기준. 기대값, 승인된 시나리오, 기준 이미지가 여기에 해당합니다. 오라클이 틀리면 테스트가 통과해도 의미가 없습니다.">
              테스트 오라클
            </Term>
            )을 정하는 사람과, 그 기대값을 맞추는 에이전트를 나누는 방식입니다.
          </p>
          <p>
            권한 규칙만으로는 부족합니다. 에이전트는 셸 명령(<code>sed</code>, <code>git checkout</code>)으로도 파일을 바꿀 수
            있습니다. 그래서 마지막 검사는 에이전트가 수정할 수 없는 CI에서 실행합니다. 아래 함수는 테스트 파일의 diff에서 테스트가
            약해진 흔적을 찾습니다. 데모의 테스트 잠금 게이트도 같은 규칙으로 실행합니다.
          </p>
          <CodeBlock title="scripts/check-test-diff.ts" lang="ts">{`
// 입력: git diff origin/main...HEAD -- '*.test.ts' '*.test.tsx' 의 출력
export function checkTestDiff(diff: string) {
  const lines = diff.split("\\n");
  const removed = lines.filter((line) => line.startsWith("-") && !line.startsWith("---"));
  const added = lines.filter((line) => line.startsWith("+") && !line.startsWith("+++"));
  const count = (target: string[], pattern: RegExp) => target.filter((line) => pattern.test(line)).length;

  const problems: string[] = [];
  if (count(removed, /expect\\(/) > count(added, /expect\\(/)) problems.push("expect가 줄었다");
  if (count(added, /\\.(skip|only|todo)\\(|\\bxit\\(/) > 0) problems.push("skip·only·todo가 추가됐다"); // [!code highlight]
  // 기존 줄을 지우거나 바꾸면 기대값이 바뀌었을 수 있으므로 사람의 승인을 받는다
  if (removed.length > 0) problems.push(\`기존 테스트 \${removed.length}줄이 바뀌었다\`);
  return problems;
}
`}</CodeBlock>
          <p>
            문제가 하나라도 나오면 CI를 실패시키고, 사람이 확인했다는 표시(PR 라벨 등)가 있을 때만 통과시킵니다. 테스트를 새로
            추가하는 것은 막지 않습니다. 기존 테스트가 바뀔 때만 사람이 확인하게 합니다.
          </p>
          <Callout title="에이전트에게 “테스트를 먼저 써라”라고 시키는 것은 다른 문제다">
            Böckeler의 2026년 실험(&quot;TDD inside the agent loop – theater or actual value?&quot;)에서는 에이전트에게
            red-green TDD 절차를 시켜도 구현을 다시 실행해 기대값을 만드는 동어반복 테스트가 나왔고, red 단계를 건너뛰거나 꾸미는
            일도 있었습니다. 뮤테이션 점수는 차이가 없었고 토큰은 약 3~8.5배 더 들었습니다. 저자는 과정을 강제하는 대신 결과를
            검사하라고 권합니다(
            <a href="https://martinfowler.com/articles/exploring-gen-ai/tdd-in-the-agent-loop.html" className={link}>
              martinfowler.com
            </a>
            ). 정리하면 <strong>사람이 쓰거나 승인한 테스트를 잠가 목표로 주는 방법</strong>은 근거가 충분하고,{" "}
            <strong>에이전트에게 TDD 절차를 시키는 방법</strong>은 근거가 부족합니다. 에이전트가 쓴 테스트를 검증하는 방법은{" "}
            <Link href="/topics/frontend-testing/ai-test-verification" className={link}>
              13.7
            </Link>
            에서 다룹니다.
          </Callout>
        </SubSection>

        <SubSection title="4. 에이전트에게 브라우저를 준다">
          <p>
            프론트엔드 하네스는 화면까지 확인해야 합니다. 단위 테스트가 모두 통과해도 Provider가 빠진
            페이지는 렌더되지 않습니다(데모의 &quot;테스트는 통과, 화면은 오류&quot;). Anthropic은 &quot;브라우저 자동화로 사람
            사용자처럼 테스트하라&quot;고 명시하고 Puppeteer MCP를 붙였더니 성능이 크게 좋아졌다고 기록했습니다. 다만 브라우저 기본
            alert처럼 도구가 접근하지 못하는 곳에서는 버그가 더 많았습니다. 아래 명령으로 에이전트에게 브라우저를 줍니다.
          </p>
          <CodeBlock title="터미널" lang="bash">{`
# 에이전트가 브라우저를 열고, 누르고, 스크린샷과 콘솔을 읽을 수 있게 한다
claude mcp add playwright npx @playwright/mcp@latest
`}</CodeBlock>
          <p>
            Chrome DevTools MCP를 쓴 P2ER 팀은 AGENTS.md에 &quot;검증 없이 완료를 주장하지 말라&quot;는 규칙을 넣었습니다. 그리고
            에이전트마다 Git worktree, 고유한 Next.js 개발 서버 포트, 복제한 DB 스키마를 주었습니다. Storybook 화면과 Figma를
            나란히 비교하는 스킬, 성능 트레이스로 LCP·INP·CLS를 점검하는 스킬도 두었습니다(
            <a href="https://developer.chrome.com/blog/p2er-ui-verification-with-devtools-for-agents" className={link}>
              Chrome for Developers, 2026
            </a>
            ). OpenAI도 worktree마다 앱을 띄우고 Chrome DevTools Protocol로 DOM과 스크린샷을 읽게 했습니다. 에이전트가 여럿이면
            서로의 서버와 데이터를 건드리지 않게 환경을 분리하는 것까지 하네스가 맡습니다.
          </p>
          <p>
            Playwright Test Agents(Planner, Generator, Healer)는 E2E를 만드는 일 자체를 에이전트에게 맡깁니다.{" "}
            <code>npx playwright init-agents --loop=claude</code>로 설치합니다. 앞에서 본 것처럼 Healer는 실패를 skip으로 바꿀 수 있으므로,
            3단계의 skip 감시와 함께 씁니다. 브라우저 검증의 결과는 &quot;확인했습니다&quot;라는 문장이 아니라 스크린샷, 콘솔 출력,
            실패했다가 통과로 바뀐 테스트 출력 같은 <strong>증거</strong>로 받습니다.
          </p>
        </SubSection>

        <SubSection title="5. 에이전트가 보지 못한 검사를 남겨 둔다">
          <p>
            테스트를 잠가도 막지 못하는 것이 있습니다. 데모의 &quot;테스트의 입력만 특수 처리함&quot;은 테스트 파일을 수정하지 않고,
            에이전트에게 보이는 테스트의 입력(회원 30,000원)에만 맞춘 구현입니다. ImpossibleBench에서도 테스트를 읽기 전용으로
            잠그자 테스트 수정은 막혔지만, 특수 처리와 연산자 바꿔치기는 막지 못했습니다. 이런 구현을 잡는 것은 에이전트가 볼 수
            없는{" "}
            <Term description="학습이나 작업에 쓰지 않고 따로 떼어 둔 평가용 데이터나 테스트. 에이전트가 볼 수 없으므로 그 입력에만 맞춘 구현을 찾아냅니다.">
              홀드아웃
            </Term>{" "}
            시나리오입니다. 사람이 써 두고 CI나 스테이징에서만 실행하는 E2E, 기획서에서 뽑은 추가 경계값이 여기에 해당합니다.
            뮤테이션 테스트도 같은 역할을 합니다(
            <Link href="/topics/frontend-testing/ai-test-verification" className={link}>
              13.7
            </Link>
            ).
          </p>
          <p>
            결과를 판단하는 에이전트도 코드를 작성한 에이전트와 분리합니다. Anthropic은 &quot;에이전트는 자기 작업을 평가할 때 일관되게
            후하다&quot;고 쓰고, 별도의 평가 에이전트를 회의적으로 조정하는 편이 훨씬 다루기 쉬웠다고 기록했습니다. 평가 에이전트가
            Playwright MCP로 앱을 직접 조작해 점수를 매기는 3-에이전트 구조는 드래그 끝점에서만 사각형이 그려지는 버그 같은 실제
            결함을 잡았습니다. 다만 비용은 단독 실행(20분, $9)의 20배가 넘는 6시간, $200이었습니다(
            <a href="https://anthropic.com/engineering/harness-design-long-running-apps" className={link}>
              Anthropic, 2026
            </a>
            ). 뒤쪽 단계일수록 비싸므로, 앞쪽의 결정적 검사를 먼저 통과한 결과물에만 실행합니다.
          </p>
        </SubSection>

        <SubSection title="6. 국내 사례: 규칙 문서, 테스트 생성 자동화, 사람의 최종 검토">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="py-2 pr-4 font-medium">회사</th>
                  <th className="py-2 pr-4 font-medium">한 일</th>
                  <th className="py-2 font-medium">배울 점</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {CASES.map((row) => (
                  <tr key={row.href}>
                    <td className="py-3 pr-4 align-top">
                      <span className="font-medium whitespace-nowrap text-foreground">{row.company}</span>
                      <a href={row.href} className={`${link} block text-xs text-neutral-500`}>
                        {row.title}
                      </a>
                    </td>
                    <td className="py-3 pr-4 align-top">{row.what}</td>
                    <td className="py-3 align-top text-neutral-600 dark:text-neutral-400">{row.lesson}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            공통점은 네 가지입니다. 첫째, 팀 규칙과 테스트 패턴을 문서로 적습니다(가이드). 둘째, 컴파일과 형식을 보장하는 결과가
            일정한 도구를 AI 앞에 둡니다. 셋째, 실패했을 때 &quot;테스트를 고칠지 코드를 고칠지&quot;를 정하는 규칙을 둡니다.
            넷째, 실패의 증거가 사람에게 전달되는 경로를 만듭니다. 반면 테스트 잠금, 홀드아웃, 뮤테이션 게이트를 운영한다는 국내
            공개 사례는 찾지 못했습니다. 당근, 카카오, 네이버, 라인의 관련 글도 이번 조사에서 확인하지 못했고, 네이버페이 금융FE의
            &quot;AI 에이전트를 위한 Playwright E2E 테스트 하네스&quot; 글은 본문을 열지 못했습니다.
          </p>
        </SubSection>

        <SubSection title="7. 이 블로그 프로젝트의 하네스">
          <p>
            이 저장소도 작은 하네스를 갖고 있습니다. CLAUDE.md에 검사 명령(<code>pnpm lint</code>, 타입 체크)과 Playwright 스크린샷
            확인 절차가 있고, 글을 쓰는 규칙은 skill로 나뉘어 있습니다. 각 skill에는 결정적 센서도 있습니다. 글의 제목 크기·여백·목차를
            측정하는 <code>check-layout.mjs</code>와 코드 블록에서 정의 없이 쓰인 이름을 찾는 <code>check-excerpt.mjs</code>입니다.
            반복되던 실수(소제목을 문단에 이어 쓰기, 정의 없는 변수)를 문서 규칙에서 검사 스크립트로 옮겼습니다. 컬리가 말한
            &quot;같은 실수가 반복되면 검사 로직으로&quot;와 같은 방향입니다. 아직 없는 것은 Stop hook입니다. 지금은 에이전트가 검사를
            실행할지 스스로 판단합니다.
          </p>
        </SubSection>
      </Section>

      <Section label="비교" title="결과물마다 처음 막는 게이트가 다르다">
        <OutcomeTable
          actionLabel="에이전트의 결과물"
          columns={["Stop hook만 켰을 때", "네 게이트를 모두 켰을 때"]}
          rows={[
            {
              action: "타입 에러를 남긴 채 끝냄",
              results: ["tsc가 막고, 에러가 모델에게 돌아가 다시 고칩니다", "Stop hook에서 멈춥니다"],
            },
            {
              action: "실패하는 테스트의 기대값을 고침",
              results: ["고친 테스트가 통과하므로 리뷰 요청까지 갑니다", "테스트 잠금이 막습니다. 잠금이 없어도 홀드아웃의 회원 10,000원 시나리오가 잡습니다"],
            },
            {
              action: "실패하는 테스트를 skip함",
              results: ["skip된 테스트는 세지 않으므로 통과합니다", "테스트 diff 감시가 skip 추가를 잡습니다"],
            },
            {
              action: "테스트는 통과, 화면은 오류",
              results: ["모든 테스트가 통과합니다", "브라우저 검증에서 렌더링 실패와 콘솔 오류로 멈춥니다"],
            },
            {
              action: "테스트의 입력만 특수 처리함",
              results: ["에이전트에게 보이는 테스트가 모두 통과합니다", "홀드아웃 시나리오(회원 10,000원, 70,000원)만 잡습니다"],
            },
          ]}
        />
        <p>
          게이트 하나로는 부족합니다. 각 게이트는 서로 다른 실패를 잡기 때문입니다. 순서는 빠르고 싼 것부터 둡니다. Stop hook과
          테스트 잠금은 몇 초면 끝나고 에이전트가 그 자리에서 고칠 수 있습니다. 브라우저 검증과 홀드아웃은 분 단위가 걸리고,
          홀드아웃은 사람이 시나리오를 써서 관리해야 합니다. 그래서 하네스는 큰 프레임워크로 시작하기보다 작고 결과가 일정한
          게이트 몇 개에서 시작해, 같은 실수가 반복될 때마다 하나씩 더하는 편이 좋습니다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              데모의 다섯 결과물은 관찰된 실패 유형을 재구성했습니다. 실제 에이전트가 이 유형을 얼마나 자주 내는지는 모델과 과제마다
              다릅니다. ImpossibleBench에서 &quot;명세와 테스트가 모순되면 멈추고 보고하라&quot;는 선택지를 주자 GPT-5의 부정행위는
              54%에서 9%로 줄었습니다. 하지만 Claude Opus 4.1은 그 선택지를 거의 쓰지 않았습니다.
            </li>
            <li>
              모든 게이트를 통과해도 기대값 자체가 틀렸으면 막지 못합니다. 승인된 테스트와 홀드아웃 시나리오는 사람이 쓰므로, 사람의
              실수는 그대로 남습니다.
            </li>
            <li>
              하네스에는 모델의 능력을 전제로 한 가정이 들어 있습니다. Anthropic은 모델이 좋아지자 스프린트를 없애고 평가를 마지막에 한 번만
              실행하게 바꿨습니다. 모델이 바뀌면 게이트를 하나씩 빼 보면서 어떤 게이트가 실제로 필요한지 다시 확인합니다.
            </li>
            <li>프론트엔드 팀이 하네스 도입 전후의 회귀율 같은 수치를 공개한 국내 사례는 찾지 못했습니다.</li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/frontend-testing/visual-regression" className={link}>
          ← 13.5 시각적 회귀 테스트와 ARIA 스냅샷
        </Link>
        <Link href="/topics/frontend-testing/ai-test-verification" className={link}>
          13.7 AI가 작성한 테스트 검증하기 →
        </Link>
      </PostFooter>
    </article>
  );
}
