import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { SourceNote } from "../_components/source-note";
import { HookPolicyDemo } from "./_components/hook-policy-demo";

const link = "underline underline-offset-4";
const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const KNOWLEDGE: { code: string; document: string }[] = [
  { code: "컴포넌트가 받는 props", document: "이 구조를 선택한 이유" },
  { code: "API 요청과 응답의 타입", document: "여러 구현 중 앞으로 따라야 할 것" },
  { code: "함수와 파일 목록", document: "공통화를 검토하는 시점과 판단 기준" },
  { code: "패키지 버전", document: "예외를 허용하는 조건" },
];

export default function DiscoverablePage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="AI 시대의 프론트엔드 아키텍처 · 14.1"
        title="AI가 설계 기준을 찾게 하기: 문서, 생성 코드, 정책 훅"
        summary="프로젝트에 매장 목록을 조회하는 훅이 둘 있으면 AI는 어느 것을 써야 하는지 모릅니다. 둘 다 타입 검사를 통과하고 화면도 그려집니다. 그래서 정해진 규칙으로 만들 수 있는 코드는 생성기에 맡기고, 재시도 같은 정책은 훅에 담고, 어느 훅을 쓸지는 문서에 적습니다."
      />

      <Section label="문제" title="AI가 고른 코드도 동작하지만 팀의 정책은 빠져 있다">
        <SubSection title="상황: 매장 목록을 조회하는 훅이 둘 있다">
          <p>
            <code>useGetStores()</code>는 API 명세에서 자동으로 만든 훅이고, <code>useStoreList()</code>는 팀이 그 훅을 감싸 만들었습니다. 새 대화에서 시작한 AI가 매장 화면을 만든다면 둘 중 무엇을 골라도 이상하지 않습니다. 이름도 비슷하고, 돌려주는
            데이터도 같습니다.
          </p>
          <p>
            차이는 서버가 제때 응답하지 못할 때 나타납니다. 발표자의 팀은 서버가 이미 타임아웃을 처리하는 상황을 고려해야 했습니다.
            이때 브라우저가 무조건 다시 요청하면 밀려 있는 서버에 부하를 더합니다.
          </p>
        </SubSection>
        <SubSection title="직접 확인하기">
          <p>
            서버 응답만 흉내 냈고, 재시도는 실제 TanStack Query가 합니다. 재시도 사이에 기다리는 시간은 기본값보다 짧게 줄였습니다.
          </p>
          <HookPolicyDemo />
          <p>
            생성된 훅은 재시도를 따로 정하지 않았으므로 TanStack Query의 기본값을 따릅니다. 기본값은 실패한 요청을 세 번 더 보내는
            것이어서 모두 네 번 요청합니다. 코드 리뷰에서 화면만 확인하면 두 훅의 차이를 찾을 수 없습니다.
          </p>
        </SubSection>
      </Section>

      <Section label="해결" title="정책은 코드에 담고, 무엇을 쓸지는 문서에 적는다">
        <SubSection title="1. 코드를 읽어도 알 수 없는 것만 문서에 쓴다">
          <p>
            발표자는 레이어마다 <code>README.md</code>를 두면서 내용을 골랐습니다. 왼쪽은 코드에 이미 있어서 문서에 옮기면 코드가
            바뀔 때마다 함께 고쳐야 합니다. 문서에는 오른쪽을 씁니다.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="w-1/2 py-2 pr-4 font-medium">코드에서 확인</th>
                  <th className="py-2 font-medium">문서에 남김</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {KNOWLEDGE.map((row) => (
                  <tr key={row.code}>
                    <td className="py-3 pr-4 text-neutral-600 dark:text-neutral-400">{row.code}</td>
                    <td className="py-3 font-medium text-foreground">{row.document}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            예를 들어 &quot;<code>archetypes</code>는 화면 패턴을 관리하는 곳&quot;이라고만 쓰면 새 화면을 만들 때 도움이 되지
            않습니다. 발표자의 팀은 비슷한 화면 흐름이 두 번째로 필요해졌을 때 공통화를 검토했습니다. 이 시점과 참고할 구현을 함께
            적으면 AI가 기존 패턴을 쓸지, 기능 안에 따로 만들지 고를 수 있습니다.
          </p>
        </SubSection>

        <SubSection title="2. AGENTS.md에는 문서의 위치를 적는다">
          <p>
            <code>AGENTS.md</code>는 AI 도구가 작업을 시작할 때 읽는 지침 파일입니다. 여기에 모든 기준을 넣지 않고 공통 규칙과 참고할
            문서의 위치를 적습니다. 공통 버튼의 스타일을 고치는 작업에 매장 기능의 문서까지 필요하지는 않기 때문입니다. 아래는 이
            방식을 옮겨 본 예입니다.
          </p>
          <CodeBlock title="AGENTS.md (예시)" lang="markdown">{`
## 작업 전에 읽을 문서

- 업무 기능을 만들거나 고칠 때: src/features/README.md와 해당 기능 폴더의 README.md
- 공통 UI를 고칠 때: src/primitives/README.md
- 화면 패턴을 만들거나 고칠 때: src/archetypes/README.md
`}</CodeBlock>
          <p>
            OpenAI도 하나의 큰 <code>AGENTS.md</code>를 써 보고 실패한 뒤, 백과사전이 아니라 목차로 쓰게 됐다고 밝혔습니다(
            <a href="https://openai.com/index/harness-engineering/" className={link}>
              Harness engineering
            </a>
            ). 다만 문서의 위치를 적어도 AI가 그 문서를 반드시 읽는다는 보장은 없습니다.
          </p>
          <p>
            특정 작업에만 필요한 절차는{" "}
            <Term description="작업 절차와 참고 자료를 폴더 하나에 담은 것. AI는 이름과 설명을 먼저 보고, 지금 작업과 관련이 있을 때만 본문을 읽습니다.">
              Agent Skills
            </Term>
            로 옮깁니다. AI는 스킬의 이름과 설명만 먼저 보고, 관련이 있을 때 본문(<code>SKILL.md</code>)을 읽습니다. 라이브러리
            사용법에는 TanStack Intent를 썼습니다. npm 패키지에 함께 배포된 스킬을 찾아 주는 도구라서, AI가 설치된 버전에 맞는
            사용법을 읽습니다(
            <a href="https://tanstack.com/intent/latest/docs/overview" className={link}>
              공식 문서
            </a>
            ).
          </p>
        </SubSection>

        <SubSection title="3. 규칙이 정해진 코드는 생성기로 만든다">
          <p>
            같은 API 명세를 주어도 AI는 실행할 때마다 <code>StoreResponse</code>, <code>Store</code>, <code>StoreDto</code>처럼 다른
            이름을 붙일 수 있습니다. 틀린 코드는 아니지만 프로젝트에 규칙이 여러 개 생깁니다. 명세가 있고 변환 규칙도 정할 수
            있다면 AI가 작성할 필요가 없습니다.
          </p>
          <p>
            발표자의 팀은 Orval을 썼습니다. OpenAPI 명세를 읽어 TypeScript 타입, API 호출 함수, TanStack Query 훅과 쿼리 키를 만드는
            도구입니다. 명세가 바뀌면 AI에게 다시 부탁하지 않고 생성 스크립트를 실행합니다. 명세, 설정, 생성기 버전이 같으면 결과도
            같습니다.
          </p>
        </SubSection>

        <SubSection title="4. 요청 정책은 생성된 훅을 감싸서 담는다">
          <p>
            재시도 조건과 기다릴 시간은 API 명세에 없습니다. 그래서 생성된 훅을 서비스용 훅으로 감싸고 정책을 넣습니다. 화면에서는
            아래 한 줄만 씁니다.
          </p>
          <CodeBlock title="사용 예">{`
const { data } = useStoreList();
`}</CodeBlock>
          <p>
            아래는 발표의 축약 코드에 조건을 채운 예입니다. 실제 정책값은 공개되지 않아서, 재시도 횟수와 시간은 예시로 정했습니다.
          </p>
          <CodeBlock title="features/stores/storeApi.ts (예시)" lang="ts">{`
import type { AxiosError } from "axios";
import { useGetStores } from "@/api/generated/stores"; // Orval이 만든 훅

const TIMEOUT_MS = 5_000;

// TanStack Query가 요청이 실패할 때마다 부른다. true를 돌려주면 다시 요청한다
function shouldRetry(failureCount: number, error: AxiosError) {
  // 서버(504)나 브라우저(ECONNABORTED)에서 시간을 넘긴 요청은 다시 보내지 않는다
  const timedOut = error.response?.status === 504 || error.code === "ECONNABORTED";
  return !timedOut && failureCount < 2;
}

export function useStoreList() {
  return useGetStores({
    query: { retry: shouldRetry }, // [!code highlight]
    axios: { timeout: TIMEOUT_MS }, // [!code highlight]
  });
}
`}</CodeBlock>
          <p>화면이 늘어도 재시도 조건을 다시 구현하지 않습니다. 정책을 바꿀 때도 이 파일만 고칩니다.</p>
        </SubSection>

        <SubSection title="5. 어느 훅을 쓸지 문서로 알려 준다">
          <p>
            감싼 훅을 만들면 매장 목록을 조회하는 훅이 둘이 됩니다. AI가 고를 기준이 필요하므로 기능 폴더의 문서에 적습니다. 아래는
            발표에 나온 문서입니다.
          </p>
          <CodeBlock title="features/stores/README.md (발표의 예시)" lang="markdown">{`
# 매장 API 사용 기준

매장 목록 조회는 useStoreList()를 사용합니다.
생성 Hook을 직접 호출하지 않습니다.

# 사용 예제

StorePage.tsx
`}</CodeBlock>
          <p>
            재시도 조건은 문서에 옮기지 않았습니다. 코드에 이미 있기 때문입니다. 발표자는 이 구분을 &quot;문서에는 사용 경로를,
            코드에는 정책 자체를&quot;이라고 정리했습니다.
          </p>
        </SubSection>
      </Section>

      <Section label="비교" title="말로 하던 설명을 어디에 옮기느냐에 따라 AI가 읽는 것이 달라진다">
        <OutcomeTable
          actionLabel="정할 것"
          columns={["대화에서 매번 설명", "개발 환경에 남김"]}
          rows={[
            {
              action: "어떤 버튼을 쓸지",
              results: ["새 대화를 시작할 때마다 기존 버튼을 쓰라고 말합니다", "공통 UI 문서에서 구현과 사용 예제를 찾습니다"],
            },
            {
              action: "API 타입과 훅의 모양",
              results: ["AI가 작성할 때마다 이름과 구조가 달라질 수 있습니다", "생성기가 같은 명세에서 같은 코드를 만듭니다"],
            },
            {
              action: "타임아웃 뒤 재시도",
              results: ["빠뜨리면 기본값대로 네 번 요청합니다", "감싼 훅을 쓰면 한 번만 요청하고 멈춥니다"],
            },
            {
              action: "저장을 두 번 누를 때의 동작",
              results: ["사람이 정합니다", "여전히 사람이 정합니다. 정한 뒤에는 테스트로 남깁니다(14.2)"],
            },
          ]}
        />
        <p>
          옮길 곳은 내용으로 고릅니다. 규칙대로 만들 수 있으면 생성기에, 실행되는 정책이면 코드에, 고르는 기준이면 문서에 둡니다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              문서에 적어도 AI가 지키지 않을 수 있습니다. 발표자도 공통 컴포넌트와 가이드를 모두 준비한 뒤에 AI가 화면 제목을 직접
              구현한 일을 겪었습니다. 이 문제는{" "}
              <Link href="/topics/ai-architecture/guardrails" className={link}>
                14.2
              </Link>
              에서 다룹니다.
            </li>
            <li>문서가 코드와 달라지는 것을 막는 방법은 발표에 나오지 않았습니다.</li>
            <li>문서를 둔 뒤 다시 설명하는 횟수가 얼마나 줄었는지는 공개되지 않았습니다.</li>
          </ul>
        </Callout>
        <SourceNote>훅 이름과 문서는 발표의 설명용 예시이고, 데모의 서버와 재시도 조건은 새로 만들었습니다.</SourceNote>
      </Section>

      <PostFooter>
        <Link href="/topics/ai-architecture" className={link}>
          ← AI 시대의 프론트엔드 아키텍처 개요
        </Link>
        <Link href="/topics/ai-architecture/guardrails" className={link}>
          14.2 설계 기준을 검사로 지키기 →
        </Link>
      </PostFooter>
    </article>
  );
}
