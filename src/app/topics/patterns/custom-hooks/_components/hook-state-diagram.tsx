// 훅은 호출마다 독립된 state를 만든다 vs 공유하려면 외부 저장소가 필요하다 (정적 도식)

function Comp({ name, hook, state, tone }: { name: string; hook: string; state: string; tone: "sky" | "amber" }) {
  const style =
    tone === "sky"
      ? "border-sky-400 bg-sky-50 dark:border-sky-700 dark:bg-sky-950/50"
      : "border-neutral-300 dark:border-neutral-700";
  return (
    <div className="rounded-md border border-neutral-300 p-2 dark:border-neutral-700">
      <p className="font-mono text-sm font-semibold">{name}</p>
      <p className="mt-1 font-mono text-xs text-neutral-500">{hook}</p>
      <p className={`mt-2 rounded border px-2 py-1 font-mono text-xs ${style}`}>{state}</p>
    </div>
  );
}

export function HookStateDiagram() {
  return (
    <figure className="space-y-4 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          <p className="text-sm font-semibold">훅 호출: state는 호출마다 따로 생긴다</p>
          <Comp name="<HeaderSearch />" hook="useSearch(query)" state="query = 'coffee'" tone="sky" />
          <Comp name="<SidebarSearch />" hook="useSearch(query)" state="query = 'tea'" tone="sky" />
          <p className="text-xs text-neutral-500">
            같은 훅이지만 두 state는 서로 모릅니다. 훅이 공유하는 것은 값이 아니라 <strong>로직</strong>입니다.
          </p>
        </div>
        <div className="space-y-2">
          <p className="text-sm font-semibold">값을 공유하려면: 바깥의 저장소</p>
          <div className="rounded-md border border-amber-400 bg-amber-50 p-2 text-center font-mono text-xs dark:border-amber-700 dark:bg-amber-950/50">
            외부 저장소 (navigator.onLine + 이벤트)
            <br />
            useSyncExternalStore · Context
          </div>
          <div className="grid grid-cols-2 gap-2 text-center text-xs">
            <Comp name="<Banner />" hook="useOnlineStatus()" state="true" tone="amber" />
            <Comp name="<SendButton />" hook="useOnlineStatus()" state="true" tone="amber" />
          </div>
          <p className="text-xs text-neutral-500">두 컴포넌트가 같은 저장소를 구독하므로 항상 같은 값을 읽습니다.</p>
        </div>
      </div>
      <figcaption className="flex flex-wrap gap-4 text-xs text-neutral-500">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-sky-400 bg-sky-50 dark:border-sky-700 dark:bg-sky-950/50" />
          컴포넌트마다 독립된 state
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-amber-400 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/50" />
          공유하는 값의 출처
        </span>
      </figcaption>
    </figure>
  );
}
