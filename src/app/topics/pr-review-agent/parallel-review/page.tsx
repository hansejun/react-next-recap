import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { SourceNote } from "../_components/source-note";
import { MergeFindingsDemo } from "./_components/merge-findings-demo";

const link = "underline underline-offset-4";
const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const DIMENSIONS: { name: string; looks: string; mvp?: boolean }[] = [
  { name: "correctness", looks: "로직에 버그가 없는지", mvp: true },
  { name: "security", looks: "인증·권한, 입력 주입, 키 노출", mvp: true },
  { name: "conventions", looks: "팀 룰(16.4)을 지켰는지", mvp: true },
  { name: "performance", looks: "불필요한 연산이나 요청" },
  { name: "test coverage", looks: "바뀐 동작을 테스트가 덮는지" },
  { name: "architecture", looks: "구조적인 결정이 기존과 일관적인지" },
  { name: "cross-file consistency", looks: "한 곳을 바꾸고 같이 바꿔야 할 곳을 놓쳤는지" },
  { name: "privacy", looks: "개인정보를 어떻게 다루는지" },
  { name: "CPU/perf patterns", looks: "비효율적인 알고리즘" },
  { name: "behavioral correctness", looks: "의도한 동작과 실제 동작이 같은지" },
];

const SECURITY_SCOPES: { scope: string; reads: string; when: string; speed: string }[] = [
  { scope: "PR 단위 (이 글)", reads: "바뀐 코드(diff)", when: "PR이 열릴 때마다", speed: "빨라야 함. 커밋과 push를 막지 않게" },
  { scope: "저장소 전체 검사", reads: "저장소 전체를 OWASP Top 10 기준으로", when: "2주에서 한 달에 한 번", speed: "오래 걸려도 됨" },
];

