// AI와 테스트를 함께 쓰는 세 가지 흐름에서, 단계마다 누가 맡는지 나란히 놓은 정적 도식.
// 세 흐름의 차이는 "기대값을 누가 정하는가"와 "red와 잠금을 누가 확인하는가"에서 갈린다.

type Actor = "사람" | "에이전트" | "CI" | "없음";

const ACTOR_LOOK: Record<Actor, string> = {
  사람: "border border-dashed border-neutral-500 text-foreground",
  에이전트: "bg-neutral-200 text-neutral-900 dark:bg-neutral-700 dark:text-neutral-100",
  CI: "bg-neutral-800 text-white dark:bg-neutral-200 dark:text-neutral-900",
  없음: "text-neutral-400 dark:text-neutral-500",
};

const FLOWS = ["에이전트에게 TDD를 시킴", "사람이 테스트를 먼저 줌", "구현 뒤 AI가 테스트 생성"];

const STEPS: { step: string; cells: { actor: Actor; text: string }[] }[] = [
  {
    step: "기대값을 정한다",
    cells: [
      { actor: "에이전트", text: "구현을 실행한 값이 섞임" },
      { actor: "사람", text: "명세 문장에서 가져옴" },
      { actor: "에이전트", text: "사람이 명세 표와 대조해 승인" },
    ],
  },
  {
    step: "수정 전 실패를 확인한다",
    cells: [
      { actor: "에이전트", text: "보고만 남음" },
      { actor: "CI", text: "수정 전 코드에서 실행" },
      { actor: "없음", text: "단계 없음" },
    ],
  },
  {
    step: "구현한다",
    cells: [
      { actor: "에이전트", text: "테스트와 번갈아 작성" },
      { actor: "에이전트", text: "테스트를 통과시킴" },
      { actor: "에이전트", text: "테스트보다 먼저 작성" },
    ],
  },
  {
    step: "테스트 변경을 막는다",
    cells: [
      { actor: "없음", text: "스스로 쓴 테스트라 막을 대상이 없음" },
      { actor: "CI", text: "권한 규칙과 테스트 diff 감시" },
      { actor: "사람", text: "기대값 불일치는 사람에게 넘김" },
    ],
  },
];

const COLUMNS = "grid grid-cols-[8.5rem_repeat(3,minmax(0,1fr))] gap-2";

export function TddFlowsDiagram() {
  return (
    <figure className="overflow-x-auto rounded-lg border border-neutral-300 p-4 dark:border-neutral-700">
      <div className={`${COLUMNS} min-w-[38rem] border-b border-neutral-200 pb-1.5 text-[11px] text-neutral-500 dark:border-neutral-800`}>
        <span>단계</span>
        {FLOWS.map((flow) => (
          <span key={flow} className="font-medium text-foreground">
            {flow}
          </span>
        ))}
      </div>
      <ol className="mt-2 min-w-[38rem] space-y-2 text-xs">
        {STEPS.map((row) => (
          <li key={row.step} className={`${COLUMNS} items-stretch`}>
            <span className="self-center leading-4 text-neutral-600 dark:text-neutral-400">{row.step}</span>
            {row.cells.map((cell, index) => (
              <span key={index} className={`rounded px-2 py-1.5 leading-4 ${ACTOR_LOOK[cell.actor]}`}>
                {cell.actor !== "없음" && <span className="block font-semibold">{cell.actor}</span>}
                {cell.text}
              </span>
            ))}
          </li>
        ))}
      </ol>
      <figcaption className="mt-3 text-xs leading-5 text-neutral-500">
        진한 칸은 CI, 연한 칸은 에이전트, 점선 칸은 사람이 맡는 단계입니다. 첫 번째 흐름은 기대값부터 red 확인까지 모두 에이전트가
        맡고, 그 결과를 확인하는 단계가 없습니다. 두 번째 흐름은 기대값을 사람이 정하고 확인을 CI가 맡습니다.
      </figcaption>
    </figure>
  );
}
