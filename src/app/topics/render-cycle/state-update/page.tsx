import Link from "next/link";
import { Callout, CodeBlock, MeasureNote, OutcomeTable, PostFooter, PostHeader, Section } from "@/components/post";
import { FlowPlayer } from "../_components/flow-player";
import { MEASURED } from "../_components/metric-definitions";
import { ChatDemo } from "./_components/chat-demo";
import { clickScenario } from "./_components/scenarios";

const { handler } = MEASURED.chat;

export default function StateUpdatePage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="렌더링 사이클 · 11.1"
        title="상태 변경이 DOM과 화면에 반영되는 순서"
        summary={`메시지를 추가하고 바로 맨 아래로 스크롤했는데 방금 보낸 메시지가 ${handler.gapPx}px 아래에 가려집니다. setState 다음 줄이 실행될 때는 DOM이 아직 이전 상태이기 때문입니다. 클릭에서 페인트까지 열 단계를 따라가며, 새 DOM에 접근할 수 있는 첫 시점을 찾습니다.`}
      />

      <Section label="문제" title="보낸 메시지가 화면 아래에 가려진다">
        <p>
          아래는 채팅 목록에 메시지를 추가하고 맨 아래로 스크롤하는 코드입니다. 순서대로 썼으니 잘 동작할 것 같지만, 버튼을 누르면
          항상 <strong>메시지 하나 높이만큼 덜</strong> 내려갑니다.
        </p>
        <CodeBlock title="state-update/_components/chat-demo.tsx (개선 전)">{`
const send = () => {
  setMessages((prev) => [...prev, message]);
  // 이 줄이 실행될 때 DOM에는 새 메시지가 없다
  list.scrollTop = list.scrollHeight; // [!code highlight]
};
`}</CodeBlock>
        <ChatDemo variant="handler" />
        <p>
          위 데모를 실행한 뒤의 기록을 보면, <code>setMessages</code>를 부른 직후에도 DOM의 메시지는 그대로 4개입니다. 렌더는{" "}
          <strong>핸들러가 끝난 다음</strong>에 시작되기 때문입니다.
        </p>
      </Section>

      <Section label="해결" title="새 DOM이 생기는 시점으로 옮긴다">
        <p>아래 도식에서 3번이 문제의 줄이 실행되는 단계이고, 새 DOM은 5번에서야 생깁니다.</p>
        <FlowPlayer
          scenarios={[clickScenario]}
          caption="5번부터 9번까지는 DOM과 화면이 다릅니다. 이 구간에서 DOM을 고치면 사용자는 고치기 전 모습을 보지 못합니다."
        />
        <p>
          스크롤은 새 DOM이 있을 때 실행해야 하고, 사용자가 화면을 보기 전에 끝나야 합니다. 두 조건을 모두 만족하는 단계가 6번,{" "}
          <code>useLayoutEffect</code>입니다. 아래는 스크롤을 <code>useLayoutEffect</code>로 옮긴 코드입니다.
        </p>
        <CodeBlock title="state-update/_components/chat-demo.tsx (개선 후)">{`
const send = () => {
  setMessages((prev) => [...prev, message]);
  list.scrollTop = list.scrollHeight; // [!code --]
};

// messages가 DOM에 반영된 직후, 화면에 그려지기 전에 실행된다
useLayoutEffect(() => { // [!code ++]
  list.scrollTop = list.scrollHeight; // [!code ++]
}, [messages]); // [!code ++]
`}</CodeBlock>
        <ChatDemo variant="layout" />
        <Callout title="클릭에서는 useEffect가 페인트보다 먼저 실행된다">
          기록에서 <code>useEffect</code>는 커밋 직후, <code>requestAnimationFrame</code>보다 앞에 있습니다. 클릭 같은 이벤트의
          결과는 다음 이벤트가 오기 전에 반영되어야 하므로 React가 이펙트까지 동기로 끝냅니다. 그렇다고 스크롤을{" "}
          <code>useEffect</code>로 옮기면 안 됩니다. 같은 코드라도 메시지가 웹소켓으로 도착하면 페인트 뒤에 실행되어, 스크롤 전 목록이
          잠깐 보였다가 움직일 수 있습니다.
        </Callout>
        <Callout title="핸들러 안에서 스크롤해야 한다면 flushSync를 쓴다">
          <code>{"flushSync(() => setMessages(next))"}</code>는 그 자리에서 렌더와 커밋까지 끝내므로 다음 줄에서 새 DOM을 쓸
          수 있습니다. 대신 다른 업데이트와 묶이지 않아 렌더가 늘어납니다. &quot;내가 보낼 때만 스크롤&quot;처럼 이벤트 하나에 묶인
          동작에만 쓰세요. <code>setTimeout(scroll, 0)</code>도 되는 것처럼 보이지만, 그 사이에 프레임이 그려지면 스크롤
          전 모습이 화면에 보입니다.
        </Callout>
      </Section>

      <Section label="성과" title="방금 보낸 메시지가 온전히 보인다">
        <OutcomeTable
          columns={["핸들러에서 스크롤", "useLayoutEffect에서 스크롤"]}
          rows={[
            {
              action: "메시지 4개인 목록에서 \"메시지 보내기\"를 누름",
              results: [
                "새 메시지가 맨 아래에서 약 40px 가려진 채로 멈춤",
                "맨 아래까지 내려가 새 메시지가 전부 보임",
              ],
            },
          ]}
        />
        <MeasureNote />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>렌더는 여전히 한 번입니다.</strong> 스크롤은 state를 바꾸지 않으므로 추가 렌더가 없습니다.
            </li>
            <li>
              <strong>화면에 나타나는 시각은 빨라지지 않았습니다.</strong> React의 일은 클릭 후 4ms 안에 끝났고, 나머지는
              다음 프레임을 기다린 시간입니다. 이 시간은 클릭이 프레임 주기의 어느 시점에 일어났는지에 따라 달라집니다.
            </li>
            <li>
              <strong>항상 맨 아래로 스크롤합니다.</strong> 사용자가 위로 올려 지난 대화를 읽는 중이라면 방해가 됩니다. 실제
              서비스에서는 이미 맨 아래 근처일 때만 스크롤합니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/render-cycle" className="underline underline-offset-4">
          ← 렌더링 사이클 개요
        </Link>
        <Link href="/topics/render-cycle/loading-paint" className="underline underline-offset-4">
          다음: 보이지 않는 로딩 표시 →
        </Link>
      </PostFooter>
    </article>
  );
}
