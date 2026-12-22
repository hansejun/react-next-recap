import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { RedCheckDemo } from "./_components/red-check-demo";
import { TddFlowsDiagram } from "./_components/tdd-flows-diagram";

const link = "underline underline-offset-4";
const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

// Böckeler의 실험 결과 (martinfowler.com, "TDD inside the agent loop"). 과제마다 조건당 2회 실행
const EXPERIMENT: { task: string; noTdd: string; tdd: string; tokens: string }[] = [
  { task: "소형: 예약 코드 검증 모듈", noTdd: "89.6%, 92.3%", tdd: "93.6%, 93.2%", tokens: "8.5배" },
  { task: "중형: 4단계 리포트 파이프라인", noTdd: "84.2%, 89.6%", tdd: "81.0%, 77.3%", tokens: "3.0배" },
  { task: "대형: 등급별 포인트 엔진", noTdd: "89.4%, 86.9%", tdd: "85.2%, 85.6%", tokens: "4.9배" },
];

const SOURCES: { who: string; title: string; href: string; when: string; view: string; basis: string }[] = [
  {
    who: "Birgitta Böckeler (Thoughtworks)",
    title: "TDD inside the agent loop – theater or actual value?",
    href: "https://martinfowler.com/articles/exploring-gen-ai/tdd-in-the-agent-loop.html",
    when: "2026",
    view: "에이전트에게 TDD 절차를 시켜도 뮤테이션 점수에 차이가 없었습니다. 저자는 에이전트에게 테스트를 먼저 쓰라고 지시하는 것을 그만뒀습니다.",
    basis: "Python 과제 3개, 조건당 2회 실험",
  },
  {
    who: "Mozaic Works",
    title: "Is TDD Actually Useful for AI Agents?",
    href: "https://mozaicworks.com/blog/is-tdd-actually-useful-for-ai-agents",
    when: "2026.09",
    view: "사람의 심리에 맞춰 만든 절차를 에이전트에게 강제하는 것이 맞는 문제를 푸는지 묻습니다.",
    basis: "위 실험의 해석",
  },
  {
    who: "OpenReplay",
    title: "Does TDD Still Matter When Agents Write the Code?",
    href: "https://blog.openreplay.com/tdd-agents-writing-code/",
    when: "2026.11",
    view: "TDD는 절차가 아니라 계약으로서 더 중요해졌다고 봅니다. 사람이 쓰거나 승인한 테스트를 에이전트가 바꾸지 않고 통과시키게 합니다.",
    basis: "운영 규칙과 설정 예시",
  },
  {
    who: "넥스트리",
    title: "AI 코딩 시대, 테스트의 역할",
    href: "https://www.nextree.io/ai-koding-sidae-teseuteuyi-yeoghal/",
    when: "2026.09",
    view: "테스트가 구현을 설명하는 문서가 아니라, 구현할 동작을 나타내는 실행 가능한 명세가 된다고 봅니다.",
    basis: "프론트엔드 예시 코드",
  },
  {
    who: "Sauce (모비두) 프론트엔드팀",
    title: "AI가 쓴 테스트를 어떻게 신뢰할 수 있을까",
    href: "https://sauce.im/blog/ai-tests",
    when: "2026.08",
    view: "사람이 승인한 테스트 케이스 표대로 AI가 테스트를 만들고, 기대값이 어긋나면 사람에게 넘깁니다.",
    basis: "도입기, 테스트 265개",
  },
  {
    who: "LY Corporation",
    title: "프롬프팅에서 워크플로로, AI로 프런트엔드 개발 생산성 끌어올리기",
    href: "https://techblog.lycorp.co.jp/ko/techverse2026-10",
    when: "2026",
    view: "사람이 계획을 승인한 뒤 구현하고, 구현 뒤에는 타입 검사·lint·테스트로 계획과 대조합니다.",
    basis: "Tech-Verse 2026 발표",
  },
  {
    who: "엑셈",
    title: "LLM플랫폼팀의 Claude Code 테스트 자동화",
    href: "https://ex-em.com/ko/blog/2beddf18253e80dcba20f23ce6af5daa",
    when: "2025.12",
    view: "테스트를 고쳐 달라고 하자 AI가 버그를 정답으로 보고 테스트만 고쳐서, 원인부터 분석하라는 규칙을 더했습니다.",
    basis: "도입기",
  },
];

