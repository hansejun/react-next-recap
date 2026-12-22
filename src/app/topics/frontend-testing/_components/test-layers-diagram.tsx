// 테스트 계층을 "무엇을 실제로 실행하고 무엇을 Mock으로 바꾸는가"로 나눈 정적 도식

type Cell = "real" | "fake" | "partial" | "none";

const LAYERS: { name: string; tool: string; time: string; cells: Cell[]; page: string }[] = [
  { name: "단위", tool: "Vitest", time: "ms", cells: ["partial", "none", "none", "none", "none"], page: "13.1" },
  { name: "통합", tool: "Vitest + RTL + MSW", time: "수십 ms~초", cells: ["real", "real", "fake", "partial", "none"], page: "13.2" },
  { name: "컴포넌트", tool: "Storybook·Vitest Browser", time: "초", cells: ["real", "real", "fake", "real", "none"], page: "13.5" },
  { name: "E2E (PR)", tool: "Playwright", time: "분", cells: ["real", "real", "partial", "real", "partial"], page: "13.4" },
  { name: "스모크 (배포 후)", tool: "Playwright", time: "분", cells: ["real", "real", "real", "real", "real"], page: "13.3, 13.4" },
];

const ROWS = ["직접 작성한 코드", "Provider·캐시·라우터", "서버 응답", "실제 브라우저", "실서버·DB"];

const LOOK: Record<Cell, { label: string; className: string }> = {
  real: { label: "실제", className: "bg-neutral-800 text-white dark:bg-neutral-200 dark:text-neutral-900" },
  partial: { label: "일부", className: "border border-neutral-500 bg-neutral-200 text-neutral-800 dark:bg-neutral-700 dark:text-neutral-100" },
  fake: { label: "Mock", className: "border border-dashed border-neutral-500 text-neutral-700 dark:text-neutral-300" },
  none: { label: "없음", className: "text-neutral-400" },
};

const NOTES: Record<string, string> = {
  "단위-직접 작성한 코드": "함수·훅 하나",
  "통합-실제 브라우저": "jsdom",
  "E2E (PR)-서버 응답": "외부 API만 Mock",
  "E2E (PR)-실서버·DB": "스테이징",
};

export function TestLayersDiagram() {
  return (
    <figure className="overflow-x-auto rounded-lg border border-neutral-300 p-4 dark:border-neutral-700">
      <table className="w-full min-w-[40rem] table-fixed border-separate border-spacing-1 text-center text-xs">
        <thead>
          <tr>
            <th className="w-36" />
            {LAYERS.map((layer) => (
              <th key={layer.name} className="pb-1 align-bottom font-medium">
                <span className="block text-sm text-foreground">{layer.name}</span>
                <span className="block font-normal text-neutral-500">{layer.tool}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row, rowIndex) => (
            <tr key={row}>
              <th className="pr-2 text-right font-medium text-neutral-600 dark:text-neutral-400">{row}</th>
              {LAYERS.map((layer) => {
                const cell = layer.cells[rowIndex];
                const note = NOTES[`${layer.name}-${row}`];
                return (
                  <td key={layer.name} className={`rounded px-1 py-1.5 leading-4 ${LOOK[cell].className}`}>
                    {LOOK[cell].label}
                    {note && <span className="block text-[10px] opacity-80">{note}</span>}
                  </td>
                );
              })}
            </tr>
          ))}
          <tr>
            <th className="pr-2 pt-2 text-right font-medium text-neutral-600 dark:text-neutral-400">한 번 실행</th>
            {LAYERS.map((layer) => (
              <td key={layer.name} className="pt-2 font-mono text-neutral-600 dark:text-neutral-400">
                {layer.time}
              </td>
            ))}
          </tr>
          <tr>
            <th className="pr-2 text-right font-medium text-neutral-600 dark:text-neutral-400">다루는 글</th>
            {LAYERS.map((layer) => (
              <td key={layer.name} className="font-mono text-neutral-600 dark:text-neutral-400">
                {layer.page}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <figcaption className="mt-3 text-xs leading-5 text-neutral-500">
        오른쪽으로 갈수록 실제로 실행하는 범위가 넓어져 더 많은 것을 확인하지만, 느려지고 실패 원인을 찾기 어려워집니다. 테스트가
        확인하는 범위는 계층의 이름보다 Mock으로 바꾼 범위가 정합니다.
      </figcaption>
    </figure>
  );
}
