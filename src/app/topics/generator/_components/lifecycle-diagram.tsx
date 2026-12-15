// 제너레이터의 실행 흐름(정적 도식): 호출하는 쪽이 next()를 부를 때만 제너레이터가 다음 yield까지 실행되고 멈춘다.

interface Step {
  caller: string;
  generator: string;
  /** 제너레이터가 실행 중인 구간인지 */
  running: boolean;
  value?: string;
}

const STEPS: Step[] = [
  { caller: "const it = counter()", generator: "만들어지기만 함 (본문 실행 안 함)", running: false },
  { caller: "it.next()", generator: "본문 시작 → yield 1 에서 멈춤", running: true, value: "{ value: 1, done: false }" },
  { caller: "(다른 일을 한다)", generator: "멈춰 있음. 지역 변수는 그대로 보존", running: false },
  { caller: 'it.next("hi")', generator: 'yield 1 자리에 "hi"가 들어오고 → yield 2 에서 멈춤', running: true, value: "{ value: 2, done: false }" },
  { caller: "it.return()", generator: "finally 블록 실행 후 종료", running: true, value: "{ value: undefined, done: true }" },
];

const USES: { property: string; pages: string }[] = [
  { property: "멈춘 자리에서 이어서 실행 (상태 보존)", pages: "07.1 메모이제이션 · 07.7 시간 분할" },
  { property: "필요할 때만 다음 값 계산 (지연 평가)", pages: "07.2 무한 스트림 · 07.3 파이프라인" },
  { property: "yield로 값을 내보내고 next(값)로 받기 (양방향)", pages: "07.5 트램펄린" },
  { property: "소비자가 당길 때만 생산 (pull)", pages: "07.4 웹 워커 · 07.6 백프레셔" },
];

export function LifecycleDiagram() {
  return (
    <figure className="space-y-5 rounded-lg border border-neutral-200 p-5 dark:border-neutral-800">
      <div className="grid grid-cols-[1fr_1.4fr] gap-x-4 text-xs">
        <p className="pb-2 font-semibold text-neutral-500">호출하는 쪽</p>
        <p className="pb-2 font-semibold text-neutral-500">제너레이터 function* counter()</p>
        {STEPS.map((step) => (
          <div key={step.caller} className="contents">
            <div className="border-t border-neutral-200 py-2 font-mono dark:border-neutral-800">
              {step.caller}
              {step.value && <p className="mt-1 text-[10px] text-neutral-400">→ {step.value}</p>}
            </div>
            <div className="border-t border-neutral-200 py-2 dark:border-neutral-800">
              <span
                className={`inline-block rounded px-2 py-1 ${
                  step.running
                    ? "bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200"
                    : "bg-neutral-100 text-neutral-500 dark:bg-neutral-900"
                }`}
              >
                {step.generator}
              </span>
            </div>
          </div>
        ))}
      </div>
      <div>
        <p className="mb-2 text-xs font-semibold text-neutral-500">이 성질이 쓰이는 곳</p>
        <ul className="grid gap-1.5 sm:grid-cols-2">
          {USES.map((use) => (
            <li key={use.property} className="rounded border border-neutral-200 p-2 text-xs dark:border-neutral-800">
              <p className="font-medium">{use.property}</p>
              <p className="mt-0.5 text-neutral-500">{use.pages}</p>
            </li>
          ))}
        </ul>
      </div>
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 border-t border-neutral-200 pt-3 text-xs text-neutral-500 dark:border-neutral-800">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm bg-emerald-200 dark:bg-emerald-800" />
          제너레이터 본문이 실행되는 구간
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm bg-neutral-200 dark:bg-neutral-800" />
          멈춰 있는 구간 (CPU를 쓰지 않는다)
        </span>
      </figcaption>
    </figure>
  );
}
