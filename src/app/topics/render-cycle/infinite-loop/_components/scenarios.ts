import type { FlowScenario } from "../../_components/flow-types";

export const fetchScenario: FlowScenario = {
  id: "fetch",
  label: "객체 의존성과 fetch",
  steps: [
    { group: "태스크 · Scheduler", lane: "react", title: "렌더", detail: "컴포넌트 함수가 실행되면서 options = { category }를 새로 만듭니다. 내용은 같아도 이전과 다른 객체입니다.", dom: "목록", screen: "목록" },
    { group: "태스크 · Scheduler", lane: "react", title: "커밋", detail: "Object.is로 의존성을 비교합니다. 이전 options와 참조가 다르므로 useEffect를 다시 실행하기로 합니다.", tasks: ["Scheduler: useEffect"], dom: "목록", screen: "목록" },
    { group: "프레임", lane: "browser", title: "페인트", detail: "내용이 같으므로 화면은 정상으로 보입니다. 그래서 문제를 알아채기 어렵습니다.", tasks: ["Scheduler: useEffect"], dom: "목록", screen: "목록" },
    { group: "태스크 · Scheduler ", lane: "loop", title: "요청", detail: "useEffect가 실행되어 같은 목록을 또 요청합니다.", dom: "목록", screen: "목록" },
    { group: "태스크 · 응답", lane: "loop", title: "setProducts", detail: "응답으로 받은 새 배열을 저장합니다. 이 배열도 새 참조라 React는 값이 바뀌었다고 판단해 다시 렌더합니다.", tasks: ["Scheduler: 렌더"], dom: "목록", screen: "목록", bad: true, backTo: 1 },
  ],
};

export const loopScenarios: FlowScenario[] = [
  {
    id: "render",
    label: "무한 루프 1: 렌더 중",
    steps: [
      { group: "태스크 1 · 클릭", lane: "loop", title: "클릭", detail: "컴포넌트를 화면에 올립니다.", micro: ["React: 업데이트 처리"], dom: "이전 화면", screen: "이전 화면" },
      { group: "태스크 1 · 클릭", lane: "react", title: "함수 실행", detail: "컴포넌트 함수를 호출합니다.", dom: "이전 화면", screen: "이전 화면" },
      { group: "태스크 1 · 클릭", lane: "react", title: "렌더 중 setState", detail: "onClick={setOpen(true)}처럼 렌더하면서 setState를 호출합니다. React는 커밋하지 않고 이 컴포넌트의 함수를 곧바로 다시 호출합니다.", dom: "이전 화면", screen: "이전 화면", bad: true, backTo: 2 },
      { group: "태스크 1 · 클릭", lane: "react", title: "에러", detail: "다시 호출한 횟수가 25회가 되면 'Too many re-renders' 에러를 던집니다. 커밋까지 간 적이 없습니다.", dom: "이전 화면", screen: "이전 화면" },
      { group: "프레임", lane: "browser", title: "페인트", detail: "에러 바운더리가 있으면 폴백이, 없으면 빈 화면이 그려집니다.", dom: "폴백", screen: "폴백" },
    ],
  },
  {
    id: "layout",
    label: "무한 루프 2: layout effect",
    steps: [
      { group: "태스크 1 · 클릭", lane: "loop", title: "클릭", detail: "컴포넌트를 화면에 올립니다.", micro: ["React: 업데이트 처리"], dom: "이전 화면", screen: "이전 화면" },
      { group: "태스크 1 · 클릭", lane: "react", title: "렌더", detail: "컴포넌트 함수를 호출합니다. 이번에는 정상적으로 끝납니다.", dom: "중간 높이", screen: "이전 화면" },
      { group: "태스크 1 · 클릭", lane: "react", title: "커밋", detail: "DOM에 새 높이가 반영됩니다. DOM은 계속 바뀌지만 화면에는 나타나지 않습니다.", dom: "중간 높이", screen: "이전 화면" },
      { group: "태스크 1 · 클릭", lane: "react", title: "setState", detail: "useLayoutEffect가 높이를 재서 setState를 호출합니다. 동기 우선순위라 커밋이 끝나는 즉시 다시 렌더합니다. 그래서 이벤트 루프로 돌아가지 못합니다.", dom: "중간 높이", screen: "이전 화면", bad: true, backTo: 2 },
      { group: "태스크 1 · 클릭", lane: "react", title: "에러", detail: "연속된 중첩 업데이트가 50회를 넘으면 'Maximum update depth exceeded' 에러를 던집니다.", dom: "폴백", screen: "이전 화면" },
      { group: "프레임", lane: "browser", title: "페인트", detail: "에러로 반복이 끊긴 뒤에야 프레임이 그려집니다.", dom: "폴백", screen: "폴백" },
    ],
  },
  {
    id: "effect",
    label: "무한 루프 3: useEffect",
    steps: [
      { group: "태스크 · Scheduler", lane: "react", title: "렌더", detail: "Scheduler 태스크에서 렌더합니다.", dom: "tick n", screen: "tick n" },
      { group: "태스크 · Scheduler", lane: "react", title: "커밋", detail: "DOM을 바꾸고 useEffect를 다음 태스크로 예약합니다.", tasks: ["Scheduler: useEffect"], dom: "tick n+1", screen: "tick n" },
      { group: "프레임 기회", lane: "browser", title: "페인트", detail: "태스크 사이이므로 브라우저가 프레임을 그릴 수 있습니다. 화면이 계속 갱신되므로 문제를 발견하기가 더 어렵습니다.", tasks: ["Scheduler: useEffect"], dom: "tick n+1", screen: "tick n+1" },
      { group: "태스크 · Scheduler ", lane: "react", title: "setState", detail: "useEffect가 setState를 호출하고, 렌더가 다시 태스크로 예약됩니다. 매번 새 태스크라 중첩 횟수가 쌓이지 않으므로 프로덕션의 React는 반복을 끊지 않습니다.", tasks: ["Scheduler: 렌더"], dom: "tick n+1", screen: "tick n+1", bad: true, backTo: 1 },
    ],
  },
];
