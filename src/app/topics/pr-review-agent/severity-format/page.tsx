import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { SourceNote } from "../_components/source-note";
import { SeverityDriftDemo } from "./_components/severity-drift-demo";

const link = "underline underline-offset-4";
const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const LEVELS: { level: string; meaning: string; example: string; gate: string }[] = [
  { level: "critical", meaning: "보안 결함, 데이터 손실, 프로덕션 장애", example: "RLS 정책 누락, webhook 서명 검증 없음", gate: "머지 차단" },
  { level: "major", meaning: "명백한 버그, 잘못된 로직, 심각한 성능 문제", example: "결제 멱등성 누락, 리다이렉트만 보고 권한 부여", gate: "사람 리뷰 필수" },
  { level: "minor", meaning: "동작은 하지만 고치면 좋은 것", example: "가독성, 작은 리팩터링, 빈 배열 같은 경계 조건", gate: "막지 않음 (자동 승인)" },
  { level: "nit", meaning: "취향, 스타일, 이름", example: "\"이렇게 이름 지으면 더 읽기 쉽습니다\"", gate: "가장 약함 (자동 머지)" },
];

export default function SeverityFormatPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="PR 리뷰 에이전트 아키텍처 · 16.1"
        title="리뷰 결과의 형식 정하기: 심각도 4단계와 인라인·요약 코멘트"
        summary="리뷰어가 같은 문제에 어떤 날은 major, 어떤 날은 minor를 매기면, 등급을 읽는 게이트도 같이 흔들립니다. 리뷰어를 만들기 전에 등급마다 이 서비스의 예시를 적고, 코멘트의 형식을 고정합니다. 같은 PR을 세 번 리뷰해 등급이 바뀌는지 확인합니다."
      />

      <Section label="문제" title="코드는 그대로인데 리뷰할 때마다 등급이 바뀐다">
        <p>
          리뷰어가 매긴 등급은 16.3의 게이트가 그대로 읽습니다. 게이트는 major 이상이면 사람을 부르고, minor 이하면 자동으로
          승인합니다. 그래서 같은 문제가 한 번은 major, 한 번은 minor를 받으면 같은 PR이 한 번은 막히고 한 번은 승인됩니다.
        </p>
        <p>
          아래 데모의 지적은 강의에서 major의 예로 들었습니다. 결제 서비스가 결제를 마친 뒤 사용자를 완료 페이지로 보내는데, 이
          페이지에 도착했다는 사실만으로 구독 권한을 줍니다. 주소를 직접 입력하면 결제 없이 권한을 얻습니다.
        </p>
        <SeverityDriftDemo />
        <p>
          등급 이름과 한 줄 설명만 주면 경계가 모호합니다. &quot;명백한 버그&quot;와 &quot;개선 권고&quot; 사이에서 리뷰어가 실행마다
          다른 쪽을 고를 수 있습니다. 강의는 이것을 리뷰어 인프라의 문제로 봤습니다. 모델이 틀렸다기보다 기준을 주지 않았다는
          뜻입니다.
        </p>
        <p>
          형식도 같은 문제를 만듭니다. 코멘트가 실행마다 다른 모양으로 나오면 에이전트는 어디를 고칠지 찾지 못합니다. 요약에 사소한
          지적까지 올라오면 사람은 요약을 읽지 않기 시작합니다.
        </p>
      </Section>

      <Section label="해결" title="등급마다 예시를 적고, 코멘트를 두 층으로 고정한다">
        <SubSection title="1. 등급마다 이 서비스의 예시를 적는다">
          <p>
            심각도는 네 단계입니다. 각 등급에는 뜻만 적지 않고, 이 서비스에서 실제로 그 등급을 받을 코드를 적습니다. 강의는 이 표를
            &quot;취향이 아니라 계약&quot;이라고 불렀습니다.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="py-2 pr-4 font-medium">등급</th>
                  <th className="py-2 pr-4 font-medium">무엇인가</th>
                  <th className="py-2 pr-4 font-medium">이 서비스의 예</th>
                  <th className="py-2 font-medium">게이트</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {LEVELS.map((row) => (
                  <tr key={row.level}>
                    <td className="py-3 pr-4 align-top font-mono text-xs font-semibold text-foreground">{row.level}</td>
                    <td className="py-3 pr-4 align-top">{row.meaning}</td>
                    <td className="py-3 pr-4 align-top text-neutral-600 dark:text-neutral-400">{row.example}</td>
                    <td className="py-3 align-top whitespace-nowrap">{row.gate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            이 표를 리뷰어가 읽는 룰 파일에 넣습니다. 데모에서 결과를 고정한 것은 major 줄의 두 번째 예시입니다. 새로 등급이 흔들리는
            지적이 나오면 그 코드를 예시로 한 줄 더합니다.
          </p>
          <CodeBlock title="리뷰 룰 파일의 등급 기준 (예시)" lang="md" highlightLines={[6]}>{`
## 심각도
- critical: 보안 결함, 데이터 손실, 프로덕션 장애
  - 예: 테이블에 RLS 정책이 없음, webhook 서명을 검증하지 않음
- major: 명백한 버그, 잘못된 로직
  - 예: 같은 결제 이벤트를 두 번 처리할 수 있음
  - 예: 결제 완료 페이지 도착만 보고 구독 권한을 줌
- minor: 동작하지만 고치면 좋음 (가독성, 경계 조건)
- nit: 취향, 스타일, 이름
`}</CodeBlock>
        </SubSection>

        <SubSection title="2. 인라인 코멘트는 에이전트가 고칠 수 있게 네 줄로 쓴다">
          <p>
            첫째 층은 문제가 있는 줄에 다는 인라인 코멘트입니다. 강의는 이 코멘트를 사람보다 에이전트를 위한 것으로 봤습니다. 코드를
            고치는 쪽이 에이전트이기 때문입니다. 형식은 네 줄로 고정합니다.
          </p>
          <CodeBlock title="인라인 코멘트 (강의의 예)" lang="text">{`
[major] 결제 완료 페이지 도착만 보고 권한 부여
TL;DR: 리다이렉트는 주소만 알면 위조할 수 있음. 권한은 webhook이 DB에 기록한 값으로 판단해야 함
✓ Good: 무료 체험 분기 로직은 깔끔함
→ Fix:
  await supabase.from("subscriptions").upsert({ user_id, status: "active" })
`}</CodeBlock>
          <ul className="list-disc space-y-1 pl-5">
            <li>첫 줄의 등급과 제목만 읽어도 무엇이 문제인지 압니다.</li>
            <li>
              <code>✓ Good</code> 줄은 빼지 않습니다. 지적만 이어지면 사람은 &quot;또 잔소리&quot;로 넘깁니다. 잘한 점 한 줄이 지적을
              받아들이게 합니다.
            </li>
            <li>
              <code>→ Fix</code>는 말 대신 코드로 씁니다. 에이전트가 그대로 붙여 넣어 고칠 수 있어야 합니다.
            </li>
          </ul>
        </SubSection>

        <SubSection title="3. PR 요약은 사람과 게이트가 읽는다">
          <p>
            둘째 층은 PR 하나에 하나만 남기는 요약입니다. 사람이 PR을 열었을 때 먼저 읽고, 16.3의 게이트도 이 요약을 읽습니다. 그래서
            첫 두 줄을 판정과 등급별 개수로 고정합니다.
          </p>
          <CodeBlock title="PR 요약 (강의의 예)" lang="text">{`
판정: Changes Requested
심각도 집계: critical 0 · major 2 · minor 3 · nit 1
walkthrough: Polar webhook과 구독 확인 추가. 권한 부여 위치와 멱등성에 문제
잘된 점: 무료 체험 만료 화면, 타입 정의
주의 필요 (critical·major만): [major] 권한 부여 위치 · [major] webhook 멱등성 누락
다음 액션: 권한 부여를 webhook으로 옮기고 이벤트 ID로 중복 처리를 막은 뒤 다시 push
`}</CodeBlock>
          <p>
            &quot;주의 필요&quot;에는 critical과 major만 올립니다. minor와 nit은 인라인 코멘트로만 남깁니다. 위 PR에는 minor 3개와 nit
            1개가 있지만 요약에는 major 2개만 보입니다. 판정은 세 가지로 두고 더 늘리지 않습니다.
          </p>
          <CodeBlock title="_components/review-model.ts" lang="ts">{`
export type Verdict = "Approve" | "Changes Requested" | "Blocked";

export function verdict(findings: Finding[]): Verdict {
  // 가장 높은 등급 하나로 판정이 정해진다
  const top = highestSeverity(findings); // [!code highlight]
  if (top === "critical") return "Blocked";
  if (top === "major") return "Changes Requested";
  return "Approve";
}
`}</CodeBlock>
          <p>
            <code>Finding</code>은 지적 하나입니다. 등급(<code>severity</code>), 관점, 위치, 제목을 담습니다.{" "}
            <code>highestSeverity</code>는 critical, major, minor, nit 순서로 훑어 지적 목록에 처음 나오는 등급을 돌려줍니다. 지적이
            없으면 <code>null</code>이라 <code>Approve</code>가 됩니다. 16.3의 게이트도 같은 함수로 등급을 읽습니다.
          </p>
        </SubSection>
      </Section>

      <Section label="비교" title="형식을 정하기 전과 후">
        <OutcomeTable
          columns={["등급 이름만 준 리뷰", "등급 예시와 형식을 정한 리뷰"]}
          rows={[
            {
              action: "같은 PR을 다시 리뷰",
              results: ["경계에 있는 지적이 major와 minor를 오갑니다", "예시에 있는 지적은 같은 등급을 받습니다"],
            },
            {
              action: "게이트가 요약을 읽음",
              results: ["같은 PR이 실행마다 막히거나 승인됩니다", "판정과 집계가 같은 자리에 있어 그대로 분기합니다"],
            },
            {
              action: "에이전트가 코멘트를 보고 고침",
              results: ["고칠 위치와 방법을 문장에서 찾아야 합니다", "Fix 줄의 코드를 그대로 적용합니다"],
            },
            {
              action: "사람이 요약을 읽음",
              results: ["사소한 지적이 섞여 중요한 지적을 놓칩니다", "critical과 major만 보고 머지할지 정합니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              예시를 넣어도 모델이 매번 같은 등급을 낸다는 보장은 없습니다. 예시에 없는 지적은 여전히 흔들릴 수 있습니다. 강의에서
              흔들림을 측정한 수치는 없습니다.
            </li>
            <li>
              형식을 정해도 요약과 인라인 코멘트가 서로 어긋날 수 있습니다. 강의의 첫 실행에서도 요약의 집계와 실제 코멘트가 달랐습니다(
              <Link href="/topics/pr-review-agent/parallel-review" className={link}>
                16.2
              </Link>
              ).
            </li>
          </ul>
        </Callout>
        <SourceNote>
          등급표, 인라인 코멘트, PR 요약은 강의 노트의 예를 옮겼습니다. 데모의 회차별 등급과 <code>verdict</code> 함수는 이 글을 위해
          만들었습니다.
        </SourceNote>
      </Section>

      <PostFooter>
        <Link href="/topics/pr-review-agent" className={link}>
          ← PR 리뷰 에이전트 아키텍처 개요
        </Link>
        <Link href="/topics/pr-review-agent/parallel-review" className={link}>
          16.2 관점별 서브에이전트 병렬 리뷰 →
        </Link>
      </PostFooter>
    </article>
  );
}
