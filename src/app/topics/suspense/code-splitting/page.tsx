import Link from "next/link";
import { Callout, CodeBlock, MeasureNote, MetricTable, PostFooter, PostHeader, Section, type Metric, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { DemoFrame } from "../_components/demo-frame";
import { ChartOpenWaterfall } from "./_components/chart-open-waterfall";
import { SuspendDecisionDiagram } from "./_components/suspend-decision-diagram";
import { MEASURED, METRIC } from "../_components/metric-definitions";

const { static: before, preload } = MEASURED.split;

const metrics: Metric[] = [
  { ...METRIC.jsBytes, before: before.jsBytes, after: preload.jsBytes, change: "-46%" },
  { ...METRIC.interactive, before: before.interactive, after: preload.interactive, change: "-27%" },
  { ...METRIC.chartOpen, before: before.chartOpen, after: preload.chartOpen, change: "+33ms" },
];

export default function CodeSplittingPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="Suspense · 06.1"
        title="코드 스플리팅: 차트 코드를 필요할 때 받기"
        summary="Suspense가 기다리는 첫 번째 대상은 데이터가 아니라 컴포넌트 코드입니다. 거의 열지 않는 매출 차트를 lazy로 분리하면 초기 JS가 255.8KB에서 139.2KB로, 버튼이 반응하기 시작하는 시각이 1,956ms에서 1,435ms로 줄어듭니다. 대신 차트를 누른 뒤 코드를 받는 대기가 생기는데, 미리 받기와 트랜지션으로 줄입니다."
      />

      <Section label="문제" title="열지도 않은 차트 때문에 버튼이 늦게 반응한다">
        <p>
          주문 관리 화면입니다. 매출 차트는 버튼을 눌러야 열리고, 대부분의 사용자는 열지 않습니다. 그런데 차트
          컴포넌트를 평범하게 <code>import</code>하면 차트 라이브러리(recharts) 전체가 이 페이지의 초기 JS에 들어갑니다.
          브라우저는 그 코드를 모두 내려받고 실행해야 하이드레이션을 끝낼 수 있습니다. 아래 코드는 정적 import로 차트를 불러오는 패널입니다.
        </p>
        <CodeBlock title="demo/suspense/_components/chart-panel-static.tsx">{`
// 정적 import: 차트를 열지 않아도 recharts 전체가 이 페이지의 초기 JS에 포함된다
import SalesChart from "./sales-chart"; // [!code highlight]

export function ChartPanelStatic() {
  const [open, setOpen] = useState(false);
  return (
    <section>
      <button onClick={() => setOpen(true)}>매출 차트 열기</button>
      {open && <SalesChart />}
    </section>
  );
}
`}</CodeBlock>
        <DemoFrame variants={["static-import"]} kind="split" />
        <p>
          Next.js는 이미 <strong>라우트 단위</strong>로 코드를 나눕니다. 다른 페이지의 코드는 이 페이지에서 받지 않습니다.
          하지만 한 라우트 안에 있는 코드는 나누지 않습니다. 처음에 화면에 없는 큰 컴포넌트도 초기 JS에 그대로 들어갑니다.
        </p>
      </Section>

      <Section label="해결" title="lazy로 코드를 나누고, 로딩 화면은 Suspense로 보여 준다">
        <p>
          <code>lazy</code>는 컴포넌트를 처음 렌더할 때 <code>import()</code>로 받아 오는 컴포넌트로 바꿉니다.
          번들러는 <code>import()</code>를 만나면 그 모듈을 별도 파일(
          <Term description="번들러가 하나의 JS 번들을 여러 파일로 나눈 조각. 필요할 때 따로 내려받습니다.">청크</Term>)로
          분리합니다. 받아 오는 동안 컴포넌트는 suspend하고, 가장 가까운 Suspense 경계가 fallback을 보여 줍니다.
          아래 코드는 차트를 <code>lazy</code>로 바꾸고 Suspense 경계로 감싼 패널입니다.
        </p>
        <CodeBlock title="demo/suspense/_components/chart-panel-lazy.tsx" highlightLines={[11, 12, 13]}>{`
// 같은 import()를 다시 호출하면 이미 받은 모듈을 돌려준다
const loadChart = () => import("./sales-chart");
// 처음 렌더될 때 loadChart()를 호출하고, 모듈이 도착할 때까지 suspend한다
const SalesChart = lazy(loadChart); // [!code highlight]

export function ChartPanelLazy() {
  // ...
  return (
    <section>
      {open && (
        <Suspense fallback={<ChartSkeleton />}>
          <SalesChart />
        </Suspense>
      )}
    </section>
  );
}
`}</CodeBlock>
        <p>
          Next.js의 <code>next/dynamic</code>도 같은 일을 합니다. <code>lazy</code>와 Suspense를 합친 래퍼이고,{" "}
          <code>loading</code> 옵션이 fallback이 됩니다. 모듈이 <code>window</code>를 읽어서 서버에서 import할 수
          없다면 <code>ssr: false</code>를 씁니다.
        </p>

        <p>
          <strong>새로 생긴 문제: 클릭 후 기다림.</strong> 초기 로딩은 가벼워졌지만, 이제 차트를 누르면 코드를 받는 동안
          기다려야 합니다. 두 가지 방법으로 이 대기를 줄입니다.
        </p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            <strong>미리 받기:</strong> 버튼에 마우스를 올리거나 포커스할 때 <code>loadChart()</code>를
            호출합니다. <code>lazy</code>가 같은 함수를 쓰므로, 클릭할 때는 이미 받아 둔 모듈을 씁니다.
          </li>
          <li>
            <strong>트랜지션으로 열기:</strong> 코드를 이미 받았어도 트랜지션 없이 열면 차트가 306ms{" "}
            뒤에 나타났습니다. <code>lazy</code>는 처음 렌더할 때 한 번은 무조건 suspend하기 때문입니다. 그리고 React는 한 번 보여 준
            fallback을 약 300ms 동안 유지한 뒤 내용으로 바꿉니다. 트랜지션으로 열면 fallback을 거치지 않고
            준비되는 즉시 차트를 그립니다. 이유는 아래 &quot;왜 트랜지션이면 fallback이 안 보이나&quot;에서 설명합니다.
          </li>
        </ol>
        <p>
          아래 도식은 클릭 뒤의 시간을 방식별로 펼쳐 보여 줍니다. 미리 받기는 파란 내려받기 구간을 클릭 앞으로 옮기고, 트랜지션은 그 뒤에 남는 빨간 fallback 구간을 없앱니다. 미리 받기만 쓰면 306ms가 남습니다. 트랜지션만 쓰면 클릭 후에 코드를 받기 시작하므로, 기다려도 코드가 오지 않아 결국 fallback이 보입니다. 측정하면 클릭 약 12ms 뒤 스켈레톤이 나타나 774ms 동안 보였고, 차트가 나타나기까지 786ms로 <code>lazy</code>만 쓴 경우(777ms)와 같았습니다. 트랜지션은 기다리는 시간을 줄이지 않고, 기다리는 동안 보여 줄 화면만 바꿉니다. 그래서 둘을 함께 써야 대기가 사라집니다.
        </p>
        <ChartOpenWaterfall />

        <SubSection title="왜 트랜지션이면 fallback이 안 보이나">
          <p>
            핵심은 <strong>렌더를 중간에 멈출 수 있느냐</strong>입니다. 버튼 클릭 안에서 바로 부른 <code>setOpen</code>은 긴급
            업데이트라서, React는 그 렌더를 한 번에 끝내야 합니다. 렌더 도중 <code>lazy</code>가 아직 준비되지 않은
            Promise를 던지면(suspend), 긴급 렌더는 기다릴 수 없으므로 가장 가까운 <code>Suspense</code>의 fallback을 곧바로 화면에
            내보냅니다. 코드를 미리 받아 두었어도 <code>lazy</code>의 Promise는 다음 마이크로태스크에서야 풀립니다.
            그래서 그 사이에 fallback이 이미 커밋됩니다. 한 번 보인 fallback은 깜빡임을 막으려고 최소 300ms 유지됩니다.
          </p>
          <p>
            <code>startTransition</code>으로 감싼 업데이트는 급하지 않은 업데이트로 표시됩니다. 이 렌더는 중간에 멈췄다가
            이어서 할 수 있습니다. 그래서 suspend를 만나도 그 컴포넌트를 포기하지 않고, 그 자리에서 Promise가 풀리기를 잠깐 기다립니다.
            코드를 이미 받아 두었으니 Promise는 거의 즉시 풀립니다. 그러면 React는 멈췄던 컴포넌트부터 이어서 렌더해 차트를 바로 커밋합니다. 그동안
            사용자는 이전 화면을 그대로 보고, 버튼만 <code>isPending</code>으로 &quot;여는 중...&quot;을 표시합니다. 아래 코드는 미리 받기와 트랜지션을 버튼에 적용한 부분입니다.
          </p>
          <SuspendDecisionDiagram />
          <CodeBlock title="demo/suspense/_components/chart-panel-lazy.tsx">{`
const handleOpen = () => {
  // 트랜지션: 코드가 준비될 때까지 fallback 대신 지금 화면을 유지한다
  startTransition(() => setOpen(true)); // [!code highlight]
};

<button
  // 누르기 직전(hover·focus)에 받기 시작한다
  onPointerEnter={loadChart} // [!code ++]
  onFocus={loadChart} // [!code ++]
  onClick={handleOpen}
  disabled={isPending}
>
  {isPending ? "여는 중..." : "매출 차트 열기"}
</button>
`}</CodeBlock>
          <p>왼쪽은 lazy만 쓴 패널이고, 오른쪽은 미리 받기까지 적용한 패널입니다. 오른쪽에서 버튼에 마우스를 올렸다가 누르면 거의 바로 열립니다.</p>
          <DemoFrame variants={["lazy-import", "lazy-preload"]} kind="split" />
          <p>
            이번에는 미리 받기 없이 트랜지션만 쓴 패널입니다. 왼쪽과 비교하면 스켈레톤이 보인 시간이 거의 같습니다.
          </p>
          <DemoFrame variants={["lazy-import", "lazy-transition"]} kind="split" />
        </SubSection>
      </Section>

      <Section label="성과" title="초기 JS가 46% 줄고, 차트를 여는 대기도 미리 받기로 줄였다">
        <p>
          페이지를 열고 1.5초 뒤 &quot;매출 차트 열기&quot;를 눌러 쟀습니다. 오른쪽 열은 lazy와 Suspense에 미리 받기·트랜지션을 더한 코드입니다. 미리 받기는 버튼에 1.5초 마우스를 올린 뒤 눌렀습니다. 측정 환경은 느린 4G 수준 네트워크에 CPU를 4배 늦춘 설정입니다.
        </p>
        <MetricTable metrics={metrics} beforeLabel="정적 import" afterLabel="lazy + 미리 받기·트랜지션" />
        <MeasureNote />
        <ul className="list-disc space-y-1 pl-5">
          <li>
            차트를 열지 않는 대다수 사용자는 116KB를 덜 받고, 버튼이 0.5초 일찍 반응합니다. 받지 않은 코드는 파싱하고 실행할 필요도 없으므로, CPU가 느린 기기일수록 차이가
            커집니다.
          </li>
          <li>
            lazy만 적용하면 차트를 여는 사용자는 6ms에서 777ms로 늘어난 대기를 겪습니다. 미리 받기와 트랜지션을 함께 쓰면
            이 대기가 39ms로 줄어듭니다.
          </li>
        </ul>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>미리 받기는 hover나 포커스가 있을 때만 동작합니다.</strong> 마우스 없이 바로 탭하는 모바일에서는 hover가
              없으므로 클릭 후 기다림이 그대로입니다(777ms). 자주 여는 기능이라면 브라우저가 한가할 때 미리 받거나,
              처음부터 정적 import하는 편이 낫습니다.
            </li>
            <li>
              <strong>요청이 하나 늘어납니다.</strong> 작은 컴포넌트를 lazy로 나누면 요청 비용이 절약한 바이트보다 큽니다.
              크고, 처음 화면에 없고, 열어 보는 사용자가 적은 코드에만 적용합니다.
            </li>
            <li>
              <strong>첫 화면 표시(FCP)는 그대로입니다.</strong> 차트는 원래 첫 화면에 없었으므로 HTML과 첫 페인트는 같습니다.
              줄어든 것은 JS를 받고 실행하는 시간입니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/suspense" className="underline underline-offset-4">
          ← Suspense 개요
        </Link>
        <Link href="/topics/suspense/streaming-hydration" className="underline underline-offset-4">
          다음: 스트리밍 SSR과 하이드레이션 →
        </Link>
      </PostFooter>
    </article>
  );
}
