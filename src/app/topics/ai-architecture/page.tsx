import Link from "next/link";
import { Callout, CodeBlock, PostHeader, Section, SubSection } from "@/components/post";
import { EnvironmentLoopDiagram } from "./_components/environment-loop-diagram";

const link = "underline underline-offset-4";
const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const REPEATED: { said: string; place: string; page: string }[] = [
  { said: "“Button 직접 만들지 말고 기존 공통 Button 써 줘.”", place: "공통 컴포넌트와 사용 예제", page: "14.1" },
  { said: "“이거 features/stores/ 하위로 옮겨 줘.”", place: "기능별 폴더와 그 폴더의 README.md", page: "14.1" },
  { said: "“fetch 함수 직접 호출 말고 Query Hook을 호출해 줘.”", place: "생성된 API 코드와 요청 정책을 담은 훅", page: "14.1" },
  { said: "“저장 두 번 누르면 요청이 두 번 나가는데, 한 번만 나가게 해 줘.”", place: "처음 한 번은 사람이 정하고, 그 뒤에는 테스트", page: "14.2" },
];

const PLACES: { place: string; holds: string; example: string; page: string }[] = [
  { place: "AGENTS.md", holds: "공통 규칙과 참고할 문서의 위치", example: "공통 UI를 고치면 primitives/README.md를 읽는다", page: "14.1" },
  { place: "폴더의 README.md", holds: "코드만 읽어서는 알 수 없는 이유와 선택 기준", example: "비슷한 화면이 두 번째로 필요할 때 공통화를 검토한다", page: "14.1" },
  { place: "코드 생성기", holds: "명세에서 정해진 규칙대로 만들 수 있는 코드", example: "OpenAPI 명세로 타입과 Query Hook을 만든다", page: "14.1" },
  { place: "린트와 테스트", holds: "맞고 틀림을 코드로 판정할 수 있는 기준", example: "생성된 훅을 화면에서 직접 import하면 실패한다", page: "14.2" },
  { place: "AI·사람의 리뷰", holds: "요구사항을 함께 봐야 판단할 수 있는 기준", example: "공통 제목으로 이 요구사항을 충족할 수 있는가", page: "14.2" },
  { place: "평가 사례", holds: "검사와 리뷰가 맞게 동작하는지 비교할 기준", example: "과거 PR에서 사람이 필요하다고 본 지적", page: "14.3" },
];

const PAGES = [
  { slug: "discoverable", title: "14.1 AI가 설계 기준을 찾게 하기: 문서, 생성 코드, 정책 훅" },
  { slug: "guardrails", title: "14.2 설계 기준을 검사로 지키기: 린트 메시지, 테스트, 필수 CI" },
  { slug: "evaluation", title: "14.3 검사와 리뷰를 평가하기: 누락과 과차단 함께 보기" },
];

