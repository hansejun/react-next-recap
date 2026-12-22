import Link from "next/link";
import { Callout, CodeBlock, MeasureNote, MetricTable, PostFooter, PostHeader, Section, type Metric } from "@/components/post";
import { Term } from "@/components/term";
import { FlowPlayer } from "../_components/flow-player";
import { change, MEASURED, METRIC } from "../_components/metric-definitions";
import { ReportDemo } from "./_components/report-demo";
import { scenarios } from "./_components/scenarios";

const { blocked, painted } = MEASURED.report;

const metrics: Metric[] = [
  {
    ...METRIC.nextPaint,
    before: `${blocked.nextPaint}ms`,
    after: `${painted.nextPaint}ms`,
    change: change(blocked.nextPaint, painted.nextPaint),
  },
  { ...METRIC.loadingVisible, before: `${blocked.loading}ms`, after: `${painted.loading}ms` },
];

export default function LoadingPaintPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="렌더링 사이클 · 11.2"
        title="보이지 않는 로딩 표시"
        summary={`무거운 집계 앞에 setLoading(true)를 넣었는데 로딩 표시가 한 번도 나타나지 않습니다. 핸들러가 끝나지 않으면 렌더도 페인트도 실행되지 않기 때문입니다. 페인트가 끝날 때까지 기다린 뒤 집계를 시작하면 첫 반응이 ${blocked.nextPaint}ms에서 ${painted.nextPaint}ms로 줄어듭니다.`}
      />

      <Section label="문제" title="로딩을 켰는데 화면이 그냥 멈춘다">
        <p>
          버튼을 누르면 주문 데이터를 400ms 동안 집계합니다. 오래 걸리니 집계 전에 로딩 표시를 켜고, 끝나면 끕니다. 그런데 버튼을 누르면
          &quot;집계 중...&quot;은 나타나지 않고, 화면이 잠시 멈췄다가 결과만 나타납니다. 아래는 이 동작을 만드는 핸들러입니다.
        </p>
        <CodeBlock title="loading-paint/_components/report-demo.tsx (개선 전)">{`
const handleClick = () => {
  setLoading(true);
  // 메인 스레드를 400ms 동안 붙잡는다
  const report = buildReport(orders); // [!code highlight]
  setReport(report);
  setLoading(false);
};
`}</CodeBlock>
        <ReportDemo variant="blocked" />
        <p>
          위 데모의 기록을 보면 렌더가 <strong>한 번</strong>뿐이고, 그 렌더도 <code>loading=false</code>입니다. <code>true</code>는 화면에 그려지지 않았을 뿐 아니라
          컴포넌트 함수에 전달된 적도 없습니다.
        </p>
      </Section>

      <Section label="해결" title="페인트가 끝난 뒤에 무거운 일을 시작한다">
        <p>
          실행이 미뤄지는 곳은 두 군데입니다. 핸들러가 끝나야 <strong>렌더</strong>가 실행되고, 태스크가 끝나야 <strong>페인트</strong>가
          실행됩니다. 그래서 렌더만 앞당기는 <code>flushSync</code>로는 부족합니다. DOM은 바뀌지만 화면은 그대로이기 때문입니다.
        </p>
        <FlowPlayer scenarios={scenarios} caption="두 탭에서 '집계 400ms'가 페인트의 앞에 있는지 뒤에 있는지 비교하세요." />
        <p>
          해결하려면 지금까지의 변경이 화면에 그려진 뒤까지 기다려야 합니다. <code>requestAnimationFrame</code>은 페인트{" "}
          <strong>직전</strong>에 실행되므로, 그 안에서 태스크를 하나 더 예약하면 페인트가 끝난 뒤에 실행됩니다. 아래는 이를 Promise로 감싼 함수입니다.
        </p>
        <CodeBlock title="loading-paint/_components/wait-for-paint.ts">{`
export function waitForPaint() {
  return new Promise<void>((resolve) => {
    // rAF는 페인트 직전. 거기서 예약한 태스크는 페인트가 끝난 뒤에 실행된다
    requestAnimationFrame(() => setTimeout(resolve)); // [!code highlight]
  });
}
`}</CodeBlock>
        <p>핸들러에서 이 함수를 <code>await</code>하면 집계가 페인트 뒤로 밀립니다.</p>
        <CodeBlock title="loading-paint/_components/report-demo.tsx (개선 후)">{`
const handleClick = async () => {
  setLoading(true);
  // 핸들러가 여기서 멈추므로 렌더 → 커밋 → 페인트가 일어난다
  await waitForPaint(); // [!code ++]
  const report = buildReport(orders);
  setReport(report);
  setLoading(false);
};
`}</CodeBlock>
        <ReportDemo variant="painted" />
        <Callout title="await Promise.resolve()로는 페인트를 기다릴 수 없다">
          이행된 Promise를 기다리면 나머지 코드가 <strong>마이크로태스크</strong>로 이어집니다. 마이크로태스크는 큐가 빌 때까지
          모두 실행되므로 페인트는 여전히 집계 뒤로 밀립니다. 페인트가 실행되려면 코드가 태스크로 넘어가야 합니다.
        </Callout>
        <Callout title="백그라운드 탭에서는 requestAnimationFrame이 멈춘다">
          탭이 가려지면 프레임을 그리지 않으므로 이 Promise도 탭이 다시 보일 때까지 이행되지 않습니다. 화면과 상관없이 꼭
          실행해야 하는 작업이라면 <code>setTimeout</code>과 <code>Promise.race</code>로 묶어, 일정 시간이 지나면 이어서 실행하게 하세요.
        </Callout>
      </Section>

      <Section label="성과" title="로딩 표시가 보이고 첫 반응이 422ms에서 32ms로 빨라졌다">
        <p>집계 시간을 400ms로 고정하고 &quot;월 매출 집계&quot;를 한 번 눌러, 클릭부터 다음 화면이 그려질 때까지의 시간을 쟀습니다.</p>
        <MetricTable
          metrics={metrics}
          beforeLabel="바로 집계"
          afterLabel="페인트 뒤 집계"
        />
        <MeasureNote />
        <p>
          <Term description="Interaction to Next Paint. 클릭·입력부터 다음 화면이 그려지기까지의 지연. Core Web Vitals 지표이며 200ms 이하면 '좋음'입니다.">
            INP
          </Term>
          의 &quot;좋음&quot; 기준은 200ms입니다. 이 기준을 넘던 반응이 기준 안으로 들어왔습니다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>결과는 오히려 늦게 나옵니다(422ms → 433ms).</strong>{" "}
              프레임을 기다린 만큼 늦어집니다.
            </li>
            <li>
              <strong>집계하는 400ms 동안은 여전히 멈춥니다.</strong> 이때 다른 버튼을 누르면 집계가 끝난 뒤에야 반응합니다. 작업
              자체를 쪼개거나(
              <Link href="/topics/generator/timeslicing" className="underline underline-offset-4">
                07.7 시간 분할
              </Link>
              ) 다른 스레드로 옮겨야(
              <Link href="/topics/generator/web-worker" className="underline underline-offset-4">
                07.4 웹 워커
              </Link>
              ) 해결됩니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/render-cycle/state-update" className="underline underline-offset-4">
          ← 이전: 상태 변경이 DOM과 화면에 반영되는 순서
        </Link>
        <Link href="/topics/render-cycle/transition" className="underline underline-offset-4">
          다음: startTransition의 흐름 →
        </Link>
      </PostFooter>
    </article>
  );
}
