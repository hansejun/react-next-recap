import Link from "next/link";
import {
  Callout,
  CodeBlock,
  MeasureNote,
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

const KEYS: MeasuredKey[] = ["domNodes", "initialRender", "scrollLongTaskMax"];

// 변화율 (측정값에서 계산)
const CHANGE: Record<MeasuredKey, string> = {
  domNodes: "-99.9%",
  initialRender: "-93%",
  scrollLongTaskMax: "-100%",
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
    how: "모든 행을 DOM에 둡니다",
    good: "구현이 단순하고, Ctrl+F·접근성·스크롤 위치 복원이 그대로 동작합니다",
    bad: "행이 늘수록 초기 렌더 시간, 메모리, 스타일 계산 시간이 행 수에 비례해 늘어납니다",
  },
  {
    name: "content-visibility: auto",
    how: "DOM은 그대로 두고 화면 밖 행의 렌더링(레이아웃·페인트)을 건너뜁니다",
    good: "CSS 한 줄로 적용하고, Ctrl+F가 동작하며, 스크롤바가 유지됩니다",
    bad: "DOM 생성과 React 렌더 비용은 그대로이고, 행 높이를 추정(contain-intrinsic-size)해야 합니다",
  },
  {
    name: "가상화",
    how: "보이는 행과 overscan만 DOM에 둡니다",
    good: "행 수와 상관없이 DOM과 렌더 비용이 일정합니다",
    bad: "Ctrl+F를 쓸 수 없고, 접근성을 직접 보완해야 하며, 가변 높이와 스크롤 위치 복원이 복잡합니다",
  },
  {
    name: "페이지네이션",
    how: "데이터를 페이지로 나눠 한 번에 일부만 불러옵니다",
    good: "서버 부하와 DOM이 모두 작고, URL로 위치를 공유할 수 있습니다",
    bad: "연속 스크롤을 포기해야 하고, 페이지 이동 UI가 필요합니다",
  },
];

