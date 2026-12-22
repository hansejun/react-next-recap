import Link from "next/link";
import { Callout, CodeBlock, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { HarnessLadder } from "./_components/harness-ladder";
import { TestLayersDiagram } from "./_components/test-layers-diagram";

const link = "underline underline-offset-4";
const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const NEXT_SPLIT: { target: string; tool: string; why: string }[] = [
  { target: "순수 함수, 훅의 계산", tool: "Vitest", why: "입력과 출력만 확인하면 됨" },
  { target: "클라이언트 컴포넌트", tool: "Vitest + Testing Library (또는 Browser Mode)", why: "사용자 조작과 화면 글자를 확인" },
  { target: "동기 서버 컴포넌트", tool: "Vitest 렌더", why: "데이터를 기다리지 않으면 렌더 가능" },
  {
    target: "async 서버 컴포넌트, 라우팅, 캐시·스트리밍",
    tool: "Playwright",
    why: "Next.js 문서가 Vitest 미지원을 이유로 E2E를 권장",
  },
];

const QUESTIONS: { question: string; answer: string; page: string; slug: string }[] = [
  {
    question: "단위 테스트는 어디까지 쓰나?",
    answer:
      "순수 함수, 도메인 계산, 명세에 조건이 적힌 분기까지 씁니다. 함수 호출 횟수, 클래스 이름, 내부 state처럼 구현을 확인하는 테스트는 쓰지 않습니다. 단위 테스트가 보장하는 범위는 “명세대로 계산하고 분기한다”까지입니다.",
    page: "13.1",
    slug: "unit",
  },
  {
    question: "통합 테스트의 범위는?",
    answer:
      "페이지나 기능 단위로 실제 Provider·QueryClient와 함께 렌더하고, 서버 응답만 MSW로 Mock 처리합니다. 직접 작성한 코드는 실제로 실행하고, 외부 서버와 서드파티만 Mock으로 바꿉니다. 캐시와 전역 상태는 테스트마다 새로 만듭니다.",
    page: "13.2",
    slug: "integration-msw",
  },
  {
    question: "AI로 커버리지 100%를 노리나?",
    answer:
      "확인한 국내 프론트엔드 기업 글에는 커버리지 목표치가 없습니다. AI가 커버리지를 쉽게 채우면서 커버리지 수치의 의미는 더 줄었습니다. 커버리지는 테스트가 지나가지 않은 코드를 찾는 데만 쓰고, 결함을 잡아내는 능력은 뮤테이션 테스트로 측정합니다.",
    page: "13.7",
    slug: "ai-test-verification",
  },
  {
    question: "MSW Mock과 실서버 응답이 어긋나지 않게 하려면?",
    answer:
      "OpenAPI 명세에서 타입과 핸들러를 생성하면 명세 변경이 컴파일 에러로 드러납니다. 명세와 실서버 응답의 차이는 백엔드 CI의 명세 비교와 스테이징 스모크 테스트로 잡습니다. 최소한 Mock에 응답 타입은 지정합니다.",
    page: "13.3",
    slug: "mock-contract",
  },
  {
    question: "E2E로 모든 시나리오를 검증하나?",
    answer:
      "아닙니다. 실패하면 배포를 멈춰야 하는 흐름과 매출에 직결되는 흐름만 E2E로 남깁니다. 상태 조합은 흐름 하나로 묶거나 단위·통합 테스트로 내립니다. 기다릴 때는 고정 시간 대신 조건을 지정합니다.",
    page: "13.4",
    slug: "e2e",
  },
  {
    question: "E2E를 위한 서버 수정은?",
    answer:
      "서버는 크게 고치지 않습니다. 상시 운영하는 테스트 환경에 고정 데이터와 계정을 두고, 로그인은 storageState로 건너뛰고, 메일·SMS·CAPTCHA만 최소한으로 우회합니다. 테스트 전용 API는 유지 비용 때문에 줄이고, 외부 결제창은 여전히 수동으로 확인합니다.",
    page: "13.4",
    slug: "e2e",
  },
  {
    question: "AI 테스트가 유효한지 어떻게 아나?",
    answer:
      "다섯 가지로 확인합니다. 테스트 diff를 감시하고, 수정 전 코드에서 테스트가 실패하는지 확인하고, 바뀐 파일의 뮤테이션 점수를 보고, 작성 대화를 보지 않은 리뷰어에게 맡기고, 기대값의 출처를 사람이 확인합니다. 사람이 승인한 테스트는 에이전트가 수정할 수 없게 잠급니다.",
    page: "13.6, 13.7",
    slug: "ai-harness",
  },
  {
    question: "AI 에이전트에게 TDD를 시키나?",
    answer:
      "TDD 절차를 에이전트에게 지시하는 방법은 근거가 없습니다. 한 실험에서 뮤테이션 점수는 비슷했고 토큰은 3배 넘게 들었습니다. 대신 사람이 명세에서 기대값을 정한 테스트를 먼저 주고 잠급니다. 새 테스트가 수정 전 코드에서 실패하는지는 CI가 확인합니다.",
    page: "13.8",
    slug: "ai-tdd",
  },
];

const CASES: { company: string; title: string; href: string; lesson: string; page: string }[] = [
  {
    company: "토스페이먼츠",
    title: "달리는 기차의 바퀴 교체하기 2. Restructuring",
    href: "https://toss.tech/article/restructuring",
    lesson: "좋은 테스트의 기준을 “리팩토링해도 테스트를 바꾸지 않는다”로 정했습니다. 파일 경로를 모킹하는 테스트를 반례로 듭니다.",
    page: "13.1",
  },
  {
    company: "우아한형제들",
    title: "프론트엔드 통합 테스트로 더 안전한 웹 서비스 개발하기",
    href: "https://techblog.woowahan.com/19509/",
    lesson: "통합 테스트는 서버가 아니라 받은 데이터를 처리하는 앱의 동작을 검증합니다. 같은 동작을 중복해서 확인하는 상위 테스트는 지웁니다.",
    page: "13.2",
  },
  {
    company: "우아한형제들",
    title: "타입 안전한 API 모킹으로 프론트엔드 생산성 높이기",
    href: "https://techblog.woowahan.com/22127/",
    lesson: "Mock 파일 수정을 빠뜨려 렌더링 오류를 늦게 발견하자, Mock에 응답 타입을 지정하고 base와 시나리오 파일로 나눴습니다.",
    page: "13.3",
  },
  {
    company: "스티비 (FEConf 2024)",
    title: "쉽고 편리한 E2E 테스트 자동화를 꿈꾸며 (요즘IT 정리)",
    href: "https://yozm.wishket.com/magazine/detail/2877/",
    lesson: "테스트 대부분을 codegen으로 만들고, 테스트 전용 API는 만들지 않습니다. 메일·SMS·CAPTCHA만 우회합니다.",
    page: "13.4",
  },
  {
    company: "우아한형제들",
    title: "디자인 시스템에 시각적 회귀 테스트 적용하기",
    href: "https://techblog.woowahan.com/17081/",
    lesson: "커버리지가 91%여도 UI 변경을 놓쳐서 시각적 회귀 테스트를 도입했습니다. 기준 이미지 갱신은 별도의 수동 작업으로 분리했습니다.",
    page: "13.5",
  },
  {
    company: "엑셈",
    title: "LLM플랫폼팀의 Claude Code 테스트 자동화 (2025-12)",
    href: "https://ex-em.com/ko/blog/2beddf18253e80dcba20f23ce6af5daa",
    lesson: "“테스트가 실패하면 테스트부터 고치지 말고 원인을 분석하라”는 규칙을 하네스에 넣었습니다.",
    page: "13.6",
  },
  {
    company: "Sauce (모비두)",
    title: "AI가 쓴 테스트를 어떻게 신뢰할 수 있을까 (2026-08)",
    href: "https://sauce.im/blog/ai-tests",
    lesson: "사람이 테스트 케이스 표를 먼저 승인하고, 기대값이 어긋난 실패는 AI가 고치지 않고 사람에게 넘깁니다.",
    page: "13.8",
  },
];

const PAGES = [
  { slug: "unit", title: "13.1 단위 테스트와 리팩터링 내성" },
  { slug: "integration-msw", title: "13.2 통합 테스트와 MSW" },
  { slug: "mock-contract", title: "13.3 Mock 데이터와 실서버 응답의 정합성" },
  { slug: "e2e", title: "13.4 E2E 테스트: 핵심 사용자 흐름과 flaky 테스트" },
  { slug: "visual-regression", title: "13.5 시각적 회귀 테스트와 ARIA 스냅샷" },
  { slug: "ai-harness", title: "13.6 AI 하네스: 에이전트의 결과물을 테스트와 CI로 검사하기" },
  { slug: "ai-test-verification", title: "13.7 AI가 작성한 테스트 검증하기" },
  { slug: "ai-tdd", title: "13.8 AI와 TDD: 누가 테스트를 먼저 쓰는가" },
];

export default function FrontendTestingOverviewPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="프론트엔드 엔지니어링 · 프론트엔드 테스트"
        title="프론트엔드 테스트: 실제로 돌릴 범위와 검증할 것"
        summary="2024~2026년 국내외 프론트엔드 팀은 테스트를 몇 개 쓸지보다 어디까지 실제로 돌리고 무엇을 검증할지를 먼저 정했습니다. 직접 작성한 코드는 실제로 실행하고, 외부 서버·서드파티·브라우저 런타임만 Mock으로 바꿉니다. AI가 테스트를 거의 비용 없이 만들게 되면서 두 가지가 더 필요해졌습니다. 에이전트의 결과물을 자동으로 검사하는 하네스와, AI가 작성한 테스트 자체를 검증하는 방법입니다."
      />

      <Section title="왜 필요한가">
        <SubSection title="테스트 비율보다 Mock 처리할 범위를 먼저 정한다">
          <p>
            테스트 피라미드(단위 테스트를 가장 많이), Kent C. Dodds의{" "}
            <Term description="정적 검사를 바닥에, 통합 테스트를 가장 넓게, 단위와 E2E를 그보다 적게 두는 테스트 분포 모양. “테스트가 소프트웨어가 쓰이는 방식과 닮을수록 더 믿을 수 있다”는 원칙에서 나왔습니다.">
              테스팅 트로피
            </Term>
            (통합 테스트를 가장 많이), 허니콤까지 &quot;어떤 비율로 쓸까&quot;를 두고 오래 논쟁했습니다. Martin Fowler는 이 논쟁이
            &quot;단위 테스트&quot;라는 말의 정의가 사람마다 달라서 생긴다고 정리했습니다. 협력 객체를 실제로 쓰면(sociable) 같은
            테스트가 단위 테스트도 되고 통합 테스트도 되고, 모두 Mock으로 바꾸면(solitary) 단위 테스트가 됩니다(
            <a href="https://martinfowler.com/articles/2021-test-shapes.html" className={link}>
              martinfowler.com
            </a>
            ).
          </p>
          <p>
            국내 사례에서 공통으로 나온 기준은 테스트 이름이 아니라 Mock으로 바꾸는 범위입니다. 토스페이먼츠는 리팩터링해도 깨지지
            않는 테스트를 택했습니다. 우아한형제들은 서버가 아니라 앱의 데이터 처리를 검증하는 통합 테스트를 택했습니다. 노머스와
            미리디는 핵심 사용자 흐름만 다루는 E2E를 택했습니다. 세 곳 모두 &quot;직접 작성한 코드는 실제로 실행하고, 통제할 수 없는 외부 대상만 Mock으로
            바꾼다&quot;는 같은 원칙을 따랐습니다.
          </p>
        </SubSection>

        <SubSection title="AI가 테스트를 만들면서 생긴 문제">
          <p>
            AI에게 맡기면 테스트 수백 개와 커버리지 100%가 몇 분 만에 나옵니다. 그래서 &quot;테스트가 통과했다&quot;와 &quot;커버리지
            100%&quot;만으로는 코드가 맞는지 알 수 없게 됐습니다. LLM이 만든 테스트가 커버리지 100%인데 뮤테이션 점수는 4%였다는
            연구가 있습니다. 또 에이전트는 테스트를 고치거나 특정 입력만 특수 처리해서 테스트를 통과시키기도 합니다. 테스트도
            검증해야 하는 대상이 됐습니다.
          </p>
          <p>
            그래서 이 주제는 두 부분으로 나뉩니다. 13.1~13.5는 계층별로 무엇을 Mock으로 바꾸고 무엇을 검증하는지 정리합니다. 13.6과
            13.7은 그 테스트를 AI 에이전트의{" "}
            <Term description="AI 에이전트에서 모델을 뺀 모든 것. 규칙 문서, 도구, 검사, 실행 환경, 권한이 여기에 들어갑니다. 행동 전에 방향을 알려 주는 가이드(guide)와 행동 뒤에 결과를 확인하는 센서(sensor)로 이뤄집니다.">
              하네스
            </Term>
            로 쓰는 방법과, AI가 작성한 테스트를 검증하는 방법을 다룹니다. 13.8은 에이전트와 TDD를 함께 쓰는 방법을 비교합니다.
          </p>
        </SubSection>
      </Section>

      <Section title="한눈에 보기: 계층마다 실제로 실행하는 것">
        <TestLayersDiagram />
        <p>
          Next.js App Router 프로젝트에서는 도구가 지원하는 범위가 테스트 계층을 정하기도 합니다. Next.js 공식 문서는 Vitest가
          async 서버 컴포넌트를 지원하지 않으니 E2E로 테스트하라고 안내합니다. 또 jsdom에서는 App Router의 내비게이션이
          동작하지 않습니다(
          <a href="https://nextjs.org/docs/app/guides/testing/vitest" className={link}>
            Next.js Docs
          </a>
          ).
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">대상</th>
                <th className="py-2 pr-4 font-medium">도구</th>
                <th className="py-2 font-medium">이유</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {NEXT_SPLIT.map((row) => (
                <tr key={row.target}>
                  <td className="py-3 pr-4 align-top font-medium text-foreground">{row.target}</td>
                  <td className="py-3 pr-4 align-top">{row.tool}</td>
                  <td className="py-3 align-top text-neutral-600 dark:text-neutral-400">{row.why}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="핵심 개념">
        <SubSection title="도구의 흐름">
          <ul className="list-disc pl-5">
            <li>
              <strong>Vitest</strong>: 2024년 이후 국내 글의 예제는 Jest에서 Vitest로 바뀌는 중입니다(한 회사 안에서도 둘이 섞여
              있습니다). Vitest 4.0(2025-10)에서 실제 브라우저에서 테스트를 실행하는 Browser Mode가 안정화되었습니다. Vitest는 타입
              검사를 하지 않으므로 CI에서 <code>tsc</code>를 따로 실행합니다.
            </li>
            <li>
              <strong>Testing Library + MSW</strong>: 컴포넌트는 사용자가 하는 대로 조작합니다(<code>getByRole</code>, user-event).
              서버 응답은 MSW가 네트워크 단계에서 가로채 Mock 응답으로 바꿉니다. MSW 2.x에서는 <code>http</code>와{" "}
              <code>HttpResponse</code>로 핸들러를 작성합니다.
            </li>
            <li>
              <strong>Playwright</strong>: 새로 도입하는 웹 E2E 도구는 대부분 Playwright입니다. 역할 기반 로케이터, 조건을 기다리는
              단언, trace viewer, ARIA 스냅샷을 제공합니다. Playwright MCP와 Test Agents로 AI와도 연결할 수 있습니다.
            </li>
            <li>
              <strong>Storybook</strong>: 스토리 하나로 렌더 스모크 테스트, 인터랙션 테스트, 접근성 검사, 시각 비교를 모두 실행할
              수 있습니다. Storybook 9가 Vitest 연동을 공식 기능으로 제공하면서 이 방식이 자리 잡았습니다.
            </li>
          </ul>
        </SubSection>

        <SubSection title="실무에서 자주 묻는 질문">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="w-44 py-2 pr-4 font-medium">질문</th>
                  <th className="py-2 pr-4 font-medium">근거에 기반한 짧은 답변</th>
                  <th className="py-2 font-medium">글</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {QUESTIONS.map((row) => (
                  <tr key={row.question}>
                    <td className="py-3 pr-4 align-top font-medium text-foreground">{row.question}</td>
                    <td className="py-3 pr-4 align-top">{row.answer}</td>
                    <td className="py-3 align-top font-mono text-xs whitespace-nowrap">
                      <Link href={`/topics/frontend-testing/${row.slug}`} className={link}>
                        {row.page}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SubSection>

        <SubSection title="AI 시대의 테스트: 하네스와 검증">
          <p>
            Claude Code 공식 문서는 하네스의 핵심을 이렇게 말합니다. &quot;에이전트에게 통과·실패로 끝나는, 직접 돌릴 수 있는 것을
            줘라.&quot; 실행할 검사가 없으면 에이전트는 작업이 끝나 보일 때 멈춥니다. 그러면 사람이 직접 결과를 확인해야 합니다.
            프론트엔드 하네스는 아래 사다리처럼 단계별로 쌓입니다. 위쪽의 빠르고 결과가 일정한 검사는 hook과 CI로 모델 밖에서
            강제하고, 아래쪽의 판단이 필요한 검사는 코드를 작성한 에이전트와 다른 검사자가 맡습니다.
          </p>
          <HarnessLadder />
          <CodeBlock title=".claude/settings.json (일부)" lang="json">{`
{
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
          <p>
            위 설정은 에이전트가 작업을 끝내려 할 때 타입 검사와 테스트를 실행하고, 실패하면 그 출력을 에이전트에게 돌려보내 계속
            고치게 합니다. 사람이 승인한 테스트를 잠그는 방법과 에이전트가 볼 수 없는 검사를 남기는 방법은{" "}
            <Link href="/topics/frontend-testing/ai-harness" className={link}>
              13.6
            </Link>
            에서, AI가 작성한 테스트를 뮤테이션 점수로 검증하는 방법은{" "}
            <Link href="/topics/frontend-testing/ai-test-verification" className={link}>
              13.7
            </Link>
            에서 다룹니다.
          </p>
        </SubSection>

        <SubSection title="국내 기업 사례">
          <p>하위 글은 아래 글에서 반복해 나온 상황을 골라 재현했습니다.</p>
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
        <Callout title="커버리지를 목표로 삼지 않는다">
          요즘IT의 한 글은 목표를 90%로 공언했다가 중요하지 않은 코드로 숫자만 채운 사례를 소개합니다. 그 글은 &quot;커버리지
          지표가 목표가 되어버린다면 이미 중요한 것을 놓치고 있는 것&quot;이라고 썼습니다. AI가 숫자를 채우는 비용을 0에 가깝게 낮추면서 이 말은 더 들어맞게
          됐습니다. 커버리지는 테스트가 아예 실행하지 않은 코드를 찾는 용도로만 씁니다.
        </Callout>
        <Callout title="Mock 응답은 개발자가 직접 정한 값이다">
          MSW, <code>page.route()</code>, 테스트 더블이 돌려주는 응답은 실제 서버의 응답이 아니라 개발자가 정한 값입니다. 그 값이
          실제 서버와 다르면 테스트는 통과하는데 사용자 화면에서 오류가 납니다. 그래서 Mock을 쓸 때는 명세와 실서버 응답으로 그
          값을 확인하는 단계(
          <Link href="/topics/frontend-testing/mock-contract" className={link}>
            13.3
          </Link>
          )가 함께 있어야 합니다.
        </Callout>
        <Callout title="국내 근거의 빈 곳">
          이번 조사에서 국내 기업이 뮤테이션 점수 게이트, Contract Testing(Pact), PR별 임시 백엔드 환경을 운영한다는 공개 사례는
          찾지 못했습니다. 당근, 카카오, 네이버, 라인의 관련 글과 FEConf·우아콘·if(kakao) 2025의 해당 주제 발표도 확인하지
          못했습니다. AI 테스트 품질에 관한 연구는 모두 Java·Python 대상이어서, 각 글에서 프론트엔드에 적용한 부분은 직접
          적용한 것이라고 밝혔습니다.
        </Callout>
      </Section>

      <Section title="실습">
        <p>
          13.1~13.5는 계층마다 흔한 실수를 문제 → 해결 → 비교 순서로 재현합니다. 13.6은 AI 에이전트의 결과물을 자동으로 검사하는
          하네스를, 13.7은 AI가 작성한 테스트가 결함을 잡아내는 능력을 측정하는 방법을 다룹니다. 이 주제에서 가장 중요한 두
          글입니다. 13.8은 AI 에이전트와 TDD를 함께 쓸 때 테스트를 누가 먼저 써야 하는지를 국내외 글과 실험으로 비교합니다.
        </p>
        <ol className="space-y-2">
          {PAGES.map((page) => (
            <li key={page.slug}>
              <Link href={`/topics/frontend-testing/${page.slug}`} className={link}>
                {page.title}
              </Link>
            </li>
          ))}
        </ol>
      </Section>
    </article>
  );
}
