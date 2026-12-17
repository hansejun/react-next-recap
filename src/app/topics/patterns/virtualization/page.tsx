import Link from "next/link";
import {
  Callout,
  CodeBlock,
  MetricTable,
  PostFooter,
  PostHeader,
  Section,
  type Metric,
  SubSection,
} from "@/components/post";
import { Term } from "@/components/term";
import { ListDemo } from "./_components/list-demo";
import { MEASURED, METRIC, type MeasuredKey } from "./_components/metrics";
import { VariableHeightDiagram, VirtualizationDiagram } from "./_components/virtualization-diagram";

const KEYS: MeasuredKey[] = [
  "domRows",
  "domNodes",
  "initialRender",
  "initialLongTask",
  "scrollLongTaskMax",
  "scrollLongTaskSum",
];

// 변화율 (측정값에서 계산)
const CHANGE: Record<MeasuredKey, string> = {
  domRows: "-99.9%",
  domNodes: "-99.9%",
  initialRender: "-93%",
  initialLongTask: "-100%",
  scrollLongTaskMax: "-100%",
  scrollLongTaskSum: "-100%",
};

const metrics: Metric[] = KEYS.map((k) => ({
  ...METRIC[k],
  before: MEASURED.all[k],
  after: MEASURED.virtual[k],
  change: CHANGE[k],
}));

const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const OPTIONS = [
  {
    name: "전부 렌더",
    how: "모든 행을 DOM에 둔다",
    good: "구현 단순, Ctrl+F·접근성·스크롤 복원이 그대로 동작",
    bad: "행이 늘수록 초기 렌더·메모리·스타일 계산이 선형으로 증가",
  },
  {
    name: "content-visibility: auto",
    how: "DOM은 그대로 두고 화면 밖 행의 렌더링(레이아웃·페인트)을 건너뜀",
    good: "CSS 한 줄, Ctrl+F 동작, 스크롤바 유지",
    bad: "DOM 생성·React 렌더 비용은 그대로, 행 높이를 추정(contain-intrinsic-size)해야 함",
  },
  {
    name: "가상화",
    how: "보이는 행 + overscan만 DOM에 둠",
    good: "행 수와 무관하게 DOM·렌더 비용이 일정",
    bad: "Ctrl+F 불가, 접근성 보완 필요, 가변 높이·스크롤 복원이 복잡",
  },
  {
    name: "페이지네이션",
    how: "데이터를 페이지로 잘라 한 번에 일부만 로드",
    good: "서버 부하와 DOM 모두 작음, URL로 위치 공유",
    bad: "연속 스크롤 경험을 포기, 페이지 이동 UI 필요",
  },
];

