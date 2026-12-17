import Link from "next/link";
import { Callout, CodeBlock, MetricTable, PostFooter, PostHeader, Section, type Metric } from "@/components/post";
import { Term } from "@/components/term";
import { FlowPlayer } from "../_components/flow-player";
import { change, ENV, MEASURED, METRIC } from "../_components/metric-definitions";
import { PeriodDemo } from "./_components/period-demo";
import { scenarios } from "./_components/scenarios";

const { sync, transition } = MEASURED.period;

const metrics: Metric[] = [
  {
    ...METRIC.nextPaint,
    before: `${sync.nextPaint}ms`,
    after: `${transition.nextPaint}ms`,
    change: change(sync.nextPaint, transition.nextPaint),
  },
  { ...METRIC.longestTask, before: `${sync.longest}ms`, after: "50ms 미만" },
  {
    ...METRIC.resultShown,
    before: `${sync.shown}ms`,
    after: `${transition.shown}ms`,
    change: change(sync.shown, transition.shown),
  },
];

export default function TransitionFlowPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="렌더링 사이클 · 11.3"
        title="startTransition의 흐름"
        summary={`기간 버튼을 누르면 무거운 표를 다시 그린다. startTransition으로 감싸면 렌더 하나가 ${transition.slices}개의 짧은 조각으로 나뉘고, 그 사이에 브라우저가 프레임을 그린다. 전체 작업량은 그대로인데 클릭 반응은 ${sync.nextPaint}ms에서 ${transition.nextPaint}ms로 줄어드는 과정을 따라간다.`}
      />

      <Section label="문제" title="버튼을 눌러도 눌린 티가 나지 않는다">
        <p>
          매출 표의 기간을 바꾸는 화면이다. 표는 150행이고 한 행을 렌더하는 데 1.5ms가 걸린다. 버튼을 누르면 강조 표시조차
          표가 다 그려질 때까지 바뀌지 않는다.
        </p>
        <PeriodDemo variant="sync" />
        <p>
          기록에서 &quot;표 렌더&quot;가 끊기지 않는 한 덩어리다. 클릭에서 나온 업데이트는 급한 것으로 취급해 나누지 않고,
          버튼과 표가 같은 렌더에 묶여 함께 기다린다.
        </p>
      </Section>

      <Section label="해결" title="급한 것과 급하지 않은 것을 다른 흐름에 태운다">
        <CodeBlock title="transition/_components/period-demo.tsx">{`
const [isPending, startTransition] = useTransition();

const handleSelect = (next: number) => {
  // 급함: 마이크로태스크에서 바로 렌더한다
  setSelected(next);
  setTablePeriod(next); // [!code --]
  // 급하지 않음: Scheduler 태스크에서 나눠 렌더한다
  startTransition(() => setTablePeriod(next)); // [!code ++]
};
`}</CodeBlock>
        <PeriodDemo variant="transition" />
        <p>
          이번에는 &quot;표 렌더&quot;가 여러 조각으로 나뉘고 그 사이사이에 프레임이 있다. 클릭 한 번이 커밋 두 번이 된 것도
          볼 수 있다. 한 단계씩 보면 이렇다.
        </p>
        <FlowPlayer
          scenarios={scenarios}
          caption="세 번째 탭은 표를 만드는 도중에 다른 버튼을 눌렀을 때다. 데모에서도 버튼을 빠르게 이어서 눌러 보자."
        />
        <p>
          조각을 나누는 기준은 단순하다. React는 컴포넌트 하나를 렌더할 때마다 시간을 확인하고, 5ms가 지났으면 멈춘다.
        </p>
        <CodeBlock title="react-dom-client · scheduler (요약)">{`
function workLoopConcurrent() {
  // 컴포넌트를 하나 처리할 때마다 양보할 때가 됐는지 묻는다
  while (workInProgress !== null && !shouldYield()) { // [!code highlight]
    performUnitOfWork(workInProgress);
  }
}

function shouldYield() {
  // needsPaint: 커밋한 내용이 아직 그려지지 않았다
  return needsPaint || now() - startTime >= 5;
}
`}</CodeBlock>
        <Callout title="startTransition의 콜백은 나중에 실행되지 않는다">
          콜백은 그 자리에서 바로 실행된다. 미뤄지는 것은 콜백 안의 setState가 일으킨 <strong>렌더</strong>다. 그래서 콜백
          안에 무거운 계산을 넣으면 클릭 핸들러가 그대로 막힌다. <code>setTimeout</code>과도 다르다. 타이머는 시작만 늦출 뿐
          한번 시작한 렌더를 나누거나 버리지 못한다.
        </Callout>
      </Section>

      <Section label="성과" title={`클릭 반응 ${sync.nextPaint}ms → ${transition.nextPaint}ms`}>
        <MetricTable metrics={metrics} beforeLabel="setState" afterLabel="startTransition" />
        <p className="text-xs text-neutral-500">측정 환경: {ENV} · 150행(행마다 1.5ms), 7일 → 30일 전환 1회</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>메인 스레드가 {transition.slices}번 양보했다.</strong> 표를 만드는 동안 프레임이 {transition.frames}번
            그려졌고,{" "}
            <Term description="메인 스레드를 50ms 넘게 연속으로 점유한 작업. 이 동안 브라우저는 입력·스크롤·애니메이션을 처리하지 못한다.">
              Long Task
            </Term>
            는 하나도 생기지 않았다.
          </li>
          <li>
            <strong>도중에 다시 눌러도 바로 반응한다.</strong> 만들던 표는 DOM에 닿은 적이 없어 그냥 버리면 된다.
          </li>
        </ul>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>
                표는 더 늦게 나온다({sync.shown}ms → {transition.shown}ms).
              </strong>{" "}
              렌더할 양은 같은데 급한 렌더와 프레임이 추가되었다. 트랜지션은 빠르게 하는 도구가 아니라 순서를 바꾸는 도구다.
            </li>
            <li>
              <strong>컴포넌트 하나는 쪼갤 수 없다.</strong> 행 150개가 아니라 컴포넌트 하나가 225ms 걸린다면 조각도 225ms다.
            </li>
            <li>
              <strong>커밋도 쪼갤 수 없다.</strong> 바꿀 DOM이 수만 개라면 마지막 커밋과 레이아웃이 길어진다. 그때는 그릴 양
              자체를 줄인다(
              <Link href="/topics/patterns/virtualization" className="underline underline-offset-4">
                08.9 가상화
              </Link>
              ).
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/render-cycle/loading-paint" className="underline underline-offset-4">
          ← 이전: 보이지 않는 로딩 표시
        </Link>
        <Link href="/topics/render-cycle/layout-effect" className="underline underline-offset-4">
          다음: useLayoutEffect의 흐름 →
        </Link>
      </PostFooter>
    </article>
  );
}
