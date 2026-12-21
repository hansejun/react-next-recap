import Link from "next/link";
import { Callout, CodeBlock, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { HarnessLadder } from "./_components/harness-ladder";
import { TestLayersDiagram } from "./_components/test-layers-diagram";

const link = "underline underline-offset-4";
const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const NEXT_SPLIT: { target: string; tool: string; why: string }[] = [
  { target: "순수 함수, 훅의 계산", tool: "Vitest", why: "입력과 출력만 보면 된다" },
  { target: "클라이언트 컴포넌트", tool: "Vitest + Testing Library (또는 Browser Mode)", why: "사용자 조작과 화면 글자를 본다" },
  { target: "동기 Server Component", tool: "Vitest 렌더", why: "데이터를 기다리지 않으면 렌더할 수 있다" },
  {
    target: "async Server Component, 라우팅, 캐시·스트리밍",
    tool: "Playwright",
    why: "Next.js 문서가 Vitest로는 지원하지 않는다며 E2E를 권한다",
  },
];

const QUESTIONS: { question: string; answer: string; page: string; slug: string }[] = [
  {
    question: "단위 테스트는 어디까지 쓰나?",
    answer:
      "순수 함수, 도메인 계산, 명세에 조건이 적힌 분기까지. 함수 호출 횟수·클래스 이름·내부 state처럼 구현을 보는 테스트는 쓰지 않는다. 증명하는 것은 “명세대로 계산하고 분기한다”까지다.",
    page: "13.1",
    slug: "unit",
  },
  {
    question: "통합 테스트의 범위는?",
    answer:
      "페이지나 기능 단위로 실제 Provider·QueryClient와 함께 렌더하고 서버 응답만 MSW로 정한다. 우리 코드는 진짜로, 소유하지 않은 경계만 가짜로. 캐시와 전역 상태는 테스트마다 새로 만든다.",
    page: "13.2",
    slug: "integration-msw",
  },
  {
    question: "AI로 커버리지 100%를 노리나?",
    answer:
      "확인한 국내 프론트엔드 기업 글 어디에도 커버리지 목표치는 없다. AI가 커버리지를 공짜로 채우면서 신호 가치는 더 떨어졌다. 커버리지는 빈 곳을 찾는 데만 쓰고 검출력은 뮤테이션으로 잰다.",
    page: "13.7",
    slug: "ai-test-verification",
  },
  {
    question: "MSW 목과 실서버의 정합성은?",
    answer:
      "OpenAPI를 단일 출처로 두고 타입과 핸들러를 생성해 명세 변경을 컴파일 에러로 만든다. 남는 “명세와 실서버의 차이”는 백엔드 CI의 명세 비교와 스테이징 스모크로 메운다. 최소한 응답 타입에라도 목을 묶는다.",
    page: "13.3",
    slug: "mock-contract",
  },
  {
    question: "E2E로 모든 시나리오를 검증하나?",
    answer:
      "아니다. 배포를 멈출 만큼 중요한 흐름과 매출 여정만 남기고, 상태 조합은 여정 하나로 묶거나 아래 계층으로 내린다. 기다림은 시간이 아니라 조건으로 쓴다.",
    page: "13.4",
    slug: "e2e",
  },
  {
    question: "E2E를 위한 서버 수정은?",
    answer:
      "서버를 크게 고치지 않는다. 지속 환경에 고정 데이터·계정을 합의해 두고, 로그인은 storageState로 건너뛰고, 메일·SMS·CAPTCHA만 최소한으로 우회한다. 테스트 전용 API는 유지비 때문에 줄이고, 외부 결제창은 여전히 손으로 본다.",
    page: "13.4",
    slug: "e2e",
  },
  {
    question: "AI 테스트가 유효한지 어떻게 아나?",
    answer:
      "테스트 diff 감시, 고치기 전 코드에서 실패하는지 확인, 바뀐 파일의 뮤테이션 점수, 대화를 보지 않은 리뷰어, 기대값 출처에 대한 사람의 확인. 사람이 승인한 테스트는 에이전트가 고칠 수 없게 잠근다.",
    page: "13.6, 13.7",
    slug: "ai-harness",
  },
];

const CASES: { company: string; title: string; href: string; lesson: string; page: string }[] = [
  {
    company: "토스페이먼츠",
    title: "달리는 기차의 바퀴 교체하기 2. Restructuring",
    href: "https://toss.tech/article/restructuring",
    lesson: "좋은 테스트의 기준을 “리팩토링해도 테스트를 바꾸지 않는다”로 정했다. 파일 경로를 mock하는 테스트를 반례로 든다.",
    page: "13.1",
  },
  {
    company: "우아한형제들",
    title: "프론트엔드 통합 테스트로 더 안전한 웹 서비스 개발하기",
    href: "https://techblog.woowahan.com/19509/",
    lesson: "통합 테스트는 서버가 아니라 받은 데이터를 처리하는 앱의 동작을 검증한다. 겹치는 고수준 테스트는 지운다.",
    page: "13.2",
  },
  {
    company: "우아한형제들",
    title: "타입 안전한 API 모킹으로 프론트엔드 생산성 높이기",
    href: "https://techblog.woowahan.com/22127/",
    lesson: "목 갱신을 빠뜨려 흰 화면이 늦게 발견되자, 목을 응답 타입에 묶고 base와 시나리오로 나눴다.",
    page: "13.3",
  },
  {
    company: "스티비 (FEConf 2024)",
    title: "쉽고 편리한 E2E 테스트 자동화를 꿈꾸며 (요즘IT 정리)",
    href: "https://yozm.wishket.com/magazine/detail/2877/",
    lesson: "테스트 대부분을 codegen으로 만들고, 테스트 전용 API는 만들지 않는다. 메일·SMS·CAPTCHA만 우회한다.",
    page: "13.4",
  },
  {
    company: "우아한형제들",
    title: "디자인 시스템에 시각적 회귀 테스트 적용하기",
    href: "https://techblog.woowahan.com/17081/",
    lesson: "커버리지 91%여도 UI 변경을 놓쳐 시각적 회귀 테스트를 도입했다. 기준 이미지 갱신은 수동 작업으로 나눴다.",
    page: "13.5",
  },
  {
    company: "엑셈",
    title: "LLM플랫폼팀의 Claude Code 테스트 자동화 (2025-12)",
    href: "https://ex-em.com/ko/blog/2beddf18253e80dcba20f23ce6af5daa",
    lesson: "“테스트가 실패하면 테스트부터 고치지 말고 원인을 분석하라”는 규칙을 하네스에 넣었다.",
    page: "13.6",
  },
];

const PAGES = [
  { slug: "unit", title: "13.1 단위 테스트와 리팩터링 내성" },
  { slug: "integration-msw", title: "13.2 통합 테스트와 MSW" },
  { slug: "mock-contract", title: "13.3 목 데이터와 실서버의 정합성" },
  { slug: "e2e", title: "13.4 E2E 테스트: 핵심 여정과 플래키" },
  { slug: "visual-regression", title: "13.5 시각적 회귀 테스트와 ARIA 스냅샷" },
  { slug: "ai-harness", title: "13.6 AI 하네스: 테스트를 에이전트의 피드백 루프로" },
  { slug: "ai-test-verification", title: "13.7 AI가 짠 테스트 검증하기" },
];

export default function FrontendTestingOverviewPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="프론트엔드 엔지니어링 · 프론트엔드 테스트"
        title="프론트엔드 테스트: 어디서 끊고, 무엇을 증명하는가"
        summary="2024~2026년 국내외 프론트엔드 팀의 테스트는 “얼마나 많이”가 아니라 “어디서 끊고 무엇을 증명하느냐”로 설계된다. 우리가 쓴 코드는 실제로 돌리고, 소유하지 않은 경계(서버, 서드파티, 브라우저 런타임)만 가짜로 둔다. AI가 테스트를 거의 공짜로 만들게 되면서 그 위에 하나가 더 생겼다. 에이전트의 결과물을 걸러 내는 하네스와, AI가 짠 테스트 자체를 검증하는 방법이다."
      />

      <Section title="왜 필요한가">
        <SubSection title="비율보다 경계가 먼저다">
          <p>
            테스트 피라미드(단위 테스트를 가장 많이), Kent C. Dodds의{" "}
            <Term description="정적 검사를 바닥에, 통합 테스트를 가장 넓게, 단위와 E2E를 그보다 적게 두는 테스트 분포 모양. “테스트가 소프트웨어가 쓰이는 방식과 닮을수록 더 믿을 수 있다”는 원칙에서 나왔다.">
              테스팅 트로피
            </Term>
            (통합 테스트를 가장 많이), 허니콤까지 &quot;어떤 비율로 쓸까&quot;를 두고 오래 논쟁했다. Martin Fowler는 이 논쟁이 결국
            &quot;단위 테스트&quot;라는 말의 정의 차이라고 정리했다. 협력 객체를 실제로 쓰느냐(sociable), 모두 가짜로 바꾸느냐
            (solitary)에 따라 같은 테스트가 단위도 되고 통합도 된다(
            <a href="https://martinfowler.com/articles/2021-test-shapes.html" className={link}>
              martinfowler.com
            </a>
            ).
          </p>
          <p>
            국내 사례가 모인 답은 이름보다 경계다. 토스페이먼츠는 리팩터링해도 깨지지 않는 테스트를, 우아한형제들은 서버가 아니라
            앱의 데이터 처리를 검증하는 통합 테스트를, 노머스와 미리디는 핵심 여정만 다루는 E2E를 택했다. 모두 &quot;우리 코드는 진짜로,
            우리가 통제하지 못하는 것만 가짜로&quot;라는 같은 원칙의 다른 모습이다.
          </p>
        </SubSection>

        <SubSection title="AI가 테스트를 공짜로 만들면서 바뀐 것">
          <p>
            AI에게 맡기면 테스트 수백 개와 커버리지 100%가 몇 분 만에 나온다. 그러자 &quot;테스트가 통과했다&quot;와 &quot;커버리지
            100%&quot;가 더 이상 신뢰의 근거가 되지 않는다. LLM이 만든 테스트가 커버리지 100%에 뮤테이션 점수 4%였다는 연구가 있고,
            에이전트는 테스트를 고치거나 특정 입력만 특수 처리해 통과시키기도 한다. 테스트는 이제 신뢰의 원천이 아니라 검증 대상이다.
          </p>
          <p>
            그래서 이 주제는 두 부분으로 나뉜다. 13.1~13.5는 계층별로 무엇을 가짜로 두고 무엇을 증명하는지 정리한다. 13.6과 13.7은
            그 테스트를 AI 에이전트의{" "}
            <Term description="AI 에이전트에서 모델을 뺀 모든 것. 규칙 문서, 도구, 검사, 실행 환경, 권한이 여기에 들어간다. 행동 전에 방향을 잡는 길잡이(guide)와 행동 뒤에 결과를 확인하는 센서(sensor)로 이뤄진다.">
              하네스
            </Term>
            로 쓰는 방법과, AI가 짠 테스트를 검증하는 방법을 다룬다.
          </p>
        </SubSection>
      </Section>

      <Section title="한눈에 보기: 계층마다 무엇이 진짜인가">
        <TestLayersDiagram />
        <p>
          Next.js App Router 프로젝트에서는 도구의 한계가 계층을 정하기도 한다. Next.js 공식 문서는 async Server Component를 Vitest가
          지원하지 않으니 E2E로 테스트하라고 안내하고, jsdom에서는 App Router의 내비게이션이 돌지 않는다(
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
              <strong>Vitest</strong>: 2024년 이후 국내 글의 예제는 Jest에서 Vitest로 옮겨 가는 중이다(한 회사 안에서도 섞여 있다).
              Vitest 4.0(2025-10)에서 실제 브라우저에서 도는 Browser Mode가 안정화되었다. Vitest는 타입 검사를 하지 않으므로 CI에{" "}
              <code>tsc</code>를 따로 둔다.
            </li>
            <li>
              <strong>Testing Library + MSW</strong>: 컴포넌트를 사용자처럼 조작하고(<code>getByRole</code>, user-event), 서버 응답은
              MSW로 네트워크에서 가로챈다. MSW 2.x는 <code>http</code>와 <code>HttpResponse</code>로 핸들러를 쓴다.
            </li>
            <li>
              <strong>Playwright</strong>: 새로 도입하는 웹 E2E는 사실상 Playwright로 모였다. 역할 기반 로케이터, 조건을 기다리는
              단언, trace viewer, ARIA 스냅샷, 그리고 Playwright MCP와 Test Agents로 AI와 연결된다.
            </li>
            <li>
              <strong>Storybook</strong>: 스토리 하나가 렌더 스모크 테스트, 인터랙션 테스트, 접근성 검사, 시각 비교를 겸한다.
              Storybook 9의 Vitest 연동이 이 흐름을 공식 도구로 만들었다.
            </li>
          </ul>
        </SubSection>

        <SubSection title="실무에서 자주 묻는 질문">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="w-44 py-2 pr-4 font-medium">질문</th>
                  <th className="py-2 pr-4 font-medium">근거에 기반한 짧은 답</th>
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
            Claude Code 공식 문서는 하네스의 핵심을 한 문장으로 말한다. &quot;에이전트에게 통과·실패로 끝나는, 직접 돌릴 수 있는 것을
            줘라.&quot; 실행할 검사가 없으면 에이전트는 작업이 끝나 보일 때 멈추고, 그러면 사람이 테스트 스위트가 된다. 프론트엔드
            하네스는 아래 사다리처럼 쌓인다. 위쪽의 빠르고 결정적인 검사는 hook과 CI로 모델 밖에서 강제하고, 아래쪽의 판단이 필요한
            검사는 만든 에이전트와 다른 검사자가 맡는다.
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
            에이전트가 끝내려 할 때 타입 검사와 테스트를 돌리고, 실패하면 그 출력을 에이전트에게 돌려보내 계속 고치게 하는 설정이다.
            사람이 승인한 테스트를 잠그는 법, 에이전트가 보지 못한 검사를 남기는 법은{" "}
            <Link href="/topics/frontend-testing/ai-harness" className={link}>
              13.6
            </Link>
            에서, AI가 짠 테스트를 뮤테이션 점수로 검증하는 법은{" "}
            <Link href="/topics/frontend-testing/ai-test-verification" className={link}>
              13.7
            </Link>
            에서 다룬다.
          </p>
        </SubSection>

        <SubSection title="국내 기업 사례">
          <p>하위 글은 아래 글들에서 반복해 나온 상황을 골라 재현한 것이다.</p>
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
          요즘IT의 한 글은 목표를 90%로 공언했다가 중요하지 않은 코드로 숫자만 채운 사례를 들며 &quot;커버리지 지표가 목표가 되어버린다면
          이미 중요한 것을 놓치고 있는 것&quot;이라고 썼다. AI가 숫자를 채우는 비용을 0에 가깝게 만들면서 이 말은 더 맞게 됐다.
          커버리지는 테스트가 아예 지나가지 않은 곳을 찾는 도구로만 쓴다.
        </Callout>
        <Callout title="목은 우리가 정한 값이다">
          MSW, <code>page.route()</code>, 테스트 더블이 돌려주는 응답은 서버의 사실이 아니라 우리의 가정이다. 가정이 틀리면 테스트는
          통과하고 사용자는 오류를 본다. 목을 쓰는 만큼 명세와 실서버로 그 가정을 확인하는 장치(
          <Link href="/topics/frontend-testing/mock-contract" className={link}>
            13.3
          </Link>
          )가 함께 있어야 한다.
        </Callout>
        <Callout title="국내 근거의 빈 곳">
          이번 조사에서 국내 기업이 뮤테이션 점수 게이트, 계약 테스트(Pact), PR별 임시 백엔드 환경을 운영한다는 공개 사례는 찾지
          못했다. 당근, 카카오, 네이버, 라인의 관련 글과 FEConf·우아콘·if(kakao) 2025의 해당 주제 발표도 확인하지 못했다. AI 테스트
          품질에 관한 연구는 모두 Java·Python 대상이라, 각 글에서 프론트엔드로 옮긴 부분은 옮긴 것이라고 밝혀 두었다.
        </Callout>
      </Section>

      <Section title="실습">
        <p>
          13.1~13.5는 계층마다 흔한 실수를 문제 → 해결 → 비교 순서로 재현한다. 13.6은 AI 에이전트의 결과물을 걸러 내는 하네스를,
          13.7은 AI가 짠 테스트의 검출력을 재는 방법을 다룬다. 이 주제에서 가장 중요한 두 글이다.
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
