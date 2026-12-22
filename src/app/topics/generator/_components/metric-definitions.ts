// 제너레이터 주제에서 사용하는 지표 정의 (실시간 패널과 성과 표가 함께 사용)

export const METRIC = {
  // 07.1 메모이제이션
  divisions: {
    name: "나눗셈 검사 횟수",
    description: "소수인지 확인하려고 나눗셈을 해 본 횟수의 누적값. 계산량을 기기 속도와 관계없이 비교하는 지표입니다.",
  },
  computeTime: {
    name: "누적 계산 시간",
    description: "지금까지 모든 페이지를 보여 주는 데 쓴 계산 시간의 합.",
  },
  lastPageTime: {
    name: "마지막 페이지 계산",
    description: "마지막으로 넘긴 페이지 하나를 보여 주는 데 걸린 계산 시간.",
  },
  // 07.2 무한 스트림
  datesCreated: {
    name: "만든 날짜 수",
    description: "수업 날짜를 찾으려고 만들어 본 날짜(Date)의 개수. 필요한 것보다 많으면 버려지는 계산입니다.",
  },
  resultCount: {
    name: "찾은 수업 수",
    description: "요청한 개수만큼 수업 날짜를 찾았는지. 요청보다 적으면 결과가 잘린 것입니다.",
  },
  // 07.3 파이프라인
  parseCalls: {
    name: "parse 호출",
    description: "로그 한 줄을 객체로 바꾸는 parse 함수가 실행된 횟수.",
  },
  normalizeCalls: {
    name: "normalize 호출",
    description: "에러 메시지를 정리하는 normalize 함수가 실행된 횟수.",
  },
  intermediateArrays: {
    name: "중간 배열",
    description: "최종 결과를 얻기까지 만들어졌다가 버려지는 배열의 수와 그 배열들이 담은 항목 수의 합.",
  },
  pipelineTime: {
    name: "처리 시간",
    description: "로그 10만 줄에서 첫 에러 10개를 얻기까지 걸린 시간(20회 반복의 중앙값).",
  },
  // 07.4 웹 워커
  longTask: {
    name: "최장 Long Task",
    description: "메인 스레드를 50ms 넘게 붙잡은 작업(Long Task) 중 가장 긴 것. 이 시간 동안 화면은 멈추고 클릭·입력에 반응할 수 없습니다.",
  },
  firstResult: {
    name: "첫 결과 표시",
    description: "'계산 시작'을 누른 순간부터 첫 번째 결과(진행률)가 화면에 나타나기까지 걸린 시간.",
  },
  totalTime: {
    name: "전체 완료",
    description: "'계산 시작'을 누른 순간부터 모든 계산이 끝나 최종 결과가 나타나기까지 걸린 시간.",
  },
  // 07.5 트램펄린
  maxDepth: {
    name: "처리 가능한 최대 깊이",
    description: "답글이 한 줄로 이어진 댓글 트리에서 에러 없이 전체 개수를 셀 수 있는 가장 깊은 깊이.",
  },
  depthTime: {
    name: "깊이 5,000 처리 시간",
    description: "두 방식 모두 처리할 수 있는 깊이 5,000짜리 트리의 개수를 세는 데 걸린 시간(200회 반복의 평균).",
  },
  // 07.6 백프레셔
  maxQueue: {
    name: "최대 대기열",
    description: "만들어졌지만 아직 처리되지 않고 메모리에 쌓여 있던 이벤트 수의 최댓값.",
  },
  latency: {
    name: "처리 지연 (마지막)",
    description: "실행을 멈추기 직전에 처리된 이벤트가 만들어진 뒤 처리되기까지 기다린 시간. 대기열이 쌓이면 계속 늘어납니다.",
  },
  consumed: {
    name: "처리 / 생산",
    description: "실행 시간 동안 소비자가 처리(전송)한 이벤트 수와 생산자가 만든 이벤트 수. 차이만큼 메모리에 남아 있습니다.",
  },
  // 07.7 시간 분할
  inputDelay: {
    name: "입력 반응 지연",
    description:
      "인덱스를 만드는 동안 입력창에 글자를 쳤을 때, 키를 누른 순간부터 그 글자가 화면에 그려지기까지 걸린 시간 중 가장 긴 것(Event Timing API, INP와 같은 기준). 16ms 미만은 기록되지 않습니다.",
  },
  indexTime: {
    name: "인덱스 완료",
    description: "'인덱스 만들기'를 누른 순간부터 상품 5만 개의 검색 인덱스가 완성되기까지 걸린 시간.",
  },
} as const;

// ---------------------------------------------------------------------------
// 성과 표에 쓰는 측정 결과 (프로덕션 빌드, 5회 측정 중앙값)

export const MEASURED = {
  // 07.1: 페이지를 열고 '20페이지까지 넘기기' 1회 (500개씩 20페이지 = 소수 10,000개)
  memo: {
    naive: { lastPageTime: "4.3ms" },
    memo: { lastPageTime: "0.5ms" },
  },
  // 07.3: '첫 에러 10개 찾기' 1회 (호출 수는 1회 실행, 시간은 20회 반복의 중앙값)
  pipeline: {
    array: { parseCalls: "100,000회", pipelineTime: "16.0ms" },
    generator: { parseCalls: "488회", pipelineTime: "0.1ms" },
  },
  // 07.4: '3,000,000까지 소수 세기' 1회
  worker: {
    main: { longTask: "351ms", firstResult: "353ms", totalTime: "353ms" },
    once: { longTask: "0ms", firstResult: "380ms", totalTime: "380ms" },
    stream: { longTask: "0ms", firstResult: "37ms", totalTime: "380ms" },
  },
  // 07.5: '한계 측정' 1회 (최대 깊이는 두 배씩 늘린 뒤 이분 탐색, 200만에서 멈춤)
  trampoline: {
    recursive: { maxDepth: "약 5,937", depthTime: "0.077ms" },
    trampoline: { maxDepth: "2,000,000 이상", depthTime: "0.181ms" },
  },
  // 07.6: '3초 동안 실행' 1회 (생산 5ms마다, 전송 20ms)
  backpressure: {
    push: { maxQueue: "450건", latency: "2,245ms" },
    pull: { maxQueue: "0건", latency: "0ms" },
  },
  // 07.7: 인덱스 만들기 시작 직후 "kenya berry" 입력 (CPU 4배 감속)
  timeslicing: {
    sync: { inputDelay: "472ms", longTask: "482ms", indexTime: "480ms" },
    sliced: { inputDelay: "16ms", longTask: "0ms", indexTime: "609ms" },
  },
} as const;

/** 07.7 변화율 */
export const TIMESLICING_CHANGE = { inputDelay: "-97%", longTask: "-100%", indexTime: "+27%" };
