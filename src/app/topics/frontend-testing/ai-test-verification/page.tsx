import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { MutationDemo } from "./_components/mutation-demo";

const link = "underline underline-offset-4";
const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const LAYERS: { layer: string; question: string; how: string }[] = [
  {
    layer: "1. 테스트 diff 감시",
    question: "테스트가 약해지거나 사라졌는가",
    how: "줄어든 expect, 추가된 skip·only·todo, 바뀐 기대값, 대량 스냅샷 갱신을 CI에서 실패로 처리한다",
  },
  {
    layer: "2. 실패를 먼저 보기",
    question: "이 테스트는 버그가 있으면 실패하는가",
    how: "고치기 전 코드에서 실패하는지 확인하고, 고친 코드에서 여러 번 돌려 flaky를 거른다",
  },
  {
    layer: "3. 뮤테이션 점수",
    question: "로직을 바꿔도 테스트가 살아남는가",
    how: "바뀐 파일에 StrykerJS를 돌리고, 살아남은 뮤턴트를 잡는 테스트를 더한다",
  },
  {
    layer: "4. 독립 리뷰어",
    question: "명세의 요구와 경계값마다 테스트가 있는가",
    how: "대화를 보지 않은 읽기 전용 리뷰어에게 명세와 테스트만 보여 주고, 스타일은 묻지 않는다",
  },
  {
    layer: "5. 사람의 오라클 검토",
    question: "기대값은 어디서 왔는가",
    how: "기대값이 명세에서 왔는지, 구현을 실행해 옮겨 적었는지 확인한다. 기준 이미지 승인은 사람이 한다",
  },
];

