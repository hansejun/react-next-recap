import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { SourceNote } from "../_components/source-note";
import { EmptyHookDemo } from "./_components/empty-hook-demo";
import { ObserveDemo } from "./_components/observe-demo";

const link = "underline underline-offset-4";
const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const REVIEW_ERRORS: { name: string; meaning: string; example: string }[] = [
  { name: "누락", meaning: "필요한 지적이 빠짐", example: "공통 UI가 매장 기능을 import했는데 지적하지 않음" },
  { name: "오탐", meaning: "문제가 아닌 것을 지적", example: "직접 구현이 허용된 화면을 지적함" },
  { name: "분류 오류", meaning: "지적의 종류가 틀림", example: "설계 위반을 단순 스타일 의견으로 분류함" },
  { name: "중복", meaning: "같은 내용을 반복해서 지적", example: "같은 import를 파일마다 따로 지적함" },
];

const CAUSES: { cause: string; change: string; place: string }[] = [
  { cause: "기존 구현을 찾지 못함", change: "가이드와 스킬에서 사용 예제로 연결", place: "문서" },
  { cause: "언제 써야 하는지 모호함", change: "필수 화면과 예외를 팀에서 합의", place: "기준" },
  { cause: "매번 같은 구성을 조립함", change: "공통 화면 패턴을 제공", place: "코드 구조" },
  { cause: "명확한 기준을 반복해서 위반함", change: "린트나 테스트로 검사", place: "검사" },
];

