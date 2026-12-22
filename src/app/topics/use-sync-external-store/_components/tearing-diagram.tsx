// 시간축 위에서 렌더 조각, 스토어 변경, 컴포넌트가 읽은 값을 보여 주는 정적 도식

function Row({
  title,
  tone,
  cells,
  note,
}: {
  title: string;
  tone: "bad" | "good";
  cells: { value: number }[];
  note: string;
}) {
  const border = tone === "bad" ? "border-rose-300 dark:border-rose-900" : "border-emerald-300 dark:border-emerald-900";
  const label = tone === "bad" ? "text-rose-700 dark:text-rose-400" : "text-emerald-700 dark:text-emerald-400";
  return (
    <div className={`space-y-2 rounded-md border p-3 ${border}`}>
      <p className={`text-sm font-semibold ${label}`}>{title}</p>
      <div className="flex gap-1 overflow-x-auto text-xs">
        {cells.map((c, i) => (
          <div
            key={i}
            className="min-w-16 flex-1 rounded border border-neutral-300 bg-white px-2 py-1 text-center tabular-nums dark:border-neutral-700 dark:bg-neutral-950"
          >
            <div className="text-[10px] text-neutral-500">컴포넌트 {i + 1}</div>
            <div className="font-medium">{c.value}</div>
          </div>
        ))}
      </div>
      <p className="text-xs text-neutral-600 dark:text-neutral-400">{note}</p>
    </div>
  );
}

export function TearingDiagram() {
  return (
    <figure className="space-y-3">
      <div className="rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
        <p className="mb-2 text-xs font-semibold text-neutral-500">시간 (렌더는 5ms마다 브라우저에 양보)</p>
        <div className="flex items-stretch gap-1 text-[11px]">
          <div className="flex-1 rounded bg-neutral-200 px-2 py-1 text-center dark:bg-neutral-800">렌더 조각 1: 컴포넌트 1~2</div>
          <div className="flex w-16 flex-col items-center justify-center rounded border border-amber-400 bg-amber-50 px-1 text-center text-amber-800 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-300">
            스토어 0 → 1
          </div>
          <div className="flex-1 rounded bg-neutral-200 px-2 py-1 text-center dark:bg-neutral-800">렌더 조각 2: 컴포넌트 3~4</div>
          <div className="flex w-16 flex-col items-center justify-center rounded border border-amber-400 bg-amber-50 px-1 text-center text-amber-800 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-300">
            스토어 1 → 2
          </div>
          <div className="flex-1 rounded bg-neutral-200 px-2 py-1 text-center dark:bg-neutral-800">렌더 조각 3: 컴포넌트 5~6</div>
        </div>
      </div>
      <Row
        title="렌더 중 직접 읽기"
        tone="bad"
        cells={[{ value: 0 }, { value: 0 }, { value: 1 }, { value: 1 }, { value: 2 }, { value: 2 }]}
        note="각 컴포넌트는 자기 차례에 그때의 값을 읽습니다. 값이 섞였는지 아무도 모른 채, 값 3종류가 한 화면에 커밋됩니다."
      />
      <Row
        title="useSyncExternalStore"
        tone="good"
        cells={[{ value: 2 }, { value: 2 }, { value: 2 }, { value: 2 }, { value: 2 }, { value: 2 }]}
        note="렌더가 끝난 뒤 React가 읽은 값을 getSnapshot()과 다시 비교합니다. 달라졌으면 그 렌더를 버리고, 중간에 멈추지 않고 다시 렌더해 같은 값만 커밋합니다."
      />
    </figure>
  );
}
