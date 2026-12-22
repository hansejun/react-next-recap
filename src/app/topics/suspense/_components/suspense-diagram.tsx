// Suspense의 동작 원리(정적 도식): 렌더 도중 아직 준비되지 않았다고 알리면 가장 가까운 경계가 fallback을 보여 주고,
// 준비되면 그 경계만 다시 렌더한다. 아래 줄은 무엇이 suspend를 일으키는지 보여 준다.

const STEPS: { title: string; body: string; tone: "neutral" | "wait" | "done" }[] = [
  { title: "1. 렌더 시작", body: "<Suspense> 아래 컴포넌트를 평소처럼 렌더합니다", tone: "neutral" },
  { title: "2. suspend", body: "아직 준비되지 않은 Promise를 만나면 렌더를 멈추고 React에 알립니다", tone: "wait" },
  { title: "3. fallback", body: "가장 가까운 Suspense 경계가 자기 자리에 fallback을 보여 줍니다. 경계 밖은 그대로입니다", tone: "wait" },
  { title: "4. 다시 렌더", body: "Promise가 이행되면 그 경계만 처음부터 다시 렌더해 내용으로 바꿉니다", tone: "done" },
];

const TONE = {
  neutral: "border-neutral-300 dark:border-neutral-700",
  wait: "border-amber-400 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/40",
  done: "border-emerald-400 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/40",
};

// 무엇을 기다리나: 이 주제의 다섯 가지 사례
const SOURCES: { what: string; who: string; page: string }[] = [
  { what: "코드", who: "lazy(() => import())", page: "01" },
  { what: "서버 HTML·하이드레이션", who: "async 서버 컴포넌트, 스트리밍", page: "02" },
  { what: "이미지·스타일시트", who: "use(loadImage()), <link precedence>", page: "03" },
  { what: "데이터 (전환 중)", who: "use(promise) + startTransition", page: "04" },
  { what: "서드파티 SDK", who: "use(loadSdk())", page: "05" },
];

export function SuspenseDiagram() {
  return (
    <figure className="space-y-5 rounded-lg border border-neutral-200 p-5 dark:border-neutral-800">
      <ol className="grid gap-2 sm:grid-cols-4">
        {STEPS.map((step, index) => (
          <li key={step.title} className="relative">
            <div className={`h-full rounded border p-3 ${TONE[step.tone]}`}>
              <p className="text-sm font-semibold">{step.title}</p>
              <p className="mt-1 text-xs leading-5 text-neutral-600 dark:text-neutral-400">{step.body}</p>
            </div>
            {index < STEPS.length - 1 && (
              <span className="absolute -right-2 top-1/2 hidden -translate-y-1/2 text-neutral-400 sm:block">→</span>
            )}
          </li>
        ))}
      </ol>

      <div className="rounded border border-dashed border-neutral-300 p-3 font-mono text-xs leading-6 dark:border-neutral-700">
        <p>{"<Header />"}<span className="ml-3 text-neutral-400">경계 밖: 기다리지 않고 바로 보임</span></p>
        <p>{"<Suspense fallback={<Skeleton />}>"}</p>
        <p className="pl-4 text-amber-700 dark:text-amber-400">
          {"<Chart />"}<span className="ml-3 text-neutral-400">여기서 suspend → 이 경계만 Skeleton 표시</span>
        </p>
        <p>{"</Suspense>"}</p>
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold text-neutral-500">무엇이 suspend를 일으키나</p>
        <ul className="grid gap-1.5 sm:grid-cols-5">
          {SOURCES.map((source) => (
            <li key={source.page} className="rounded border border-neutral-200 p-2 dark:border-neutral-800">
              <p className="font-mono text-[10px] text-neutral-400">{source.page}</p>
              <p className="text-sm font-medium">{source.what}</p>
              <p className="mt-0.5 font-mono text-[10px] leading-4 text-neutral-500">{source.who}</p>
            </li>
          ))}
        </ul>
      </div>
      <figcaption className="border-t border-neutral-200 pt-3 text-xs text-neutral-500 dark:border-neutral-800">
        Suspense는 무엇을 기다리는지 알지 못합니다. 렌더 중에 아직 준비되지 않은 Promise가 있다는 사실만 압니다. 그래서
        데이터뿐 아니라 코드, 이미지, 스타일시트, SDK까지 Promise로 표현할 수 있으면 모두 같은 방식으로 기다립니다.
      </figcaption>
    </figure>
  );
}
