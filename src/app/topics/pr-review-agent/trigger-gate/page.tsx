import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { SourceNote } from "../_components/source-note";
import { GateDemo } from "./_components/gate-demo";

const link = "underline underline-offset-4";
const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const TRIGGERS: { name: string; when: string; goal: string; weight: string }[] = [
  {
    name: "pre-commit hook",
    when: "내 컴퓨터, 커밋 직전",
    goal: "명백한 문제가 커밋 기록에 남지 않게 먼저 막음",
    weight: "가볍게. critical만, 서브에이전트 없이",
  },
  {
    name: "GitHub Actions",
    when: "원격, PR이 열리거나 바뀔 때",
    goal: "팀이 함께 보는 리뷰를 남기고 게이트에 넘김",
    weight: "무겁게. 관점별 서브에이전트와 검증까지",
  },
];

export default function TriggerGatePage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="PR 리뷰 에이전트 아키텍처 · 16.3"
        title="자동 트리거와 머지 게이트: pre-commit, GitHub Actions, auto-merge"
        summary="리뷰 스킬을 손으로 실행해야 한다면 잊는 날 리뷰가 빠집니다. 리뷰가 코멘트로 끝나면 오타 수정 PR도 사람이 열어 머지해야 합니다. 커밋과 PR 시점에 리뷰를 자동으로 실행하고, PR 요약의 가장 높은 심각도로 사람 리뷰·자동 승인·자동 머지를 나눕니다."
      />

      <Section label="문제" title="리뷰가 코멘트로 끝나면 모든 PR을 사람이 연다">
        <p>
          16.2까지 만든 리뷰어는 누군가 <code>/review-code</code>를 입력해야 실행됩니다. 바쁜 날 잊으면 리뷰 없이 PR이 올라갑니다.
          강의자는 사람이 잊으면 돌지 않는 리뷰어는 자동 리뷰어가 아니라고 했습니다.
        </p>
        <p>
          자동으로 실행해도 코멘트만 달면 사람의 일은 그대로입니다. 아래 데모의 PR 네 개는 위험도가 모두 다릅니다. 그런데 게이트가
          없으면 README 오타 수정도 사람이 열어 보고 머지해야 합니다.
        </p>
        <GateDemo />
        <p>
          게이트는 리뷰를 다시 하지 않습니다. 16.1에서 정한 PR 요약의 집계를 읽고, 가장 높은 등급 하나로 분기합니다. #22에는 nit도
          있지만 major가 있으므로 사람에게 갑니다.
        </p>
      </Section>

      <Section label="해결" title="두 시점에서 리뷰를 실행하고, 가장 높은 등급으로 머지를 정한다">
        <SubSection title="1. 커밋 직전에는 가볍게, PR에서는 무겁게">
          <p>
            같은 리뷰 룰을 두 곳에서 실행합니다. 한쪽이라도 없으면 안 된다고 강의는 강조했습니다. 커밋 전에 명백한 문제를 걸러야 PR
            리뷰가 진짜 문제에 집중할 수 있기 때문입니다.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="py-2 pr-4 font-medium">트리거</th>
                  <th className="py-2 pr-4 font-medium">위치와 시점</th>
                  <th className="py-2 pr-4 font-medium">목적</th>
                  <th className="py-2 font-medium">무게</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {TRIGGERS.map((row) => (
                  <tr key={row.name}>
                    <td className="py-3 pr-4 align-top font-medium whitespace-nowrap text-foreground">{row.name}</td>
                    <td className="py-3 pr-4 align-top">{row.when}</td>
                    <td className="py-3 pr-4 align-top">{row.goal}</td>
                    <td className="py-3 align-top">{row.weight}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            강의에서 pre-commit에 같은 스킬을 연결하려 하자, 에이전트가 관점별 서브에이전트는 커밋마다 돌리기에 너무 무겁다고
            답했습니다. 그래서 pre-commit에서는 critical만 찾는 간단한 리뷰를 돌립니다. hook이 느리면 팀은{" "}
            <code>git commit --no-verify</code>로 건너뛰기 시작합니다. 아래는 그런 hook의 예입니다.
          </p>
          <CodeBlock title=".husky/pre-commit (예시)" lang="sh">{`
# 스테이징한 변경에서 critical만 찾는다. 관점별 서브에이전트는 돌리지 않는다
result=$(git diff --cached | claude -p "리뷰 룰 파일 기준으로 critical만 한 줄씩 적어라. 없으면 NONE만 출력해라.")

if [ "$result" != "NONE" ]; then
  echo "$result"
  exit 1 # [!code highlight]
fi
`}</CodeBlock>
          <p>
            <code>claude -p</code>는 대화 없이 한 번 답하고 끝나는 실행 방식입니다. hook이 0이 아닌 값으로 끝나면 Git이 커밋을 멈춥니다.
            두 트리거는 같은 룰 파일을 읽어야 합니다. 그래야 로컬에서 통과한 코드가 PR에서 다른 기준으로 막히지 않습니다.
          </p>
        </SubSection>

        <SubSection title="2. PR에서는 GitHub Actions로 헤드리스 실행한다">
          <p>
            PR이 열리면 GitHub Actions가 같은 스킬을 실행합니다. CI에는 질문에 답할 사람이 없습니다. 그래서 대화형으로 실행하면 입력을
            기다리다 멈추므로 반드시 <code>claude -p</code>처럼 헤드리스로 실행합니다.
          </p>
          <CodeBlock title=".github/workflows/review-code.yml (예시)" lang="yaml">{`
on:
  pull_request:
    types: [opened, synchronize]

jobs:
  review:
    runs-on: ubuntu-latest
    permissions:
      contents: write
      pull-requests: write
    steps:
      - uses: actions/checkout@v4
      - run: npm install -g @anthropic-ai/claude-code
      - name: 리뷰
        env:
          # 키는 저장소 secret에서 읽는다. YAML에 직접 적지 않는다
          ANTHROPIC_API_KEY: \${{ secrets.ANTHROPIC_API_KEY }} # [!code highlight]
          GH_TOKEN: \${{ github.token }}
        run: claude -p "/review-code \${{ github.event.pull_request.number }}" --allowedTools "Bash(gh:*)"
`}</CodeBlock>
          <p>
            <code>--allowedTools</code>는 리뷰어가 <code>gh</code>로 인라인 코멘트와 요약을 달 수 있게 허용합니다.{" "}
            <code>synchronize</code>는 PR에 커밋을 push할 때마다 다시 리뷰합니다. 커밋이 잦은 팀은 토큰이 크게 늘어나므로, 바뀐
            파일만 보게 하거나 트리거 조건을 줄입니다.
          </p>
        </SubSection>

        <SubSection title="3. 게이트는 가장 높은 등급만 읽는다">
          <p>
            게이트는 <code>if</code> 문 몇 줄입니다. 강의는 판단이 똑똑해야 하는 곳은 리뷰이고 게이트가 아니라고 했습니다. 아래는 데모가
            쓰는 게이트입니다.
          </p>
          <CodeBlock title="_components/review-model.ts" lang="ts">{`
export function gate(findings: Finding[], policy: GatePolicy = DEFAULT_POLICY): GateAction {
  const top = highestSeverity(findings);
  // 가장 높은 등급이 기준(기본 major) 이상이면 자동으로 아무것도 하지 않는다
  if (top && atLeast(top, policy.humanFrom)) return "human"; // [!code highlight]
  // nit만 있거나 지적이 없으면 사람을 부를 가치가 없는 PR로 본다
  if (policy.autoMerge && (top === null || top === "nit")) return "auto-merge";
  return "auto-approve";
}
`}</CodeBlock>
          <p>
            <code>highestSeverity</code>와 <code>atLeast</code>는 16.1·16.2에서 쓴 함수입니다. <code>policy.humanFrom</code>은 사람을
            부르기 시작하는 등급이고, <code>policy.autoMerge</code>는 자동 머지를 켰는지입니다. 정책을 넘기지 않으면 강의의 기본값(
            <code>DEFAULT_POLICY</code>: major부터 사람, 자동 머지 켬)을 씁니다. 돌려주는 <code>GateAction</code>은{" "}
            <code>&quot;human&quot;</code>, <code>&quot;auto-approve&quot;</code>, <code>&quot;auto-merge&quot;</code> 중 하나입니다. 워크플로에서는 이 결과에 따라{" "}
            <code>gh</code> 명령을 고릅니다.
          </p>
          <CodeBlock title=".github/workflows/review-code.yml의 게이트 단계 (예시)" lang="yaml">{`
      - name: 게이트
        # 리뷰 단계가 PR 요약의 가장 높은 등급을 highest.txt에 남겼다고 가정한다
        run: |
          case "$(cat highest.txt)" in
            critical|major) echo "사람 리뷰가 필요합니다" ;;
            minor) gh pr review "$PR" --approve ;;
            *) gh pr review "$PR" --approve && gh pr merge "$PR" --auto --squash ;;
          esac
        env:
          PR: \${{ github.event.pull_request.number }}
          GH_TOKEN: \${{ github.token }}
`}</CodeBlock>
          <p>
            <code>gh pr merge --auto</code>는 바로 머지하지 않습니다. 필수 체크(린트, 테스트)가 모두 통과하면 GitHub이 머지합니다.
          </p>
        </SubSection>

        <SubSection title="4. GitHub 설정 두 곳을 직접 켠다">
          <p>워크플로만으로는 승인과 자동 머지가 되지 않습니다. 강의에서도 저장소 설정 화면에서 두 곳을 직접 켰습니다.</p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              Settings → General → Pull Requests의 <strong>Allow auto-merge</strong>. 켜야 <code>gh pr merge --auto</code>를 쓸 수
              있습니다.
            </li>
            <li>
              Settings → Actions → General → Workflow permissions의{" "}
              <strong>Allow GitHub Actions to create and approve pull requests</strong>. 켜야 워크플로가 PR을 승인할 수 있습니다.
            </li>
          </ol>
        </SubSection>

        <SubSection title="5. 사람을 부르는 경계가 팀의 위험 정책이다">
          <p>
            어느 등급부터 사람을 부를지는 팀이 정합니다. 강의는 이 경계를 팀의 위험 정책이라고 불렀습니다. 빠르게 움직이는 스타트업은 nit만
            있는 PR을 자동으로 머지하고, 금융이나 의료처럼 보수적인 팀은 minor에도 사람을 부릅니다.
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              자동 머지는 처음에 꺼 둡니다. 강의자의 회사도 자동 승인까지만 쓰고 자동 머지는 아직 켜지 않았습니다. 16.4에서 오탐을 충분히
              줄인 뒤에 켭니다.
            </li>
            <li>자동 머지를 켜기 전에 되돌리는 방법을 확인합니다. 머지를 revert하고 배포를 롤백하는 절차가 쉬워야 합니다.</li>
            <li>자동으로 머지된 PR에도 코멘트와 요약은 남깁니다. 나중에 무엇이 자동으로 들어갔는지 찾을 수 있어야 합니다.</li>
          </ul>
        </SubSection>
      </Section>

      <Section label="비교" title="강의에서 게이트를 시험한 PR 세 개">
        <p>
          강의자는 critical, minor, nit만 있는 PR을 하나씩 올려 게이트를 시험했습니다. 세 PR 모두 사람이 리뷰 명령을 입력하지 않았습니다.
        </p>
        <OutcomeTable
          actionLabel="PR"
          columns={["리뷰 결과", "게이트가 한 일"]}
          rows={[
            {
              action: "critical이 있는 PR",
              results: ["문제 줄에 critical 인라인 코멘트와 Fix가 달렸습니다", "판정이 Blocked로 나오고 머지를 막았습니다"],
            },
            {
              action: "minor만 있는 PR",
              results: ["빈 배열을 넣으면 NaN을 돌려준다는 minor 코멘트가 달렸습니다", "GitHub Actions가 승인했고, 머지는 사람이 눌렀습니다"],
            },
            {
              action: "nit만 있는 PR",
              results: ["발견된 문제가 없다는 요약이 달렸습니다", "체크가 통과한 뒤 GitHub Actions가 머지했습니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              자동 실행을 처음 시험한 PR에서 요약은 &quot;심각도 없음, 머지 가능&quot;이라고 했지만, 실제로는 critical 문제가 있었습니다.
              강의자가 빈 요약을 내지 말고 고칠 것을 적으라고 다시 지시하자 critical 인라인 코멘트 3개가 달렸습니다. 요약이 틀리면 게이트도
              틀린 쪽으로 분기합니다.
            </li>
            <li>게이트 도입 전후의 리뷰 대기 시간은 측정하지 않았습니다. 강의자의 회사에서 병목이 줄었다는 말만 있습니다.</li>
          </ul>
        </Callout>
        <SourceNote>
          트리거 두 곳, 게이트 표, GitHub 설정, PR 세 개의 결과는 강의에서 옮겼습니다. hook과 워크플로 YAML, 데모의 PR 네 개는 이 글을
          위해 만든 예입니다.
        </SourceNote>
      </Section>

      <PostFooter>
        <Link href="/topics/pr-review-agent/parallel-review" className={link}>
          ← 16.2 관점별 서브에이전트 병렬 리뷰
        </Link>
        <Link href="/topics/pr-review-agent/false-positive" className={link}>
          16.4 오탐 줄이기 →
        </Link>
      </PostFooter>
    </article>
  );
}
