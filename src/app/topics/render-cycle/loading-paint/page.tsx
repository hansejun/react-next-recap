import Link from "next/link";
import { Callout, CodeBlock, MetricTable, PostFooter, PostHeader, Section, type Metric } from "@/components/post";
import { Term } from "@/components/term";
import { FlowPlayer } from "../_components/flow-player";
import { change, ENV, MEASURED, METRIC } from "../_components/metric-definitions";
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
  {
    ...METRIC.resultShown,
    before: `${blocked.shown}ms`,
    after: `${painted.shown}ms`,
    change: change(blocked.shown, painted.shown),
  },
];

export default function LoadingPaintPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="렌더링 사이클 · 11.2"
        title="보이지 않는 로딩 표시"
        summary={`무거운 집계 앞에 setLoading(true)를 넣었는데 로딩 표시가 한 번도 보이지 않는다. 핸들러가 끝나지 않으면 렌더도 페인트도 없다. 페인트가 끝날 때까지 한 번 양보하면 첫 반응이 ${blocked.nextPaint}ms에서 ${painted.nextPaint}ms로 줄어든다.`}
      />

      <Section label="문제" title="로딩을 켰는데 화면이 그냥 멈춘다">
        <p>
          버튼을 누르면 주문 데이터를 400ms 동안 집계한다. 오래 걸리니 앞에서 로딩을 켜고 끝나면 끈다. 그런데 눌러 보면
          &quot;집계 중...&quot;은 나타나지 않고, 잠시 멈췄다가 결과만 튀어나온다.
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
          기록에 렌더가 <strong>한 번</strong>뿐이고 그마저 <code>loading=false</code>다. <code>true</code>는 화면은커녕
          컴포넌트 함수에도 전달된 적이 없다.
        </p>
      </Section>

      <Section label="해결" title="페인트가 끝난 뒤에 무거운 일을 시작한다">
        <p>
          막힌 곳은 두 군데다. 핸들러가 끝나야 <strong>렌더</strong>가 실행되고, 태스크가 끝나야 <strong>페인트</strong>가
          실행된다. 그래서 렌더만 앞당기는 <code>flushSync</code>로는 부족하다. DOM은 바뀌지만 화면은 여전히 멈춰 있다.
        </p>
        <FlowPlayer scenarios={scenarios} caption="두 탭에서 '집계 400ms'가 페인트의 앞에 있는지 뒤에 있는지 비교해 보자." />
        <p>
          필요한 것은 &quot;지금까지의 변경이 그려진 뒤&quot;를 기다리는 일이다. <code>requestAnimationFrame</code>은 페인트{" "}
          <strong>직전</strong>에 실행되므로, 그 안에서 태스크를 하나 더 예약해 페인트를 넘긴다.
        </p>
        <CodeBlock title="loading-paint/_components/wait-for-paint.ts">{`
export function waitForPaint() {
  return new Promise<void>((resolve) => {
    // rAF는 페인트 직전. 거기서 예약한 태스크는 페인트가 끝난 뒤에 실행된다
    requestAnimationFrame(() => setTimeout(resolve)); // [!code highlight]
  });
}
`}</CodeBlock>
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
        <Callout title="await Promise.resolve()로는 안 된다">
          이행된 Promise를 기다리면 나머지 코드가 <strong>마이크로태스크</strong>로 이어진다. 마이크로태스크는 큐가 빌 때까지
          모두 실행되므로 페인트는 여전히 집계 뒤로 밀린다. 화면에 차례를 주려면 반드시 태스크를 넘겨야 한다.
        </Callout>
        <Callout title="백그라운드 탭에서는 requestAnimationFrame이 멈춘다">
          탭이 가려지면 프레임을 그리지 않으므로 이 Promise도 탭이 다시 보일 때까지 이행되지 않는다. 화면과 상관없이 꼭
          진행되어야 하는 작업이라면 <code>setTimeout</code>과 경쟁시켜 일정 시간이 지나면 이어 가게 한다.
        </Callout>
      </Section>

      <Section label="성과" title={`첫 반응 ${blocked.nextPaint}ms → ${painted.nextPaint}ms`}>
        <MetricTable metrics={metrics} />
        <p className="text-xs text-neutral-500">측정 환경: {ENV} · &quot;월 매출 집계&quot; 1회, 집계는 400ms로 고정</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>클릭에 바로 반응한다.</strong>{" "}
            <Term description="Interaction to Next Paint. 클릭·입력부터 다음 화면이 그려지기까지의 지연. Core Web Vitals 지표이며 200ms 이하면 '좋음'이다.">
              INP
            </Term>
            의 &quot;좋음&quot; 기준인 200ms를 넘던 반응이 기준 안으로 들어왔다.
          </li>
          <li>
            <strong>기다리는 동안 이유를 안다.</strong> 로딩 표시가 {painted.loading}ms 동안 보인다.
          </li>
        </ul>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>
                결과는 오히려 늦게 나온다({blocked.shown}ms → {painted.shown}ms).
              </strong>{" "}
              프레임을 기다린 만큼 늦어진다.
            </li>
            <li>
              <strong>집계하는 400ms 동안은 여전히 멈춘다.</strong> 이때 다른 버튼을 누르면 집계가 끝난 뒤에야 반응한다. 작업
              자체를 쪼개거나(
              <Link href="/topics/generator/timeslicing" className="underline underline-offset-4">
                07.7 시간 분할
              </Link>
              ) 다른 스레드로 보내야(
              <Link href="/topics/generator/web-worker" className="underline underline-offset-4">
                07.4 웹 워커
              </Link>
              ) 풀린다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/render-cycle/state-update" className="underline underline-offset-4">
          ← 이전: 상태 변경 한 번의 여정
        </Link>
        <Link href="/topics/render-cycle/transition" className="underline underline-offset-4">
          다음: startTransition의 흐름 →
        </Link>
      </PostFooter>
    </article>
  );
}