export default function VirtualizationPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="디자인 패턴 · 08.9"
        title="가상화: 보이는 행만 렌더하는 원리와 구현"
        summary="가상화는 전체 목록과 같은 높이의 빈 공간을 만들고, 스크롤 위치에서 계산한 보이는 범위의 행만 절대 위치로 배치하는 기법입니다. 원리는 약 40줄의 계산이고, 행이 10,000개여도 DOM에는 수십 개만 있습니다."
      />

      <Section title="한눈에 보기: 구조">
        <p>
          스크롤 컨테이너 안에 <strong>전체 높이(행 수 × 행 높이)</strong>를 가진 spacer를 둡니다. 이 spacer 덕분에 스크롤바 길이는 전부 렌더했을 때와 같아집니다. 실제 행은 현재 <Term description="스크롤 컨테이너가 위에서부터 스크롤된 거리(px). 이 값으로 지금 어느 행이 보이는지 계산합니다.">scrollTop</Term>
          에서 계산한 범위만 spacer 안에 절대 위치로 놓습니다.
        </p>
        <VirtualizationDiagram />
      </Section>

      <Section title="언제 쓰는가">
        <ul className="list-disc space-y-1 pl-5">
          <li>수천 행 이상의 <strong>목록·테이블·채팅 기록·로그 뷰어</strong>, 큰 드롭다운(자동완성) 목록</li>
          <li>전부 렌더하면 초기 렌더와 스크롤이 느려지고, 페이지네이션은 사용 흐름에 맞지 않을 때</li>
          <li>
            라이브러리: <strong>TanStack Virtual</strong>(이 프로젝트에 설치됨), react-window, react-virtuoso. 이
            프로젝트의{" "}
            <Link href="/topics/infinite-scroll/optimized" className="underline underline-offset-4">
              최적화한 무한 스크롤
            </Link>
            이 TanStack Virtual로 가상화를 적용한 예입니다.
          </li>
        </ul>
        <Callout title="지금도 쓰는 패턴인가">
          <p>
            지금도 널리 씁니다. 브라우저에 내장된 대안으로는 완전히 대체할 수 없습니다. CSS <code>content-visibility: auto</code>는 화면 밖
            행의 <strong>렌더링 비용(레이아웃·페인트)만</strong> 줄이고 DOM과 React 렌더는 그대로입니다. 페이지네이션은
            연속 스크롤을 포기해야 합니다. 행이 수백 개 수준이면 가상화의 복잡도가 이득보다 클 수 있습니다. 먼저{" "}
            <code>content-visibility</code>나 <Link href="/topics/patterns/memoization" className="underline underline-offset-4">메모이제이션</Link>
            으로 충분한지 확인하세요. 입력 중 목록 갱신이 문제라면{" "}
            <Link href="/topics/concurrent" className="underline underline-offset-4">
              useDeferredValue
            </Link>
            를 씁니다.
          </p>
        </Callout>
      </Section>

      <Section label="문제" title="10,000행을 전부 렌더하면 DOM과 렌더 시간이 행 수에 비례한다">
        <p>
          로그 한 줄이 요소 4개(행, 번호, 메시지, 레벨)로 이뤄진 목록입니다. 행 수를 10,000으로 바꾸세요. 모든 행이 DOM에
          만들어져 DOM 노드 수가 수만 개가 되고, 바꾸는 순간 메인 스레드가 오래 막힙니다(Long Task). 스크롤하면서 지표 패널의
          Long Task 값도 확인하세요.
        </p>
        <ListDemo mode="all" />
        <CodeBlock title="patterns/virtualization/_components/list-demo.tsx" highlightLines={[2]}>{`
<div ref={scrollRef} style={{ height: 320 }} className="overflow-y-auto">
  {Array.from({ length: count }, (_, i) => <LogRow key={i} index={i} />)}
</div>
`}</CodeBlock>
      </Section>

      <Section label="해결" title="스크롤 위치로 보이는 범위를 계산해 그 행만 렌더한다">
        <p>
          핵심은 <code>useVirtualList</code> 훅 하나입니다. 행 높이가 고정일 때 세 단계로 동작합니다.
        </p>
        <p>
          <strong>1단계: 스크롤 위치와 뷰포트 높이를 state로 가져옵니다.</strong> 스크롤 이벤트에서 <code>scrollTop</code>을,
          <code>ResizeObserver</code>에서 컨테이너 높이를 읽습니다. 값이 바뀌면 훅을 쓰는 컴포넌트가 다시 렌더됩니다.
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
          <strong>2단계: 렌더할 범위를 계산합니다.</strong> 보이는 범위 <code>[first, last)</code>를 나누기와 올림·내림으로 구하고,
          위아래로 <code>overscan</code>만큼 더 렌더합니다. 빠르게 스크롤해도 빈 영역이 덜 보이도록 미리 렌더해 두는 행입니다.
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
          <strong>3단계: spacer와 translateY로 배치합니다.</strong> spacer가 전체 높이를 만들고, 각 행은{" "}
          <code>top: 0</code>에서 <code>translateY(index × rowHeight)</code>만큼 내려가 자기 위치에 놓입니다.
          <code>transform</code>은 레이아웃을 다시 계산하지 않으므로 <code>top</code>으로 옮기는 것보다 비용이 적습니다.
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
          아래 데모를 스크롤하세요. 오른쪽 미니맵은 전체 목록을 세로로 줄인 모습입니다. 파란 테두리는 화면에 보이는 범위이고, 초록색은
          실제로 DOM에 있는 범위(overscan 포함)입니다. 행 수를 10,000으로 바꿔도 DOM의 행은 수십 개입니다.
        </p>
        <ListDemo mode="virtual" />

        <SubSection title="가변 높이 처리">
          <p>
            행 높이가 제각각이면 <code>index × rowHeight</code>로 위치를 구할 수 없습니다. 그래서 <strong>측정한 높이를
            누적한 오프셋 배열</strong>을 만들고, 스크롤 위치에 해당하는 첫 행을 <strong>이분 탐색</strong>으로 찾습니다.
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
            행의 높이는 행이 한 번 렌더된 <strong>뒤에야</strong> 측정할 수 있습니다. 그래서 아직 렌더하지 않은 행은 추정한 높이로 위치를 잡고,
            실제 높이가 추정과 다르면 그 아래 행의 위치가 밀립니다. 사용자가 보고 있는 행 위쪽의 높이가 바뀌면 화면 내용이
            갑자기 점프합니다. 그래서 라이브러리는 높이 차이만큼 <code>scrollTop</code>을 보정(scroll anchoring)합니다.
          </p>
          <p>
            실무에서는 이 계산을 직접 구현하지 않고 라이브러리를 씁니다. TanStack Virtual은 <code>measureElement</code>로 높이를 측정하고
            scrollTop을 보정합니다.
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

      <Section label="성과" title="DOM 노드가 4만 개에서 53개로 줄고 스크롤 중 멈춤이 사라졌다">
        <p>행 10,000개 목록(행 높이 32px, 화면 높이 320px)에서 두 가지를 쟀습니다. 먼저 행 수를 1,000에서 10,000으로 바꾼 뒤 1.5초 동안 관찰했습니다. 이어서 400px씩 20번 스크롤하면서 가장 긴 Long Task를 쟀습니다.</p>
        <MetricTable metrics={metrics} beforeLabel="전부 렌더" afterLabel="가상화" />
        <MeasureNote />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>스크롤 중에는 렌더가 더 자주 일어납니다.</strong> 전부 렌더하면 스크롤해도 React가 렌더하지 않지만,
              가상화는 스크롤 이벤트마다 state를 바꾸고 새로 보이는 행을 렌더합니다. 한 번의 비용은 작지만 스크롤이
              빠를수록 횟수가 늘고, 행이 무거우면 빈 영역이 보일 수 있습니다.
            </li>
            <li>
              <strong>Ctrl+F 페이지 내 검색이 안 됩니다.</strong> DOM에 없는 행은 브라우저가 찾지 못합니다. 목록 자체의 검색
              UI를 제공해야 합니다.
            </li>
            <li>
              <strong>접근성을 직접 보완해야 합니다.</strong> 스크린 리더는 DOM에 있는 행만 읽을 수 있으므로{" "}
              <code>aria-rowcount</code>(전체 행 수)와 각 행의 <code>aria-rowindex</code>를 지정해야 합니다.
            </li>
            <li>
              <strong>스크롤 위치 복원과 가변 높이 점프도 직접 처리해야 합니다.</strong> 뒤로 가기 후 스크롤 위치를 복원하려면 직접 저장해야 합니다. 가변 높이는 측정 전후의 차이 때문에 화면이 점프할 수 있습니다. 스크롤바를 드래그해 빠르게 스크롤하면 렌더가 따라오지
              못해 잠깐 빈 영역이 보입니다.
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
            <li>행이 수백 개 이하일 때. 렌더 비용이 이미 작아 코드만 복잡해집니다.</li>
            <li>Ctrl+F 검색, 전체 선택·복사, 인쇄가 핵심 기능일 때(문서·기사 같은 읽기 중심 화면).</li>
            <li>
              행 높이를 예측할 수 없고 점프가 치명적인 UI(채팅에서 위쪽 메시지를 불러오는 경우 등)에서 위치 보정을 구현하기 어려우면
              페이지네이션이나 <code>content-visibility: auto</code>가 더 안전합니다.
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
