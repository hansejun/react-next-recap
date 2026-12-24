import Link from "next/link";
import { BookSource } from "@/components/book-source";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { ProviderTreeDiagram } from "./_components/provider-tree-diagram";

const link = "underline underline-offset-4";

export default function ContextProviderPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="React · Next.js · Context Provider"
        title="Context Provider"
        summary="로그인한 사용자는 머리글, 프로필, 예약 상세처럼 멀리 떨어진 화면이 함께 읽습니다. Context로 내려 주면 중간 컴포넌트가 props를 전달하지 않아도 됩니다. 값을 관리하는 코드를 Provider 컴포넌트로 모으는 방법을 정리합니다."
      />

      <Section title="왜 필요한가">
        <p>
          사용자 정보를 props로 내려 주면 쓰지 않는 컴포넌트까지 모두 받아서 넘겨야 합니다. Context는 트리 위쪽의 Provider가 넣은
          값을 아래쪽 컴포넌트가 직접 읽게 합니다. 기본 동작과 API는{" "}
          <Link href="/topics/context-state" className={link}>
            19 Context로 상태 공유하기
          </Link>
          에 정리했습니다.
        </p>
        <p>
          Context는 값을 전달하기만 합니다. 값을 저장하고 바꾸는 일은 state가 맡습니다. 이 state를 어느 컴포넌트에 두느냐에 따라
          사용자를 바꿀 때 렌더되는 범위가 달라집니다.
        </p>
        <ProviderTreeDiagram />
      </Section>

      <Section title="핵심 개념">
        <SubSection title="Provider 컴포넌트가 state와 value를 함께 맡는다">
          <p>
            state, Context에 넣는 코드, 처음 값을 불러오는 코드를 컴포넌트 하나에 모읍니다. 책은 이것을 커스텀 프로바이더라고
            부릅니다. 쓰는 쪽은 화면을 감싸기만 합니다.
          </p>
          <CodeBlock title="사용 예">{`
function App() {
  return (
    <UserProvider>
      <Header />
      <ReservationPage />
    </UserProvider>
  );
}
`}</CodeBlock>
        </SubSection>

        <SubSection title="무엇을 Context에 넣을지 고른다">
          <OutcomeTable
            actionLabel="값"
            columns={["Context가 맞는지", "이유"]}
            rows={[
              {
                action: "로그인 사용자, 언어, 테마",
                results: ["맞습니다", "여러 곳에서 읽고 자주 바뀌지 않습니다"],
              },
              {
                action: "부모와 자식 사이의 선택",
                results: ["props가 낫습니다", "어디서 온 값인지 코드에서 바로 보입니다"],
              },
              {
                action: "입력값, 마우스 위치",
                results: ["다른 방법을 먼저 봅니다", "바뀔 때마다 읽는 컴포넌트가 모두 렌더됩니다"],
              },
              {
                action: "서버에서 받은 목록",
                results: ["캐시 라이브러리가 낫습니다", "다시 가져오기와 실패 처리가 필요합니다"],
              },
            ]}
          />
        </SubSection>

        <SubSection title="값과 바꾸는 함수를 나눈다">
          <p>
            사용자를 바꾸는 버튼은 지금 사용자가 누구인지 몰라도 됩니다. <code>user</code>와 <code>setUser</code>를 한 객체로 넣으면
            이 버튼도 사용자가 바뀔 때마다 렌더됩니다. Context를 둘로 나누면 버튼은 렌더되지 않습니다. 나누는 과정은{" "}
            <Link href="/topics/context-state/splitting-context" className={link}>
              19.1 Context 나누기
            </Link>
            에서 데모로 비교했습니다.
          </p>
        </SubSection>

        <SubSection title="React 19에서는 Provider를 붙이지 않아도 된다">
          <p>
            책은 <code>{"<UserContext.Provider value={user}>"}</code>로 씁니다. React 19에서는 Context 객체를 바로 컴포넌트로 쓸 수
            있습니다. 이전 표기도 그대로 동작합니다.
          </p>
          <CodeBlock title="React 19의 표기">{`
<UserContext.Provider value={user}>{children}</UserContext.Provider> // [!code --]
<UserContext value={user}>{children}</UserContext> // [!code ++]
`}</CodeBlock>
        </SubSection>
      </Section>

      <Section title="주의할 점">
        <Callout title="Provider 밖에서 읽으면 기본값이 나온다">
          <code>createContext</code>에 넘긴 기본값은 위에 Provider가 하나도 없을 때 쓰입니다. 오류가 나지 않아 Provider를 빠뜨린
          실수를 놓치기 쉽습니다. 오류로 드러내는 방법은{" "}
          <Link href="/topics/context-state/state-context-factory" className={link}>
            19.2
          </Link>
          에 있습니다.
        </Callout>
        <Callout title="Next.js에서는 Provider를 Client Component로 만든다">
          Provider 파일에 <code>&quot;use client&quot;</code>를 적습니다. <code>children</code>으로 받은 Server Component는 그대로 서버에서
          렌더됩니다. Provider로 감쌌다고 아래 화면이 모두 Client Component가 되지는 않습니다.
        </Callout>
        <Callout title="브라우저에 저장한 사용자로 권한을 판단하지 않는다">
          Context의 값은 화면을 고르는 데만 씁니다. 수정과 삭제 권한은 서버가 요청마다 다시 확인해야 합니다.
        </Callout>
      </Section>

      <Section title="실습">
        <ol className="space-y-2">
          <li>
            <Link href="/topics/context-provider/provider-component" className={link}>
              35.1 state를 Provider 컴포넌트로 옮기기
            </Link>
          </li>
        </ol>
        <BookSource book="hooks-in-action" chapter={8} title="컨텍스트 API로 상태 관리하기" />
      </Section>

      <PostFooter>
        <Link href="/topics/use-memo" className={link}>
          ← 이전 주제: useMemo
        </Link>
        <Link href="/topics/context-provider/provider-component" className={link}>
          다음: Provider 컴포넌트로 옮기기 →
        </Link>
      </PostFooter>
    </article>
  );
}
