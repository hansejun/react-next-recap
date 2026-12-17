import Link from "next/link";
import { Callout, CodeBlock, MetricTable, PostFooter, PostHeader, Section, SubSection, type Metric } from "@/components/post";
import { Term } from "@/components/term";
import { ENV, MEASURED, METRIC } from "../_components/metric-definitions";
import { PrimeCounter } from "./_components/prime-counter";

const { main, once, stream } = MEASURED.worker;

const fromMain: Metric[] = [
  { ...METRIC.longTask, before: main.longTask, after: stream.longTask, change: "-100%" },
  { ...METRIC.firstResult, before: main.firstResult, after: stream.firstResult, change: "-90%" },
  { ...METRIC.totalTime, before: main.totalTime, after: stream.totalTime, change: "+8%" },
];

const fromOnce: Metric[] = [
  { ...METRIC.longTask, before: once.longTask, after: stream.longTask, change: "-" },
  { ...METRIC.firstResult, before: once.firstResult, after: stream.firstResult, change: "-90%" },
  { ...METRIC.totalTime, before: once.totalTime, after: stream.totalTime, change: "-" },
];

export default function WebWorkerPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="제너레이터 · 07.4"
        title="웹 워커 연동"
        summary={`무거운 계산을 웹 워커로 옮기면 화면은 멈추지 않지만, 결과를 다 계산한 뒤 한 번에 보내면 사용자는 끝날 때까지 아무것도 보지 못한다. 워커 안의 계산을 제너레이터로 쪼개 yield마다 보내고, 메인 스레드는 비동기 제너레이터로 받으면 첫 결과가 ${once.firstResult}에서 ${stream.firstResult}로 당겨지고 취소도 for 문의 break 하나로 된다.`}
      />

      <Section label="문제" title="화면이 멈추거나, 끝날 때까지 아무것도 모른다">
        <p>
          300만보다 작은 소수의 개수를 센다. 메인 스레드에서 실행하면 계산하는 동안 브라우저는 다른 일을 할 수 없다. 오른쪽의
          움직이는 점이 멈추고, 버튼도 눌리지 않는다.
        </p>
        <PrimeCounter variant="main" />
        <p>
          그래서{" "}
          <Term description="메인 스레드와 별개의 스레드에서 스크립트를 실행하는 브라우저 기능. DOM에 접근할 수 없고, postMessage로 메시지를 주고받는다.">
            웹 워커
          </Term>
          로 옮긴다. 흔한 구현은 요청을 보내고 <code>onmessage</code> 콜백에서 결과를 받는 것이다. 화면은 멈추지 않지만, 워커가
          다 끝낸 뒤 한 번 보내므로 진행률을 보여 줄 수 없다. 진행률을 보내려면 메시지 종류를 나누고, 콜백 안에서 분기하고,
          취소 메시지를 따로 설계해야 한다. 코드가 콜백과 메시지 형식에 흩어진다.
        </p>
        <CodeBlock title="generator/web-worker/_components/prime-counter.tsx">{`
const worker = createPrimeWorker();
// 결과는 언제 올지 모르는 콜백으로 받는다
worker.onmessage = (event) => { // [!code highlight]
  setProgress(event.data.progress);
  worker.terminate();
};
worker.postMessage({ mode: "once", limit: LIMIT });
`}</CodeBlock>
        <PrimeCounter variant="once" />
      </Section>

      <Section label="해결" title="워커는 yield마다 보내고, 메인은 for await로 받는다">
        <SubSection title="1. 계산을 제너레이터로 쪼갠다">
          <p>
            10만 개를 확인할 때마다 진행 상황을 yield한다. 계산 코드는 &quot;언제 보고할지&quot;만 정하고, 보고를 어떻게 전달할지는 꺼내 쓰는 쪽이 정한다. 같은 함수를 메인
            스레드에서도 워커에서도 쓴다.
          </p>
        </SubSection>
        <CodeBlock title="generator/web-worker/_components/prime-count.ts">{`
export function* countPrimes(limit: number) {
  let primes = 0;
  for (let start = 0; start < limit; start += CHUNK_SIZE) {
    // ... start부터 CHUNK_SIZE개를 확인한다
    yield { checked: end, primes, limit }; // [!code highlight]
  }
}
`}</CodeBlock>
        <CodeBlock title="generator/web-worker/_components/prime.worker.ts">{`
self.onmessage = (event) => {
  for (const progress of countPrimes(event.data.limit)) {
    // 제너레이터가 멈출 때마다 중간 결과를 바로 보낸다
    postMessage({ type: "progress", progress }); // [!code highlight]
  }
  postMessage({ type: "done" });
};
`}</CodeBlock>
        <SubSection title="2. 메시지를 비동기 제너레이터로 바꾼다">
          <p>
            메시지는 아무 때나 도착하므로 대기열에 넣어 두고, 꺼내 갈 때 하나씩 yield한다. 끝나거나 받는 쪽이 루프를 빠져나가면 <code>finally</code>에서 워커를 정리한다.
          </p>
        </SubSection>
        <CodeBlock title="generator/web-worker/_components/worker-stream.ts">{`
export async function* streamPrimeCount(limit: number) {
  const worker = createPrimeWorker();
  const queue: WorkerMessage[] = [];
  let wake: (() => void) | null = null;
  worker.onmessage = (event) => {
    queue.push(event.data);
    wake?.();
  };
  worker.postMessage({ mode: "stream", limit });

  try {
    for (;;) {
      if (queue.length === 0) await new Promise<void>((resolve) => (wake = resolve));
      const message = queue.shift()!;
      if (message.type === "done") return;
      yield message.progress; // [!code highlight]
    }
  } finally {
    // 다 받았을 때도, 받는 쪽이 break했을 때도 여기로 온다
    worker.terminate(); // [!code highlight]
  }
}
`}</CodeBlock>
        <SubSection title="3. 받는 쪽은 반복문 하나다">
          <p>
            진행률 표시, 완료 처리, 취소가 모두 한 곳에 순서대로 있다.
          </p>
        </SubSection>
        <CodeBlock title="generator/web-worker/_components/prime-counter.tsx">{`
for await (const progress of streamPrimeCount(LIMIT)) {
  // 취소: break하면 streamPrimeCount의 finally가 워커를 정리한다
  if (cancelled.current) break; // [!code highlight]
  setProgress(progress);
}
`}</CodeBlock>
        <PrimeCounter variant="stream" />
        <Callout title="Next.js에서 워커 만들기">
          <code>{'new Worker(new URL("./prime.worker.ts", import.meta.url))'}</code> 형태로 쓰면 Turbopack이 워커 파일을 따로
          번들링한다. 워커 파일도 TypeScript로 쓰고 다른 모듈을 import할 수 있다.
        </Callout>
      </Section>

      <Section label="성과" title="화면은 멈추지 않고, 첫 결과는 90% 빨리">
        <p>메인 스레드에서 계산할 때와 비교한 결과다.</p>
        <MetricTable metrics={fromMain} beforeLabel="메인 스레드" afterLabel="워커 + 제너레이터" />
        <p>워커에서 한 번에 보낼 때와 비교한 결과다.</p>
        <MetricTable metrics={fromOnce} beforeLabel="워커 + onmessage" afterLabel="워커 + 제너레이터" />
        <p className="text-xs text-neutral-500">측정 환경: {ENV} · 3,000,000보다 작은 소수 세기 1회 · 10만 개마다 진행 상황 보고</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>메인 스레드 계산은 {main.longTask}짜리 Long Task 하나다. 그동안 클릭도, 애니메이션도 멈춘다.</li>
          <li>
            워커로 옮기면 Long Task가 사라지고, 제너레이터로 쪼개 보내면 첫 진행률이 {stream.firstResult}에 나타난다. 사용자는
            작업이 진행 중이라는 것을 바로 안다.
          </li>
        </ul>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>전체 시간은 줄지 않는다(오히려 약간 늘어난다).</strong> 워커를 만들고 스크립트를 받는 비용, 메시지를 보내는
              비용이 더해진다. 계산 자체를 빠르게 하는 것은 알고리즘(예: 에라토스테네스의 체)이다.
            </li>
            <li>
              <strong>워커 안의 계산은 중간에 멈출 수 없다.</strong> 워커는 for 문을 도는 동안 새 메시지를 받지 못하므로, 이 예제는
              워커를 통째로 종료하는 방식으로 취소한다. 일부만 멈추려면 워커 쪽도 시간 분할(07.7)이 필요하다.
            </li>
            <li>
              <strong>보내는 데이터는 복사된다.</strong> postMessage는 값을 구조화 복제한다. 큰 배열을 자주 보내면 복사 비용이 커지므로
              Transferable(ArrayBuffer)로 넘기거나 보고 간격을 늘린다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/generator/pipeline" className="underline underline-offset-4">
          ← 이전: 함수형 파이프라인
        </Link>
        <Link href="/topics/generator/trampoline" className="underline underline-offset-4">
          다음: 트램펄린 →
        </Link>
      </PostFooter>
    </article>
  );
}
