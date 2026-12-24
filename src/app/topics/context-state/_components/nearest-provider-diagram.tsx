// useContext가 트리 위쪽에서 가장 가까운 Provider의 값을 읽는 것을 보여 주는 정적 도식

const box = "rounded-md border p-3";
const reader = "rounded border border-neutral-300 bg-white px-3 py-2 text-xs dark:border-neutral-700 dark:bg-neutral-900";

function Reader({ name, value, note }: { name: string; value: string; note: string }) {
  return (
    <div className={reader}>
      <span className="font-mono font-semibold">{name}</span> → <span className="font-mono">&quot;{value}&quot;</span>
      <span className="ml-2 text-neutral-500">{note}</span>
    </div>
  );
}

export function NearestProviderDiagram() {
  return (
    <figure className="space-y-3 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      <p className="font-mono text-xs text-neutral-500">const ThemeContext = createContext(&quot;light&quot;)</p>
      <Reader name="Header" value="light" note="위에 Provider가 없어 기본값" />
      <div className={`${box} space-y-3 border-sky-300 bg-sky-50 dark:border-sky-800 dark:bg-sky-950/40`}>
        <p className="font-mono text-xs font-semibold">{'<ThemeContext value="dark">'}</p>
        <Reader name="Sidebar" value="dark" note="바로 위의 Provider" />
        <div className={`${box} space-y-3 border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40`}>
          <p className="font-mono text-xs font-semibold">{'<ThemeContext value="sepia">'}</p>
          <Reader name="Preview" value="sepia" note="Provider가 둘이면 가까운 쪽" />
        </div>
      </div>
      <figcaption className="text-xs leading-5 text-neutral-500">
        값은 컴포넌트 이름이 아니라 트리에서의 위치가 정합니다. 컴포넌트는 위로 올라가며 처음 만나는 Provider의 값을
        읽습니다.
      </figcaption>
    </figure>
  );
}
