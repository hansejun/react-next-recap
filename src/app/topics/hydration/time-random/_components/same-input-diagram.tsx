// 같은 입력(2026-06-15T18:00:00Z)이 실행 환경에 따라 다른 문자열이 되는 모습을 보여 주는 정적 도식.
function Box({ tone, title, lines }: { tone: "sky" | "rose"; title: string; lines: string[] }) {
  const color =
    tone === "sky"
      ? "border-sky-300 bg-sky-50 dark:border-sky-800 dark:bg-sky-950/40"
      : "border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40";
  return (
    <div className={`flex-1 rounded-md border p-3 ${color}`}>
      <p className="mb-1 text-xs font-semibold">{title}</p>
      {lines.map((line) => (
        <p key={line} className="font-mono text-xs text-neutral-600 dark:text-neutral-400">
          {line}
        </p>
      ))}
    </div>
  );
}

export function SameInputDiagram() {
  return (
    <figure className="space-y-3 rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
      <p className="text-center font-mono text-xs text-neutral-500">
        new Date(&quot;2026-06-15T18:00:00Z&quot;).toLocaleString(undefined, &#123; dateStyle, timeStyle &#125;)
      </p>
      <div className="flex flex-col items-stretch gap-3 sm:flex-row">
        <Box tone="sky" title="서버 (Node, TZ=UTC, en-US)" lines={["Jun 15, 2026, 6:00 PM"]} />
        <div className="flex items-center justify-center text-neutral-400">≠</div>
        <Box tone="rose" title="브라우저 (Asia/Seoul, ko-KR)" lines={["2026. 6. 16. 오전 3:00"]} />
      </div>
      <figcaption className="text-center text-xs text-neutral-500">
        시각은 같지만 시간대가 9시간 달라서 날짜까지 바뀝니다. 개발 서버에서는 서버와 브라우저가 같은 기기라 이 차이가 드러나지 않습니다.
      </figcaption>
    </figure>
  );
}
