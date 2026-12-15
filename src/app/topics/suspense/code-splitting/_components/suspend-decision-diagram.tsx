import { MEASURED } from "../../_components/metric-definitions";

// 같은 suspend(lazy가 Promise를 던짐)를 긴급 업데이트와 트랜지션이 어떻게 다르게 처리하는지 보여 주는 정적 도식.
// 근거: react-dom-client의 renderRootSync / renderRootConcurrent, FALLBACK_THROTTLE_MS = 300

const { preloadOnly, preload } = MEASURED.split;

type Tone = "neutral" | "rose" | "emerald" | "sky";

interface Step {
  text: string;
  code?: string;
  tone?: Tone;
}

const TONE_CLASS: Record<Tone, string> = {
  neutral: "border-neutral-300 bg-white dark:border-neutral-700 dark:bg-neutral-900",
  rose: "border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40",
  emerald: "border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40",
  sky: "border-sky-300 bg-sky-50 dark:border-sky-800 dark:bg-sky-950/40",
};

const LANES: { title: string; sub: string; result: string; tone: Tone; steps: Step[] }[] = [
  {
    title: "긴급 업데이트",
    sub: "onClick 안의 setOpen(true)",
    result: preloadOnly.chartOpen,
    tone: "rose",
    steps: [
      { text: "SalesChart를 렌더한다. lazy는 첫 렌더에서 모듈 Promise를 던진다(suspend). 코드를 미리 받아 두었어도 Promise는 다음 마이크로태스크에 풀린다." },
      {
        text: "긴급 렌더는 한 번에 끝내야 해서 중간에 멈출 수 없다. 기다리지 않고 SalesChart 그리기를 포기한 뒤, 위로 올라가며 가장 가까운 Suspense를 찾는다.",
        code: "renderRootSync → throwAndUnwindWorkLoop",
        tone: "rose",
      },
      { text: "찾은 Suspense 안쪽을 SalesChart 대신 fallback(스켈레톤)으로 채워 화면에 반영한다. 로딩 표시가 나타난다.", tone: "rose" },
      { text: "곧 Promise가 풀려 차트를 다시 렌더한다." },
      {
        text: "한 번 보인 fallback을 깜빡이듯 바로 치우지 않도록, React가 교체를 최소 300ms 미룬다.",
        code: "FALLBACK_THROTTLE_MS = 300",
        tone: "rose",
      },
    ],
  },
  {
    title: "트랜지션",
    sub: "startTransition(() => setOpen(true))",
    result: preload.chartOpen,
    tone: "emerald",
    steps: [
      { text: "똑같이 SalesChart가 suspend한다." },
      {
        text: "트랜지션 렌더는 멈췄다가 이어서 할 수 있다. SalesChart 그리기를 포기하지 않고, 그 자리에 멈춘 채 Promise에 콜백을 걸어 두고 잠깐 양보한다.",
        code: "renderRootConcurrent: SuspendedOnImmediate → 양보",
        tone: "emerald",
      },
      { text: "코드를 이미 받아 두었으니 그 사이 Promise가 풀린다.", tone: "sky" },
      {
        text: "다시 시작할 때 Promise가 풀렸는지 확인하고, 멈춘 컴포넌트부터 그대로 이어서 렌더한다.",
        code: "isThenableResolved → replaySuspendedUnitOfWork",
        tone: "emerald",
      },
      { text: "fallback을 거치지 않고 차트를 바로 커밋한다. 그 사이 화면은 이전 그대로이고 버튼만 '여는 중...'(isPending)이다.", tone: "emerald" },
    ],
  },
];

export function SuspendDecisionDiagram() {
  return (
    <figure className="space-y-4 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      <div className="grid gap-4 md:grid-cols-2">
        {LANES.map((lane) => (
          <div key={lane.title} className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <p className="text-sm font-semibold">{lane.title}</p>
                <p className="font-mono text-[11px] text-neutral-500">{lane.sub}</p>
              </div>
              <span
                className={`rounded border px-2 py-0.5 font-mono text-xs font-semibold tabular-nums ${TONE_CLASS[lane.tone]}`}
              >
                {lane.result}
              </span>
            </div>
            <ol className="space-y-1.5">
              {lane.steps.map((step, i) => (
                <li key={i} className={`rounded border p-2 ${TONE_CLASS[step.tone ?? "neutral"]}`}>
                  <p className="text-[11px] leading-4">
                    <span className="mr-1 font-semibold">{i + 1}.</span>
                    {step.text}
                  </p>
                  {step.code && (
                    <p className="mt-1 font-mono text-[10px] text-neutral-500 dark:text-neutral-400">{step.code}</p>
                  )}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
      <figcaption className="space-y-1 text-xs text-neutral-500">
        <span className="block">
          두 경우 모두 코드는 미리 받아 두었다. 차이는 suspend를 만난 순간 &quot;그 컴포넌트를 포기하고 바로 fallback을 채우느냐,
          그 자리에서 잠깐 기다려 보느냐&quot;뿐이다. 근거는 react-dom-client의 렌더 루프(renderRootSync, renderRootConcurrent)다.
        </span>
        <span className="block">
          트랜지션이 영원히 기다리는 것은 아니다. 다시 시작했는데도 Promise가 안 풀렸다면 결국 그 컴포넌트를 포기하고 Suspense를 찾는다(미리 받기 없이 측정하면 클릭 약 12ms 뒤 스켈레톤이 나타났다). 이때 새로 나타나는
          경계(이 차트처럼 <code>{"open && <Suspense>"}</code>로 처음 마운트되는 경계)는 fallback을 보여 준다. 이미 내용이
          보이던 경계라면 그 내용을 fallback으로 가리지 않고 이전 화면을 유지한다(06.4).
        </span>
      </figcaption>
    </figure>
  );
}
