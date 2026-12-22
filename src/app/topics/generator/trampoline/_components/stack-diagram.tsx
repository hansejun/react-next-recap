// 재귀와 트램펄린이 "아직 끝나지 않은 계산"을 어디에 쌓는지 비교 (정적 도식)

function Column({
  title,
  where,
  frames,
  tone,
  note,
}: {
  title: string;
  where: string;
  frames: string[];
  tone: "rose" | "emerald";
  note: string;
}) {
  const style =
    tone === "rose"
      ? "border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200"
      : "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200";
  return (
    <div className="space-y-2">
      <p className="font-mono text-sm font-semibold">{title}</p>
      <p className="text-xs text-neutral-500">{where}</p>
      <div className="flex flex-col-reverse gap-1">
        {frames.map((frame, i) => (
          <span key={i} className={`rounded border px-2 py-1 font-mono text-[11px] ${style}`}>
            {frame}
          </span>
        ))}
      </div>
      <p className="text-xs leading-5 text-neutral-500">{note}</p>
    </div>
  );
}

export function StackDiagram() {
  return (
    <figure className="grid gap-6 rounded-lg border border-neutral-200 p-5 sm:grid-cols-2 dark:border-neutral-800">
      <Column
        title="재귀"
        where="콜 스택 (크기 고정, 약 1MB)"
        tone="rose"
        frames={["countRecursive(1)", "countRecursive(2)", "countRecursive(3)", "…", "countRecursive(6,000) → RangeError"]}
        note="자식을 호출한 함수는 자식이 끝날 때까지 스택에 남습니다. 깊이가 곧 스택 사용량입니다."
      />
      <Column
        title="트램펄린"
        where="배열 stack (힙 메모리)"
        tone="emerald"
        frames={["countStep(1) — yield 중", "countStep(2) — yield 중", "…", "countStep(1,000,000)"]}
        note="콜 스택에는 while 반복문과 지금 실행 중인 next() 하나만 있습니다. 멈춘 제너레이터는 배열에 객체로 쌓입니다."
      />
    </figure>
  );
}
