// 외부 코드가 DOM을 바꾸는 시점에 따라 결과가 갈리는 모습을 보여 주는 정적 도식.
const rows = [
  {
    title: "하이드레이션 전에 바꿈",
    result: "React가 예상한 DOM과 달라져 불일치가 납니다. 서버 HTML을 버리고 다시 그리므로 외부 요소도 함께 사라집니다.",
    tone: "rose",
    steps: ["서버 HTML 도착", "외부 코드가 DOM 수정", "React 하이드레이션 (불일치)"],
  },
  {
    title: "하이드레이션 후에 바꿈",
    result: "오류는 없습니다. 그러나 React가 가진 노드와 실제 DOM이 달라서 화면이 갱신되지 않거나 removeChild 오류가 납니다.",
    tone: "amber",
    steps: ["서버 HTML 도착", "React 하이드레이션", "외부 코드가 DOM 수정"],
  },
  {
    title: "React가 그리지 않는 빈 자리에 하이드레이션 후 붙임",
    result: "React는 그 자리의 자식을 그리지 않으므로 충돌이 없습니다. 외부 요소가 그대로 남습니다.",
    tone: "emerald",
    steps: ["서버 HTML 도착", "React 하이드레이션", "외부 코드가 빈 슬롯에 삽입"],
  },
] as const;

const TONE = {
  rose: "border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200",
  amber: "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200",
  emerald:
    "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200",
} as const;

export function ExternalDomTimeline() {
  return (
    <figure className="space-y-3">
      {rows.map((row) => (
        <div key={row.title} className={`rounded-md border p-3 ${TONE[row.tone]}`}>
          <p className="text-sm font-semibold">{row.title}</p>
          <ol className="mt-2 flex flex-wrap items-center gap-2 text-xs">
            {row.steps.map((step, i) => (
              <li key={step} className="flex items-center gap-2">
                <span className="rounded border border-current/30 bg-white/60 px-2 py-1 dark:bg-black/20">{step}</span>
                {i < row.steps.length - 1 && <span aria-hidden>→</span>}
              </li>
            ))}
          </ol>
          <p className="mt-2 text-xs leading-5">{row.result}</p>
        </div>
      ))}
      <figcaption className="text-xs text-neutral-500">
        같은 외부 코드라도 실행 시점과 위치에 따라 결과가 달라집니다.
      </figcaption>
    </figure>
  );
}
