// 서버가 보낸 HTML 문자열이 브라우저 파서를 거치며 어떻게 바뀌는지 보여 주는 정적 도식.

function Tree({ title, tone, children }: { title: string; tone: "info" | "bad"; children: React.ReactNode }) {
  const color =
    tone === "bad"
      ? "border-rose-300 bg-rose-50 dark:border-rose-900 dark:bg-rose-950/30"
      : "border-sky-300 bg-sky-50 dark:border-sky-900 dark:bg-sky-950/30";
  return (
    <div className={`min-w-0 rounded-md border p-3 ${color}`}>
      <p className="mb-2 text-xs font-semibold">{title}</p>
      <pre className="overflow-x-auto font-mono text-xs leading-5">{children}</pre>
    </div>
  );
}

export function ParserDiagram() {
  return (
    <figure className="space-y-2">
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)] md:items-center">
        <Tree title="1. React가 기대하는 트리 (JSX)" tone="info">
          {`a#card
  h2
  p
    div.badge
    "가볍고 튼튼한..."
  a.seller`}
        </Tree>
        <span aria-hidden className="text-center text-neutral-400">
          →
        </span>
        <Tree title="2. 서버 HTML 문자열" tone="info">
          {`<a id="card">
  <h2>..</h2>
  <p>
    <div class="badge">..</div>
    가볍고 튼튼한..
  </p>
  <a class="seller">..</a>
</a>`}
        </Tree>
        <span aria-hidden className="text-center text-neutral-400">
          →
        </span>
        <Tree title="3. 파서가 만든 DOM" tone="bad">
          {`a#card
  h2
  p           (비어 있음)
  div.badge   (p 밖으로)
  "가볍고 튼튼한..."
  p           (빈 p, 고아 </p>)
a.seller      (a 밖으로, 남은 </a>는 무시)`}
        </Tree>
      </div>
      <figcaption className="text-xs text-neutral-500">
        파서는 오류를 내지 않고 규칙대로 구조를 고칩니다. 1번과 3번이 달라서 React는 하이드레이션에서 이 DOM을 그대로
        쓸 수 없습니다.
      </figcaption>
    </figure>
  );
}
