import Link from "next/link";
import { Callout, CodeBlock, MeasureNote, MetricTable, PostFooter, PostHeader, Section, type Metric } from "@/components/post";
import { Term } from "@/components/term";
import { FlowPlayer } from "../_components/flow-player";
import { change, MEASURED, METRIC } from "../_components/metric-definitions";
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
];

export default function TransitionFlowPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="렌더링 사이클 · 11.3"
        title="startTransition의 흐름"
        summary={`기간 버튼을 누르면 무거운 표를 다시 그립니다. startTransition으로 감싸면 렌더 하나가 ${transition.slices}개의 짧은 조각으로 나뉘고, 그 사이에 브라우저가 프레임을 그립니다. 전체 작업량은 그대로인데 클릭 반응은 ${sync.nextPaint}ms에서 ${transition.nextPaint}ms로 줄어듭니다. 이 과정을 단계별로 따라갑니다.`}
      />

      <Section label="문제" title="버튼을 눌러도 선택 표시가 표가 그려질 때까지 바뀌지 않는다">
        <p>
          아래는 매출 표의 기간을 바꾸는 화면입니다. 표는 150행이고 한 행을 렌더하는 데 1.5ms가 걸립니다. 버튼을 누르면 버튼의 선택 표시조차
          표가 다 그려질 때까지 바뀌지 않습니다.
        </p>
        <PeriodDemo variant="sync" />
        <p>
          기록에서 &quot;표 렌더&quot;는 끊기지 않는 한 덩어리입니다. 클릭에서 나온 업데이트는 급한 업데이트로 취급해 나누지 않고,
          버튼과 표를 같은 렌더에서 처리하기 때문입니다. 그래서 가벼운 버튼도 표가 끝날 때까지 기다립니다.
        </p>
      </Section>

      <Section label="해결" title="급한 업데이트와 급하지 않은 업데이트를 따로 렌더한다">
        <p>
          표의 기간을 바꾸는 <code>setTablePeriod</code>만 <code>startTransition</code>으로 감싸면 됩니다. 버튼의 선택 표시를 바꾸는{" "}
          <code>setSelected</code>는 그대로 둡니다.
        </p>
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
          이번에는 &quot;표 렌더&quot;가 여러 조각으로 나뉘고 그 사이사이에 프레임이 있습니다. 클릭 한 번에 커밋이 두 번 일어난 것도
          볼 수 있습니다. 아래 도식에서 한 단계씩 확인하세요.
        </p>
        <FlowPlayer
          scenarios={scenarios}
          caption="세 번째 탭은 표를 만드는 도중에 다른 버튼을 눌렀을 때입니다. 데모에서도 버튼을 빠르게 이어서 눌러 보세요."
        />
        <p>
          조각을 나누는 기준은 단순합니다. React는 컴포넌트 하나를 렌더할 때마다 시간을 확인하고, 5ms가 지났으면 렌더를 멈춥니다. 아래는 이 동작을 하는 소스를 줄인 코드입니다.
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
          콜백은 그 자리에서 바로 실행됩니다. 미뤄지는 것은 콜백 안의 setState가 일으킨 <strong>렌더</strong>입니다. 그래서 콜백
          안에 무거운 계산을 넣으면 클릭 핸들러가 그대로 멈춥니다. <code>setTimeout</code>과도 다릅니다. 타이머는 렌더 시작만 늦출 뿐
          한번 시작한 렌더를 나누거나 버리지 못합니다.
        </Callout>
      </Section>

      <Section label="성과" title="클릭 반응이 249ms에서 39ms로 빨라졌다">
        <p>
          150행(행마다 1.5ms)인 표의 기간을 7일에서 30일로 한 번 바꾸고, 클릭부터 다음 화면까지의 시간과{" "}
          <Term description="메인 스레드를 50ms 넘게 연속으로 점유한 작업. 이 동안 브라우저는 입력·스크롤·애니메이션을 처리하지 못합니다.">
            Long Task
          </Term>
          의 길이를 쟀습니다. 표를 만드는 동안 Long Task는 하나도 생기지 않았습니다.
        </p>
        <MetricTable metrics={metrics} beforeLabel="setState" afterLabel="startTransition" />
        <MeasureNote />
        <p>
          <strong>도중에 다시 눌러도 바로 반응합니다.</strong> 만들던 표는 DOM에 반영된 적이 없어 React가 그냥 버리면 됩니다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>표는 더 늦게 나옵니다(249ms → 267ms).</strong>{" "}
              렌더할 양은 같은데 급한 렌더와 프레임이 추가되기 때문입니다. 트랜지션은 렌더를 빠르게 하는 기능이 아니라 렌더 순서를 바꾸는 기능입니다.
            </li>
            <li>
              <strong>컴포넌트 하나는 쪼갤 수 없습니다.</strong> 행 150개가 아니라 컴포넌트 하나가 225ms 걸린다면 조각도 225ms입니다.
            </li>
            <li>
              <strong>커밋도 쪼갤 수 없습니다.</strong> 바꿀 DOM이 수만 개라면 마지막 커밋과 레이아웃이 길어집니다. 그때는 그릴 양
              자체를 줄여야 합니다(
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
