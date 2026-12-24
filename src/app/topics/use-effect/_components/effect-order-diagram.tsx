// 방 번호가 1에서 2로 바뀔 때 렌더, DOM 반영, cleanup, effect가 실행되는 순서를 보여 주는 정적 도식

const ROWS = [
  { phase: "처음 렌더 (room = 1)", steps: ["화면 계산", "DOM 반영", "effect: 1번 방 연결"] },
  { phase: "다시 렌더 (room = 2)", steps: ["화면 계산", "DOM 반영", "cleanup: 1번 방 해제", "effect: 2번 방 연결"] },
  { phase: "화면에서 제거", steps: ["DOM 제거", "cleanup: 2번 방 해제"] },
];

const tone = (step: string) =>
  step.startsWith("effect")
    ? "border-sky-300 bg-sky-50 dark:border-sky-800 dark:bg-sky-950/40"
    : step.startsWith("cleanup")
      ? "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40"
      : "border-neutral-200 dark:border-neutral-800";

export function EffectOrderDiagram() {
  return (
    <figure className="space-y-4 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      {ROWS.map((row) => (
        <div key={row.phase} className="space-y-2">
          <p className="text-sm font-semibold">{row.phase}</p>
          <ol className="flex flex-wrap items-center gap-2 text-xs">
            {row.steps.map((step, index) => (
              <li key={step} className="flex items-center gap-2">
                {index > 0 && <span aria-hidden>→</span>}
                <span className={`rounded border px-2 py-1.5 ${tone(step)}`}>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      ))}
      <figcaption className="text-xs leading-5 text-neutral-500">
        cleanup은 이전 렌더의 값으로 실행됩니다. 그래서 2번 방에 연결하기 전에 1번 방을 정확히 해제합니다.
      </figcaption>
    </figure>
  );
}
