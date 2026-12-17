import type { FlowScenario } from "../../_components/flow-types";

const IDLE = "대기";
const LOADING = "집계 중...";
const DONE = "3,482,000원";

export const scenarios: FlowScenario[] = [
  {
    id: "blocked",
    label: "개선 전: 바로 집계",
    steps: [
      { group: "태스크 1 · 클릭", lane: "loop", title: "loading = true", detail: "setLoading(true)는 예약만 한다. 렌더는 이 핸들러가 끝난 뒤의 마이크로태스크에서 일어난다.", micro: ["React: 업데이트 처리"], dom: IDLE, screen: IDLE },
      { group: "태스크 1 · 클릭", lane: "loop", title: "집계 400ms", detail: "핸들러가 끝나지 않았으므로 마이크로태스크도, 프레임도 실행되지 못한다. 화면은 클릭 전 모습으로 멈춰 있다.", micro: ["React: 업데이트 처리"], dom: IDLE, screen: IDLE, bad: true },
      { group: "태스크 1 · 클릭", lane: "loop", title: "loading = false", detail: "아직 처리되지 않은 큐 뒤에 false가 덧붙는다. 처음에 넣은 true는 한 번도 그려지지 않은 채 덮인다.", micro: ["React: 업데이트 처리"], dom: IDLE, screen: IDLE },
      { group: "태스크 1 · 클릭", lane: "react", title: "렌더", detail: "업데이트를 한꺼번에 적용한다. 최종값인 loading=false로 한 번만 렌더한다.", dom: IDLE, screen: IDLE },
      { group: "태스크 1 · 클릭", lane: "react", title: "커밋", detail: "DOM이 '대기'에서 바로 결과로 바뀐다. '집계 중...'은 DOM에 들어간 적도 없다.", dom: DONE, screen: IDLE },
      { group: "프레임", lane: "browser", title: "페인트", detail: "클릭하고 400ms가 넘은 뒤에야 첫 프레임이 그려진다.", dom: DONE, screen: DONE },
    ],
  },
  {
    id: "painted",
    label: "개선 후: 페인트를 기다림",
    steps: [
      { group: "태스크 1 · 클릭", lane: "loop", title: "loading = true", detail: "여기까지는 같다.", micro: ["React: 업데이트 처리"], dom: IDLE, screen: IDLE },
      { group: "태스크 1 · 클릭", lane: "loop", title: "await", detail: "waitForPaint()가 requestAnimationFrame을 예약하고, 함수는 await에서 멈춘다. 핸들러가 끝나 콜 스택이 빈다.", micro: ["React: 업데이트 처리"], dom: IDLE, screen: IDLE },
      { group: "태스크 1 · 클릭", lane: "react", title: "렌더·커밋", detail: "마이크로태스크가 실행되어 loading=true가 DOM에 반영된다.", dom: LOADING, screen: IDLE },
      { group: "프레임", lane: "browser", title: "rAF", detail: "페인트 직전이다. 여기서 바로 집계하면 또 페인트를 막는다. setTimeout으로 다음 태스크를 예약만 한다.", tasks: ["setTimeout: resolve"], dom: LOADING, screen: IDLE },
      { group: "프레임", lane: "browser", title: "페인트", detail: "'집계 중...'이 화면에 나타난다.", tasks: ["setTimeout: resolve"], dom: LOADING, screen: LOADING },
      { group: "태스크 2 · 타이머", lane: "loop", title: "집계 400ms", detail: "await 다음 줄이 이어진다. 메인 스레드는 여전히 막히지만, 사용자는 처리 중이라는 것을 안다.", dom: LOADING, screen: LOADING },
      { group: "태스크 2 · 타이머", lane: "loop", title: "결과 저장", detail: "setReport와 setLoading(false)를 부른다. 클릭 이벤트 밖이므로 렌더는 Scheduler 태스크로 간다.", tasks: ["Scheduler: 렌더"], dom: LOADING, screen: LOADING },
      { group: "태스크 3 · Scheduler", lane: "react", title: "렌더·커밋", detail: "두 업데이트를 묶어 한 번에 렌더하고 DOM에 반영한다.", dom: DONE, screen: LOADING },
      { group: "프레임 ", lane: "browser", title: "페인트", detail: "결과가 화면에 나타난다.", dom: DONE, screen: DONE },
    ],
  },
];
