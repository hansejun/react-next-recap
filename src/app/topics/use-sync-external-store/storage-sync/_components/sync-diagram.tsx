// 같은 탭과 다른 탭의 변경이 어떻게 구독자에게 닿는지 보여 주는 정적 도식

function Box({ title, children, tone = "neutral" }: { title: string; children: React.ReactNode; tone?: "neutral" | "emerald" | "sky" | "amber" }) {
  const tones = {
    neutral: "border-neutral-300 dark:border-neutral-700",
    emerald: "border-emerald-400 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/30",
    sky: "border-sky-400 bg-sky-50 dark:border-sky-700 dark:bg-sky-950/30",
    amber: "border-amber-400 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/30",
  };
  return (
    <div className={`rounded-md border p-3 text-xs ${tones[tone]}`}>
      <p className="font-semibold text-foreground">{title}</p>
      <div className="mt-1 space-y-1 leading-5 text-neutral-600 dark:text-neutral-400">{children}</div>
    </div>
  );
}

export function SyncDiagram() {
  return (
    <figure className="space-y-3">
      <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr]">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-neutral-500">탭 1 (값을 바꾸는 탭)</p>
          <Box title="위젯 A: setValue 호출">
            <p>
              <code>localStorage.setItem</code>
            </p>
            <p>
              <code>listeners.forEach(...)</code>
            </p>
          </Box>
          <Box title="위젯 B: 구독자 목록의 콜백" tone="emerald">
            <p>getSnapshot 비교 → 다르면 다시 렌더</p>
            <p>같은 탭에는 storage 이벤트가 오지 않아 이 경로뿐임</p>
          </Box>
        </div>
        <div className="flex items-center justify-center text-xs text-neutral-500 md:flex-col">
          <span className="rounded border border-dashed border-neutral-400 px-2 py-1">localStorage</span>
          <span className="px-2 md:py-2">→ storage 이벤트 →</span>
        </div>
        <div className="space-y-2">
          <p className="text-xs font-semibold text-neutral-500">탭 2 (같은 출처의 다른 탭)</p>
          <Box title="window의 storage 이벤트" tone="sky">
            <p>subscribe에서 등록한 콜백이 호출됨</p>
          </Box>
          <Box title="위젯 A, 위젯 B" tone="emerald">
            <p>getSnapshot 비교 → 다르면 다시 렌더</p>
          </Box>
        </div>
      </div>
      <figcaption className="text-xs text-neutral-500">
        두 경로 모두 콜백은 &quot;바뀌었을지도 모른다&quot;는 사실만 알립니다. 실제로 바뀌었는지는 React가 getSnapshot의 결과를 이전
        값과 비교해 판단합니다.
      </figcaption>
    </figure>
  );
}