export default function ParallelReviewPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="PR 리뷰 에이전트 아키텍처 · 16.2"
        title="관점별 서브에이전트 병렬 리뷰: 취합과 검증 단계"
        summary="한 에이전트에게 보안, 성능, 컨벤션을 모두 보라고 하면 모든 관점을 얕게 봅니다. 관점마다 서브에이전트를 하나씩 두고 동시에 실행하면 깊고 빠릅니다. 대신 결과를 그대로 합치면 같은 지적이 겹치고 등급이 부풀어 오르므로, 중복 제거와 등급 재조정, 검증 단계를 거쳐 PR 요약을 만듭니다."
      />

      <Section label="문제" title="관점을 나눠도 결과를 그대로 합치면 요약이 부풀어 오른다">
        <SubSection title="한 에이전트에 모든 관점을 맡기면 얕게 본다">
          <p>
            강의는 리뷰어 하나에게 보안도, 성능도, 테스트 커버리지도 보라고 하는 데서 출발합니다. 사람이 그렇듯 에이전트도 주의가
            나뉘어 모든 관점을 대충 봅니다. 프롬프트가 길어질수록 무엇에 집중할지 흐려집니다.
          </p>
          <p>
            속도도 문제입니다. 관점 10개를 하나씩 차례로 보면 리뷰 시간이 10배가 됩니다. 강의자는 PR 하나에 리뷰가 한 시간 걸리면 아무도
            그 리뷰를 기다리지 않는다고 했습니다.
          </p>
        </SubSection>
        <SubSection title="나눈 결과를 그대로 합치면 같은 지적이 겹친다">
          <p>
            관점마다 서브에이전트를 두면 다른 문제가 생깁니다. 결제 권한 버그 하나를 correctness와 security가 둘 다 지적합니다. 또
            에이전트는 자기 관점의 문제를 중요하게 봅니다. 그래서 conventions 에이전트는 변수 이름 하나에도 major를 매깁니다.
          </p>
          <p>
            아래 데모는 세 서브에이전트가 한 PR에서 낸 지적 7개입니다. 이것을 그대로 PR 요약에 올리면 16.1에서 critical과 major만 올리기로
            한 &quot;주의 필요&quot;가 5개가 됩니다.
          </p>
          <MergeFindingsDemo />
          <p>
            중복 제거만 켜면 A의 등급이 critical로 올라갑니다. 합칠 때 둘 중 높은 등급을 남기는데, security가 매긴 critical이 부풀린
            등급이기 때문입니다. 세 단계를 모두 켜야 결제 권한 버그(major)와 키 노출(critical) 2개만 남습니다.
          </p>
        </SubSection>
      </Section>

      <Section label="해결" title="관점마다 서브에이전트를 두고, 합친 뒤 지적마다 다시 검증한다">
        <SubSection title="1. 관점 3개로 시작한다">
          <p>
            강의는 리뷰 관점을 10개로 나눴습니다. 관점 하나가 서브에이전트 하나입니다. 처음에는 이 중 3개만 켭니다. 결제와 인증이 있는
            서비스라 security를 먼저 고르고, 버그를 보는 correctness와 팀 룰을 보는 conventions를 더했습니다.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[30rem] text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="py-2 pr-4 font-medium">관점</th>
                  <th className="py-2 pr-4 font-medium">보는 것</th>
                  <th className="py-2 font-medium">MVP</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {DIMENSIONS.map((row) => (
                  <tr key={row.name}>
                    <td className="py-2 pr-4 align-top font-mono text-xs whitespace-nowrap text-foreground">{row.name}</td>
                    <td className="py-2 pr-4 align-top">{row.looks}</td>
                    <td className="py-2 align-top text-xs">{row.mvp ? "처음부터 켬" : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            나머지 7개는 리뷰를 돌려 보며 이 저장소가 자주 깨지는 곳부터 더합니다. 성능 문제가 드물다면 performance는 미뤄도 됩니다.
            관점을 하나 더할 때마다 시간과 토큰이 늘고, 16.4에서 다룰 오탐이 나올 자리도 늘어납니다.
          </p>
        </SubSection>

        <SubSection title="2. 세 서브에이전트를 동시에 실행한다">
          <p>
            강의에서는 Claude Code의{" "}
            <Term description="JavaScript 스크립트 하나로 여러 서브에이전트를 병렬·순차로 실행하는 Claude Code 기능. 흐름은 코드가 정하고, 각 단계의 판단만 에이전트가 맡습니다.">
              Workflow
            </Term>
            로 서브에이전트를 실행했습니다. 실행 순서는 스크립트가 정하고, 각 단계의 판단만 에이전트에게 맡기는 기능입니다. 아래는 강의에서
            만든 스크립트의 구조만 옮긴 예입니다.
          </p>
          <CodeBlock title="review-code 워크플로 (구조만 옮긴 예)" lang="js">{`
// args.diff: PR의 변경분, args.rules: 리뷰 룰 파일의 내용 (스킬이 넘긴다)
// FINDINGS, VERDICT: 응답 모양을 정한 JSON 스키마 (생략)
const DIMENSIONS = ["correctness", "security", "conventions"];

// 관점마다 서브에이전트 하나. 세 개가 같은 diff를 동시에 읽는다
const reviews = await parallel( // [!code highlight]
  DIMENSIONS.map((dimension) => () =>
    agent(\`\${dimension} 관점만 본다.\\n룰: \${args.rules}\\n\${args.diff}\`, {
      label: \`review:\${dimension}\`,
      schema: FINDINGS,
    }),
  ),
);

// 3단계의 취합: 중복 제거와 등급 재조정
const merged = mergeFindings(reviews.flatMap((review) => review.findings));

// 4단계의 검증: 지적마다 다른 서브에이전트가 반박해 본다
const verdicts = await parallel(
  merged.map((finding) => () =>
    agent(\`이 지적이 틀렸다는 근거를 찾아라.\\n\${JSON.stringify(finding)}\`, { schema: VERDICT }),
  ),
);
return merged.filter((_, index) => verdicts[index].real);
`}</CodeBlock>
          <p>
            <code>parallel</code>은 함수 목록을 받아 동시에 실행하고, 결과를 같은 순서의 배열로 돌려줍니다. <code>agent</code>는
            서브에이전트 하나를 실행해 <code>schema</code> 모양의 응답을 돌려줍니다. 관점은 서로 독립이라 기다릴 필요가 없습니다.
          </p>
          <p>
            스킬을 만들 때 강의자는 관점을 나누라고만 하지 않고 이유도 함께 적었습니다. &quot;관점별 전문성과 동시 실행 속도 때문에
            나눈다&quot;는 식입니다. 의도를 알려 주면 에이전트가 더 나은 구조를 제안하는 경우가 많았다고 합니다.
          </p>
        </SubSection>

        <SubSection title="3. 같은 줄은 합치고 등급은 기준표로 다시 매긴다">
          <p>
            세 서브에이전트의 지적을 모으면 PR 요약을 만들기 전에 두 가지를 정리합니다. 아래는 데모가 쓰는 취합 함수입니다.
          </p>
          <CodeBlock title="parallel-review/_components/merge-findings.ts" lang="ts">{`
export function mergeFindings(raw: RawFinding[], steps: MergeSteps): MergedRow[] {
  // 등급 재조정: 관점별 에이전트가 매긴 등급 대신 16.1 기준표의 등급을 쓴다
  const rows: MergedRow[] = raw.map((finding) => ({
    finding,
    severity: steps.recalibrate ? finding.rubricSeverity : finding.severity, // [!code highlight]
    dropped: null,
  }));

  // 중복 제거: 같은 줄의 지적은 먼저 나온 것 하나로 합치고, 등급은 높은 쪽을 남긴다
  if (steps.dedupe) {
    const keptAt = new Map<string, MergedRow>();
    for (const row of rows) {
      const kept = keptAt.get(row.finding.location);
      if (!kept) {
        keptAt.set(row.finding.location, row);
        continue;
      }
      row.dropped = { reason: "duplicate", into: kept.finding.id };
      if (atLeast(row.severity, kept.severity)) kept.severity = row.severity;
    }
  }
  // ... 검증 단계에서 반박된 지적을 빼는 부분 생략
  return rows;
}
`}</CodeBlock>
          <p>
            <code>RawFinding</code>은 서브에이전트가 낸 지적에 <code>rubricSeverity</code>(기준표의 등급)와 <code>rejectedBecause</code>
            (검증의 반박 이유)를 더한 모양입니다. <code>MergeSteps</code>는 세 단계를 켰는지 담은 객체이고,{" "}
            <code>MergedRow</code>는 지적 하나와 취합 뒤의 등급(<code>severity</code>), 요약에서 빠진 이유(<code>dropped</code>)를
            담습니다. <code>atLeast(a, b)</code>는 <code>a</code>가 <code>b</code>와 같거나 높은 등급인지
            봅니다. 데모에서는 기준표의 등급을 미리 적어 두었습니다. 실제 리뷰어에서는 취합을 맡은 에이전트가 16.1의 룰 파일을 읽고 다시
            매깁니다.
          </p>
        </SubSection>

        <SubSection title="4. 지적마다 다른 에이전트가 반박해 본다">
          <p>
            마지막으로 남은 지적마다 서브에이전트를 하나씩 띄워 &quot;이 지적이 정말 문제인가&quot;를 반대 입장에서 확인합니다. 데모의 E는
            <code>trialEndsAt</code>이 <code>null</code>일 때를 걱정했습니다. 검증 에이전트가 주변 코드를 읽어 보니 타입이{" "}
            <code>Date</code>이고 값도 NOT NULL 열에서 읽으므로 빠졌습니다.
          </p>
          <p>
            강의의 첫 실행에서는 리뷰 서브에이전트 3개 뒤에 검증 서브에이전트 48개가 떴습니다. 모두 가장 큰 모델이었습니다. 그리고 결과가
            두 번 어긋났습니다.
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              시험용으로 만든 diff에서는 세 관점이 위반 16건을 찾았는데, 검증 단계가 16건을 모두 뺐습니다. 일부러 만든 diff라 실제 문제로
              볼 수 없다고 판단했습니다. 강의자는 실제 위반을 코드에 넣고 다시 실행했습니다.
            </li>
            <li>
              같은 변경을 로컬에서 리뷰하면 지적이 남았는데, PR에서 리뷰하면 빠졌습니다. 커밋 메시지에 &quot;의도적 위반&quot;이라고 적혀
              있었습니다. 검증 에이전트는 이 문구를 보고 검증용 코드로 판단했습니다.
            </li>
          </ul>
          <p>
            두 경우 모두 검증 에이전트가 코드가 아닌 신호에 반응했습니다. 강의자는 같은 변경에 로컬과 PR의 결과가 다른 것을 가장 나쁜
            경우로 꼽았습니다. 어느 쪽을 믿어야 할지 알 수 없기 때문입니다. 검증 단계에 무엇을 읽힐지도 리뷰 관점처럼 정해야 합니다.
          </p>
        </SubSection>

        <SubSection title="5. 보안 관점은 공식 플러그인의 기준을 빌린다">
          <p>
            보안은 범위가 넓어 룰을 처음부터 다 쓰기 어렵습니다. 강의는 Claude Code의 공식 Security guidance 플러그인을 소개했습니다.
            보안 검토에 쓸 기준이 이미 묶여 있어, security 서브에이전트가 그 기준을 읽게 연결하면 됩니다. 강의에서 직접 연결하지는
            않았습니다.
          </p>
          <p>
            강의 자료에 따르면 이 플러그인은 Claude Code 세션 안에서 세 단계로 검사합니다. 먼저 모델 없이 정규식으로 위험한 패턴을
            찾습니다. 그다음 턴이 끝날 때마다 모델이 그 턴의 변경을 백그라운드에서 검토합니다. 마지막으로 에이전트가 주변 코드를 읽고
            진짜 취약점인지 판단해 오탐을 거릅니다. 리뷰어의 4단계와 같은 구조입니다.
          </p>
          <p>PR 단위 보안 검토만으로는 부족합니다. 강의는 빈도와 깊이가 다른 두 가지를 함께 둡니다.</p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="py-2 pr-4 font-medium">구분</th>
                  <th className="py-2 pr-4 font-medium">읽는 범위</th>
                  <th className="py-2 pr-4 font-medium">언제</th>
                  <th className="py-2 font-medium">속도</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {SECURITY_SCOPES.map((row) => (
                  <tr key={row.scope}>
                    <td className="py-3 pr-4 align-top font-medium whitespace-nowrap text-foreground">{row.scope}</td>
                    <td className="py-3 pr-4 align-top">{row.reads}</td>
                    <td className="py-3 pr-4 align-top">{row.when}</td>
                    <td className="py-3 align-top">{row.speed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            PR이 통과했다고 저장소가 안전하지는 않습니다. diff 밖에 있던 취약점은 보지 않기 때문입니다. 외부 플러그인이 낸 등급도 16.1의
            네 단계로 바꿔 요약에 올립니다.
          </p>
        </SubSection>
      </Section>

      <Section label="비교" title="한 에이전트 리뷰와 관점별 병렬 리뷰">
        <OutcomeTable
          columns={["한 에이전트가 모든 관점을 봄", "관점별 서브에이전트 + 취합 + 검증"]}
          rows={[
            {
              action: "관점 하나를 보는 깊이",
              results: ["프롬프트 하나에 관점이 섞여 모두 얕게 봅니다", "서브에이전트마다 한 관점만 봅니다"],
            },
            {
              action: "관점을 늘릴 때",
              results: ["차례로 보면 시간이 관점 수만큼 늘어납니다", "동시에 실행하므로 가장 느린 관점만큼 걸립니다"],
            },
            {
              action: "PR 요약",
              results: ["한 에이전트가 쓰므로 겹침은 적습니다", "취합하지 않으면 같은 지적이 겹치고 등급이 부풀어 오릅니다"],
            },
            {
              action: "토큰",
              results: ["에이전트 하나만큼 씁니다", "강의의 첫 실행에서 서브에이전트 51개가 돌았습니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              병렬 리뷰가 한 에이전트보다 문제를 더 많이 찾는지는 강의에서 측정하지 않았습니다. 걸린 시간과 토큰도 비교하지 않았습니다.
            </li>
            <li>
              검증 단계도 틀립니다. 강의에서는 시험용 diff의 지적을 모두 빼거나, 커밋 메시지를 보고 지적을 뺐습니다. 강의 시점에 고치지
              못했습니다.
            </li>
            <li>
              검증 서브에이전트가 지적 수만큼 뜹니다. PR마다 이 비용을 내려면 검증에는 작은 모델을 쓰는 식으로 줄여야 합니다.
            </li>
          </ul>
        </Callout>
        <SourceNote>
          관점 10개, MVP 3개, 검증 서브에이전트 48개, 두 번의 어긋남은 강의 녹음에서 옮겼습니다. 워크플로 코드는 구조만 다시 썼고,
          데모의 지적 7개와 취합 함수는 이 글을 위해 만들었습니다.
        </SourceNote>
      </Section>

      <PostFooter>
        <Link href="/topics/pr-review-agent/severity-format" className={link}>
          ← 16.1 리뷰 결과의 형식 정하기
        </Link>
        <Link href="/topics/pr-review-agent/trigger-gate" className={link}>
          16.3 자동 트리거와 머지 게이트 →
        </Link>
      </PostFooter>
    </article>
  );
}