const FRONTEND_SCOPE: { target: string; testFirst: string; why: string }[] = [
  {
    target: "순수 계산과 도메인 규칙 (배송비, 할인, 입력 검증)",
    testFirst: "사람이 먼저 씀",
    why: "기대값이 명세 문장에서 바로 나옵니다. 경계값(50,000원)도 명세에 적혀 있습니다.",
  },
  {
    target: "화면 상태와 사용자 행동 (로딩·빈 목록·오류, 입력 오류 메시지)",
    testFirst: "사람이 먼저 씀",
    why: "“버튼을 누르면 무엇이 보이는가”를 역할과 이름으로 조회해 적으면, 구현을 몰라도 기대값을 정할 수 있습니다.",
  },
  {
    target: "레이아웃, 간격, 색",
    testFirst: "먼저 쓰지 않음",
    why: "기대값을 글로 적기 어렵습니다. 결과를 보고 사람이 기준 이미지를 승인합니다(13.5).",
  },
  {
    target: "프로토타입, 요구가 정해지지 않은 화면",
    testFirst: "먼저 쓰지 않음",
    why: "명세가 없어서 기대값의 출처도 없습니다. 요구가 정해진 뒤에 테스트를 씁니다.",
  },
  {
    target: "async 서버 컴포넌트, 여러 화면을 잇는 흐름",
    testFirst: "E2E 시나리오를 먼저 승인",
    why: "단위 테스트로는 브라우저에서 흐름이 끝까지 되는지 알 수 없습니다. Vitest는 async 서버 컴포넌트를 렌더하지 못합니다.",
  },
];