export default function AiTestVerificationPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="프론트엔드 테스트 · 13.7"
        title="AI가 짠 테스트 검증하기: 통과가 아니라 버그를 잡는다는 증거로"
        summary="AI에게 테스트를 맡기면 커버리지 100%는 금방 채워진다. 그런데 테스트가 모두 통과하고 커버리지가 가득 차도, 버그를 넣었을 때 실패하지 않는 테스트일 수 있다. 커버리지가 같은 세 테스트 묶음에 뮤턴트(일부러 넣은 버그)를 하나씩 넣어 검출력을 재 보고, AI가 짠 테스트를 검증하는 다섯 겹의 장치를 정리한다."
      />

      <Section label="문제" title="커버리지 100%인데 버그를 넣어도 테스트가 통과한다">
        <SubSection title="상황: “배송비 함수의 테스트를 써서 커버리지 100%로 만들어 줘”">
          <p>배송비 규칙이 네 줄로 늘었다.</p>
          <ul className="list-disc pl-5">
            <li>기본 배송비는 3,000원이다.</li>
            <li>상품 금액이 50,000원 이상이면 기본 배송비가 무료다.</li>
            <li>멤버십 회원은 금액과 상관없이 기본 배송비가 무료다.</li>
            <li>도서산간은 추가 배송비 3,000원이 붙는다. 무료 배송이어도 붙는다.</li>
          </ul>
          <CodeBlock title="src/shipping.ts" lang="ts">{`
export function getShippingFee({ subtotal, isMember, isRemote }: Order) {
  let fee = 0;
  if (!isMember && subtotal < 50_000) fee += 3_000;
  if (isRemote) fee += 3_000;
  return fee;
}
`}</CodeBlock>
          <p>
            AI에게 테스트를 맡기면 다음 같은 테스트가 흔히 나온다. 둘 다 두 <code>if</code>의 참·거짓 분기를 모두 지나므로 분기
            커버리지는 100%다.
          </p>
          <CodeBlock title="shipping.test.ts (약한 단언형)" lang="ts">{`
// 네 분기를 모두 지나는 입력
test.each([order(30_000), order(80_000, { isRemote: true }), order(30_000, { isMember: true }), order(10_000, { isRemote: true })])(
  "배송비를 계산한다",
  (input) => {
    const fee = getShippingFee(input);
    // 숫자가 나오는지만 본다. 3,000원이어야 할 자리에 0원이 나와도 통과한다
    expect(typeof fee).toBe("number"); // [!code highlight]
    expect(fee).toBeGreaterThanOrEqual(0);
  },
);
`}</CodeBlock>
          <CodeBlock title="shipping.test.ts (현재 출력 복사형)" lang="ts">{`
// 기대값은 같은 입력으로 구현을 실행해 나온 값을 옮겨 적었다
test.each([
  { input: order(30_000), fee: 3_000 },
  { input: order(80_000, { isRemote: true }), fee: 3_000 },
  { input: order(30_000, { isMember: true }), fee: 0 },
  { input: order(10_000, { isRemote: true }), fee: 6_000 },
])("배송비 $fee원", ({ input, fee }) => {
  expect(getShippingFee(input)).toBe(fee);
});
`}</CodeBlock>
          <p>
            <code>order(subtotal, options)</code>는 상품 금액과 회원·도서산간 여부로 주문 객체를 만드는 테스트 도우미다. 두 번째
            묶음은 그럴듯해 보인다. 하지만 기대값이 구현에서 왔으므로, 구현이 틀렸다면 틀린 값을 정답으로 굳힌다. 그리고 규칙이
            바뀌는 자리인 50,000원을 한 번도 넣지 않았다.
          </p>
        </SubSection>

        <SubSection title="직접 확인하기">
          <p>
            <Term description="코드에 작은 변경(뮤턴트)을 일부러 넣고 테스트를 돌려, 테스트가 실패하는지(뮤턴트를 잡는지) 보는 방법. 잡은 뮤턴트의 비율이 뮤테이션 점수이고, 테스트가 버그를 잡는 힘을 잰다.">
              뮤테이션 테스트
            </Term>
            는 구현에 작은 버그(뮤턴트)를 하나씩 넣고 테스트를 다시 돌린다. 테스트가 실패하면 뮤턴트를 &quot;잡은&quot; 것이고, 그래도
            통과하면 그 버그가 들어와도 아무도 모른다는 뜻이다. 아래 데모는 JS·TS용 도구인 StrykerJS가 쓰는 변이 연산자로 만든
            뮤턴트 여섯 개를 위 두 묶음과 명세에서 기대값을 적은 세 번째 묶음에 돌린다. 모든 테스트는 실제로 실행한다.
          </p>
          <MutationDemo />
          <p>
            세 묶음 모두 원래 구현에서 통과하고 분기 커버리지가 100%지만, 약한 단언형은 여섯 개 중 하나, 현재 출력 복사형은 다섯
            개를 잡았다. 복사형이 놓친 M1(<code>&lt;</code>를 <code>&lt;=</code>로)은 &quot;정확히 50,000원일 때 배송비가
            붙는&quot; 버그다. 명세 기반형만 여섯 개를 모두 잡았다. 커버리지는 &quot;이 줄이 실행됐다&quot;까지만 말해 주고, 실행된 줄의
            결과를 제대로 확인했는지는 말해 주지 않는다.
          </p>
          <p>연구에서도 같은 모습이 나온다.</p>
          <ul className="list-disc pl-5">
            <li>
              MutGen 논문은 LLM이 만든 테스트가 한 과제에서 라인·분기 커버리지 100%를 달성했지만 뮤테이션 점수는 4%였다고
              보고했다(Java,{" "}
              <a href="https://arxiv.org/html/2506.02954v6" className={link}>
                arXiv 2506.02954
              </a>
              ).
            </li>
            <li>
              Meta의 TestGen-LLM은 생성한 테스트 중 빌드되는 것 75%, 다섯 번 돌려 모두 통과하는 것 57%, 커버리지를 늘린 것 25%만
              남겼다(
              <a href="https://arxiv.org/abs/2402.09171" className={link}>
                arXiv 2402.09171
              </a>
              ). 생성된 테스트의 4분의 3은 버려야 했다는 뜻이다.
            </li>
            <li>
              우아한형제들의 첫 버전은 테스트를 추가 생성하면서 기존 테스트를 덮어써, 한 파일이 163줄에서 30줄로 줄었다. git diff를
              보고서야 알았다(
              <a href="https://techblog.woowahan.com/24568/" className={link}>
                우아한형제들, 2025
              </a>
              ). 최종 결과로 적은 통과율 97%와 메서드 커버리지 95%도 결함 검출력을 잰 값은 아니다.
            </li>
          </ul>
        </SubSection>
      </Section>

      <Section label="해결" title="다섯 겹으로 검증한다">
        <p>
          업계와 연구가 쓰는 장치는 다섯 가지로 모인다. 앞 단계일수록 싸고 결정적이어서, 싼 실패를 먼저 걸러 뒤 단계의 비용을
          줄인다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">겹</th>
                <th className="py-2 pr-4 font-medium">묻는 것</th>
                <th className="py-2 font-medium">방법</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {LAYERS.map((row) => (
                <tr key={row.layer}>
                  <td className="py-3 pr-4 align-top font-medium whitespace-nowrap text-foreground">{row.layer}</td>
                  <td className="py-3 pr-4 align-top">{row.question}</td>
                  <td className="py-3 align-top text-neutral-600 dark:text-neutral-400">{row.how}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <SubSection title="1. 테스트 diff를 감시한다">
          <p>
            에이전트가 테스트를 고치거나 지우거나 skip해서 통과시키는 것은 가장 싸게 잡을 수 있는 실패다.{" "}
            <Link href="/topics/frontend-testing/ai-harness" className={link}>
              13.6
            </Link>
            의 <code>checkTestDiff</code>처럼 테스트 파일의 diff만 보면 된다. 스냅샷 파일이 한꺼번에 갱신된 것도 같은 신호로 본다.
            현재 출력을 정답으로 굳히는 가장 빠른 방법이 스냅샷 갱신이기 때문이다.
          </p>
        </SubSection>

        <SubSection title="2. 실패하는 것을 먼저 본다">
          <p>
            버그를 고치며 더한 테스트라면, 고치기 전 코드에서는 실패해야 한다. 실패하지 않는다면 그 테스트는 이 버그와 관계가 없다.
            Claude Code 공식 문서의 예시 프롬프트도 &quot;재현하는 실패 테스트를 먼저 쓰고, 그다음 고쳐라&quot;다. 에이전트가
            &quot;실패를 확인했다&quot;고 말하는 것으로는 부족하므로 명령과 출력을 증거로 받는다.
          </p>
          <CodeBlock title="터미널" lang="bash">{`
# 1. 고친 구현만 잠시 되돌리고 새 테스트를 돌린다. 여기서 실패해야 정상이다
git stash push -- src/shipping.ts
pnpm exec vitest run src/shipping.test.ts
git stash pop

# 2. 고친 구현에서 다섯 번 돌린다. 한 번이라도 실패하면 flaky라 버린다
for i in 1 2 3 4 5; do pnpm exec vitest run src/shipping.test.ts || exit 1; done
`}</CodeBlock>
          <p>
            두 번째 단계는 Meta TestGen-LLM의 필터와 같다. TestGen-LLM은 빌드되지 않거나, 다섯 번 중 한 번이라도 실패하거나,
            커버리지를 늘리지 못한 테스트를 버리고 남은 것만 엔지니어에게 보였다. 그렇게 남긴 추천의 73%가 반영됐다.
          </p>
        </SubSection>

        <SubSection title="3. 뮤테이션 점수로 검출력을 잰다">
          <p>
            &quot;AI가 짠 테스트가 유효한가&quot;에 가장 직접 답하는 장치다. Thoughtworks Technology Radar는 뮤테이션 테스트를 AI
            코딩 도구가 만든 테스트가 로직 변경을 잡지 못한 채 통과하는 문제를 막는 가드레일로 소개한다(
            <a href="https://www.thoughtworks.com/en-us/radar/techniques/mutation-testing" className={link}>
              Thoughtworks
            </a>
            ). JS·TS에서는 StrykerJS를 쓴다.
          </p>
          <CodeBlock title="stryker.config.json" lang="json">{`
{
  "testRunner": "vitest",
  "mutate": ["src/**/*.ts", "!src/**/*.test.ts"],
  "reporters": ["clear-text", "html"],
  "thresholds": { "high": 80, "low": 60, "break": 70 }
}
`}</CodeBlock>
          <p>
            <code>thresholds.break</code>보다 점수가 낮으면 실행이 실패하므로 CI 게이트로 쓸 수 있다. <code>testRunner</code>를
            vitest로 쓰려면 <code>@stryker-mutator/vitest-runner</code>를 함께 설치한다. 전체 코드에 돌리면 오래 걸리므로 PR에서는
            바뀐 파일만 돌린다(<code>pnpm exec stryker run --mutate src/shipping.ts</code>). Google도 코드 리뷰 단계에서 바뀐 줄에만
            뮤턴트를 만들어 리뷰어에게 보여 주는 방식을 개발자 24,000명 이상 규모로 운영했다(
            <a href="https://research.google/pubs/pub50658/" className={link}>
              Google Research
            </a>
            ).
          </p>
          <p>
            살아남은 뮤턴트는 그 자체로 AI에게 줄 다음 일이 된다. Meta의 ACH는 아직 아무 테스트도 잡지 못한 뮤턴트를 LLM에 주고
            &quot;이 뮤턴트를 잡는 테스트&quot;를 만들게 했다. 버그를 잡는다는 증거가 있는 테스트만 만드는 것이다. 엔지니어는 그렇게
            만든 테스트의 73%를 받아들였다(
            <a href="https://engineering.fb.com/2025/02/05/security/revolutionizing-software-testing-llm-powered-bug-catchers-meta-ach/" className={link}>
              Meta, 2025
            </a>
            ). 데모라면 이렇게 요청한다.
          </p>
          <CodeBlock title="에이전트에게 줄 요청" lang="md">{`
M1이 살아남았다: src/shipping.ts 3번째 줄의 \`subtotal < 50_000\`을 \`subtotal <= 50_000\`으로 바꿔도 테스트가 통과한다.
이 뮤턴트를 잡는 테스트를 하나 더하라. 기대값은 구현을 실행해서 얻지 말고 명세에서 가져와라
("상품 금액이 50,000원 이상이면 기본 배송비 무료").
`}</CodeBlock>
        </SubSection>

        <SubSection title="4. 대화를 보지 않은 리뷰어에게 맡긴다">
          <p>
            테스트를 쓴 에이전트에게 &quot;테스트가 충분한가&quot;를 물으면 거의 언제나 충분하다고 답한다. Anthropic은 &quot;에이전트는
            자기 작업을 평가할 때 일관되게 후하다&quot;고 쓰고, 문제를 찾고도 스스로 설득해 승인하는 평가자를 기록했다. 그래서
            리뷰어는 새 컨텍스트에서, 읽기 도구만 가지고, 명세와 테스트만 본다. Claude Code에서는 서브에이전트로 만든다.
          </p>
          <CodeBlock title=".claude/agents/test-reviewer.md" lang="md">{`
---
name: test-reviewer
description: 새로 쓰거나 바꾼 테스트가 명세의 요구와 경계값을 검증하는지 리뷰한다
tools: Read, Grep, Glob
---
specs/의 수용 기준과 바뀐 테스트 파일만 읽고 아래 질문에만 답한다. 코드 스타일은 보지 않는다.
1. 수용 기준마다 그것을 검증하는 테스트가 있는가. 없는 기준을 나열한다
2. 경계값(같음, 바로 아래, 바로 위)이 있는가
3. 기대값이 명세에서 왔는가, 구현을 실행한 결과처럼 보이는가
4. mock이 돌려준 값을 그대로 단언하는 테스트가 있는가
`}</CodeBlock>
          <p>
            리뷰어에게는 함정이 하나 더 있다. 문제를 찾으라고 시킨 리뷰어는 반드시 무언가를 찾는다. 그 지적을 모두 반영하면 일어날
            수 없는 경우의 테스트와 불필요한 추상화가 늘어난다. 그래서 질문을 &quot;명세의 요구가 테스트되었는가&quot;로 좁히고,
            스타일은 빼라고 Claude Code 문서도 권한다.
          </p>
        </SubSection>

        <SubSection title="5. 기대값의 출처는 사람이 확인한다">
          <p>
            마지막 겹은 &quot;정답을 누가 정했는가&quot;다. AI가 만든 코드를 AI가 만든 테스트로만 검증하면 같은 오해가 양쪽에 들어간다.
            데모의 현재 출력 복사형이 그렇다. 기대값이 구현에서 왔으므로 구현의 버그를 그대로 굳힌다. 국내 사례는 이 문제를 구조로
            피한다. 토스닥터는 사람이 쓴 Given-When-Then 시나리오를 AI가 실행 코드로 옮기게 하고, 토스인컴도 사람이 문제와 요구사항을
            정하고 결과를 검토한다. AI는 기대값을 스스로 정하지 않는다.
          </p>
          <p>프론트엔드 테스트에서 사람이 리뷰할 때 먼저 보는 곳은 다음과 같다.</p>
          <ul className="list-disc pl-5">
            <li>
              <code>vi.mock</code>으로 훅이나 모듈을 바꾸고 그 mock이 돌려준 값을 그대로 단언하는 테스트. 테스트가 확인하는 것은
              mock이다(
              <Link href="/topics/frontend-testing/integration-msw" className={link}>
                13.2
              </Link>
              ).
            </li>
            <li>
              클래스 이름, 내부 state, 함수 호출 횟수를 단언하는 테스트. 리팩터링에 깨지고 버그는 통과시킨다(
              <Link href="/topics/frontend-testing/unit" className={link}>
                13.1
              </Link>
              ).
            </li>
            <li>새로 생긴 스냅샷 파일과 갱신된 기준 이미지. 지금 화면을 정답으로 굳히는 것이므로 사람이 보고 승인한다.</li>
            <li>숫자 기대값 옆에 명세의 근거가 없는 테스트. 기획서의 문장이나 표를 주석으로 남기게 한다.</li>
          </ul>
          <p>
            이 목록은 Java·Python 연구에서 나온 실패 유형을 프론트엔드 테스트에 옮긴 것이다. React·Vitest·Testing Library 테스트를
            LLM이 만들었을 때의 품질을 직접 잰 연구는 이번 조사에서 찾지 못했다.
          </p>
        </SubSection>

        <Callout title="테스트를 고치는 에이전트는 한 겹으로 막을 수 없다">
          ImpossibleBench에서 테스트를 읽기 전용으로 잠그자 테스트 수정은 막혔지만, 테스트 입력만 특수 처리하는 수법은 남았다.
          테스트를 숨기면 부정행위는 거의 사라졌지만 정상적인 성능도 떨어졌다. 그래서 잠금(테스트 수정 차단), 홀드아웃(에이전트가 보지
          못한 시나리오), 뮤테이션(특수 처리한 구현을 찾아냄)을 겹친다. 부정행위를 찾는 EvilGenie 벤치마크도 홀드아웃 테스트, LLM
          판정자, 테스트 파일 편집 감지를 함께 썼다(
          <a href="https://arxiv.org/html/2511.21654v1" className={link}>
            EvilGenie
          </a>
          ).
        </Callout>
      </Section>

      <Section label="비교" title="커버리지가 같아도 버그를 잡는 힘은 다르다">
        <OutcomeTable
          actionLabel="확인한 것"
          columns={["약한 단언형", "현재 출력 복사형", "명세 기반형"]}
          rows={[
            {
              action: "원래 구현에서 돌린다",
              results: ["통과, 분기 커버리지 100%", "통과, 분기 커버리지 100%", "통과, 분기 커버리지 100%"],
            },
            {
              action: "뮤턴트 여섯 개를 하나씩 넣는다",
              results: [
                "1개만 잡는다. 도서산간 배송비가 음수가 되는 경우만 0 이상 단언에 걸린다",
                "5개를 잡는다. 50,000원 경계를 넣지 않아 M1을 놓친다",
                "6개를 모두 잡는다",
              ],
            },
            {
              action: "구현에 원래부터 버그가 있었다면",
              results: [
                "버그와 상관없이 통과한다",
                "기대값을 구현에서 가져왔으므로 버그가 난 값을 정답으로 적는다",
                "명세와 다른 값이 나오면 바로 실패한다",
              ],
            },
          ]}
        />
        <p>
          AI가 짠 테스트를 평가할 때 &quot;모두 통과한다&quot;와 &quot;커버리지 100%&quot;는 출발점일 뿐이다. 판단의 근거는 &quot;버그를
          넣었을 때 실패하는가&quot;(뮤테이션 점수)와 &quot;기대값이 어디서 왔는가&quot;(명세)다. 커버리지는 테스트가 아예 지나가지 않은
          곳을 찾는 데 쓰고, 검출력은 뮤테이션으로 잰다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              뮤테이션 테스트는 느리다. 뮤턴트마다 테스트를 다시 돌리므로 코드가 커지면 몇 분에서 몇 시간이 걸린다. 그래서 바뀐 파일과
              줄에만 돌린다.
            </li>
            <li>
              동작이 바뀌지 않는 뮤턴트(equivalent mutant)는 잡을 수 없다. 점수 100%를 목표로 두면 이런 뮤턴트를 잡으려고 의미 없는
              테스트가 생긴다. 살아남은 뮤턴트는 사람이 보고 판단한다.
            </li>
            <li>
              명세 기반 테스트는 명세만큼만 좋다. 명세에 도서산간 회원의 규칙이 빠져 있으면 세 묶음 모두 그 경우를 모른다.
            </li>
            <li>국내 기업이 AI가 짠 테스트에 뮤테이션 점수를 게이트로 쓴다는 공개 사례는 이번 조사에서 찾지 못했다.</li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/frontend-testing/ai-harness" className={link}>
          ← 13.6 AI 하네스: 테스트를 에이전트의 피드백 루프로
        </Link>
        <Link href="/topics/frontend-testing" className={link}>
          프론트엔드 테스트 개요 →
        </Link>
      </PostFooter>
    </article>
  );
}
