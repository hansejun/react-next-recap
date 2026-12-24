// 상태의 위치(세로)와 업데이트 방식(가로)으로 세 라이브러리를 놓은 정적 표

const UPDATES = [
  { name: "불변 업데이트", note: "새 값을 만들어 교체" },
  { name: "직접 대입", note: "객체의 속성을 바로 변경" },
];

const PLACES = [
  {
    name: "모듈 상태",
    note: "import한 코드 어디서나 접근",
    cells: [
      { library: "Zustand", code: "setState({ unread: 1 })" },
      { library: "Valtio", code: "inbox.unread = 1" },
    ],
  },
  {
    name: "컴포넌트 상태",
    note: "Provider마다 다른 값",
    cells: [{ library: "Jotai", code: "setUnread(1)" }, null],
  },
];

export function UpdateMap() {
  return (
    <figure className="space-y-2 rounded-md border border-neutral-200 p-4 text-xs leading-5 dark:border-neutral-800">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[30rem] table-fixed border-separate border-spacing-1 text-left">
          <thead>
            <tr>
              <th className="p-2 font-medium text-neutral-500">상태 위치 ↓ · 업데이트 방식 →</th>
              {UPDATES.map((update) => (
                <th key={update.name} className="rounded bg-neutral-100 p-2 align-top dark:bg-neutral-900">
                  <p className="font-semibold text-foreground">{update.name}</p>
                  <p className="font-normal text-neutral-500">{update.note}</p>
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
                {place.cells.map((cell, index) =>
                  cell ? (
                    <td key={cell.library} className="rounded border border-neutral-300 p-2 dark:border-neutral-700">
                      <p className="font-semibold">{cell.library}</p>
                      <p className="font-mono text-neutral-500">{cell.code}</p>
                    </td>
                  ) : (
                    <td key={index} className="rounded border border-dashed border-neutral-300 p-2 text-neutral-500 dark:border-neutral-700">
                      세 라이브러리 중에는 없음
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption className="text-neutral-500">
        Jotai도 Provider를 쓰지 않으면 모듈에 있는 기본 store에 값을 둡니다.
      </figcaption>
    </figure>
  );
}
