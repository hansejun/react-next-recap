// 서버 프로세스와 브라우저의 카운터가 요청마다 어긋나는 모습을 보여 주는 정적 도식.
// 한 번 렌더에 id 5개(아이콘 2 + 필드 3)를 쓴다고 가정한다.

const ROWS = [
  { request: "요청 1", server: [0, 1, 2, 3, 4], note: "서버가 막 시작해 우연히 같음" },
  { request: "요청 2", server: [5, 6, 7, 8, 9], note: "서버 카운터가 이어서 증가" },
  { request: "요청 3", server: [10, 11, 12, 13, 14], note: "요청이 쌓일수록 차이가 커짐" },
];
const BROWSER = [0, 1, 2, 3, 4];

function Chip({ value, bad }: { value: number; bad?: boolean }) {
  return (
    <span
      className={`rounded px-1.5 py-0.5 font-mono text-[11px] ${
        bad
          ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
          : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
      }`}
    >
      {value}
    </span>
  );
}

export function IdCounterDiagram() {
  return (
    <div className="space-y-2 rounded-md border border-neutral-200 p-4 text-xs dark:border-neutral-800">
      <div className="grid grid-cols-[4rem_1fr_1fr] gap-x-3 text-neutral-500">
        <span />
        <span>서버가 만든 HTML의 id 번호 (프로세스 하나가 계속 사용)</span>
        <span>브라우저가 하이드레이션에서 계산한 번호 (페이지마다 0부터)</span>
      </div>
      {ROWS.map((row) => (
        <div key={row.request} className="grid grid-cols-[4rem_1fr_1fr] items-center gap-x-3">
          <span className="font-medium text-foreground">{row.request}</span>
          <div className="flex flex-wrap gap-1">
            {row.server.map((v, i) => (
              <Chip key={v} value={v} bad={v !== BROWSER[i]} />
            ))}
            <span className="ml-1 text-neutral-500">{row.note}</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {BROWSER.map((v) => (
              <Chip key={v} value={v} bad={row.server[v] !== v} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
