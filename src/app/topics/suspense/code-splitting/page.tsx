import Link from "next/link";
import { Callout, CodeBlock, MetricTable, PostFooter, PostHeader, Section, type Metric, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { DemoFrame } from "../_components/demo-frame";
import { ChartOpenWaterfall } from "./_components/chart-open-waterfall";
import { SuspendDecisionDiagram } from "./_components/suspend-decision-diagram";
import { MEASURED, METRIC, PAGE_LOAD_ENV } from "../_components/metric-definitions";

const { static: before, lazy, preload, preloadOnly, transitionOnly } = MEASURED.split;

const lazyMetrics: Metric[] = [
  { ...METRIC.jsBytes, before: before.jsBytes, after: lazy.jsBytes, change: "-46%" },
  { ...METRIC.interactive, before: before.interactive, after: lazy.interactive, change: "-27%" },
  { ...METRIC.chartOpen, before: before.chartOpen, after: lazy.chartOpen, change: "+771ms" },
];

const preloadMetrics: Metric[] = [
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
        summary={`Suspense가 기다리는 첫 번째 대상은 데이터가 아니라 코드다. 거의 열지 않는 매출 차트를 lazy로 분리하면 초기 JS가 ${before.jsBytes}에서 ${lazy.jsBytes}로, 버튼이 반응하기 시작하는 시각이 ${before.interactive}에서 ${lazy.interactive}로 줄어든다. 대신 생기는 클릭 후 대기는 미리 받기와 트랜지션으로 메운다.`}
      />

      <Section label="문제" title="열지도 않은 차트 때문에 버튼이 늦게 반응한다">
        <p>
          주문 관리 화면이다. 매출 차트는 버튼을 눌러야 열리고, 대부분의 사용자는 열지 않는다. 그런데 차트
          컴포넌트를 평범하게 <code>import</code>하면 차트 라이브러리(recharts) 전체가 이 페이지의 초기 JS에 들어간다.
          브라우저는 그 코드를 모두 내려받고 실행해야 하이드레이션을 끝낼 수 있다.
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
          Next.js는 이미 <strong>라우트 단위</strong>로 코드를 나눈다. 다른 페이지의 코드는 이 페이지에서 받지 않는다.
          문제는 <strong>한 라우트 안</strong>에서 &quot;처음에 화면에 없는 큰 컴포넌트&quot;다. 라우트 분할만으로는 이
          코드를 떼어 낼 수 없다.
        </p>
      </Section>

      <Section label="해결" title="lazy로 나누고, 기다림은 Suspense에 맡긴다">
        <p>
          <code>lazy</code>는 컴포넌트를 &quot;처음 렌더될 때 <code>import()</code>로 받아 오는 컴포넌트&quot;로
          바꾼다. 번들러는 <code>import()</code>를 만나면 그 모듈을 별도 파일(
          <Term description="번들러가 하나의 JS 번들을 여러 파일로 나눈 조각. 필요할 때 따로 내려받는다.">청크</Term>)로
          분리한다. 받아 오는 동안 컴포넌트는 suspend하고, 가장 가까운 Suspense 경계가 fallback을 보여 준다.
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
          Next.js의 <code>next/dynamic</code>도 같은 일을 한다. <code>lazy</code>와 Suspense를 합친 래퍼이고,{" "}
          <code>loading</code> 옵션이 fallback이 된다. 모듈이 <code>window</code>를 읽어 서버에서 import조차 할 수
          없다면 <code>ssr: false</code>를 쓴다.
        </p>

        <p>
          <strong>새로 생긴 문제: 클릭 후 기다림.</strong> 초기 로딩은 가벼워졌지만 이제 차트를 누르면 코드를 받는 동안
          기다려야 한다. 두 가지로 줄인다.
        </p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            <strong>미리 받기:</strong> 누르기 직전(버튼에 마우스를 올리거나 포커스할 때) <code>loadChart()</code>를
            호출한다. <code>lazy</code>가 같은 함수를 쓰므로 클릭 시점에는 이미 받아 둔 모듈을 쓴다.
          </li>
          <li>
            <strong>트랜지션으로 열기:</strong> 코드를 이미 받았어도 트랜지션 없이 열면 차트가 {preloadOnly.chartOpen}{" "}
            뒤에 나타났다. <code>lazy</code>는 처음 렌더될 때 한 번은 무조건 suspend하고, React는 한 번 보여 준
            fallback을 약 300ms 동안 유지한 뒤 내용으로 바꾸기 때문이다. 트랜지션으로 열면 fallback을 거치지 않고
            준비되는 즉시 차트를 그린다. 이유는 아래 &quot;왜 트랜지션이면 fallback이 안 보이나&quot;에서 단계별로 본다.
          </li>
        </ol>
        <p>
          클릭 뒤의 시간을 방식별로 펼쳐 보면 두 장치가 각각 무엇을 없애는지 보인다. 미리 받기는 파란 내려받기 구간을 클릭
          앞으로 옮기고, 트랜지션은 그 뒤에 남는 빨간 fallback 구간을 없앤다. 미리 받기만 하면 {preloadOnly.chartOpen}가
          남는다. 트랜지션만 쓰면 클릭 후에 코드를 받기 시작하므로, 기다려 봐도 코드가 오지 않아 결국 fallback이 보인다.
          측정해 보면 클릭 약 12ms 뒤 스켈레톤이 나타나 {transitionOnly.fallbackShown} 동안 보였고, 차트까지{" "}
          {transitionOnly.chartOpen}로 <code>lazy</code>만 쓴 것({lazy.chartOpen})과 같았다. 트랜지션은 기다리는 시간을
          줄이지 않고, 기다리는 동안 무엇을 보여 줄지만 바꾼다. 둘을 함께 써야 대기가 사라진다.
        </p>
        <ChartOpenWaterfall />

        <SubSection title="왜 트랜지션이면 fallback이 안 보이나">
          <p>
            핵심은 <strong>렌더를 중간에 멈출 수 있느냐</strong>다. 버튼 클릭 안에서 바로 부른 <code>setOpen</code>은 긴급
            업데이트라서, React는 그 렌더를 한 번에 끝내야 한다. 렌더 도중 <code>lazy</code>가 &quot;아직 준비 안 됐다&quot;고
            Promise를 던지면(suspend), 기다릴 방법이 없으니 곧바로 가장 가까운 <code>Suspense</code>의 fallback을 화면에
            내보낸다. 코드를 미리 받아 두었어도 <code>lazy</code>의 Promise는 다음 마이크로태스크에야 풀리기 때문에, 그
            찰나에 fallback이 이미 커밋된다. 그리고 한 번 보인 fallback은 깜빡임을 막으려고 최소 300ms 유지된다.
          </p>
          <p>
            <code>startTransition</code>으로 감싼 업데이트는 &quot;급하지 않다&quot;고 표시된 렌더다. 이 렌더는 중간에 멈췄다가
            이어서 할 수 있으므로, suspend를 만나도 그 컴포넌트를 포기하지 않고, 그 자리에서 Promise가 풀리기를 잠깐 기다린다. 코드를 이미 받아
            두었으니 Promise는 거의 즉시 풀리고, React는 멈췄던 컴포넌트부터 이어서 렌더해 차트를 바로 커밋한다. 그동안
            사용자는 이전 화면을 그대로 보고, 버튼만 <code>isPending</code>으로 &quot;여는 중...&quot;을 표시한다.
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
          <p>두 방식을 비교해 보자. 오른쪽은 버튼에 마우스를 올렸다가 누르면 거의 바로 열린다.</p>
          <DemoFrame variants={["lazy-import", "lazy-preload"]} kind="split" />
          <p>
            미리 받기 없이 트랜지션만 쓴 경우다. 왼쪽과 비교해 보면 &quot;스켈레톤이 보인 시간&quot;이 거의 같다.
          </p>
          <DemoFrame variants={["lazy-import", "lazy-transition"]} kind="split" />
        </SubSection>
      </Section>

      <Section label="성과" title="초기 JS 46%, 상호작용 가능 시각 27% 감소">
        <p>정적 import와 lazy + Suspense를 비교한 결과다.</p>
        <MetricTable metrics={lazyMetrics} beforeLabel="정적 import" afterLabel="lazy + Suspense" />
        <p>여기에 미리 받기와 트랜지션을 더한 결과다(버튼에 1.5초 마우스를 올린 뒤 클릭).</p>
        <MetricTable metrics={preloadMetrics} beforeLabel="정적 import" afterLabel="+ 미리 받기·트랜지션" />
        <p className="text-xs text-neutral-500">
          측정 환경: {PAGE_LOAD_ENV} · 페이지를 열고 1.5초 뒤 &quot;매출 차트 열기&quot; 클릭
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            차트를 열지 않는 대다수 사용자는 116KB를 덜 받고, 버튼이 0.5초 일찍 반응한다. CPU가 느린 기기일수록 차이가
            커진다. 받지 않은 코드는 파싱·실행할 필요도 없기 때문이다.
          </li>
          <li>
            lazy만 적용하면 차트를 여는 사용자는 대가를 치른다({before.chartOpen} → {lazy.chartOpen}). 미리 받기와
            트랜지션을 함께 쓰면 {preload.chartOpen}로 거의 메워진다.
          </li>
        </ul>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>미리 받기는 신호가 있을 때만 통한다.</strong> 마우스 없이 바로 탭하는 모바일에서는 hover가
              없으므로 클릭 후 기다림이 그대로다({lazy.chartOpen}). 자주 여는 기능이라면 화면이 한가할 때 미리 받거나,
              처음부터 정적 import하는 편이 낫다.
            </li>
            <li>
              <strong>요청이 하나 늘어난다.</strong> 작은 컴포넌트를 lazy로 나누면 요청 비용이 절약한 바이트보다 크다.
              크고, 처음 화면에 없고, 일부 사용자만 쓰는 코드에만 적용한다.
            </li>
            <li>
              <strong>첫 화면 표시(FCP)는 그대로다.</strong> 차트는 원래 첫 화면에 없었으므로 HTML과 첫 페인트는 같다.
              줄어든 것은 JS를 받고 실행하는 시간이다.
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
