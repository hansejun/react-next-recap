// 낯선 도메인의 지식이 팀의 기준 문서가 되기까지의 순서를 그린 정적 도식.
// 네이버 패널의 "담당자 확인"과 토스 패널의 "빈 곳 채우기"를 한 흐름으로 이었다.

const STEPS: { who: string; title: string; note: string; person?: boolean }[] = [
  { who: "개발자", title: "후보 지식을 모은다", note: "현장, 저장된 데이터, 코드, AI의 답" },
  { who: "도메인 담당자", title: "맞는지 확인한다", note: "담당자나 마지막 작업자", person: true },
  { who: "기준 문서", title: "확인된 것만 남긴다", note: "사람과 AI가 같은 문서를 읽음" },
  { who: "AI", title: "문서에서 찾아 답한다", note: "없으면 없다고 알림" },
];

export function KnowledgeFlowDiagram() {
  return (
    <figure className="rounded-lg border border-neutral-300 p-4 dark:border-neutral-700">
      <ol className="grid gap-2 sm:grid-cols-4 sm:gap-6">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className={`relative rounded-md border px-3 py-2.5 ${
              step.person ? "border-foreground bg-foreground text-background" : "border-neutral-300 dark:border-neutral-700"
            }`}
          >
            <span className="block text-xs opacity-70">{step.who}</span>
            <span className="mt-0.5 block text-sm leading-5 font-semibold">{step.title}</span>
            <span className="mt-1 block text-xs leading-4 opacity-80">{step.note}</span>
            {index < STEPS.length - 1 && (
              <span aria-hidden className="absolute top-1/2 -right-5 hidden -translate-y-1/2 text-sm text-neutral-500 sm:block">
                →
              </span>
            )}
          </li>
        ))}
      </ol>
      <p className="mt-3 rounded-md border border-dashed border-neutral-400 px-3 py-2 text-center text-xs text-neutral-600 dark:border-neutral-600 dark:text-neutral-400">
        ↺ 문서에 없는 내용은 아는 사람이 채우고, 다시 확인을 거칩니다
      </p>
      <figcaption className="mt-3 text-xs leading-5 text-neutral-500">
        진한 칸이 사람이 확인하는 단계입니다. 이 단계가 없으면 AI가 지어낸 설명이 문서에 남고, 다음 AI가 그 문서를 근거로 답합니다.
      </figcaption>
    </figure>
  );
}
