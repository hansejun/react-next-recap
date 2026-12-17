import type { FlowScenario, FlowStep } from "../../_components/flow-types";

const CLOSED = "닫힘";
const BOTTOM = "아래쪽 (잘림)";
const TOP = "위쪽";
const CLICK = "태스크 1 · 클릭";

// 두 방식 모두 첫 커밋까지는 같다
const untilCommit: FlowStep[] = [
  { group: CLICK, lane: "loop", title: "setOpen", detail: "클릭 핸들러가 팝오버를 열도록 예약한다.", micro: ["React: 업데이트 처리"], dom: CLOSED, screen: CLOSED },
  { group: CLICK, lane: "react", title: "렌더 1", detail: "팝오버의 크기를 아직 모른다. DOM에 없으니 잴 수 없다. 일단 기본 위치인 아래쪽으로 계산한다.", dom: CLOSED, screen: CLOSED },
  { group: CLICK, lane: "react", title: "커밋 1", detail: "팝오버가 DOM에 아래쪽 위치로 들어간다. 이제 크기를 잴 수 있다.", dom: BOTTOM, screen: CLOSED },
];

export const scenarios: FlowScenario[] = [
  {
    id: "effect",
    label: "useEffect",
    steps: [
      ...untilCommit,
      { group: CLICK, lane: "react", title: "useEffect", detail: "크기를 재 보니 영역을 벗어난다. setPlacement('top')을 부르지만, useEffect 안의 setState는 기본 우선순위라 렌더가 Scheduler 태스크로 밀린다.", tasks: ["Scheduler: 렌더 2"], dom: BOTTOM, screen: CLOSED },
      { group: "프레임", lane: "browser", title: "페인트", detail: "렌더 2보다 프레임이 먼저 왔다. 잘린 팝오버가 그대로 보인다.", tasks: ["Scheduler: 렌더 2"], dom: BOTTOM, screen: BOTTOM, bad: true },
      { group: "태스크 2 · Scheduler", lane: "react", title: "렌더 2", detail: "위쪽 위치로 다시 렌더한다.", dom: BOTTOM, screen: BOTTOM },
      { group: "태스크 2 · Scheduler", lane: "react", title: "커밋 2", detail: "DOM이 위쪽 위치로 바뀐다.", dom: TOP, screen: BOTTOM },
      { group: "프레임 ", lane: "browser", title: "페인트", detail: "팝오버가 아래에서 위로 튀어 보인다.", dom: TOP, screen: TOP },
    ],
  },
  {
    id: "layout",
    label: "useLayoutEffect",
    steps: [
      ...untilCommit,
      { group: CLICK, lane: "react", title: "layout effect", detail: "커밋 안에서 크기를 재고 setPlacement('top')을 부른다. 이 setState는 동기 우선순위다.", dom: BOTTOM, screen: CLOSED },
      { group: CLICK, lane: "react", title: "렌더 2", detail: "커밋이 끝나자마자 같은 태스크 안에서 다시 렌더한다. 브라우저에 차례를 넘기지 않으므로 프레임이 끼어들 수 없다.", dom: BOTTOM, screen: CLOSED },
      { group: CLICK, lane: "react", title: "커밋 2", detail: "DOM이 위쪽 위치로 바뀐다. 아래쪽에 있던 상태는 DOM에만 잠깐 있었다.", dom: TOP, screen: CLOSED },
      { group: "프레임", lane: "browser", title: "페인트", detail: "처음 보이는 모습이 곧 올바른 위치다.", dom: TOP, screen: TOP },
    ],
  },
];
