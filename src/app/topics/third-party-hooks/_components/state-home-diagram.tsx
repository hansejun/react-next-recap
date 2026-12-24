// 상태의 원본이 어디에 있는지에 따라 쓰는 훅을 나눈 정적 도식

const HOMES = [
  { home: "컴포넌트", example: "열린 메뉴, 입력 중인 글", hook: "useState, useReducer", tone: "border-neutral-300 dark:border-neutral-700" },
  { home: "주소", example: "고른 날짜, 검색어, 탭", hook: "useSearchParams, useParams", tone: "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40" },
  { home: "서버", example: "회의실 목록, 예약", hook: "useQuery, useMutation", tone: "border-sky-300 bg-sky-50 dark:border-sky-800 dark:bg-sky-950/40" },
];

export function StateHomeDiagram() {
  return (
    <figure className="space-y-3 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      <div className="grid gap-3 sm:grid-cols-3">
        {HOMES.map((each) => (
          <div key={each.home} className={`space-y-1.5 rounded-md border p-3 text-xs ${each.tone}`}>
            <p className="text-sm font-semibold">원본: {each.home}</p>
            <p>{each.example}</p>
            <p className="font-mono text-neutral-600 dark:text-neutral-400">{each.hook}</p>
          </div>
        ))}
      </div>
      <figcaption className="text-xs leading-5 text-neutral-500">
        주소와 서버에 있는 값을 state로 복사하면 원본과 달라질 수 있습니다. 노란 칸과 파란 칸의 훅은 원본을 구독합니다.
      </figcaption>
    </figure>
  );
}
