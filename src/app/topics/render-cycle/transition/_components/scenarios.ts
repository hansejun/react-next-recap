import type { FlowScenario } from "../../_components/flow-types";

const OLD = "버튼 7일 · 표 7일";
const MID = "버튼 30일 · 표 7일";
const NEW = "버튼 30일 · 표 30일";

export const scenarios: FlowScenario[] = [
  {
    id: "sync",
    label: "setState만",
    steps: [
      { group: "태스크 1 · 클릭", lane: "loop", title: "클릭 핸들러", detail: "버튼 선택 표시와 표의 기간을 함께 바꿉니다. 둘 다 클릭에서 나온 급한 업데이트라 하나로 묶입니다.", micro: ["React: 업데이트 처리"], dom: OLD, screen: OLD },
      { group: "태스크 1 · 클릭", lane: "react", title: "렌더 225ms", detail: "버튼과 표를 한 번에 렌더합니다. 급한 렌더는 나누지 않으므로, 가벼운 버튼도 무거운 표가 끝날 때까지 기다립니다.", dom: OLD, screen: OLD, bad: true },
      { group: "태스크 1 · 클릭", lane: "react", title: "커밋", detail: "렌더가 모두 끝난 뒤에야 DOM을 바꿉니다.", dom: NEW, screen: OLD },
      { group: "프레임", lane: "browser", title: "페인트", detail: "버튼이 선택됐다는 표시가 이때서야 보입니다.", dom: NEW, screen: NEW },
    ],
  },
  {
    id: "transition",
    label: "startTransition",
    steps: [
      { group: "태스크 1 · 클릭", lane: "loop", title: "클릭 핸들러", detail: "React는 setSelected를 급한 업데이트로, startTransition 안의 setTablePeriod를 트랜지션 업데이트로 구분해 기록합니다.", micro: ["React: 업데이트 처리"], dom: OLD, screen: OLD },
      { group: "태스크 1 · 클릭", lane: "react", title: "급한 렌더", detail: "마이크로태스크에서 급한 업데이트만 렌더합니다. 버튼 선택 표시와 isPending=true뿐이라 금방 끝납니다.", dom: OLD, screen: OLD },
      { group: "태스크 1 · 클릭", lane: "react", title: "커밋 1", detail: "버튼이 바뀝니다. 남은 트랜지션 렌더는 Scheduler 태스크로 예약합니다.", tasks: ["Scheduler: 표 렌더"], dom: MID, screen: OLD },
      { group: "프레임", lane: "browser", title: "페인트 1", detail: "클릭에 대한 반응이 먼저 화면에 나타납니다.", tasks: ["Scheduler: 표 렌더"], dom: MID, screen: MID },
      { group: "태스크 2 · Scheduler", lane: "react", title: "표 조각", detail: "표를 컴포넌트 단위로 렌더합니다. 컴포넌트 하나를 끝낼 때마다 5ms가 지났는지 확인합니다. DOM은 바꾸지 않고 메모리에서만 만듭니다.", dom: MID, screen: MID },
      { group: "태스크 2 · Scheduler", lane: "loop", title: "양보", detail: "5ms가 지나면 어디까지 했는지 기억한 채 태스크를 끝냅니다. 남은 일은 새 태스크로 예약합니다.", tasks: ["Scheduler: 이어서 렌더"], dom: MID, screen: MID },
      { group: "프레임 사이", lane: "browser", title: "입력·프레임", detail: "조각 사이마다 브라우저가 입력을 처리하고 프레임을 그릴 수 있습니다.", tasks: ["Scheduler: 이어서 렌더"], dom: MID, screen: MID },
      { group: "태스크 n · Scheduler", lane: "react", title: "마지막 조각", detail: "모든 행을 렌더했습니다. 나뉘는 것은 렌더뿐이고, 커밋은 나누지 않습니다.", dom: MID, screen: MID },
      { group: "태스크 n · Scheduler", lane: "react", title: "커밋 2", detail: "완성된 표를 한 번에 DOM에 반영합니다. 일부만 바뀐 표가 보이는 일은 없습니다.", dom: NEW, screen: MID },
      { group: "프레임", lane: "browser", title: "페인트 2", detail: "새 표가 나타납니다.", dom: NEW, screen: NEW },
    ],
  },
  {
    id: "interrupt",
    label: "렌더 도중에 또 클릭하면",
    steps: [
      { group: "태스크 2 · Scheduler", lane: "react", title: "30일 조각", detail: "30일 표를 렌더하던 중입니다. 화면에는 아직 7일 표가 있습니다.", dom: MID, screen: MID },
      { group: "태스크 2 · Scheduler", lane: "loop", title: "양보", detail: "5ms가 지나 태스크를 끝냅니다.", tasks: ["Scheduler: 이어서 렌더"], dom: MID, screen: MID },
      { group: "태스크 3 · 클릭", lane: "loop", title: "90일 클릭", detail: "조각 사이에 클릭이 처리됩니다. 급한 업데이트와 새 트랜지션이 큐에 들어갑니다.", micro: ["React: 업데이트 처리"], tasks: ["Scheduler: 이어서 렌더"], dom: MID, screen: MID },
      { group: "태스크 3 · 클릭", lane: "react", title: "30일 폐기", detail: "급한 렌더를 시작하면서 만들던 30일 표를 버립니다. DOM에 반영한 적이 없으므로 되돌릴 것도 없습니다.", dom: MID, screen: MID },
      { group: "태스크 3 · 클릭", lane: "react", title: "급한 커밋", detail: "버튼 선택 표시가 90일로 바뀝니다.", tasks: ["Scheduler: 표 렌더"], dom: "버튼 90일 · 표 7일", screen: MID },
      { group: "프레임", lane: "browser", title: "페인트", detail: "두 번째 클릭에도 바로 반응합니다.", tasks: ["Scheduler: 표 렌더"], dom: "버튼 90일 · 표 7일", screen: "버튼 90일 · 표 7일" },
      { group: "태스크 4~n", lane: "react", title: "90일 렌더", detail: "최신 값으로 처음부터 다시 렌더합니다. 30일 표는 화면에 나타나지 않습니다.", dom: "버튼 90일 · 표 7일", screen: "버튼 90일 · 표 7일" },
      { group: "태스크 4~n", lane: "react", title: "커밋", detail: "90일 표를 한 번에 반영합니다.", dom: "버튼 90일 · 표 90일", screen: "버튼 90일 · 표 7일" },
      { group: "프레임 ", lane: "browser", title: "페인트", detail: "마지막으로 고른 기간의 표만 보입니다.", dom: "버튼 90일 · 표 90일", screen: "버튼 90일 · 표 90일" },
    ],
  },
];
