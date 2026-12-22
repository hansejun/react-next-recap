import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { SourceNote } from "../_components/source-note";
import { RuleLineDemo } from "./_components/rule-line-demo";

const link = "underline underline-offset-4";
const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const RULE_STAGES: { stage: string; when: string; how: string; size: string }[] = [
  {
    stage: "1. 손으로 작게",
    when: "저장소 초기, PR이 적을 때",
    how: "CLAUDE.md에 이미 있는 룰을 리뷰 룰로 그대로 씀. 실제로 부딪힌 문제만 더함",
    size: "3~6개",
  },
  {
    stage: "2. 과거 PR에서 뽑기",
    when: "PR과 리뷰 코멘트가 50~100개 넘게 쌓인 뒤",
    how: "/build-rules 스킬이 과거 PR과 코멘트를 읽어 반복되는 지적을 묶고 룰로 제안함. 사람이 한 번 검토함",
    size: "6~10개",
  },
];

export default function FalsePositivePage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="PR 리뷰 에이전트 아키텍처 · 16.4"
        title="오탐 줄이기: 의도한 설계를 룰 한 줄로 알려 주기"
        summary="리뷰어가 일부러 그렇게 만든 코드를 버그로 지적하면, 팀은 곧 리뷰어의 지적을 읽지 않습니다. 리뷰어는 diff만 보고 설계 의도는 모르기 때문입니다. 모델을 바꾸는 대신 의도를 룰 한 줄로 적고, 반복되는 오탐만 룰로 남겨 룰셋을 작게 유지합니다."
      />

      <Section label="문제" title="의도한 설계를 리뷰어가 버그로 지적한다">
        <p>
          강의는 오탐을 자동 리뷰의 가장 큰 적으로 꼽았습니다. 오탐(False Positive)은 리뷰어가 문제가 없는 코드를 문제로 지적하는 경우를 말합니다. 리뷰어가 맞는 코드를
          자꾸 틀렸다고 하면, 팀은 그 리뷰어를 통째로 무시하기 시작합니다. 그러다 진짜 critical이 나와도 &quot;또 헛소리겠지&quot; 하고
          넘깁니다.
        </p>
        <p>
          강의자는 회사의 CI를 예로 들었습니다. 가끔 이유 없이 실패하는 체크가 있으면, 개발자는 실패를 보고도 열어 보지 않고 넘깁니다.
          리뷰어의 오탐도 같은 결과를 만듭니다. 게다가 오탐이 major를 받으면 16.3의 게이트가 멀쩡한 PR을 사람에게 보냅니다.
        </p>
        <p>
          리뷰어가 가장 자주 틀리는 곳은 일부러 그렇게 만든 패턴입니다. 강의의 서비스는 결제 webhook이 같은 이벤트를 두 번 처리하지 않게,
          중복 확인을 핸들러 밖의 <code>processed_events</code> 테이블로 일부러 분리했습니다. 리뷰어는 핸들러에 중복 확인이 없다며
          major를 매겼습니다.
        </p>
        <RuleLineDemo />
        <p>
          리뷰어가 틀린 이유는 맥락이 없어서입니다. 리뷰어는 PR의 diff만 읽고, 왜 그렇게 설계했는지는 모릅니다. 팀에 처음 온 리뷰어와 같은
          처지입니다.
        </p>
      </Section>

      <Section label="해결" title="의도를 룰 한 줄로 적고, 반복되는 오탐만 남긴다">
        <SubSection title="1. 의도를 룰 파일에 한 줄로 적는다">
          <p>
            리뷰어에게 맥락을 주면 됩니다. 리뷰어가 읽는 룰 파일에 설계 의도를 한 줄 더합니다. 다음 리뷰부터 리뷰어는 이 패턴을 지적하지
            않습니다.
          </p>
          <CodeBlock title="리뷰 룰 파일 (예시)" lang="md" highlightLines={[5]}>{`
## 결제
- 구독 권한은 DB의 subscriptions 테이블로만 판단한다
- webhook은 같은 이벤트를 두 번 처리하지 않아야 한다
- service_role 키는 서버 코드에서만 쓴다
- 중복 이벤트는 processed_events 테이블에서 막는다. webhook 핸들러 안에 중복 확인이 없어도 정상이다
`}</CodeBlock>
          <p>
            오탐 하나 때문에 모델을 바꾸거나 복잡한 예외 처리를 만들지 않습니다. 강의는 이것을 과잉으로 봤습니다. 룰 한 줄로 시작하고, 그래도
            반복되면 그때 다른 방법을 찾습니다.
          </p>
          <p>
            룰은 좁게 씁니다. 데모의 룰 4는 중복 확인 지적만 빼고, 같은 파일의 서명 검증 누락은 그대로 둡니다. &quot;webhook 핸들러는
            검사하지 않는다&quot;처럼 넓게 쓰면 진짜 문제도 함께 사라집니다.
          </p>
        </SubSection>

        <SubSection title="2. 반복되는 오탐만 룰로 남긴다">
          <p>
            오탐마다 룰을 더하면 룰 파일이 금방 커집니다. 그래서 같은 오탐이 반복될 때만 룰을 더하고, 한 번뿐인 오탐은 코멘트를 닫고
            넘어갑니다.
          </p>
          <p>
            룰이 많으면 리뷰도 시끄러워집니다. 사소한 룰까지 모두 검사하면 중요한 지적이 묻히고, 사람이 검토할 수 없는 룰은 아무도 고치지
            않아 낡습니다. 강의자의 팀은 큰 코드베이스를 다루지만 리뷰 룰은 12개뿐이라고 했습니다.
          </p>
        </SubSection>

        <SubSection title="3. 룰은 작게 시작하고, PR이 쌓이면 과거 리뷰에서 뽑는다">
          <p>
            리뷰 룰을 처음부터 따로 만들지 않습니다. 서비스를 만들 때 쓰던 CLAUDE.md의 룰이 그대로 리뷰 룰이 됩니다. 한 번도 일어나지 않은
            경우를 미리 룰로 넣지도 않습니다. 시험해 본 적 없는 룰은 오히려 오탐을 만듭니다.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="py-2 pr-4 font-medium">단계</th>
                  <th className="py-2 pr-4 font-medium">언제</th>
                  <th className="py-2 pr-4 font-medium">어떻게</th>
                  <th className="py-2 font-medium">룰 수</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {RULE_STAGES.map((row) => (
                  <tr key={row.stage}>
                    <td className="py-3 pr-4 align-top font-medium whitespace-nowrap text-foreground">{row.stage}</td>
                    <td className="py-3 pr-4 align-top">{row.when}</td>
                    <td className="py-3 pr-4 align-top">{row.how}</td>
                    <td className="py-3 align-top whitespace-nowrap">{row.size}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            <code>/build-rules</code>는 강의에서 만든 스킬입니다. 저장소 첫날에는 쓰지 않습니다. 읽을 과거 PR이 없기 때문입니다. PR이 쌓인
            뒤에는 사람이 일일이 정리하지 않아도, 팀이 실제로 반복해서 지적한 패턴이 룰로 나옵니다. 자동으로 뽑은 룰도 사람이 한 번 읽고
            넣습니다.
          </p>
        </SubSection>

        <SubSection title="4. 룰셋도 주기적으로 정리한다">
          <p>
            오탐을 고치며 더한 예외 룰은 시간이 지나면 쌓입니다. 주기적으로 <code>/build-rules</code>를 다시 돌려 비슷한 예외 룰을 하나의
            패턴으로 묶고, 더는 쓰이지 않는 룰을 지웁니다. 설계가 바뀌었는데 룰이 남아 있으면 그 룰이 새 오탐을 만듭니다.
          </p>
          <p>
            룰 파일 밖의 맥락도 리뷰어에게 읽힐 수 있습니다. 설계 결정을 적은 ADR이나 설계 문서, CLAUDE.md입니다. 강의는 직접 만든
            리뷰어가 외부 도구보다 오탐이 적을 수밖에 없는 이유를 여기서 찾았습니다. 팀의 맥락을 읽을 수 있기 때문입니다.
          </p>
        </SubSection>
      </Section>

      <Section label="비교" title="룰 한 줄을 더하기 전과 후">
        <OutcomeTable
          columns={["룰 4 없음", "룰 4 더함"]}
          rows={[
            {
              action: "#31 webhook 핸들러 정리",
              results: ["중복 확인 없음으로 major를 받아 사람에게 갑니다", "지적이 없어 자동 머지로 갑니다"],
            },
            {
              action: "#32 서명 검증을 뺀 PR",
              results: ["critical과 오탐 major를 함께 받습니다", "critical만 남아 그대로 머지를 막습니다"],
            },
            {
              action: "다음에 같은 패턴이 올 때",
              results: ["같은 오탐이 다시 나옵니다", "룰을 읽고 지적하지 않습니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              강의에서 오탐률을 측정한 수치는 없습니다. 오탐이 실제로 얼마나 줄었는지는 과거 PR로 비교해야 압니다(
              <Link href="/topics/ai-architecture/evaluation" className={link}>
                14.3
              </Link>
              ).
            </li>
            <li>
              룰을 더해도 모델이 매번 그 룰을 따른다는 보장은 없습니다. 16.2의 검증 단계는 룰과 관계없는 커밋 메시지를 보고 지적을 뺐습니다.
            </li>
            <li>
              오탐을 줄이는 것만 보면 놓치는 문제가 늘 수 있습니다. 강의도 문제를 놓치는 쪽이 더 치명적이라고 했습니다. 룰을 더할 때는 데모의
              #32처럼 진짜 문제가 계속 잡히는지 함께 확인합니다.
            </li>
          </ul>
        </Callout>
        <SourceNote>
          processed_events 사례, 룰 단계, 12개라는 룰 수는 강의에서 옮겼습니다. 데모의 PR 두 개와 리뷰 결과는 이 글을 위해 만들었습니다.
        </SourceNote>
      </Section>

      <PostFooter>
        <Link href="/topics/pr-review-agent/trigger-gate" className={link}>
          ← 16.3 자동 트리거와 머지 게이트
        </Link>
        <Link href="/topics/pr-review-agent" className={link}>
          PR 리뷰 에이전트 아키텍처 개요 →
        </Link>
      </PostFooter>
    </article>
  );
}
