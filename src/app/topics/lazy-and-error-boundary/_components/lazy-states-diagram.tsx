// lazy 컴포넌트를 렌더했을 때 코드 요청의 상태마다 화면을 맡는 컴포넌트를 나란히 놓은 정적 도식

const STATES = [
  { state: "아직 요청 전", lazy: "import()를 부르고 Promise를 저장합니다", owner: "Suspense", screen: "통계를 불러오는 중", tone: "border-sky-300 bg-sky-50 dark:border-sky-800 dark:bg-sky-950/40" },
  { state: "받는 중", lazy: "저장한 Promise를 기다립니다", owner: "Suspense", screen: "통계를 불러오는 중", tone: "border-sky-300 bg-sky-50 dark:border-sky-800 dark:bg-sky-950/40" },
  { state: "받음", lazy: "저장한 컴포넌트를 렌더합니다", owner: "lazy 컴포넌트", screen: "통계 표", tone: "border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40" },
  { state: "실패", lazy: "저장한 오류를 던집니다", owner: "에러 바운더리", screen: "통계를 열지 못했습니다", tone: "border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40" },
];

export function LazyStatesDiagram() {
  return (
    <figure className="space-y-3 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {STATES.map((each) => (
          <li key={each.state} className="flex flex-col gap-2 text-xs leading-5">
            <p className="text-sm font-semibold">{each.state}</p>
            <p className="flex-1 text-neutral-600 dark:text-neutral-400">{each.lazy}</p>
            <div className={`rounded-md border p-2 ${each.tone}`}>
              <p className="font-semibold">{each.owner}</p>
              <p>{each.screen}</p>
            </div>
          </li>
        ))}
      </ol>
      <figcaption className="text-xs leading-5 text-neutral-500">
        위는 lazy가 하는 일, 아래 상자는 그때 화면을 맡는 컴포넌트입니다. 한 번 받거나 실패한 뒤에는 그 상태로 남습니다.
      </figcaption>
    </figure>
  );
}
