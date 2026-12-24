import Link from "next/link";
import { BookSource } from "@/components/book-source";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { EffectOrderDiagram } from "./_components/effect-order-diagram";

const link = "underline underline-offset-4";

export default function UseEffectPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="React · Next.js · useEffect"
        title="useEffect"
        summary="문서 제목, 타이머, 서버 연결처럼 React가 관리하지 않는 것은 렌더만으로 바꿀 수 없습니다. useEffect는 화면을 반영한 뒤 이런 외부 대상을 지금 props와 state에 맞춥니다. 실행 시점을 정하는 의존성 배열과 정리하는 cleanup을 정리합니다."
      />

      <Section title="왜 필요한가">
        <p>
          컴포넌트 함수는 화면을 계산하는 일만 해야 합니다. React가 렌더를 여러 번 하거나 중간에 버릴 수 있기 때문입니다. 렌더
          중에 채팅 서버에 연결하면 화면에 나오지 않은 렌더에서도 연결이 생깁니다.
        </p>
        <p>
          이렇게 화면 계산 말고 바깥에 영향을 주는 일을 부수 효과라고 합니다. <code>useEffect</code>에 넘긴 함수는 React가 DOM을
          바꾼 다음에 실행됩니다. 이 함수를 effect라고 부릅니다.
        </p>
        <EffectOrderDiagram />
      </Section>

      <Section title="핵심 개념">
        <SubSection title="effect와 cleanup을 짝으로 쓴다">
          <p>effect가 돌려준 함수가 cleanup입니다. 연결하면 끊고, 시작하면 멈추는 코드를 여기에 적습니다.</p>
          <CodeBlock title="사용 예">{`
// connectRoom(roomId): 채팅방에 연결하고, 연결을 끊는 disconnect를 가진 객체를 돌려준다
useEffect(() => {
  const connection = connectRoom(roomId);
  return () => connection.disconnect(); // [!code highlight]
}, [roomId]);
`}</CodeBlock>
        </SubSection>

        <SubSection title="의존성 배열이 다시 실행할 때를 정한다">
          <p>
            React는 렌더할 때마다 배열의 값을 이전 렌더와 <code>Object.is</code>로 비교합니다. 하나라도 다르면 cleanup과 effect를
            차례로 실행합니다.
          </p>
          <OutcomeTable
            actionLabel="두 번째 인자"
            columns={["effect 실행", "쓰는 경우"]}
            rows={[
              { action: "없음", results: ["렌더할 때마다 실행합니다", "거의 쓰지 않습니다"] },
              {
                action: <code>[]</code>,
                results: ["마운트할 때 실행합니다", "props와 state를 읽지 않는 effect에 씁니다"],
              },
              {
                action: <code>[roomId]</code>,
                results: ["마운트할 때와 roomId가 바뀔 때 실행합니다", "effect가 읽는 값을 모두 적습니다"],
              },
            ]}
          />
          <p>
            배열은 실행 횟수를 고르는 옵션이 아닙니다. effect 안에서 읽은 props, state, 컴포넌트 안의 함수를 그대로 적는
            목록입니다. ESLint의 <code>react-hooks/exhaustive-deps</code> 규칙이 빠진 값을 알려 줍니다.
          </p>
        </SubSection>

        <SubSection title="서로 다른 일은 effect를 나눈다">
          <p>
            문서 제목과 채팅 연결을 한 effect에 넣으면 제목만 바뀌어도 연결을 끊었다가 다시 맺습니다. effect마다 맞추는 대상이
            하나면 의존성도 그 대상에 필요한 값만 남습니다. custom hook으로 옮기기도 쉽습니다.
          </p>
        </SubSection>

        <SubSection title="effect가 필요 없는 경우">
          <ul className="list-disc space-y-1 pl-5">
            <li>다른 값에서 계산할 수 있는 값은 렌더하면서 계산합니다.</li>
            <li>버튼을 눌렀을 때 할 일은 이벤트 핸들러에 적습니다.</li>
            <li>화면을 그리기 전에 크기를 재야 하면 <code>useLayoutEffect</code>를 씁니다.</li>
          </ul>
          <p>
            effect 안에서 state를 바꾸면 렌더가 한 번 더 일어납니다. 이 과정과 무한 렌더링은{" "}
            <Link href="/topics/render-cycle" className={link}>
              11 렌더링 사이클
            </Link>
            에서 다룹니다.
          </p>
        </SubSection>
      </Section>

      <Section title="주의할 점">
        <Callout title="개발 모드에서는 마운트할 때 두 번 실행된다">
          StrictMode는 effect를 실행하고, cleanup을 부르고, 다시 실행합니다. cleanup이 빠졌는지 찾기 위한 동작입니다. 두 번 실행돼서
          문제가 생기면 실행을 막지 말고 cleanup을 고치세요. 프로덕션에서는 한 번만 실행됩니다.
        </Callout>
        <Callout title="effect 함수를 async로 만들지 않는다">
          <code>async</code> 함수는 항상 Promise를 돌려줍니다. React는 effect가 돌려준 값을 cleanup 함수로 쓰므로 오류가 납니다.
          안에서 <code>async</code> 함수를 만들어 부릅니다.
        </Callout>
        <Callout title="데이터 요청은 effect보다 나은 방법을 먼저 찾는다">
          책은 effect에서 데이터를 불러옵니다. 지금은 React 문서도 프레임워크의 데이터 읽기나 캐시 라이브러리를 먼저 권합니다.
          Next.js에서는 Server Component에서 읽거나,{" "}
          <Link href="/topics/third-party-hooks/query-cache" className={link}>
            37.2 TanStack Query
          </Link>
          를 씁니다. effect로 직접 요청할 때 필요한 처리는 31.2에서 확인합니다.
        </Callout>
      </Section>

      <Section title="실습">
        <ol className="space-y-2">
          <li>
            <Link href="/topics/use-effect/dependencies" className={link}>
              31.1 의존성 배열과 cleanup의 실행 순서
            </Link>
          </li>
          <li>
            <Link href="/topics/use-effect/request-status" className={link}>
              31.2 요청의 로딩·성공·실패 구분하기
            </Link>
          </li>
        </ol>
        <BookSource book="hooks-in-action" chapter={4} title="부수 효과 활용하기" />
      </Section>

      <PostFooter>
        <Link href="/topics/use-reducer" className={link}>
          ← 이전 주제: useReducer
        </Link>
        <Link href="/topics/use-effect/dependencies" className={link}>
          다음: 의존성 배열과 cleanup →
        </Link>
      </PostFooter>
    </article>
  );
}
