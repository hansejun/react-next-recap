// 렌더 중에 Promise를 읽었을 때 상태별로 화면을 맡는 컴포넌트를 나눈 정적 도식

const CASES = [
  { state: "대기 중", book: "throw promise", owner: "Suspense의 fallback", tone: "border-sky-300 bg-sky-50 dark:border-sky-800 dark:bg-sky-950/40" },
  { state: "성공", book: "return result", owner: "값을 읽은 컴포넌트", tone: "border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40" },
  { state: "실패", book: "throw error", owner: "에러 바운더리의 fallback", tone: "border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40" },
];

export function ReadPromiseDiagram() {
  return (
    <figure className="space-y-3 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      <p className="w-fit rounded-md border border-neutral-300 px-3 py-2 font-mono text-xs dark:border-neutral-700">
        const notice = use(noticePromise)
      </p>
      <div className="grid gap-3 sm:grid-cols-3">
        {CASES.map((each) => (
          <div key={each.state} className={`space-y-1.5 rounded-md border p-3 text-xs ${each.tone}`}>
            <p className="text-sm font-semibold">Promise가 {each.state}</p>
            <p>화면: {each.owner}</p>
            <p className="text-neutral-600 dark:text-neutral-400">
              책의 코드: <span className="font-mono">{each.book}</span>
            </p>
          </div>
        ))}
      </div>
      <figcaption className="text-xs leading-5 text-neutral-500">
        책은 세 경우를 나누는 함수를 직접 만들었습니다. 지금은 React의 use가 이 일을 합니다.
      </figcaption>
    </figure>
  );
}
