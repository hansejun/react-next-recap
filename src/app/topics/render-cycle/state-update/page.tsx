import Link from "next/link";
import { Callout, CodeBlock, MetricTable, PostFooter, PostHeader, Section, type Metric } from "@/components/post";
import { FlowPlayer } from "../_components/flow-player";
import { change, ENV, MEASURED, METRIC } from "../_components/metric-definitions";
import { ChatDemo } from "./_components/chat-demo";
import { clickScenario } from "./_components/scenarios";

const { handler, layout } = MEASURED.chat;

const metrics: Metric[] = [
  { ...METRIC.scrollGap, before: `${handler.gapPx}px`, after: `${layout.gapPx}px`, change: "-100%" },
  {
    ...METRIC.nextPaint,
    before: `${handler.nextPaint}ms`,
    after: `${layout.nextPaint}ms`,
    change: change(handler.nextPaint, layout.nextPaint),
  },
];

export default function StateUpdatePage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="렌더링 사이클 · 11.1"
        title="상태 변경 한 번의 여정"
        summary={`메시지를 추가하고 바로 맨 아래로 스크롤했는데 방금 보낸 메시지가 ${handler.gapPx}px 아래에 가려진다. setState 다음 줄은 아직 옛 DOM의 세계이기 때문이다. 클릭에서 페인트까지 열 단계를 따라가며 새 DOM을 만날 수 있는 첫 시점을 찾는다.`}
      />

      <Section label="문제" title="보낸 메시지가 화면 아래에 가려진다">
        <p>
          채팅 목록에 메시지를 추가하고 맨 아래로 스크롤하는 코드다. 순서대로 썼으니 잘 될 것 같지만, 버튼을 눌러 보면
          항상 <strong>한 메시지만큼 덜</strong> 내려간다.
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
          실행한 뒤의 기록을 보자. <code>setMessages</code>를 부른 직후에도 DOM의 메시지는 그대로 4개다. 렌더는{" "}
          <strong>핸들러가 끝난 다음</strong>에 시작된다.
        </p>
      </Section>

      <Section label="해결" title="새 DOM이 생기는 시점으로 옮긴다">
        <p>3번이 문제의 줄이 실행되는 곳이고, 새 DOM은 5번에서야 생긴다.</p>
        <FlowPlayer
          scenarios={[clickScenario]}
          caption="5번부터 9번까지는 DOM과 화면이 다르다. 이 구간에서 DOM을 고치면 사용자는 고치기 전 모습을 보지 못한다."
        />
        <p>
          스크롤은 새 DOM이 있어야 하고, 사용자가 보기 전에 끝나야 한다. 두 조건을 모두 만족하는 곳이 6번,{" "}
          <code>useLayoutEffect</code>다.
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
        <Callout title="useEffect가 페인트보다 먼저 기록된다">
          기록의 <code>useEffect</code>는 커밋 직후, <code>requestAnimationFrame</code>보다 앞에 있다. 클릭 같은 이벤트의
          결과는 다음 이벤트가 오기 전에 반영되어야 하므로 React가 이펙트까지 동기로 끝낸다. 그렇다고 여기서 스크롤을{" "}
          <code>useEffect</code>로 옮기면 안 된다. 같은 코드라도 메시지가 웹소켓으로 도착하면 페인트 뒤에 실행되어 목록이
          출렁일 수 있다.
        </Callout>
        <Callout title="핸들러 안에서 꼭 처리해야 한다면 flushSync">
          <code>{"flushSync(() => setMessages(next))"}</code>는 그 자리에서 렌더와 커밋까지 끝내므로 다음 줄에서 새 DOM을 쓸
          수 있다. 대신 다른 업데이트와 묶이지 않아 렌더가 늘어난다. &quot;내가 보낼 때만 스크롤&quot;처럼 이벤트에 묶인
          동작에만 쓴다. <code>setTimeout(scroll, 0)</code>도 되는 것처럼 보이지만, 그 사이에 프레임이 끼어들면 스크롤
          전 모습이 보인다.
        </Callout>
      </Section>

      <Section label="성과" title={`남은 거리 ${handler.gapPx}px → ${layout.gapPx}px`}>
        <MetricTable metrics={metrics} />
        <p className="text-xs text-neutral-500">측정 환경: {ENV} · 메시지 4개인 목록에서 &quot;메시지 보내기&quot; 1회</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>방금 보낸 메시지가 온전히 보인다.</strong> 남은 {handler.gapPx}px은 메시지 하나의 높이와 간격이다. 옛 DOM을
            기준으로 계산했다는 증거다.
          </li>
          <li>
            <strong>렌더는 여전히 한 번이다.</strong> 스크롤은 state를 바꾸지 않으므로 추가 렌더가 없다.
          </li>
        </ul>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>화면에 나타나는 시각은 빨라지지 않았다.</strong> React의 일은 클릭 후 4ms 안에 끝났고, 나머지는
              다음 프레임을 기다린 시간이다. 이 시간은 클릭이 프레임 주기의 어디에 떨어졌는지에 따라 달라진다.
            </li>
            <li>
              <strong>늘 맨 아래로 끌어내린다.</strong> 사용자가 위로 올려 지난 대화를 읽는 중이라면 방해가 된다. 실제
              서비스에서는 이미 맨 아래 근처일 때만 스크롤한다.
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
