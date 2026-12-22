import type { FlowScenario } from "../../_components/flow-types";

const OLD = "메시지 4개";
const NEW = "메시지 5개";
const CLICK = "태스크 1 · 클릭";
const FRAME = "프레임";

export const clickScenario: FlowScenario = {
  id: "click",
  label: "클릭에서 바꿀 때",
  steps: [
    { group: CLICK, lane: "loop", title: "클릭 핸들러", detail: "브라우저가 클릭을 태스크로 실행합니다. React가 루트에 등록해 둔 리스너가 onClick을 찾아 호출합니다.", dom: OLD, screen: OLD },
    { group: CLICK, lane: "loop", title: "setState", detail: "값을 바로 바꾸지 않습니다. 업데이트를 큐에 넣고, 그 큐를 비울 마이크로태스크를 하나 예약합니다. 여러 번 호출해도 예약은 하나입니다.", micro: ["React: 업데이트 처리"], dom: OLD, screen: OLD },
    { group: CLICK, lane: "loop", title: "남은 코드", detail: "핸들러의 다음 줄이 이어서 실행됩니다. 렌더 전이므로 state 변수도 DOM도 이전 그대로입니다. 여기서 DOM을 재거나 스크롤하면 이전 DOM이 기준이 됩니다.", micro: ["React: 업데이트 처리"], dom: OLD, screen: OLD, bad: true },
    { group: CLICK, lane: "react", title: "렌더", detail: "핸들러가 끝나 콜 스택이 비면 마이크로태스크가 실행됩니다. React가 컴포넌트 함수를 호출해 새 결과를 계산하고 이전 결과와 비교합니다. DOM은 아직 바꾸지 않습니다.", dom: OLD, screen: OLD },
    { group: CLICK, lane: "react", title: "커밋", detail: "비교해서 찾은 차이만 DOM에 반영하고 ref를 연결합니다. DOM은 새 상태지만 화면은 아직 이전 그대로입니다.", dom: NEW, screen: OLD },
    { group: CLICK, lane: "react", title: "layout effect", detail: "커밋의 일부로 바로 실행됩니다. 새 DOM의 크기를 재거나 스크롤할 수 있는 첫 시점이고, 아직 화면에 그려지기 전입니다.", dom: NEW, screen: OLD },
    { group: CLICK, lane: "react", title: "useEffect", detail: "클릭처럼 급한 업데이트에서는 페인트를 기다리지 않고 커밋 직후에 실행됩니다. 항상 페인트 뒤에 실행되는 것은 아닙니다.", dom: NEW, screen: OLD },
    { group: FRAME, lane: "browser", title: "rAF", detail: "화면을 갱신할 때가 되면 브라우저가 requestAnimationFrame 콜백부터 실행합니다.", dom: NEW, screen: OLD },
    { group: FRAME, lane: "browser", title: "레이아웃", detail: "바뀐 DOM으로 스타일을 계산하고 각 요소의 크기와 위치를 정합니다.", dom: NEW, screen: OLD },
    { group: FRAME, lane: "browser", title: "페인트", detail: "픽셀을 그리고 합성해 화면에 내보냅니다. 사용자는 이때 처음으로 새 메시지를 봅니다.", dom: NEW, screen: NEW },
  ],
};

export const asyncScenario: FlowScenario = {
  id: "async",
  label: "fetch·타이머에서 바꿀 때",
  steps: [
    { group: "태스크 1 · 응답", lane: "loop", title: "setState", detail: "응답이 도착해 then 콜백이 실행됩니다. 사용자 입력 이벤트 밖이므로 React는 이 업데이트를 기본 우선순위로 분류합니다.", micro: ["React: 업데이트 처리"], dom: OLD, screen: OLD },
    { group: "태스크 1 · 응답", lane: "react", title: "예약", detail: "마이크로태스크에서 바로 렌더하지 않습니다. 급한 업데이트가 아니므로 Scheduler에 렌더를 맡기고 끝냅니다.", tasks: ["Scheduler: 렌더"], dom: OLD, screen: OLD },
    { group: "태스크 2 · Scheduler", lane: "react", title: "렌더", detail: "별도의 태스크에서 렌더합니다. 이 태스크 앞에 다른 태스크나 프레임이 실행될 수 있습니다. 렌더를 시작하면 나누지 않고 끝까지 합니다.", dom: OLD, screen: OLD },
    { group: "태스크 2 · Scheduler", lane: "react", title: "커밋", detail: "DOM을 바꾸고 useLayoutEffect를 실행합니다. useEffect는 다음 태스크로 예약합니다.", tasks: ["Scheduler: useEffect"], dom: NEW, screen: OLD },
    { group: FRAME, lane: "browser", title: "페인트", detail: "React가 커밋 뒤 브라우저에 실행을 넘기므로 보통 여기서 프레임이 그려집니다.", tasks: ["Scheduler: useEffect"], dom: NEW, screen: NEW },
    { group: "태스크 3 · Scheduler", lane: "react", title: "useEffect", detail: "흔히 아는 '페인트 뒤에 실행되는 useEffect'입니다. 이 순서가 보장되지는 않습니다. 다음 렌더가 먼저 필요하면 React가 그 전에 useEffect를 실행합니다.", dom: NEW, screen: NEW },
  ],
};