export default function AiTddPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="프론트엔드 테스트 · 13.8"
        title="AI와 TDD: 누가 테스트를 먼저 쓰는가"
        summary="AI 에이전트에게 TDD 절차를 시키는 것과, 사람이 먼저 쓴 테스트를 에이전트의 목표로 주는 것은 다른 방법입니다. 2025~2026년의 국내외 글과 실험을 모아 보면 두 번째 방법에는 근거가 쌓였고, 첫 번째 방법에는 근거가 없습니다. 에이전트가 보고한 red 단계가 실제로 있었는지 데모로 확인하고, 프론트엔드에서 테스트를 먼저 쓸 대상을 정리합니다."
      />

      <Section label="문제" title="에이전트에게 TDD를 시켜도 테스트가 새 규칙을 검증하지 않는다">
        <SubSection title="상황: “TDD로 구현해 줘”라고 맡긴다">
          <p>
            배송비 규칙에 &quot;멤버십 회원은 금액과 상관없이 배송비 무료&quot;를 추가합니다. 이번에는 테스트도 에이전트에게
            맡기고, TDD 절차를 따르라고 지시했습니다.{" "}
            <Term description="Test-Driven Development. 테스트를 먼저 쓰고 구현하는 개발 방식. 실패하는 테스트(red), 통과시키는 최소한의 코드(green), 동작을 유지한 정리(refactor)를 반복합니다.">
              TDD
            </Term>
            는 실패하는 테스트를 먼저 쓰고(red), 그 테스트를 통과시킨 뒤(green), 코드를 정리하는(refactor) 방식입니다. 에이전트는
            테스트 넷을 쓰고 &quot;넷 모두 수정 전에 실패하는 것을 확인했다&quot;고 보고한 뒤 구현을 마쳤습니다.
          </p>
          <p>
            red 단계는 TDD에서 테스트가 새 동작을 검증한다는 유일한 증거입니다. 그런데 Böckeler의 실험에서 에이전트는 red 단계를
            건너뛰거나 꾸몄습니다. 다음 테스트까지 미리 구현해 새 테스트가 처음부터 통과하기도 했습니다. 구현을 다시 실행해
            기대값을 만드는 동어반복 테스트도 나왔습니다(
            <a href="https://martinfowler.com/articles/exploring-gen-ai/tdd-in-the-agent-loop.html" className={link}>
              martinfowler.com, 2026
            </a>
            ).
          </p>
        </SubSection>

        <SubSection title="직접 확인하기">
          <p>
            아래 데모는 에이전트가 쓴 테스트 넷을 수정 전 코드와 구현 후 코드에서 각각 실행합니다. 테스트와 구현은 모두 실제 함수로
            실행합니다. 테스트 이름에 마우스를 올리면 그 테스트가 왜 이렇게 나오는지 볼 수 있습니다.
          </p>
          <RedCheckDemo />
          <p>
            구현 후에는 넷 모두 통과합니다. 하지만 수정 전 코드에서 실패한 테스트는 &quot;회원 30,000원 → 0원&quot; 하나뿐입니다.
            나머지 셋은 회원 규칙이 없어도 통과하므로, 회원 규칙을 지워도 알아채지 못합니다. &quot;모두 통과&quot;라는 결과와
            &quot;RED 확인&quot;이라는 보고만으로는 이 차이가 보이지 않습니다.
          </p>
        </SubSection>

        <SubSection title="실험 결과: 절차를 지시해도 뮤테이션 점수는 비슷했다">
          <p>
            Böckeler는 같은 과제를 TDD 지시가 있는 실행과 없는 실행으로 나눠 비교했습니다. 코드는 Sonnet 4.6이 작성했고, 모든
            실행에 커버리지 80% 이상을 요구했습니다. 테스트가 버그를 잡는 정도는{" "}
            <Link href="/topics/frontend-testing/ai-test-verification" className={link}>
              13.7
            </Link>
            에서 다룬 뮤테이션 점수로 쟀습니다.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="py-2 pr-4 font-medium">과제</th>
                  <th className="py-2 pr-4 font-medium">TDD 지시 없음</th>
                  <th className="py-2 pr-4 font-medium">TDD 지시</th>
                  <th className="py-2 font-medium">TDD 지시의 토큰</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {EXPERIMENT.map((row) => (
                  <tr key={row.task}>
                    <td className="py-3 pr-4 align-top font-medium text-foreground">{row.task}</td>
                    <td className="py-3 pr-4 align-top font-mono text-xs tabular-nums">{row.noTdd}</td>
                    <td className="py-3 pr-4 align-top font-mono text-xs tabular-nums">{row.tdd}</td>
                    <td className="py-3 align-top font-mono text-xs tabular-nums">{row.tokens}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            점수 칸은 실행 두 번의 뮤테이션 점수이고, 토큰은 TDD 지시가 없는 실행의 몇 배였는지입니다. 중형 과제는 프롬프트를
            고쳐 다시 실행한 결과도 있지만, 표에는 첫 실행만 옮겼습니다. TDD 쪽 점수가 높았던 과제는 소형 하나뿐이고, 차이는 1~4%p였습니다.
            나머지 두 과제에서는 오히려 낮았습니다. 반면 토큰은 3~8.5배 더 들었습니다.
          </p>
          <p>
            저자는 TDD 지시가 &quot;미리 설계하는 단계를 오히려 방해한다&quot;고 썼습니다. 그리고 &quot;코딩 에이전트에게 테스트를
            먼저 쓰라고 지시하는 것을 그만뒀다&quot;고 결론지었습니다. 다만 표본이 작고 Python 비즈니스 로직만 다뤘다는 점은 저자도
            밝혔습니다.
          </p>
        </SubSection>
      </Section>

      <Section label="해결" title="기대값은 사람이 정하고, 확인은 CI가 맡는다">
        <SubSection title="1. 두 관점을 나눈다">
          <p>
            &quot;AI와 TDD&quot;라는 말에는 서로 다른 두 관점이 섞여 있습니다. 첫째는 TDD를 <strong>에이전트의 작업 절차</strong>로
            보는 관점입니다. 에이전트가 red-green-refactor를 스스로 반복하게 지시합니다. 둘째는 테스트를 <strong>에이전트에게 주는
            실행 가능한 명세</strong>로 보는 관점입니다. 사람이 테스트로 완료 조건을 정하고, 에이전트는 그 조건을 통과시킵니다.
          </p>
          <p>
            근거가 쌓인 쪽은 둘째입니다. OpenReplay는 이를 &quot;절차가 아니라 계약(a contract rather than a ritual)&quot;이라고
            불렀습니다. 넥스트리는 테스트가 &quot;앞으로 구현해야 할 동작을 표현하는 실행 가능한 명세&quot;가 된다고 썼습니다. 반면
            첫째 관점에는 Böckeler의 실험처럼 효과가 없었다는 결과만 있습니다. 아래 도식은 세 가지 흐름에서 단계마다 누가 맡는지
            나란히 놓았습니다.
          </p>
          <TddFlowsDiagram />
          <p>
            세 흐름 모두 구현은 에이전트가 합니다. 차이는 기대값을 정하는 쪽과, 테스트가 실제로 실패했는지 확인하는 쪽에 있습니다.
            아래 표는 이번에 확인한 글을 관점별로 정리했습니다.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="py-2 pr-4 font-medium">출처</th>
                  <th className="py-2 pr-4 font-medium">관점</th>
                  <th className="py-2 font-medium">근거</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {SOURCES.map((row) => (
                  <tr key={row.href}>
                    <td className="py-3 pr-4 align-top">
                      <span className="block font-medium text-foreground">{row.who}</span>
                      <a href={row.href} className={`${link} text-xs`}>
                        {row.title}
                      </a>
                      <span className="block font-mono text-xs text-neutral-500">{row.when}</span>
                    </td>
                    <td className="py-3 pr-4 align-top text-neutral-600 dark:text-neutral-400">{row.view}</td>
                    <td className="py-3 align-top text-xs text-neutral-600 dark:text-neutral-400">{row.basis}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SubSection>

        <SubSection title="2. 사람이 쓴 테스트를 에이전트가 고치지 못하게 한다">
          <p>
            사람이 테스트를 먼저 주더라도, 에이전트가 테스트를 고치면 둘째 관점은 첫째 관점으로 돌아갑니다. 13.6에서 본 것처럼
            에이전트는 실패하는 테스트의 기대값을 고치거나 skip으로 바꿔 통과시킵니다. 그래서 테스트 파일 수정을 권한 규칙으로
            막습니다. 아래는 Claude Code에서 테스트 파일 편집을 거부하는 설정입니다.
          </p>
          <CodeBlock title=".claude/settings.json" lang="json">{`
{
  "permissions": {
    "deny": [
      "Edit(**/*.test.ts)", // [!code highlight]
      "Edit(**/*.test.tsx)"
    ]
  }
}
`}</CodeBlock>
          <p>
            이 설정은 편집 도구만 막습니다. 에이전트는 셸 명령으로도 파일을 바꿀 수 있어서, OpenReplay도 권한 규칙을 &quot;강제가
            아니라 마찰&quot;이라고 적었습니다. 그래서 최종 확인은{" "}
            <Link href="/topics/frontend-testing/ai-harness" className={link}>
              13.6
            </Link>
            의 테스트 diff 감시처럼 CI에서 합니다.
          </p>
        </SubSection>

        <SubSection title="3. red는 에이전트의 보고 대신 CI가 확인한다">
          <p>
            새 테스트가 새 동작을 검증하는지는 수정 전 코드에서 실행해 보면 알 수 있습니다. 데모의 &quot;수정 전 코드에서
            실행&quot;과 같은 일을 CI에서 합니다. 구현 파일만 main 브랜치의 것으로 되돌리고, 이번 PR의 테스트 파일은 그대로 둔 채
            실행합니다.
          </p>
          <CodeBlock title="CI 단계: 수정 전 코드에서 새 테스트 실행" lang="bash">{`
# 구현은 main의 것으로 되돌리고, 테스트 파일(*.test.ts, *.test.tsx)은 이번 PR의 것을 남긴다
git checkout origin/main -- src ':(exclude)*.test.ts' ':(exclude)*.test.tsx'
# 실패가 정상이므로 종료 코드는 무시하고, 결과만 JSON으로 남긴다
pnpm vitest run --reporter=json --outputFile=red.json || true
`}</CodeBlock>
          <p>
            이어서 이번 PR에서 추가한 테스트 중 수정 전 코드에서도 통과한 것을 찾습니다. 새 테스트 이름은 테스트 diff에서{" "}
            <code>it(&quot;…&quot;)</code> 줄을 뽑아 얻습니다.
          </p>
          <CodeBlock title="scripts/check-red.ts" lang="ts">{`
// Vitest JSON 리포트에서 쓰는 부분만 적은 타입
interface VitestJsonReport {
  testResults: { assertionResults: { title: string; status: "passed" | "failed" | "skipped" }[] }[];
}

// newTests: 이번 PR에서 추가한 테스트 이름
export function findTestsWithoutRed(report: VitestJsonReport, newTests: string[]) {
  const status = new Map(
    report.testResults.flatMap((file) => file.assertionResults.map((test) => [test.title, test.status] as const)),
  );
  // 수정 전 코드에서도 통과했다면, 그 테스트는 이번 변경을 검증하지 않는다
  return newTests.filter((name) => status.get(name) === "passed"); // [!code highlight]
}
`}</CodeBlock>
          <p>
            목록이 비어 있지 않으면 PR에 표시하고 사람이 확인합니다. 바로 실패시키지는 않습니다. 데모의 &quot;회원 70,000원 →
            0원&quot;처럼 기대값은 맞지만 새 규칙을 지나지 않는 테스트는 회귀 테스트로 남겨도 되기 때문입니다. 다만 그 테스트를
            TDD의 red 근거로 쓰지는 않습니다.
          </p>
        </SubSection>

        <SubSection title="4. 기대값이 어긋나면 에이전트가 고치지 않고 사람에게 넘긴다">
          <p>
            국내 도입기 두 편에서 같은 실패가 나왔습니다. 엑셈에서는 &quot;실패하는 테스트를 고쳐 달라&quot;고 하자 AI가 버그 있는
            코드를 정답으로 보고 테스트만 고쳤습니다. 그래서 테스트를 고치기 전에 원인을 분석하고 기존 코드가 맞는지 확인하라는 규칙을
            더했습니다. Sauce는 &quot;테스트의 기대값이 틀리면 그 테스트는 틀린 동작을 지켜 준다&quot;고 정리했습니다.
          </p>
          <p>
            Sauce는 실패를 두 종류로 나눴습니다. 테스트 코드가 실행되지 않는 기계적인 실패는 AI가 스스로 고칩니다. 기대값과 실제
            출력이 다른 실패는 AI가 고치지 않고 사람에게 넘깁니다. 또 테스트를 만들기 전에 사람이 테스트 케이스 표를 먼저 승인하고,
            그 표와 커버리지를 함께 봅니다. export 5개 중 2개만 다룬 테스트가 모두 통과했지만 커버리지는 40%였던 일을 겪었기
            때문입니다.
          </p>
        </SubSection>

        <SubSection title="5. 프론트엔드에서 테스트를 먼저 쓸 대상을 고른다">
          <p>
            테스트를 먼저 쓰려면 구현 전에 기대값을 글로 적을 수 있어야 합니다. 프론트엔드 코드는 대상마다 이 조건이 다릅니다.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="py-2 pr-4 font-medium">대상</th>
                  <th className="py-2 pr-4 font-medium">테스트</th>
                  <th className="py-2 font-medium">이유</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {FRONTEND_SCOPE.map((row) => (
                  <tr key={row.target}>
                    <td className="py-3 pr-4 align-top font-medium text-foreground">{row.target}</td>
                    <td className="py-3 pr-4 align-top whitespace-nowrap">{row.testFirst}</td>
                    <td className="py-3 align-top text-neutral-600 dark:text-neutral-400">{row.why}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            넥스트리는 프론트엔드에서 테스트할 것으로 처음 렌더링한 화면, 클릭 뒤의 변화, 잘못된 입력의 메시지, 로딩·빈 데이터·오류
            상태를 꼽았습니다. 모두 구현 전에 기획서에서 기대값을 적을 수 있는 대상입니다. OpenReplay는 프로토타입과 순수한 시각 조정에는
            TDD를 건너뛰라고 했습니다. LY는 &quot;프런트엔드 작업에서 대부분의 실수는 문법 실수가 아니라 맥락 실수&quot;라며, 구현 전에
            사람이 승인하는 계획 단계를 두었습니다.
          </p>
        </SubSection>
      </Section>

      <Section label="비교" title="기대값을 누가 정하느냐에 따라 테스트가 버그를 잡는지가 갈린다">
        <OutcomeTable
          actionLabel="확인한 것"
          columns={["에이전트에게 TDD를 시킴", "사람이 테스트를 먼저 줌", "구현 뒤 AI가 테스트 생성"]}
          rows={[
            {
              action: "기대값의 출처",
              results: [
                "에이전트가 정합니다. 구현을 실행해 얻은 값이 섞입니다",
                "사람이 명세 문장에서 정합니다",
                "AI가 정하고, 사람이 승인한 케이스 표와 대조합니다",
              ],
            },
            {
              action: "수정 전에 실패했는지",
              results: [
                "에이전트의 보고뿐입니다. 데모에서는 넷 중 하나만 실제로 실패했습니다",
                "CI가 수정 전 코드에서 실행해 확인합니다",
                "확인할 단계가 없습니다. 기존 버그를 정답으로 굳힐 수 있습니다",
              ],
            },
            {
              action: "테스트가 고쳐지는 것",
              results: [
                "에이전트가 쓴 테스트라 막을 기준이 없습니다",
                "권한 규칙과 테스트 diff 감시로 막습니다",
                "기대값 불일치는 사람에게 넘기는 규칙으로 막습니다",
              ],
            },
            {
              action: "확인된 근거",
              results: [
                "뮤테이션 점수는 비슷했고 토큰은 3~8.5배 들었습니다",
                "Anthropic과 Kent Beck이 기본 패턴으로 권합니다",
                "국내 도입기 두 편이 있습니다. 공개된 수치는 테스트 수뿐입니다",
              ],
            },
          ]}
        />
        <p>
          새 기능이나 규칙을 추가할 때는 사람이 테스트를 먼저 주는 방식을 씁니다. 기대값을 명세에서 바로 적을 수 있기 때문입니다.
          테스트가 없는 기존 코드에 테스트를 붙일 때는 구현 뒤에 AI가 테스트를 만들되, 케이스 표와 기대값은 사람이 승인합니다.
          에이전트에게 TDD 절차만 지시하는 방식은 지금 근거로는 비용만 늘어납니다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              국내 프론트엔드 팀이 AI와 TDD를 함께 도입한 전후의 버그율이나 뮤테이션 점수를 공개한 사례는 이번 조사에서 찾지
              못했습니다.
            </li>
            <li>
              Böckeler의 실험은 Python 비즈니스 로직 과제 셋을 조건마다 두 번씩 실행한 작은 실험입니다. 토큰 수는 캐시에서 읽은
              토큰까지 더한 값이라, 실제 비용 차이는 표보다 작을 수 있습니다. 프론트엔드 코드에서 같은 결과가 나오는지는 확인되지
              않았습니다.
            </li>
            <li>
              데모의 테스트 넷은 실험에서 관찰된 유형을 재구성했습니다. 실제 에이전트가 이런 테스트를 얼마나 자주 쓰는지는 모델과 과제에
              따라 다릅니다.
            </li>
            <li>
              사람이 먼저 쓴 테스트도 명세에 없는 경우는 검증하지 못합니다. 명세가 틀리면 테스트와 구현이 함께 틀립니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/frontend-testing/ai-test-verification" className={link}>
          ← 13.7 AI가 작성한 테스트 검증하기
        </Link>
        <Link href="/topics/frontend-testing" className={link}>
          프론트엔드 테스트 개요 →
        </Link>
      </PostFooter>
    </article>
  );
}
