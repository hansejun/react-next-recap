// AI로 접근성을 검증하는 흐름. 단계마다 누가 판정하고 무엇을 잡는지 적는다.

const STEPS: { title: string; who: string; catches: string; tools: string; tone: "ai" | "tool" | "human" }[] = [
  {
    title: "1. 만들 때 지침을 준다",
    who: "AI 작성자",
    catches: "button 대신 div, 이름 없는 아이콘 버튼 같은 흔한 실수를 처음부터 줄임",
    tools: "CLAUDE.md·스킬의 접근성 규칙, eslint-plugin-jsx-a11y",
    tone: "ai",
  },
  {
    title: "2. 규칙으로 검사한다",
    who: "규칙 기반 도구",
    catches: "label 누락, 명암비, 이름 없는 링크처럼 규칙으로 판정되는 위반",
    tools: "axe-core(@axe-core/playwright, axe MCP 서버), Lighthouse",
    tone: "tool",
  },
  {
    title: "3. 트리를 보고 리뷰한다",
    who: "AI 리뷰어 (읽기만)",
    catches: "키보드로 쓸 수 없는 위젯, 보이는 글자와 다른 이름, 어색한 낭독 순서",
    tools: "Playwright MCP의 접근성 스냅샷, ARIA 스냅샷",
    tone: "ai",
  },
  {
    title: "4. 지적의 근거를 다시 확인한다",
    who: "규칙 기반 도구",
    catches: "근거 없는 지적(환각)을 걸러 내고, AI가 놓친 위반을 더함",
    tools: "axe 재실행, 트리 비교, 기존 테스트로 기능 회귀 확인",
    tone: "tool",
  },
  {
    title: "5. 사람이 작업을 직접 해 본다",
    who: "개발자·사용자",
    catches: "대체 텍스트의 뜻, 포커스 흐름, 실제 스크린 리더에서의 경험",
    tools: "키보드만으로, VoiceOver·NVDA·센스리더로 핵심 작업 수행",
    tone: "human",
  },
];

const TONE = {
  ai: "border-sky-300 bg-sky-50 dark:border-sky-800 dark:bg-sky-950/40",
  tool: "border-neutral-300 bg-white dark:border-neutral-700 dark:bg-neutral-900",
  human: "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40",
};

export function VerifyLoopDiagram() {
  return (
    <figure className="space-y-3 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      <ol className="space-y-2">
        {STEPS.map((step) => (
          <li key={step.title} className={`grid gap-1 rounded border p-3 sm:grid-cols-[11rem_1fr] sm:gap-4 ${TONE[step.tone]}`}>
            <div>
              <p className="text-sm font-semibold">{step.title}</p>
              <p className="text-xs text-neutral-500">판정: {step.who}</p>
            </div>
            <div className="text-xs leading-5">
              <p className="text-neutral-700 dark:text-neutral-300">{step.catches}</p>
              <p className="mt-1 font-mono text-[11px] text-neutral-500">{step.tools}</p>
            </div>
          </li>
        ))}
      </ol>
      <figcaption className="text-xs text-neutral-500">
        파란 단계는 AI가, 흰 단계는 같은 입력에 늘 같은 결과를 내는 규칙 기반 도구가, 노란 단계는 사람이 판정합니다. AI의
        판단은 바로 다음 단계의 규칙 기반 도구가 받아서 확인합니다. 4단계에서 근거가 없는 지적은 버리고, 5단계는 자동화로
        대신하지 않습니다.
      </figcaption>
    </figure>
  );
}
