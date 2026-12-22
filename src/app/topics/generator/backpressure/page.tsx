import Link from "next/link";
import { Callout, CodeBlock, MetricTable, MeasureNote, PostFooter, PostHeader, Section, type Metric } from "@/components/post";
import { Term } from "@/components/term";
import { MEASURED, METRIC } from "../_components/metric-definitions";
import { BackpressureDemo } from "./_components/backpressure-demo";

const { push, pull } = MEASURED.backpressure;

const metrics: Metric[] = [
  { ...METRIC.maxQueue, before: push.maxQueue, after: pull.maxQueue, change: "-100%" },
  { ...METRIC.latency, before: push.latency, after: pull.latency, change: "-100%" },
];

export default function BackpressurePage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="제너레이터 · 07.6"
        title="백프레셔 관리"
        summary={`만드는 쪽이 쓰는 쪽보다 빠르면 그 차이만큼 대기열에 쌓입니다. 생산자가 자기 속도로 밀어 넣는(push) 구조에서는 3초 만에 대기열이 450건으로 불어나고 지연이 2,245ms까지 늘었습니다. 비동기 제너레이터로 소비자가 당길 때만 만들게(pull) 하면 대기열이 생기지 않습니다.`}
      />

      <Section label="문제" title="이벤트가 전송보다 4배 빨리 생겨서 대기열이 쌓인다">
        <p>
          화면에서 생기는 로그 이벤트를 서버로 보내는 수집기입니다. 이벤트는 5ms마다 생길 수 있고, 한 건을 보내는 데는 20ms가
          걸립니다. 생산이 소비보다 4배 빠릅니다. 흔한 구현은 생산자가 배열에 넣고 소비자가 배열에서 꺼내 보내는 방식입니다.
        </p>
        <CodeBlock title="generator/backpressure/_components/event-pipe.ts">{`
const queue: LogEvent[] = [];

// 생산자는 소비자가 얼마나 밀려 있는지 모른다
setInterval(() => queue.push(makeEvent()), PRODUCE_EVERY_MS); // [!code highlight]

// 소비자는 하나씩 꺼내 보낸다
while (running) {
  const event = queue.shift();
  if (event) await send(event);
}
`}</CodeBlock>
        <BackpressureDemo variant="push" />
        <p>
          대기열은 1초에 150건씩 늘어납니다. 그래서 메모리가 계속 늘고, 나중에 만든 이벤트일수록 오래 기다립니다. 실행을 멈추기 직전에 보낸
          이벤트는 만들어진 지 2초가 넘었습니다. 생산자에게 천천히 보내라고 알릴 방법(
          <Term description="데이터를 받는 쪽이 처리 속도를 넘는 데이터를 보내지 말라고 보내는 쪽에 신호를 주는 것. 물이 막힌 관에 역방향으로 생기는 압력에서 이름이 왔습니다.">
            백프레셔
          </Term>
          )이 없기 때문입니다.
        </p>
      </Section>

      <Section label="해결" title="소비자가 준비됐을 때만 다음을 요청한다">
        <p>
          생산자를 비동기 제너레이터로 만듭니다. 제너레이터는 <code>next()</code>가 호출될 때까지 yield에서 멈춰 있으므로, 이벤트는
          소비자가 다음 것을 요청한 순간에만 만들어집니다. 소비자의 <code>for await</code>는 한 건을 다 보낸 뒤에야 다음{" "}
          <code>next()</code>를 호출합니다. 이것만으로 생산 속도가 소비 속도에 맞춰집니다.
        </p>
        <CodeBlock title="generator/backpressure/_components/event-pipe.ts">{`
// 다음 값을 요청받아야 이벤트를 하나 만든다. 요청이 없으면 yield에서 멈춰 있다.
async function* logEvents() {
  for (;;) {
    await sleep(PRODUCE_EVERY_MS);
    yield makeEvent(); // [!code highlight]
  }
}

// 한 건을 다 보낸 뒤에야 다음 이벤트를 요청한다
for await (const event of logEvents()) {
  await send(event); // [!code highlight]
}
`}</CodeBlock>
        <BackpressureDemo variant="pull" />
        <Callout title="스트림 API의 백프레셔">
          웹 표준 <code>ReadableStream</code>은 <code>highWaterMark</code>(버퍼 상한)와 <code>pull()</code>로 같은 일을 합니다.{" "}
          <code>ReadableStream.from(asyncGenerator)</code>로 비동기 제너레이터를 그대로 스트림으로 바꿀 수 있습니다.{" "}
          <code>fetch</code> 응답 본문을 읽을 때도 소비자가 <code>read()</code>하지 않으면 네트워크 수신이 느려집니다. Node.js의{" "}
          <code>stream.pipeline</code>도 비동기 제너레이터를 단계로 받습니다.
        </Callout>
      </Section>

      <Section label="성과" title="대기열이 쌓이지 않고, 이벤트가 바로 처리된다">
        <p>생산자가 5ms마다 이벤트를 만들고 전송에 20ms가 걸리는 상태로 3초 동안 실행했습니다. 대기열의 최댓값과, 실행을 멈추기 직전에 처리된 이벤트가 만들어진 뒤 처리되기까지 기다린 시간을 쟀습니다.</p>
        <MetricTable metrics={metrics} beforeLabel="push (배열 대기열)" afterLabel="pull (비동기 제너레이터)" />
        <MeasureNote />
        <ul className="list-disc space-y-1 pl-5">
          <li>push는 3초 동안 593건을 만들었지만 143건만 보냈습니다. 나머지는 메모리에 남아 있습니다.</li>
          <li>pull은 만든 만큼 모두 보냈습니다. 만든 즉시 보내므로 지연이 없습니다.</li>
        </ul>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>보내는 양 자체는 줄었습니다.</strong> pull은 3초 동안 111건을 보냈습니다. push보다 적은
              것은 이벤트를 하나 만드는 데도 시간이 걸리고(5ms) 그동안 전송이 멈추기 때문입니다. 생산과 소비를 겹치려면 크기가 정해진
              버퍼(예: 최대 10건)를 두고 그 안에서만 미리 만듭니다.
            </li>
            <li>
              <strong>멈출 수 없는 생산자도 있습니다.</strong> 사용자의 클릭, 웹소켓 메시지, 센서 값은 요청할 때만 생기지
              않습니다. 이런 소스에는 pull이 문제를 옮길 뿐입니다. 버퍼 상한을 두고 넘치면 오래된 것을 버리거나(drop), 묶어서
              보내거나(batch), 최신 값만 남기는(sample) 정책을 정해야 합니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/generator/trampoline" className="underline underline-offset-4">
          ← 이전: 트램펄린
        </Link>
        <Link href="/topics/generator/timeslicing" className="underline underline-offset-4">
          다음: 시간 분할 →
        </Link>
      </PostFooter>
    </article>
  );
}