export default function VirtualizationPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="디자인 패턴 · 08.9"
        title="가상화: 보이는 행만 그리기와 그 내부 구현"
        summary="가상화는 전체 높이를 가진 빈 공간을 만들고, 스크롤 위치에서 계산한 보이는 범위의 행만 절대 위치로 배치하는 기법이다. 원리는 약 40줄의 계산이고, 행이 10,000개여도 DOM에는 수십 개만 있다."
      />

      <Section title="한눈에 보기: 구조">
        <p>
          스크롤 컨테이너 안에 <strong>전체 높이(행 수 × 행 높이)</strong>를 가진 spacer를 둔다. 스크롤바는 이 spacer
          때문에 전부 렌더했을 때와 같은 길이가 된다. 실제 행은 현재 <Term description="scrollTop은 스크롤 컨테이너가 위에서부터 스크롤된 거리(px)다. 이 값으로 지금 어느 행이 보이는지 계산한다.">scrollTop</Term>
          에서 계산한 범위만 spacer 안에 절대 위치로 놓는다.
        </p>
        <VirtualizationDiagram />
      </Section>

      <Section title="언제 쓰나">
        <ul className="list-disc space-y-1 pl-5">
          <li>수천 행 이상의 <strong>목록·테이블·채팅 기록·로그 뷰어</strong>, 큰 드롭다운(자동완성) 목록</li>
          <li>전부 렌더하면 초기 렌더와 스크롤이 느려지고, 페이지네이션은 UX상 맞지 않을 때</li>
          <li>
            라이브러리: <strong>TanStack Virtual</strong>(이 프로젝트에 설치됨), react-window, react-virtuoso. 이
            프로젝트의{" "}
            <Link href="/topics/infinite-scroll/optimized" className="underline underline-offset-4">
              최적화한 무한 스크롤
            </Link>
            이 TanStack Virtual로 가상화를 적용한 예다.
          </li>
        </ul>
        <Callout title="지금도 쓰나">
          <p>
            현역이다. 브라우저 내장 대안이 완전히 대체하지는 못한다. CSS <code>content-visibility: auto</code>는 화면 밖
            행의 <strong>렌더링 비용(레이아웃·페인트)만</strong> 줄이고 DOM과 React 렌더는 그대로이며, 페이지네이션은
            연속 스크롤 UX를 포기한다. 행이 수백 개 수준이면 가상화의 복잡도가 이득보다 클 수 있어 먼저{" "}
            <code>content-visibility</code>나 <Link href="/topics/patterns/memoization" className="underline underline-offset-4">메모이제이션</Link>
            으로 충분한지 본다. 입력 중 목록 갱신이 문제라면{" "}
            <Link href="/topics/concurrent" className="underline underline-offset-4">
              useDeferredValue
            </Link>
            가 맞는 도구다.
          </p>
        </Callout>
      </Section>

      <Section label="문제" title="10,000행을 전부 렌더하면 DOM과 렌더 시간이 행 수에 비례한다">
        <p>
          로그 한 줄이 요소 4개(행, 번호, 메시지, 레벨)로 이뤄진 목록이다. 행 수를 10,000으로 바꿔 보자. 모든 행이 DOM에
          만들어져 DOM 노드 수가 수만 개가 되고, 바꾸는 순간 메인 스레드가 오래 막힌다(Long Task). 스크롤하면서 지표 패널의
          Long Task 값도 확인해 보자.
        </p>
        <ListDemo mode="all" />
        <CodeBlock title="patterns/virtualization/_components/list-demo.tsx" highlightLines={[2]}>{`
<div ref={scrollRef} style={{ height: 320 }} className="overflow-y-auto">
  {Array.from({ length: count }, (_, i) => <LogRow key={i} index={i} />)}
</div>
`}</CodeBlock>
      </Section>

      <Section label="해결" title="스크롤 위치에서 보이는 범위를 계산해 그 행만 렌더한다">
        <p>
          핵심은 <code>useVirtualList</code> 훅 하나다. 고정 행 높이 기준으로 세 단계로 동작한다.
        </p>
        <p>
          <strong>1단계: 스크롤 위치와 뷰포트 높이를 state로 가져온다.</strong> 스크롤 이벤트에서 <code>scrollTop</code>을,
          <code>ResizeObserver</code>에서 컨테이너 높이를 읽는다. 값이 바뀌면 훅을 쓰는 컴포넌트가 렌더된다.
        </p>
        <CodeBlock title="patterns/virtualization/_components/use-virtual-list.ts" highlightLines={[4, 6]}>{`
useEffect(() => {
  const el = scrollRef.current;
  // 스크롤할 때마다 scrollTop을 가져온다
  const onScroll = () => setScrollTop(el.scrollTop);
  // 뷰포트 높이는 ResizeObserver로 추적한다
  const observer = new ResizeObserver(() => setViewportHeight(el.clientHeight));
  el.addEventListener("scroll", onScroll, { passive: true });
  observer.observe(el);
  // ... cleanup
}, [scrollRef]);
`}</CodeBlock>
        <p>
          <strong>2단계: 범위를 계산한다.</strong> 보이는 범위 <code>[first, last)</code>를 나누기와 올림·내림으로 구하고,
          위아래로 <code>overscan</code>만큼 더 둔다. 빠르게 스크롤해도 빈 영역이 덜 보이도록 하는 여유분이다.
        </p>
        <CodeBlock title="patterns/virtualization/_components/use-virtual-list.ts" highlightLines={[5, 6]}>{`
// 화면에 보이는 행의 범위 [first, last)
const first = Math.floor(scrollTop / rowHeight);
const last = Math.ceil((scrollTop + viewportHeight) / rowHeight);
// overscan만큼 위아래로 더 둔 렌더 범위 [start, end)
const start = Math.max(0, first - overscan);
const end = Math.min(count, last + overscan);

return { start, end, first, last, totalHeight: count * rowHeight };
`}</CodeBlock>
        <p>
          <strong>3단계: spacer와 translateY로 배치한다.</strong> spacer가 전체 높이를 만들고, 각 행은{" "}
          <code>top: 0</code>에서 <code>translateY(index × rowHeight)</code>만큼 내려 자기 위치에 놓인다.
          <code>transform</code>은 레이아웃을 다시 계산하지 않아 <code>top</code>보다 저렴하다.
        </p>
        <CodeBlock title="patterns/virtualization/_components/list-demo.tsx" highlightLines={[2, 9]}>{`
<div ref={scrollRef} style={{ height: 320, overflowY: "auto" }}>
  <div style={{ height: totalHeight, position: "relative" }}>
    {Array.from({ length: end - start }, (_, k) => {
      const index = start + k;
      return (
        <LogRow
          key={index}
          index={index}
          style={{ position: "absolute", top: 0, transform: \`translateY(\${index * ROW_HEIGHT}px)\` }}
        />
      );
    })}
  </div>
</div>
`}</CodeBlock>
        <p>
          아래 데모를 스크롤해 보자. 오른쪽 미니맵은 전체 목록을 세로로 줄인 모습이다. 파란 테두리가 보이는 창, 초록색이
          실제로 DOM에 있는 범위(overscan 포함)다. 행 수를 10,000으로 바꿔도 DOM의 행은 수십 개다.
        </p>
        <ListDemo mode="virtual" />

        <SubSection title="가변 높이는 어떻게 하나">
          <p>
            행 높이가 제각각이면 <code>index × rowHeight</code>로 위치를 구할 수 없다. 그래서 <strong>측정한 높이를
            누적한 오프셋 배열</strong>을 만들고, 스크롤 위치에 해당하는 첫 행을 <strong>이분 탐색</strong>으로 찾는다.
          </p>
          <VariableHeightDiagram />
          <CodeBlock title="가변 높이의 원리 (예시)">{`
// 측정 전에는 추정 높이, 측정되면 실제 높이로 바꾼다
const sizes = new Array(count).fill(estimateSize);
const offsets = [0]; // offsets[i] = i번째 행의 시작 y
for (let i = 0; i < count; i++) offsets[i + 1] = offsets[i] + sizes[i];

// scrollTop 이하인 가장 큰 offset의 index (이분 탐색, O(log n))
function findStart(scrollTop: number) {
  let lo = 0;
  let hi = count - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (offsets[mid] <= scrollTop) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

// 행이 렌더되면 ResizeObserver로 실제 높이를 측정해 offsets를 갱신한다
const observer = new ResizeObserver((entries) => {
  for (const entry of entries) {
    const i = Number((entry.target as HTMLElement).dataset.index);
    sizes[i] = entry.borderBoxSize[0].blockSize;
  }
  // 바뀐 행 이후의 offsets를 다시 계산한다
});
`}</CodeBlock>
          <p>
            측정은 행이 한 번 렌더된 <strong>뒤에야</strong> 가능하다. 그래서 아직 안 본 행은 추정값으로 위치를 잡고,
            실제 높이가 추정과 다르면 그 아래 행의 위치가 밀린다. 사용자가 보고 있는 행 위쪽의 높이가 바뀌면 화면 내용이
            갑자기 점프하므로, 라이브러리는 높이 차이만큼 <code>scrollTop</code>을 보정(scroll anchoring)한다.
          </p>
          <p>
            실무에서는 이 계산을 직접 만들지 않고 라이브러리를 쓴다. TanStack Virtual은 <code>measureElement</code>로 측정과
            보정을 맡는다.
          </p>
          <CodeBlock title="TanStack Virtual로 가변 높이 가상화 (예시)" highlightLines={[6, 17]}>{`
const parentRef = useRef<HTMLDivElement>(null);
const virtualizer = useVirtualizer({
  count: rows.length,
  getScrollElement: () => parentRef.current,
  // 측정 전에 쓸 추정 높이
  estimateSize: () => 48,
  overscan: 5,
});

return (
  <div ref={parentRef} style={{ height: 400, overflowY: "auto" }}>
    <div style={{ height: virtualizer.getTotalSize(), position: "relative" }}>
      {virtualizer.getVirtualItems().map((item) => (
        <div
          key={item.key}
          data-index={item.index}
          ref={virtualizer.measureElement}
          style={{ position: "absolute", top: 0, width: "100%", transform: \`translateY(\${item.start}px)\` }}
        >
          {rows[item.index].text}
        </div>
      ))}
    </div>
  </div>
);
`}</CodeBlock>
        </SubSection>
      </Section>

      <Section label="성과" title="DOM의 행을 10,000개에서 수십 개로">
        <MetricTable metrics={metrics} beforeLabel="전부 렌더" afterLabel="가상화" />
        <p className="text-xs text-neutral-500">
          측정 환경: macOS(Apple Silicon) · Chrome(headless) · 프로덕션 빌드 · 행 10,000개, 행 높이 32px, 뷰포트
          320px, overscan 3 · 행 수를 1,000에서 10,000으로 바꾼 뒤 1.5초 관찰, 이어서 wheel(400px)을 20번 · 5회
          반복의 중앙값. 스크롤 Long Task는 위 데모의 지표 패널과 같은 PerformanceObserver로 관찰했다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>스크롤 중에는 렌더가 더 자주 일어난다.</strong> 전부 렌더는 스크롤해도 React가 일하지 않지만,
              가상화는 스크롤 이벤트마다 상태를 바꾸고 일부 행을 다시 만든다. 한 번의 비용은 작지만 스크롤이
              빠를수록 횟수가 늘고, 행이 무거우면 빈 영역이 보일 수 있다.
            </li>
            <li>
              <strong>Ctrl+F 페이지 내 검색이 안 된다.</strong> DOM에 없는 행은 브라우저가 찾지 못한다. 목록 자체의 검색
              UI를 제공해야 한다.
            </li>
            <li>
              <strong>접근성을 직접 보완해야 한다.</strong> 스크린 리더는 DOM에 있는 행만 알기 때문에{" "}
              <code>aria-rowcount</code>(전체 행 수)와 각 행의 <code>aria-rowindex</code>를 지정해야 한다.
            </li>
            <li>
              <strong>스크롤 위치 복원과 가변 높이 점프.</strong> 뒤로 가기 후 위치를 되살리려면 직접 저장해야 하고,
              가변 높이는 측정 전후의 차이 때문에 화면이 점프할 수 있다. 빠른 스크롤(스크롤바 드래그)에서는 렌더가 따라오지
              못해 잠깐 빈 영역이 보인다.
            </li>
          </ul>
        </Callout>
      </Section>

      <Section title="트레이드오프">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">방식</th>
                <th className="py-2 pr-4 font-medium">원리</th>
                <th className="py-2 pr-4 font-medium">장점</th>
                <th className="py-2 font-medium">단점</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {OPTIONS.map((row) => (
                <tr key={row.name}>
                  <td className="py-3 pr-4 font-mono font-medium">{row.name}</td>
                  <td className="py-3 pr-4">{row.how}</td>
                  <td className="py-3 pr-4">{row.good}</td>
                  <td className="py-3">{row.bad}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Callout title="이럴 땐 쓰지 않는다">
          <ul className="list-disc space-y-1 pl-5">
            <li>행이 수백 개 이하일 때. 렌더 비용이 이미 작아 복잡도만 늘어난다.</li>
            <li>Ctrl+F 검색, 전체 선택·복사, 인쇄가 핵심 기능일 때(문서·기사 같은 읽기 중심 화면).</li>
            <li>
              행 높이를 예측할 수 없고 점프가 치명적인 UI(채팅의 위쪽 로딩 등)에서 위치 보정을 감당할 수 없을 때는
              페이지네이션이나 <code>content-visibility: auto</code>가 더 안전하다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/patterns/memoization" className="underline underline-offset-4">
          ← 이전: 메모이제이션
        </Link>
        <Link href="/topics/patterns/prop-getters" className="underline underline-offset-4">
          다음: Props Collections &amp; Getters →
        </Link>
      </PostFooter>
    </article>
  );
}
