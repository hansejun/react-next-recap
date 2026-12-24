import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { ChatDemo } from "./_components/chat-demo";

const link = "underline underline-offset-4";

export default function DependenciesPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="useEffect · 31.1"
        title="의존성 배열과 cleanup의 실행 순서"
        summary="채팅방을 옮겼는데 이전 방의 알림이 계속 옵니다. 의존성 배열에서 방 이름을 빠뜨렸거나, 이전 연결을 끊지 않았기 때문입니다. 두 실수가 화면에 어떻게 다르게 나타나는지 비교합니다."
      />

      <Section label="문제" title="방을 옮겨도 이전 방의 알림이 온다">
        <p>
          보고 있는 채팅방에 연결해 알림을 받는 화면입니다. 같은 방 이름을 세 가지 effect에 넘겼습니다. 카드에는 지금 연결되어
          있는 방이 나옵니다.
        </p>
        <ChatDemo />
        <p>
          첫 번째 카드는 처음 방에 머뭅니다. 두 번째 카드는 옮긴 방에도 연결하지만 이전 연결이 남습니다. 방을 옮길수록 받는
          알림이 늘어납니다.
        </p>
      </Section>

      <Section label="해결" title="읽는 값을 모두 적고, 시작한 일은 cleanup에서 끝낸다">
        <SubSection title="1. 의존성을 빠뜨린 effect">
          <p>
            아래 코드의 <code>server.connect(room)</code>은 방에 연결하고, 연결을 끊는 <code>disconnect</code>가 든 객체를
            돌려줍니다. 배열이 비어 있으면 React는 이 effect를 마운트할 때만 실행합니다. effect는 처음 렌더의 <code>room</code>
            만 읽습니다.
          </p>
          <CodeBlock title="use-effect/dependencies/_components/chat-demo.tsx">{`
useEffect(() => {
  const connection = server.connect(room);
  return () => connection.disconnect();
}, []); // [!code --]
}, [room]); // [!code ++]
`}</CodeBlock>
        </SubSection>
        <SubSection title="2. cleanup이 없는 effect">
          <p>
            <code>[room]</code>을 적으면 방이 바뀔 때 effect가 다시 실행됩니다. 하지만 React는 이전 effect가 무엇을 시작했는지
            모릅니다. 끊는 방법은 cleanup으로 알려 줘야 합니다.
          </p>
          <CodeBlock title="use-effect/dependencies/_components/chat-demo.tsx">{`
useEffect(() => {
  server.connect(room); // [!code --]
  const connection = server.connect(room); // [!code ++]
  return () => connection.disconnect(); // [!code ++]
}, [room]);
`}</CodeBlock>
        </SubSection>
        <SubSection title="3. 방을 옮길 때 실행되는 순서">
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              React가 <code>room = &quot;개발&quot;</code>로 렌더하고 DOM을 바꿉니다.
            </li>
            <li>
              이전 렌더의 cleanup을 실행합니다. 이 함수는 디자인 방의 연결을 기억합니다.
            </li>
            <li>새 effect를 실행해 개발 방에 연결합니다.</li>
          </ol>
          <p>
            effect가 여러 개면 React는 다시 실행할 effect의 cleanup을 모두 마친 뒤에 새 effect를 실행합니다.
          </p>
        </SubSection>
      </Section>

      <Section label="성과" title="보고 있는 방 하나에만 연결된다">
        <OutcomeTable
          columns={["deps []", "[room], cleanup 없음", "[room] + cleanup"]}
          rows={[
            {
              action: "디자인에서 개발로 옮긴다",
              results: ["디자인 방에 연결되어 있습니다", "두 방에 모두 연결되어 있습니다", "개발 방에만 연결되어 있습니다"],
            },
            {
              action: "공지까지 옮긴다",
              results: ["여전히 디자인 방입니다", "세 방에 모두 연결되어 있습니다", "공지 방에만 연결되어 있습니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              의존성에 렌더마다 새로 만드는 객체나 함수가 있으면 방이 그대로여도 연결을 다시 맺습니다. 함수 참조를 유지하는
              방법은{" "}
              <Link href="/topics/sharing-state/stable-callback" className={link}>
                33.2
              </Link>
              에 있습니다.
            </li>
            <li>
              effect 안에서 최신 값은 읽되 그 값 때문에 다시 연결하고 싶지 않을 때도 있습니다. React 19.2부터는{" "}
              <code>useEffectEvent</code>로 그 부분을 나눌 수 있습니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/use-effect" className={link}>
          ← 개요: useEffect
        </Link>
        <Link href="/topics/use-effect/request-status" className={link}>
          다음: 요청 상태 구분하기 →
        </Link>
      </PostFooter>
    </article>
  );
}
