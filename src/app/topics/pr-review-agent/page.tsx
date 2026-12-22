import Link from "next/link";
import { Callout, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { ReviewPipelineDiagram } from "./_components/review-pipeline-diagram";
import { SourceNote } from "./_components/source-note";

const link = "underline underline-offset-4";
const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const PRODUCTS: { name: string; reads: string; feature: string; price: string }[] = [
  { name: "Greptile", reads: "저장소 전체를 인덱싱해 파일 사이의 맥락까지 봄", feature: "self-host, 팀 룰 설정", price: "사용자당 월 약 30달러" },
  { name: "CodeRabbit", reads: "PR diff를 중심으로 봄", feature: "변경 요약(walkthrough), 정적 분석(SAST), 무료 플랜", price: "무료부터, 유료는 사용자당 월 약 24달러" },
  { name: "직접 만든 리뷰어", reads: "PR diff + 팀의 룰 파일", feature: "관점·심각도·게이트를 팀이 정함", price: "토큰 비용과 유지보수 시간" },
];

const REASONS: { reason: string; detail: string }[] = [
  { reason: "코드가 외부 서비스로 나가지 않음", detail: "강의에서 가장 먼저 꼽은 이유입니다. 상용 리뷰 도구를 쓰면 코드가 그 회사의 시스템으로 전송됩니다." },
  { reason: "빌드에 쓰던 룰을 리뷰가 그대로 읽음", detail: "CLAUDE.md와 스킬을 리뷰 기준으로 다시 씁니다. 룰을 두 곳에서 관리하지 않습니다." },
  { reason: "정책을 팀이 정함", detail: "어떤 관점을 볼지, 어떤 등급에서 사람을 부를지, 언제 자동으로 머지할지 정합니다." },
  { reason: "사용자 수가 아니라 토큰으로 비용을 냄", detail: "PR 수가 적은 팀은 사용자당 요금보다 쌀 수 있습니다. 반대로 PR이 많으면 더 비쌀 수 있습니다." },
];

const TERMS: { term: string; meaning: string; page: string }[] = [
  { term: "심각도", meaning: "지적 하나에 매기는 등급. critical, major, minor, nit 네 단계", page: "16.1" },
  { term: "인라인 코멘트", meaning: "문제가 있는 줄에 다는 코멘트. 에이전트가 읽고 바로 고칠 수 있게 형식을 고정함", page: "16.1" },
  { term: "PR 요약", meaning: "PR 하나에 하나만 남기는 코멘트. 판정과 등급별 개수를 적고, 사람과 게이트가 읽음", page: "16.1" },
  { term: "관점", meaning: "서브에이전트 하나가 맡는 리뷰 범위. 강의는 10개를 제시하고 MVP는 3개로 시작함", page: "16.2" },
  { term: "검증 단계", meaning: "취합한 지적마다 다른 에이전트가 진짜 문제인지 반박해 보는 단계", page: "16.2" },
  { term: "게이트", meaning: "PR 요약의 가장 높은 심각도를 읽고 사람 리뷰·자동 승인·자동 머지로 나누는 규칙", page: "16.3" },
  { term: "오탐", meaning: "문제가 아닌 코드를 문제로 지적하는 것. 영어로 False Positive", page: "16.4" },
];

const PAGES = [
  { slug: "severity-format", title: "16.1 리뷰 결과의 형식 정하기: 심각도 4단계와 인라인·요약 코멘트" },
  { slug: "parallel-review", title: "16.2 관점별 서브에이전트 병렬 리뷰: 취합과 검증 단계" },
  { slug: "trigger-gate", title: "16.3 자동 트리거와 머지 게이트: pre-commit, GitHub Actions, auto-merge" },
  { slug: "false-positive", title: "16.4 오탐 줄이기: 의도한 설계를 룰 한 줄로 알려 주기" },
];

export default function PrReviewAgentOverviewPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="프론트엔드 엔지니어링 · PR 리뷰 에이전트 아키텍처"
        title="PR 리뷰 에이전트 아키텍처: 리뷰 결과로 머지까지 정하기"
        summary="PR이 열리면 에이전트가 코드를 읽고 문제 줄에 코멘트를 답니다. 지적마다 심각도를 매기고, 가장 높은 심각도에 따라 사람을 부를지 자동으로 승인할지 정합니다. 강의에서 만든 리뷰 에이전트의 구조를 단계별로 나누고, 각 단계의 판단을 데모로 정리했습니다."
      />

      <Section title="왜 필요한가">
        <SubSection title="리뷰가 코멘트로 끝나면 사람의 대기 시간은 그대로다">
          <p>
            AI가 코드를 쓰면 PR이 빨리 쌓입니다. 그런데 모든 PR을 사람이 읽어야 머지할 수 있다면, 리뷰가 그대로 병목이 됩니다. AI
            리뷰어가 코멘트를 달아도 마찬가지입니다. 사람은 여전히 PR을 하나씩 열어 코멘트를 읽고 머지할지 정해야 합니다.
          </p>
          <p>
            강의가 만든 리뷰어는 한 단계 더 나갑니다. 지적마다 등급을 매기고, 그 등급으로 PR을 나눕니다. 위험한 PR만 사람에게 보내고,
            오타 수정처럼 위험이 낮은 PR은 자동으로 승인하거나 머지합니다. 강의자는 회사에서 자동 승인을 도입한 뒤 리뷰 대기가 크게
            줄었다고 했습니다. 다만 수치는 밝히지 않았습니다.
          </p>
        </SubSection>

        <SubSection title="상용 도구를 쓸지, 직접 만들지">
          <p>
            PR 리뷰 도구는 이미 시장에 있습니다. 강의에서는 가장 많이 쓰는 두 도구를 비교했습니다. 가격은 강의 시점의 대략적인
            값입니다.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="py-2 pr-4 font-medium">구분</th>
                  <th className="py-2 pr-4 font-medium">무엇을 읽나</th>
                  <th className="py-2 pr-4 font-medium">특징</th>
                  <th className="py-2 font-medium">비용</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {PRODUCTS.map((row) => (
                  <tr key={row.name}>
                    <td className="py-3 pr-4 align-top font-medium whitespace-nowrap text-foreground">{row.name}</td>
                    <td className="py-3 pr-4 align-top">{row.reads}</td>
                    <td className="py-3 pr-4 align-top">{row.feature}</td>
                    <td className="py-3 align-top text-neutral-600 dark:text-neutral-400">{row.price}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            두 도구는 정확도를 내세우지만, 그 수치는 각 회사가 직접 만든 벤치마크에서 나왔습니다. 그래서 강의는 정확도 대신 확인할 수
            있는 사실로 비교했습니다. self-host가 되는지, diff만 보는지 저장소 전체를 보는지, 요금을 어떻게 매기는지입니다.
          </p>
          <p>직접 만들면 아래 네 가지를 얻습니다. 대신 토큰 비용을 내고, 리뷰어를 팀이 계속 고쳐야 합니다.</p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[32rem] text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="py-2 pr-4 font-medium">얻는 것</th>
                  <th className="py-2 font-medium">내용</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {REASONS.map((row) => (
                  <tr key={row.reason}>
                    <td className="py-3 pr-4 align-top font-medium text-foreground">{row.reason}</td>
                    <td className="py-3 align-top">{row.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            강의는 상용 도구를 쓰지 말라고 하지 않습니다. 코드가 밖으로 나가도 괜찮은 작은 팀이라면 CodeRabbit의 무료 플랜으로
            시작하는 편이 빠릅니다. 설정은 몇 분이면 끝납니다. 써 보다가 팀의 룰이나 정책을 넣어야 할 때 직접 만들어도 됩니다.
          </p>
        </SubSection>
      </Section>

      <Section title="전체 구조">
        <p>
          강의의 리뷰어는 <code>/review-code</code>라는 Claude Code 스킬 하나입니다. 별도 서비스가 아니라, 서비스를 만들 때 쓰던
          에이전트와 룰 파일에 붙은 기능입니다. 아래는 PR 하나가 이 스킬을 지나가는 순서입니다.
        </p>
        <ReviewPipelineDiagram />
        <p>
          단계마다 맡는 일이 다릅니다. 리뷰 단계가 문제를 찾고 등급을 매기면, 게이트는 그 등급만 보고 분기합니다. 판단은 리뷰에서
          끝나고, 게이트는 <code>if</code> 문 몇 줄입니다.
        </p>
      </Section>

      <Section title="핵심 개념">
        <p>글마다 아래 용어를 같은 뜻으로 씁니다.</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">용어</th>
                <th className="py-2 pr-4 font-medium">뜻</th>
                <th className="py-2 font-medium">글</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {TERMS.map((row) => (
                <tr key={row.term}>
                  <td className="py-3 pr-4 align-top font-medium whitespace-nowrap text-foreground">{row.term}</td>
                  <td className="py-3 pr-4 align-top">{row.meaning}</td>
                  <td className="py-3 align-top font-mono text-xs">{row.page}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          강의는 이 구조를 처음부터 다 만들지 않습니다. 관점은 3개, 룰은 CLAUDE.md의 몇 줄로 시작합니다. 자동 머지는 꺼 둡니다. 그리고
          리뷰어가 틀린 곳이 보일 때마다 하나씩 늘립니다. 예를 들어 오탐이 나오면 룰을 한 줄 더합니다. 이 순서가 강의 전체에서
          반복됩니다.
        </p>
      </Section>

      <Section title="주의할 점">
        <Callout title="자동 머지는 오탐을 줄인 뒤에 켠다">
          강의자의 회사도 자동 승인까지만 쓰고 자동 머지는 아직 켜지 않았습니다. 멀쩡한 코드를 문제로 잡으면 PR이 막히고, 문제를
          놓치면 그대로 머지됩니다. 켜기 전에 되돌리는 방법부터 확인합니다. 머지를 revert하고 배포를 롤백하는 절차가 쉬워야
          합니다(
          <Link href="/topics/pr-review-agent/trigger-gate" className={link}>
            16.3
          </Link>
          ).
        </Callout>
        <Callout title="PR 리뷰는 바뀐 코드만 본다">
          PR 단위 리뷰는 diff만 읽습니다. 그래서 PR이 통과했다고 저장소 전체가 안전하지는 않습니다. 원래 있던 취약점은 보지 않기
          때문입니다. 강의는 저장소 전체를{" "}
          <Term description="웹 애플리케이션에서 가장 흔한 보안 위험 10가지를 OWASP 재단이 정리한 목록.">
            OWASP Top 10
          </Term>{" "}
          기준으로 훑는 정기 검사를 따로 둡니다. 이 검사는 다음 챕터에서 다룹니다.
        </Callout>
        <Callout title="토큰 비용이 PR 수만큼 늘어난다">
          강의의 첫 실행에서는 리뷰 서브에이전트 3개와 검증 서브에이전트 48개가 돌았습니다. 모두 가장 큰 모델이었습니다. 매일 모든
          PR에서 도는 리뷰어는 작은 모델로 돌리고, 중요한 관점에만 큰 모델을 쓰는 식으로 비용을 맞춰야 합니다. 강의에서 비용을 측정한
          수치는 없습니다.
        </Callout>
        <Callout title="13.6, 14.3과 겹치는 부분">
          <Link href="/topics/frontend-testing/ai-harness" className={link}>
            13.6
          </Link>
          은 에이전트가 쓴 코드를 테스트와 CI로 거르는 방법을,{" "}
          <Link href="/topics/ai-architecture/evaluation" className={link}>
            14.3
          </Link>
          은 AI 리뷰의 누락과 오탐을 과거 사례로 평가하는 방법을 다룹니다. 이 주제는 리뷰어 자체를 만드는 쪽입니다. 리뷰 결과의
          형식을 정하고, 그 결과로 머지까지 자동으로 정합니다.
        </Callout>
      </Section>

      <Section title="실습">
        <ol className="space-y-2">
          {PAGES.map((page) => (
            <li key={page.slug}>
              <Link href={`/topics/pr-review-agent/${page.slug}`} className={link}>
                {page.title}
              </Link>
            </li>
          ))}
        </ol>
        <SourceNote>데모는 강의 내용을 바탕으로 새로 만들었고, 실제 모델을 호출하지 않습니다.</SourceNote>
      </Section>
    </article>
  );
}
