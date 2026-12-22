// HOC 구조: withX(Component)가 새 컴포넌트를 돌려주고, 래퍼가 props를 가로채거나 더한 뒤 원본을 렌더한다. 체인은 래퍼가 겹겹이 쌓인다 (정적 도식)

function Box({ label, tone, children }: { label: string; tone: "wrapper" | "origin"; children?: React.ReactNode }) {
  const style =
    tone === "wrapper"
      ? "border-sky-400 bg-sky-50 dark:border-sky-700 dark:bg-sky-950/40"
      : "border-emerald-400 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/40";
  return (
    <div className={`space-y-2 rounded-md border p-3 ${style}`}>
      <p className="font-mono text-xs font-semibold">{label}</p>
      {children}
    </div>
  );
}

export function HocDiagram() {
  return (
    <figure className="space-y-3 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <p className="text-xs font-medium text-neutral-500">단일: withLog(Card)</p>
          <div className="flex items-center gap-2 text-xs text-neutral-500">
            <span className="rounded border border-neutral-300 px-2 py-1 font-mono dark:border-neutral-700">Card</span>
            <span>→ withLog →</span>
            <span className="rounded border border-sky-400 px-2 py-1 font-mono dark:border-sky-700">LoggedCard</span>
          </div>
          <Box label="LoggedCard (래퍼)" tone="wrapper">
            <p className="text-xs text-neutral-600 dark:text-neutral-400">props를 가공하거나 추가하고, 노출과 클릭을 기록합니다.</p>
            <Box label="Card (원본)" tone="origin">
              <p className="text-xs text-neutral-600 dark:text-neutral-400">자기 기능만 담당합니다.</p>
            </Box>
          </Box>
        </div>
        <div className="space-y-2">
          <p className="text-xs font-medium text-neutral-500">체인: withA(withB(C))</p>
          <Box label="withA 래퍼" tone="wrapper">
            <Box label="withB 래퍼" tone="wrapper">
              <Box label="C (원본)" tone="origin" />
            </Box>
          </Box>
          <p className="text-xs text-neutral-500">React DevTools에서는 래퍼가 겹겹이 쌓인 트리로 보입니다.</p>
        </div>
      </div>
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-500">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-sky-400" />
          HOC가 만든 래퍼
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-emerald-400" />
          원본 컴포넌트
        </span>
        <span>
          <code>React.memo(Component)</code>도, React 18까지의 <code>forwardRef(Component)</code>도 컴포넌트를 받아
          새 컴포넌트를 반환하는 HOC입니다.
        </span>
      </figcaption>
    </figure>
  );
}