export default function AiArchitectureOverviewPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="프론트엔드 엔지니어링 · AI 시대의 프론트엔드 아키텍처"
        title="AI 시대의 프론트엔드 아키텍처: 반복해서 설명하던 기준을 개발 환경에 남기기"
        summary="AI에게 화면 하나를 맡기면 어떤 버튼을 쓸지, 파일을 어디에 둘지, API를 어떻게 부를지 매번 다시 설명해야 합니다. 올리브영의 한 프론트엔드 개발자는 이 설명을 문서와 코드에 옮기고, 지켜졌는지는 린트와 테스트로 확인하고, 그 검사도 다시 평가했습니다. 발표에서 소개한 세 단계를 직접 돌려 볼 수 있는 예제로 정리했습니다."
      />

      <Section title="왜 필요한가">
        <SubSection title="화면 하나에 같은 설명이 따라붙는다">
          <p>
            발표의 출발점은 요청 한 줄입니다. &quot;매장명으로 검색하고 영업시간을 수정할 수 있는 화면을 만들어 줘.&quot; AI는
            화면을 만들지만, 사람은 결과를 보고 설명을 덧붙입니다. 오른쪽 칸은 그 설명을 옮길 수 있는 곳입니다.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="py-2 pr-4 font-medium">AI에게 반복해서 하던 말</th>
                  <th className="py-2 pr-4 font-medium">대신 남겨 둘 곳</th>
                  <th className="py-2 font-medium">글</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {REPEATED.map((row) => (
                  <tr key={row.said}>
                    <td className="py-3 pr-4 align-top font-medium text-foreground">{row.said}</td>
                    <td className="py-3 pr-4 align-top">{row.place}</td>
                    <td className="py-3 align-top font-mono text-xs">{row.page}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            앞의 세 줄은 팀이 이미 정한 구현 방식입니다. 프로젝트를 오래 개발한 사람만 알고 있어서 매번 말로 전달했습니다. 마지막
            줄은 성격이 다릅니다. 저장 버튼이 어떻게 동작할지는 기능을 만들 때 사람이 정해야 합니다. 발표자가 줄이려던 시간은 앞의
            세 줄이고, 남는 시간은 마지막 줄 같은 결정에 쓰려고 했습니다.
          </p>
        </SubSection>

        <SubSection title="폴더 구조만으로는 설계 의도를 알 수 없다">
          <p>아래는 발표에서 예로 든 폴더 구조입니다. 역할별로 네 층으로 나뉘어 있습니다.</p>
          <CodeBlock title="src/ (발표의 예시 구조)" lang="text">{`
features/     업무 기능 (stores/, orders/)
archetypes/   여러 화면이 함께 쓰는 화면 패턴
primitives/   Button 같은 공통 UI
tokens/       색과 간격 같은 디자인 토큰
`}</CodeBlock>
          <p>
            AI도 이 구조는 읽을 수 있습니다. 그러나 왜 이렇게 나눴는지, 언제 <code>archetypes</code>로 옮기는지, 비슷한 구현이 둘
            있을 때 어느 쪽을 따라야 하는지는 코드에 없습니다. 새로 합류한 개발자나 다른 직군이 코드를 볼 때도 같은 자리에서
            막힙니다.
          </p>
        </SubSection>
      </Section>

      <Section title="개발 과정에 더한 세 가지 연결">
        <p>
          발표자는 개발 과정을 그림으로 그리고 세 곳을 바꿨습니다. 14.1은 AI가 시작할 때 읽는 것을, 14.2는 작성한 코드가 틀렸을 때
          돌아오는 것을, 14.3은 같은 문제가 반복될 때 바꾸는 것을 다룹니다.
        </p>
        <EnvironmentLoopDiagram />
      </Section>

      <Section title="핵심 개념: 기준마다 남기는 곳이 다르다">
        <p>
          모든 기준을 문서 하나에 쓰지 않습니다. 코드로 판정할 수 있으면 검사로, 판단이 필요하면 문서와 리뷰로 보냅니다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[38rem] text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">남기는 곳</th>
                <th className="py-2 pr-4 font-medium">담는 것</th>
                <th className="py-2 pr-4 font-medium">예</th>
                <th className="py-2 font-medium">글</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {PLACES.map((row) => (
                <tr key={row.place}>
                  <td className="py-3 pr-4 align-top font-medium whitespace-nowrap text-foreground">{row.place}</td>
                  <td className="py-3 pr-4 align-top">{row.holds}</td>
                  <td className="py-3 pr-4 align-top text-neutral-600 dark:text-neutral-400">{row.example}</td>
                  <td className="py-3 align-top font-mono text-xs">{row.page}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="주의할 점">
        <Callout title="검사가 많다고 개발 환경이 좋아지지는 않는다">
          발표자가 만든 편집 차단 훅은 CSS 간격 한 줄을 고치는 작업까지 막았습니다. 반대로 항상 통과하던 테스트는 실제 코드를
          실행하지 않고 있었습니다. 그래서 검사를 추가하는 일과 검사가 맞는지 확인하는 일을 함께 다룹니다(
          <Link href="/topics/ai-architecture/evaluation" className={link}>
            14.3
          </Link>
          ).
        </Callout>
        <Callout title="효과를 측정한 발표는 아니다">
          발표에는 도입 전후의 수치가 없습니다. 정리 슬라이드에도 &quot;실제 전후 비교 실험 아님&quot;이라고 적혀 있습니다. 코드와 경로는
          대부분 설명용으로 다시 만든 것이고, 14.3의 개선안 일부는 아직 적용하지 않은 제안입니다. 각 글에서 이 구분을 밝힙니다.
        </Callout>
        <Callout title="13.6의 하네스와 겹치는 부분">
          <Link href="/topics/frontend-testing/ai-harness" className={link}>
            13.6
          </Link>
          은 에이전트가 테스트를 고치거나 건너뛰는 것을 막는 방법에 집중합니다. 이 주제는 그 앞뒤를 봅니다. AI가 기준을 찾는 과정과,
          만들어 둔 검사를 고치는 과정입니다.
        </Callout>
      </Section>

      <Section title="실습">
        <ol className="space-y-2">
          {PAGES.map((page) => (
            <li key={page.slug}>
              <Link href={`/topics/ai-architecture/${page.slug}`} className={link}>
                {page.title}
              </Link>
            </li>
          ))}
        </ol>
        <Callout title="출처">
          올리브영 프론트엔드 개발자 김효진의 발표 「설명하지 않아도 알아요: AI 시대의 프론트엔드 아키텍처, 만들어두는 게 아니라
          지켜지게 만들기」(define: OMNI)입니다. 발표 녹음과 화면을 보고 정리했으며, 시작 부분 일부는 확인하지 못했습니다. 데모는 발표
          내용을 바탕으로 새로 만들었습니다.
        </Callout>
      </Section>
    </article>
  );
}
