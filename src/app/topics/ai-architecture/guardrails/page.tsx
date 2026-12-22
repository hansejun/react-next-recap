import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { SourceNote } from "../_components/source-note";
import { DoubleSaveDemo } from "./_components/double-save-demo";
import { SaveTestDemo } from "./_components/save-test-demo";

const link = "underline underline-offset-4";
const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const MESSAGE: { role: string; text: string }[] = [
  { role: "무엇을 위반했는지", text: "'@/api/generated/stores' import is restricted from being used." },
  { role: "왜 안 되는지", text: "Direct imports bypass the service retry and timeout policies." },
  { role: "어떻게 고치는지", text: "Use useStoreList() instead." },
  { role: "어디를 참고하는지", text: "See features/stores/README.md" },
];

export default function GuardrailsPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="AI 시대의 프론트엔드 아키텍처 · 14.2"
        title="설계 기준을 검사로 지키기: 린트 메시지, 테스트, 필수 CI"
        summary="문서에 기준을 적어도 AI는 일부만 따르거나, 예전에 정한 동작을 지우기도 합니다. 그때마다 사람이 찾아서 다시 설명하면 문서를 쓰기 전과 같습니다. 코드로 판정할 수 있는 기준은 린트와 테스트로 옮기고, 실패 메시지에 고치는 방법까지 담고, PR에서는 반드시 실행되게 합니다."
      />

      <Section label="문제" title="기준을 알려 줘도 위반은 사람이 찾아야 한다">
        <SubSection title="상황: 공통 패키지를 일부만 썼다">
          <p>
            발표자는 AI가 만든 화면을 보고 &quot;ui가 너무 다른데. package 쓴거 맞아?&quot;라고 물었습니다. AI는 탭과 배지에는 공통
            컴포넌트를 썼지만 화면 제목은 직접 구현했다고 답했습니다. 공통 컴포넌트도 가이드도 있었지만, 위반을 찾고 다시 설명하는
            일은 사람이 했습니다.
          </p>
          <p>
            한 번 정한 동작도 사라질 수 있습니다. 처음 화면을 만들 때 &quot;저장을 두 번 눌러도 요청은 한 번만&quot;이라고
            설명했습니다. 나중에 &quot;영업시간에 유효성 검사를 추가해 줘&quot;라고만 요청하면, AI는 예전 요구사항을 모른 채 저장
            함수를 고칩니다.
          </p>
        </SubSection>
        <SubSection title="직접 확인하기">
          <p>
            두 번째 화면은 유효성 검사를 추가하면서 중복 요청을 막던 조건이 지워진 상황을 재현했습니다. 저장 함수는 실제로 두 번
            실행합니다.
          </p>
          <DoubleSaveDemo />
        </SubSection>
      </Section>

      <Section label="해결" title="판정할 수 있는 기준은 코드로 검사하고, 결과를 AI에게 돌려준다">
        <SubSection title="1. 기준을 둘로 나눈다">
          <p>
            발표자는 코드 리뷰에서 자신이 무엇을 확인하는지 먼저 살폈습니다. 금지한 경로를 import했는지, 저장 요청이 한 번만
            나가는지는 코드로 맞고 틀림을 가릴 수 있습니다. 반면 공통 제목을 써야 하는 화면이었는지는 요구사항을 함께 봐야
            합니다. 앞의 것은 린트와 테스트로, 뒤의 것은 AI와 사람의 리뷰로 확인합니다.
          </p>
        </SubSection>

        <SubSection title="2. 린트 메시지에 고치는 방법을 담는다">
          <p>
            14.1에서 매장 목록은 <code>useStoreList()</code>로 조회하기로 했습니다. 생성된 훅을 직접 써도 타입 검사는 통과합니다.
            하지만 import 경로로 구분할 수 있으므로 ESLint의 <code>no-restricted-imports</code> 규칙으로 막습니다. 규칙은 화면 파일에만
            적용합니다. 감싸는 훅이 있는 <code>storeApi.ts</code>는 생성된 훅을 import해야 하기 때문입니다.
          </p>
          <CodeBlock title="eslint.config.mjs (예시)" lang="js">{`
export default [
  {
    files: ["src/features/**/*Page.tsx"],
    rules: {
      "no-restricted-imports": ["error", {
        paths: [{
          name: "@/api/generated/stores",
          // ESLint의 기본 문장 뒤에 이어서 출력된다
          message: // [!code highlight]
            "Direct imports bypass the service retry and timeout policies. " + // [!code highlight]
            "Use useStoreList() instead. " + // [!code highlight]
            "See features/stores/README.md.", // [!code highlight]
        }],
      }],
    },
  },
];
`}</CodeBlock>
          <p>이 규칙을 실행하면 한 줄에 네 가지 정보가 나옵니다. 첫 문장은 ESLint가, 나머지는 위의 설정이 만듭니다.</p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="py-2 pr-4 font-medium">알려 주는 것</th>
                  <th className="py-2 font-medium">출력</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {MESSAGE.map((row) => (
                  <tr key={row.role}>
                    <td className="py-3 pr-4 font-medium whitespace-nowrap text-foreground">{row.role}</td>
                    <td className="py-3 font-mono text-xs leading-5">{row.text}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            예전에는 오류를 AI에게 붙여 넣고 고치는 방법을 사람이 설명했습니다. 이제는 AI가 검사 결과만 읽고 다음 수정을 시작할 수
            있습니다. OpenAI도 직접 만든 린트의 오류 메시지에 고치는 방법을 넣어 에이전트에게 전달한다고 밝혔습니다(
            <a href="https://openai.com/index/harness-engineering/" className={link}>
              Harness engineering
            </a>
            ).
          </p>
        </SubSection>

        <SubSection title="3. 한 번 정한 동작은 테스트로 남긴다">
          <p>
            &quot;저장을 두 번 눌러도 요청은 한 번만&quot;을 테스트로 옮깁니다. 첫 요청의 응답을 미뤄 둔 채 저장을 한 번 더 부르고,
            요청 횟수를 셉니다. 화면이나 서버는 확인하지 않고 저장 함수의 동작만 봅니다.
          </p>
          <CodeBlock title="save-store.test.ts" lang="ts">{`
test("응답이 오기 전에 다시 저장해도 요청은 한 번만 나간다", async () => {
  let requestCount = 0;
  let respond = () => {};
  // respond()를 부를 때까지 응답이 오지 않는다
  const response = new Promise<void>((resolve) => (respond = resolve));
  // createEditor(영업시간, 요청 함수)는 save()를 가진 객체를 돌려준다
  const editor = createEditor("10:00-22:00", () => {
    requestCount += 1;
    return response;
  });

  const first = editor.save();
  const second = editor.save(); // 응답이 오기 전에 한 번 더 저장한다
  respond();
  await Promise.all([first, second]);

  expect(requestCount).toBe(1); // [!code highlight]
});
`}</CodeBlock>
          <p>
            테스트를 만든 뒤에는 실제로 실패하는지도 확인합니다. 발표자는 중복 요청을 막는 조건문을 지우고 테스트를 다시 실행했습니다.
            요청이 두 번 나가면서 테스트가 실패했고, 조건문을 되돌리자 통과했습니다. 아래 데모에서 같은 실험을 할 수 있습니다.
          </p>
          <SaveTestDemo />
        </SubSection>

        <SubSection title="4. 맥락이 필요한 기준은 같은 문서를 읽는 AI가 리뷰한다">
          <p>
            화면 제목을 직접 구현한 것이 항상 잘못은 아닙니다. 공통 컴포넌트가 지원하지 않는 요구사항일 수 있습니다. 이런 기준을
            린트로 막으면 필요한 구현도 할 수 없습니다. 그래서 AI 리뷰에 맡기되, 코드를 쓰는 AI와 리뷰하는 AI가 같은{" "}
            <code>AGENTS.md</code>를 읽게 했습니다.
          </p>
          <p>
            리뷰에는 판단 근거를 남기게 합니다. &quot;공통 컴포넌트를 쓰지 않았습니다&quot;로 끝내지 않습니다. 공통{" "}
            <code>PageTitle</code>로 이 요구사항을 충족할 수 있는지 묻습니다. 근거 문서의 경로도 적습니다. 최종 승인은 AI 리뷰만으로
            정하지 않았습니다.
          </p>
        </SubSection>

        <SubSection title="5. 빠른 검사는 작업 중에, 필수 검사는 PR에서 실행한다">
          <p>
            모든 검사를 PR에서만 실행하면 AI가 결과를 늦게 받습니다. 그래서 바뀐 코드의 린트, 타입 검사, 관련 테스트는 작업 중에
            실행합니다. 그런데 &quot;로컬에서 검사하라&quot;고 안내해도 AI가 정말 실행했는지는 보장할 수 없습니다. 그래서 PR에서는
            CI가 반드시 실행하고, 통과해야 머지할 수 있게 했습니다.
          </p>
          <p>
            발표자의 프로젝트는 필수 검사가 <code>verify</code>, <code>e2e</code>, <code>visual</code> 세 개입니다.{" "}
            <code>verify</code>는 병렬로 실행한 정적 검사(<code>static</code>)와 단위 테스트(<code>unit</code>)의 결과를 모읍니다. 아래는 이
            구성을 GitHub Actions로 옮겨 본 예입니다.
          </p>
          <CodeBlock title=".github/workflows/ci.yml (예시, verify 부분)" lang="yaml">{`
jobs:
  # static(타입 검사, 린트)과 unit(단위 테스트) 정의는 생략. 둘은 동시에 실행된다
  verify:
    needs: [static, unit]
    if: always() # [!code highlight]
    runs-on: ubuntu-latest
    steps:
      # 둘 중 하나라도 success가 아니면 이 단계가 실패한다
      - run: |
          test "\${{ needs.static.result }}" = "success"
          test "\${{ needs.unit.result }}" = "success"
`}</CodeBlock>
          <p>
            <code>if: always()</code>가 없으면 <code>static</code>이 실패했을 때 <code>verify</code>를 건너뜁니다. GitHub은 건너뛴 작업을
            통과한 것으로 취급할 수 있어서, 필수 검사로 지정해도 머지가 막히지 않을 수 있습니다(
            <a
              href="https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/collaborating-on-repositories-with-code-quality-features/troubleshooting-required-status-checks"
              className={link}
            >
              GitHub 문서
            </a>
            ). 그래서 앞 작업이 실패해도 <code>verify</code>를 실행해 결과를 직접 확인합니다.
          </p>
        </SubSection>
      </Section>

      <Section label="비교" title="위반을 사람 대신 검사가 찾고, 고칠 방법도 함께 전달한다">
        <OutcomeTable
          actionLabel="AI가 한 일"
          columns={["문서만 있을 때", "검사를 더했을 때"]}
          rows={[
            {
              action: "생성된 훅을 화면에서 직접 import",
              results: ["타입 검사를 통과합니다. 리뷰에서 사람이 찾아야 합니다", "린트가 실패하고, 써야 할 훅과 참고 문서를 알려 줍니다"],
            },
            {
              action: "중복 요청 방지 조건을 삭제",
              results: ["화면이 같아서 저장을 두 번 눌러 봐야 압니다", "테스트가 “기대 1, 실제 2”로 실패합니다"],
            },
            {
              action: "공통 제목 대신 직접 구현",
              results: ["사람이 화면을 보고 이유를 묻습니다", "AI 리뷰가 근거 문서와 함께 확인을 요청합니다. 판단은 사람이 합니다"],
            },
            {
              action: "로컬 검사를 실행하지 않음",
              results: ["실행했는지 알 수 없습니다", "필수 CI를 통과하지 못하면 머지할 수 없습니다"],
            },
          ]}
        />
        <p>
          새 기준이 생기면 먼저 코드로 맞고 틀림을 가릴 수 있는지 봅니다. 가릴 수 있으면 린트나 테스트로 옮깁니다. 예외를 판단해야
          하면 리뷰에 남깁니다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              테스트는 적어 둔 동작만 지킵니다. 데모의 테스트는 저장 함수만 부르므로, 버튼이 그 함수에 잘못 연결된 문제는 찾지
              못합니다.
            </li>
            <li>
              린트 규칙은 등록한 경로만 막습니다. 새 API가 생성될 때 규칙에 추가하지 않으면 그 훅은 그대로 쓸 수 있습니다.
            </li>
            <li>
              AI가 테스트 자체를 고쳐 통과시키는 것은 여기서 막지 않습니다. 테스트를 잠그는 방법은{" "}
              <Link href="/topics/frontend-testing/ai-harness" className={link}>
                13.6
              </Link>
              에서 다룹니다.
            </li>
            <li>검사가 틀렸을 수도 있습니다. 14.3에서 확인합니다.</li>
          </ul>
        </Callout>
        <SourceNote>
          린트 출력은 위 설정과 같은 규칙을 직접 실행해 확인했습니다. CI 설정과 데모의 저장 함수는 발표 내용을 바탕으로 새로
          만들었습니다.
        </SourceNote>
      </Section>

      <PostFooter>
        <Link href="/topics/ai-architecture/discoverable" className={link}>
          ← 14.1 AI가 설계 기준을 찾게 하기
        </Link>
        <Link href="/topics/ai-architecture/evaluation" className={link}>
          14.3 검사와 리뷰를 평가하기 →
        </Link>
      </PostFooter>
    </article>
  );
}
