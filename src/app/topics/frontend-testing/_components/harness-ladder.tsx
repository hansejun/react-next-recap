// AI 에이전트의 결과물이 사람에게 가기까지 거치는 검증 단계를 쌓은 정적 도식.
// 위쪽일수록 빠르고 결정적이라 모델 밖에서 강제하고, 아래쪽일수록 느리고 판단이 들어가 별도 검사자와 사람이 맡는다.

const STEPS: { group: string; name: string; tools: string; time: string; enforce: string; catches: string }[] = [
  {
    group: "가이드",
    name: "0. 가이드",
    tools: "CLAUDE.md·AGENTS.md(검사 명령), 수용 기준, OpenAPI 코드 생성, 템플릿",
    time: "-",
    enforce: "문서·생성 도구",
    catches: "방향 이탈, 없는 API 호출",
  },
  {
    group: "결정적 검사",
    name: "1. 정적 검사",
    tools: "tsc, ESLint(고치는 방법을 담은 규칙)",
    time: "초",
    enforce: "hook",
    catches: "타입·구조 위반",
  },
  {
    group: "결정적 검사",
    name: "2. 단위·통합",
    tools: "Vitest + RTL + MSW(onUnhandledRequest: error)",
    time: "초~수십 초",
    enforce: "Stop hook, pre-commit",
    catches: "계산·분기·데이터 처리",
  },
  {
    group: "결정적 검사",
    name: "3. 테스트 보호",
    tools: "테스트 경로 잠금, 테스트 diff 감시, 뮤테이션 점수",
    time: "초~분",
    enforce: "권한 규칙, CI",
    catches: "테스트를 고치거나 지워서 통과",
  },
  {
    group: "결정적 검사",
    name: "4. E2E·시각",
    tools: "Playwright 핵심 사용자 흐름, 스크린샷 비교, 홀드아웃 시나리오",
    time: "분",
    enforce: "CI (PR)",
    catches: "라우팅, 서버 컴포넌트, 모양",
  },
  {
    group: "탐색",
    name: "5. 브라우저 직접 검증",
    tools: "Playwright MCP, Chrome DevTools MCP",
    time: "분",
    enforce: "증거(스크린샷·콘솔) 첨부 요구",
    catches: "테스트가 없는 실제 동작",
  },
  {
    group: "판단",
    name: "6. 독립 리뷰",
    tools: "대화를 보지 않은 읽기 전용 리뷰어 에이전트",
    time: "분",
    enforce: "별도 에이전트",
    catches: "명세 누락, 빠진 경계값",
  },
  {
    group: "판단",
    name: "7. 사람",
    tools: "기대값 출처 확인, 기준 이미지 승인, 머지",
    time: "-",
    enforce: "권한 분리",
    catches: "기대값(오라클) 자체의 오류",
  },
];

export function HarnessLadder() {
  return (
    <figure className="overflow-x-auto rounded-lg border border-neutral-300 p-4 dark:border-neutral-700">
      <div className="grid min-w-[38rem] grid-cols-[5rem_9.5rem_1fr_5.5rem_8rem] gap-2 border-b border-neutral-200 pb-1.5 text-[11px] text-neutral-500 dark:border-neutral-800">
        <span />
        <span>단계</span>
        <span>도구와 잡는 것</span>
        <span className="text-center">걸리는 시간</span>
        <span>강제 방식</span>
      </div>
      <ol className="mt-1.5 min-w-[38rem] space-y-1.5 text-xs">
        {STEPS.map((step, index) => {
          const deterministic = step.group === "결정적 검사";
          const firstOfGroup = index === 0 || STEPS[index - 1].group !== step.group;
          return (
            <li key={step.name} className="grid grid-cols-[5rem_9.5rem_1fr_5.5rem_8rem] items-center gap-2">
              <span className="text-right text-[11px] text-neutral-500">{firstOfGroup ? step.group : ""}</span>
              <span
                className={`rounded px-2 py-1.5 font-medium ${
                  deterministic
                    ? "bg-neutral-800 text-white dark:bg-neutral-200 dark:text-neutral-900"
                    : "border border-dashed border-neutral-500 text-foreground"
                }`}
              >
                {step.name}
              </span>
              <span className="leading-4 text-neutral-700 dark:text-neutral-300">
                {step.tools}
                <span className="block text-neutral-500">잡는 것: {step.catches}</span>
              </span>
              <span className="text-center font-mono text-neutral-600 dark:text-neutral-400">{step.time}</span>
              <span className="leading-4 text-neutral-600 dark:text-neutral-400">{step.enforce}</span>
            </li>
          );
        })}
      </ol>
      <figcaption className="mt-3 text-xs leading-5 text-neutral-500">
        채운 칸은 결과가 매번 같은 결정적 검사입니다. 모델이 따를지 말지 판단하지 못하도록 hook·권한·CI로 모델 밖에서 강제합니다.
        점선 칸은 판단이 들어가는 단계라서, 코드를 작성한 에이전트와 다른 검사자(다른 에이전트, 사람)가 맡습니다. 빠르고 싼
        검사를 앞에 두면 뒤쪽의 비싼 검사가 처리할 양이 줄어듭니다.
      </figcaption>
    </figure>
  );
}
