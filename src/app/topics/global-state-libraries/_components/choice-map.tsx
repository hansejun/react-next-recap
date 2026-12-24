// 상태를 두는 위치(2)와 렌더를 줄이는 방식(3)을 겹쳐 놓은 정적 표

const METHODS = [
  { name: "selector", note: "읽을 값을 함수로 지정" },
  { name: "속성 접근 추적", note: "렌더에서 읽은 속성을 기록" },
  { name: "atom", note: "상태를 작은 단위로 분리" },
];

const PLACES = [
  {
    name: "모듈 상태",
    note: "React 밖의 메모리",
    cells: ["Zustand", "Valtio", "Jotai (Provider 없이)"],
  },
  {
    name: "컴포넌트 생명 주기",
    note: "Provider가 unmount되면 사라짐",
    cells: ["Zustand 스토어 + Context", "React Tracked", "Jotai (Provider)"],
  },
];

export function ChoiceMap() {
  return (
    <figure className="space-y-2 rounded-md border border-neutral-200 p-4 text-xs leading-5 dark:border-neutral-800">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[34rem] table-fixed border-separate border-spacing-1 text-left">
          <thead>
            <tr>
              <th className="p-2 font-medium text-neutral-500">상태 위치 ↓ · 렌더 최적화 →</th>
              {METHODS.map((method) => (
                <th key={method.name} className="rounded bg-neutral-100 p-2 align-top dark:bg-neutral-900">
                  <p className="font-semibold text-foreground">{method.name}</p>
                  <p className="font-normal text-neutral-500">{method.note}</p>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PLACES.map((place) => (
              <tr key={place.name}>
                <th className="rounded bg-neutral-100 p-2 align-top dark:bg-neutral-900">
                  <p className="font-semibold text-foreground">{place.name}</p>
                  <p className="font-normal text-neutral-500">{place.note}</p>
                </th>
                {place.cells.map((cell) => (
                  <td key={cell} className="rounded border border-neutral-300 p-2 align-middle font-medium dark:border-neutral-700">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption className="text-neutral-500">
        칸의 이름은 그 조합을 쓰는 대표 예입니다. 라이브러리 하나가 한 칸에만 묶이지는 않습니다.
      </figcaption>
    </figure>
  );
}
