// 가상화의 구조(뷰포트·spacer·렌더 범위)와 가변 높이의 오프셋 배열·이분 탐색을 그린 정적 도식

const BLOCK = {
  empty: "border-dashed border-neutral-300 text-neutral-400 dark:border-neutral-700",
  overscan:
    "border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200",
  visible: "border-sky-400 bg-sky-50 text-sky-900 dark:border-sky-700 dark:bg-sky-950/50 dark:text-sky-200",
} as const;

const LEGEND = [
  { cls: BLOCK.empty, label: "DOM에 없는 행 (빈 공간으로만 차지)" },
  { cls: BLOCK.overscan, label: "overscan: 화면 밖이지만 미리 렌더" },
  { cls: BLOCK.visible, label: "화면에 보이는 행" },
];

function Block({ tone, children }: { tone: keyof typeof BLOCK; children: React.ReactNode }) {
  return (
    <div className={`flex flex-wrap items-center justify-between gap-x-2 rounded border px-2 py-1 font-mono text-[11px] ${BLOCK[tone]}`}>
      {children}
    </div>
  );
}

export function VirtualizationDiagram() {
  return (
    <figure className="space-y-6 rounded-lg border border-neutral-200 p-5 dark:border-neutral-800">
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-500">
        {LEGEND.map((item) => (
          <li key={item.label} className="flex items-center gap-1.5">
            <span className={`inline-block h-3 w-3 rounded border ${item.cls}`} />
            {item.label}
          </li>
        ))}
      </ul>

      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <p className="text-xs font-semibold">스크롤 컨테이너 안의 spacer</p>
          <div className="space-y-1 rounded border border-neutral-300 p-2 dark:border-neutral-700">
            <p className="text-[10px] text-neutral-500">spacer: height = count × rowHeight (position: relative)</p>
            <Block tone="empty">
              <span>#1 ~ #start</span>
              <span>렌더 안 함</span>
            </Block>
            <Block tone="overscan">
              <span>#start+1 ~ #first</span>
              <span>translateY(i × rowHeight)</span>
            </Block>
            <Block tone="visible">
              <span>#first+1 ~ #last</span>
              <span>뷰포트에 보임</span>
            </Block>
            <Block tone="overscan">
              <span>#last+1 ~ #end</span>
              <span>translateY(i × rowHeight)</span>
            </Block>
            <Block tone="empty">
              <span>#end+1 ~ #count</span>
              <span>렌더 안 함</span>
            </Block>
          </div>
          <p className="text-xs text-neutral-500">
            spacer가 전체 높이를 차지해 스크롤바 길이와 위치가 &quot;전부 렌더했을 때&quot;와 같아집니다. 실제 행은 spacer
            안에서 절대 위치로 놓이고, 스크롤해도 DOM 개수가 그대로입니다.
          </p>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold">scrollTop → 렌더 범위 계산식</p>
          <pre className="overflow-x-auto rounded border border-neutral-200 p-3 font-mono text-[11px] leading-5 dark:border-neutral-800">
            <span className="block text-sky-600 dark:text-sky-400">first = floor(scrollTop / rowHeight)</span>
            <span className="block text-sky-600 dark:text-sky-400">
              last = ceil((scrollTop + viewportHeight) / rowHeight)
            </span>
            <span className="block text-amber-600 dark:text-amber-400">start = max(0, first - overscan)</span>
            <span className="block text-amber-600 dark:text-amber-400">end = min(count, last + overscan)</span>
            <span className="block text-neutral-500">y(i) = i × rowHeight</span>
          </pre>
          <p className="text-xs text-neutral-500">
            예를 들어 rowHeight가 32, 뷰포트가 320, scrollTop이 6400이면 first=200, last=210입니다. overscan이 3이면 197~213번 행만 DOM에
            있습니다. 행 수가 10,000이든 1,000,000이든 DOM 개수는 같습니다.
          </p>
        </div>
      </div>
    </figure>
  );
}

// 가변 높이 예: 행마다 높이가 다르다
const HEIGHTS = [40, 72, 32, 56, 40];
const OFFSETS = [0, 40, 112, 144, 200, 240];
const SCROLL_TOP = 150;
const FOUND = 3;

export function VariableHeightDiagram() {
  return (
    <figure className="space-y-4 rounded-lg border border-neutral-200 p-5 dark:border-neutral-800">
      <p className="text-xs font-semibold">가변 높이: 누적 오프셋(prefix sum)과 이분 탐색</p>
      <div className="overflow-x-auto">
        <table className="w-full text-center font-mono text-[11px]">
          <tbody>
            <tr>
              <th className="py-1 pr-3 text-left font-normal text-neutral-500">index</th>
              {HEIGHTS.map((_, i) => (
                <td key={i} className="py-1">
                  {i}
                </td>
              ))}
              <td className="py-1 text-neutral-400">끝</td>
            </tr>
            <tr>
              <th className="py-1 pr-3 text-left font-normal text-neutral-500">측정한 높이</th>
              {HEIGHTS.map((h, i) => (
                <td key={i} className="py-1">
                  {h}
                </td>
              ))}
              <td />
            </tr>
            <tr>
              <th className="py-1 pr-3 text-left font-normal text-neutral-500">offsets[i]</th>
              {OFFSETS.map((o, i) => (
                <td
                  key={i}
                  className={`py-1 ${
                    i === FOUND
                      ? "rounded border border-sky-400 bg-sky-50 font-semibold text-sky-900 dark:border-sky-700 dark:bg-sky-950/50 dark:text-sky-200"
                      : ""
                  }`}
                >
                  {o}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <ol className="list-decimal space-y-1 pl-5 text-xs text-neutral-600 dark:text-neutral-400">
        <li>
          행 높이를 측정할 때마다 <code className="font-mono">offsets[i + 1] = offsets[i] + height[i]</code>로 누적합니다.
        </li>
        <li>
          scrollTop = {SCROLL_TOP}이면 <code className="font-mono">offsets[i] ≤ {SCROLL_TOP}</code>인 가장 큰 i가 첫
          행입니다.
        </li>
        <li>
          offsets는 정렬돼 있으므로 이분 탐색(O(log n))으로 찾습니다. mid=3일 때 144 ≤ 150이므로 lo=3이 되고, mid=4일 때 200 &gt; 150이므로
          hi=3이 됩니다. 따라서 <strong>첫 행은 3번</strong>입니다.
        </li>
        <li>측정 전 행은 estimateSize로 가정한 높이를 쓰고, 측정하면 그 행 이후의 오프셋을 다시 계산합니다.</li>
      </ol>
    </figure>
  );
}
