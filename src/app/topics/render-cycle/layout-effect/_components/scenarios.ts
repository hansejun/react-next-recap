import type { FlowScenario, FlowStep } from "../../_components/flow-types";

const CLOSED = "닫힘";
const BOTTOM = "아래쪽 (잘림)";
const TOP = "위쪽";
const CLICK = "태스크 1 · 클릭";

// 두 방식 모두 첫 커밋까지는 같다
const untilCommit: FlowStep[] = [
  { group: CLICK, lane: "loop", title: "setOpen", detail: "클릭 핸들러가 팝오버를 열도록 업데이트를 예약합니다.", micro: ["React: 업데이트 처리"], dom: CLOSED, screen: CLOSED },
  { group: CLICK, lane: "react", title: "렌더 1", detail: "팝오버가 아직 DOM에 없어 크기를 잴 수 없습니다. 그래서 기본 위치인 아래쪽으로 계산합니다.", dom: CLOSED, screen: CLOSED },
  { group: CLICK, lane: "react", title: "커밋 1", detail: "팝오버가 DOM에 아래쪽 위치로 들어갑니다. 이제 크기를 잴 수 있습니다.", dom: BOTTOM, screen: CLOSED },
];

export const scenarios: FlowScenario[] = [
  {
    id: "effect",
    label: "useEffect",
    steps: [
      ...untilCommit,
      { group: CLICK, lane: "react", title: "useEffect", detail: "크기를 재 보니 영역을 벗어납니다. setPlacement('top')을 호출하지만, useEffect 안의 setState는 기본 우선순위라 렌더가 Scheduler 태스크로 밀립니다.", tasks: ["Scheduler: 렌더 2"], dom: BOTTOM, screen: CLOSED },
      { group: "프레임", lane: "browser", title: "페인트", detail: "렌더 2보다 프레임이 먼저 그려집니다. 아래쪽에 잘린 팝오버가 그대로 보입니다.", tasks: ["Scheduler: 렌더 2"], dom: BOTTOM, screen: BOTTOM, bad: true },
      { group: "태스크 2 · Scheduler", lane: "react", title: "렌더 2", detail: "위쪽 위치로 다시 렌더합니다.", dom: BOTTOM, screen: BOTTOM },
      { group: "태스크 2 · Scheduler", lane: "react", title: "커밋 2", detail: "DOM이 위쪽 위치로 바뀝니다.", dom: TOP, screen: BOTTOM },
      { group: "프레임 ", lane: "browser", title: "페인트", detail: "팝오버가 아래쪽에서 위쪽으로 옮겨진 것으로 보입니다.", dom: TOP, screen: TOP },
    ],
  },
  {
    id: "layout",
    label: "useLayoutEffect",
    steps: [
      ...untilCommit,
      { group: CLICK, lane: "react", title: "layout effect", detail: "커밋 안에서 크기를 재고 setPlacement('top')을 호출합니다. 이 setState는 동기 우선순위입니다.", dom: BOTTOM, screen: CLOSED },
      { group: CLICK, lane: "react", title: "렌더 2", detail: "커밋이 끝나자마자 같은 태스크 안에서 다시 렌더합니다. 브라우저에 실행을 넘기지 않으므로 그 사이에 프레임이 그려질 수 없습니다.", dom: BOTTOM, screen: CLOSED },
      { group: CLICK, lane: "react", title: "커밋 2", detail: "DOM이 위쪽 위치로 바뀝니다. 아래쪽 위치는 DOM에만 잠깐 있었고 화면에는 그려지지 않았습니다.", dom: TOP, screen: CLOSED },
      { group: "프레임", lane: "browser", title: "페인트", detail: "화면에 처음 그려지는 모습이 올바른 위치입니다.", dom: TOP, screen: TOP },
    ],
  },
];