export default function EvaluationPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="AI 시대의 프론트엔드 아키텍처 · 14.3"
        title="검사와 리뷰를 평가하기: 누락과 과차단 함께 보기"
        summary="AI의 코드를 검사하려고 만든 테스트가 실제 훅을 실행하지 않았고, 편집을 막는 훅은 관계없는 CSS 수정까지 막았습니다. 검사도 틀릴 수 있으므로 코드처럼 확인해야 합니다. 사람이 미리 판단해 둔 사례에 검사를 적용해 놓친 것과 잘못 막은 것을 세고, 맞는 조건만 강제합니다."
      />

      <Section label="문제" title="검사가 통과해도 문제가 남고, 문제가 없어도 막힌다">
        <SubSection title="상황 1: 훅의 본문을 비워도 테스트가 통과한다">
          <p>
            발표자의 프로젝트에는 바코드 스캐너 입력을 받는 <code>useScanInput</code> 훅이 있었습니다. 테스트는 모두 통과했습니다.
            그런데 훅의 본문을 비워도 계속 통과했습니다. 테스트가 훅을 부르지 않고, 같은 일을 하는 리스너를 테스트 안에 다시 작성했기
            때문입니다.
          </p>
          <EmptyHookDemo />
        </SubSection>
        <SubSection title="상황 2: CSS 한 줄을 고치려다 막힌다">
          <p>
            반대 문제도 있었습니다. 14.1에서 소개한 라이브러리 스킬을 AI가 먼저 확인하도록, 파일을 편집하기 전에 실행되는 Claude Code
            훅을 두었습니다. 이 훅은 React 훅과 다릅니다. AI 도구가 정해진 시점에 실행하는 스크립트입니다. 아래는 발표에 나온
            의사코드입니다.
          </p>
          <CodeBlock title="편집 전에 실행되는 훅 (발표의 의사코드)" lang="js">{`
onBeforeEdit(() => {
  // 이번 세션에서 스킬 목록을 조회한 기록이 없으면 편집을 막는다
  if (!skillListViewed) { // [!code highlight]
    return DENY;
  }
  return ALLOW;
});
`}</CodeBlock>
          <p>
            &quot;CSS 간격만 수정해 줘&quot;라고 요청하자 편집이 막혔습니다. AI는 의존성을 설치하고 스킬 목록을 조회한 뒤, 관련 스킬이
            없다면서 처음과 같은 CSS를 다시 적용했습니다. 이번에는 통과했습니다. CSS는 그대로이고 조회 기록만 생겼습니다.
          </p>
          <p>
            발표자가 원한 것은 라이브러리를 올바르게 쓰는 것이었습니다. 하지만 훅이 확인한 것은 목록을 조회했는지였습니다. 목록을 본
            것은 올바르게 썼다는 증거가 아닙니다.
          </p>
        </SubSection>
      </Section>

      <Section label="해결" title="판단이 정해진 사례로 검사를 먼저 시험하고, 맞는 조건만 강제한다">
        <SubSection title="1. 테스트가 실제 코드를 실행하는지 확인한다">
          <p>
            테스트에서 훅을 직접 렌더하고 스캐너 입력을 보냅니다. 콜백이 불렸는지만 보지 않고 스캔한 값까지 확인합니다. 아래는 발표의
            수정 전후 코드입니다.
          </p>
          <CodeBlock title="useScanInput.test.ts (발표의 예시)" lang="ts">{`
const onScan = vi.fn();
window.addEventListener("keydown", (e) => { // [!code --]
  if (e.key === "Enter") onScan(); // [!code --]
}); // [!code --]
renderHook(() => useScanInput({ onScan })); // [!code ++]
await user.keyboard("A1{Enter}");
expect(onScan).toHaveBeenCalled(); // [!code --]
expect(onScan).toHaveBeenCalledWith("A1"); // [!code ++]
`}</CodeBlock>
          <p>
            고친 뒤에는 본문을 다시 비워 테스트가 실패하는지 확인했습니다. 구현을 일부러 망가뜨려 테스트를 시험하는 방법은{" "}
            <Link href="/topics/frontend-testing/ai-test-verification" className={link}>
              13.7
            </Link>
            의 뮤테이션 테스트와 같습니다.
          </p>
        </SubSection>

        <SubSection title="2. 차단하기 전에 판정만 기록한다">
          <p>
            편집 훅은 관련 라이브러리를 쓰는 작업에만 개입하도록 줄일 수 있습니다. 그런데 &quot;관련 작업&quot;을 고르는 조건도 틀릴 수
            있습니다. 그래서 발표자는 Observe 모드를 검토했습니다. 편집은 모두 허용하고, 새 조건이었다면 막았을 작업을{" "}
            <code>WOULD BLOCK</code>으로 기록하는 방식입니다. 발표 시점에는 아직 적용하지 않은 제안입니다.
          </p>
          <p>
            아래 데모는 이 방식을 작게 옮겼습니다. 사람의 판단을 미리 적어 둔 편집 여섯 건에 조건 세 개를 차례로 적용합니다. 막아야 할
            작업을 놓치면 누락, 정상 작업을 막으면 과차단입니다.
          </p>
          <ObserveDemo />
          <p>
            첫 번째 조건은 CSS와 버튼 글자 수정을 막고, 목록만 조회한 편집은 통과시킵니다. 파일 이름으로 고르는 두 번째 조건은 과차단을
            없앴지만, 화면 파일에서 <code>useQuery</code>를 직접 쓰는 편집을 놓칩니다. 차단부터 했다면 이 누락은 기록에 남지 않습니다.
          </p>
        </SubSection>

        <SubSection title="3. AI 리뷰는 지적의 개수로 평가하지 않는다">
          <p>
            리뷰 지침을 바꾼 뒤 지적이 줄었다고 좋아진 것은 아닙니다. 불필요한 지적이 줄었을 수도 있고, 중요한 문제를 놓쳤을 수도
            있습니다. 발표자는 과거 PR에서 사람이 판단한 코멘트와 AI의 리뷰를 비교하고, 다른 점을 네 가지로 나눴습니다.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="py-2 pr-4 font-medium">분류</th>
                  <th className="py-2 pr-4 font-medium">뜻</th>
                  <th className="py-2 font-medium">예</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {REVIEW_ERRORS.map((row) => (
                  <tr key={row.name}>
                    <td className="py-3 pr-4 font-medium whitespace-nowrap text-foreground">{row.name}</td>
                    <td className="py-3 pr-4">{row.meaning}</td>
                    <td className="py-3 text-neutral-600 dark:text-neutral-400">{row.example}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            이 PR은 다음에 지침을 바꿀 때 다시 씁니다. 같은 모델에 같은 코드와 요구사항을 주고 지침만 바꿔 비교합니다. AI의 결과는
            실행할 때마다 달라질 수 있으므로 여러 번 실행합니다. 지침을 고칠 때 보지 않은 PR로도 확인합니다. 고칠 때 본 사례에만
            맞춘 지침일 수 있기 때문입니다. 발표자는 이 반복 비교를 앞으로의 계획으로 소개했습니다.
          </p>
        </SubSection>

        <SubSection title="4. 원인에 따라 고칠 곳을 고른다">
          <p>
            14.2에서 AI가 화면 제목을 직접 구현한 이유는 발표자도 확인하지 못했다고 합니다. 원인이 다르면 고칠 곳도 다릅니다. 검사를
            추가하는 것은 네 가지 중 하나입니다.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="py-2 pr-4 font-medium">원인</th>
                  <th className="py-2 pr-4 font-medium">고치는 방법</th>
                  <th className="py-2 font-medium">고칠 곳</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {CAUSES.map((row) => (
                  <tr key={row.cause}>
                    <td className="py-3 pr-4 font-medium text-foreground">{row.cause}</td>
                    <td className="py-3 pr-4">{row.change}</td>
                    <td className="py-3 whitespace-nowrap">{row.place}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            검사를 추가한다면 적어도 세 경우를 확인합니다. 공통 제목이 필수인 화면에서 직접 구현하면 실패해야 합니다. 공통 제목을 쓴
            화면은 통과해야 합니다. 직접 구현을 허용한 화면도 통과해야 합니다.
          </p>
        </SubSection>

        <SubSection title="5. 문제의 범위에 맞는 곳에 남긴다">
          <p>
            한 기능에서만 생긴 문제는 그 기능의 테스트로 남깁니다. 발표자는 QA에서 탭을 전환하면 스크롤 위치가 달라지는 문제를 찾고,
            그 조작 순서를 해당 기능의 테스트에 넣었습니다. 여러 서비스에 생길 수 있는 문제는 공통 CI로 올립니다. 린터를 옮기다가
            하위 경로가 검사에서 빠진 것을 찾고, 이를 확인하는 검사를 공통 CI에 추가했습니다.
          </p>
          <p>
            이 개선 작업에도 AI를 쓸 계획입니다. AI가 PR, CI, QA의 문제를 모아 재현하고 변경안과 비교 결과를 준비합니다. 공통 기준으로
            남길지, 비용과 위험을 받아들일지는 팀이 판단합니다.
          </p>
        </SubSection>
      </Section>

      <Section label="비교" title="바로 강제할 때와 먼저 관찰할 때 알 수 있는 것이 다르다">
        <OutcomeTable
          actionLabel="새 조건에 생긴 일"
          columns={["만들자마자 차단", "기록하고 평가한 뒤 차단"]}
          rows={[
            {
              action: "정상 작업을 막음",
              results: ["작업이 멈추고, AI가 조건을 맞추려고 다른 일을 합니다", "작업은 계속되고 과차단으로 기록됩니다"],
            },
            {
              action: "막아야 할 작업을 놓침",
              results: ["통과했으므로 아무 기록이 없습니다", "사람의 판단과 비교할 때 누락으로 드러납니다"],
            },
            {
              action: "평가하는 동안의 위험",
              results: ["맞는 조건이라면 위반을 바로 막습니다", "위반도 그대로 통과합니다. 리뷰와 CI가 대신 확인해야 합니다"],
            },
          ]}
        />
        <p>
          import 경로처럼 예외가 없는 조건은 바로 린트로 강제해도 됩니다. 관련 작업인지 추측해야 하는 조건은 먼저 기록합니다. 강제한
          뒤에도 오탐이나 비용이 늘면 범위를 다시 줄입니다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>Observe 모드, 공통 제목 검사, 환경 개선 자동화는 발표 시점에 적용하지 않은 제안입니다. 실제 효과는 알 수 없습니다.</li>
            <li>과거 PR 비교는 실제로 했지만, 표본 수와 결과 수치는 공개하지 않았습니다.</li>
            <li>
              사람의 판단을 기준으로 삼으므로, 사람이 놓친 문제는 누락으로 세지 못합니다. 데모의 세 번째 조건도 여섯 건에만 맞습니다.
            </li>
          </ul>
        </Callout>
        <SourceNote>
          두 상황은 발표자가 겪은 사례이고 코드는 단순하게 바꾼 것입니다. 편집 여섯 건과 조건 세 개는 데모를 위해 만들었습니다.
        </SourceNote>
      </Section>

      <PostFooter>
        <Link href="/topics/ai-architecture/guardrails" className={link}>
          ← 14.2 설계 기준을 검사로 지키기
        </Link>
        <Link href="/topics/ai-architecture" className={link}>
          AI 시대의 프론트엔드 아키텍처 개요 →
        </Link>
      </PostFooter>
    </article>
  );
}
