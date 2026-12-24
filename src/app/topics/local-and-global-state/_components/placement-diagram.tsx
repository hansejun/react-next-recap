// 상태를 어디에 둘지 고르는 순서를 보여 주는 정적 흐름도

const STEPS = [
  {
    question: "값의 원본이 React 밖에 이미 있나요?",
    yes: "원본을 구독합니다",
    example: "localStorage, 브라우저 API, 웹소켓 클라이언트",
    global: true,
  },
  {
    question: "컴포넌트 하나만 그 값을 쓰나요?",
    yes: "그 컴포넌트의 state에 둡니다",
    example: "입력란의 글자, 메뉴의 열림 여부",
    global: false,
  },
  {
    question: "함께 쓰는 컴포넌트의 공통 부모까지 props를 넘기기 쉬운가요?",
    yes: "공통 부모로 state를 끌어올립니다",
    example: "가격 필터와 검색 결과 수",
    global: false,
  },
];

const box = "rounded border p-3";
const local = "border-neutral-300 bg-white dark:border-neutral-700 dark:bg-neutral-900";
const outside = "border-sky-300 bg-sky-50 dark:border-sky-800 dark:bg-sky-950/40";

export function PlacementDiagram() {
  return (
    <figure className="space-y-2 rounded-md border border-neutral-200 p-4 text-xs leading-5 dark:border-neutral-800">
      <ol className="space-y-2">
        {STEPS.map((step, index) => (
          <li key={step.question} className="space-y-2">
            <div className="grid items-stretch gap-2 sm:grid-cols-[1fr_auto_1fr]">
              <div className={`${box} ${local}`}>
                <p className="font-semibold">
                  {index + 1}. {step.question}
                </p>
              </div>
              <p className="flex items-center text-neutral-500">예 →</p>
              <div className={`${box} ${step.global ? outside : local}`}>
                <p className="font-semibold">{step.yes}</p>
                <p className="text-neutral-500">{step.example}</p>
              </div>
            </div>
            <p className="pl-3 text-neutral-500">↓ 아니요</p>
          </li>
        ))}
      </ol>
      <div className={`${box} ${outside}`}>
        <p className="font-semibold">전역 상태를 씁니다</p>
        <p className="text-neutral-500">Context, 모듈 스토어, 상태 관리 라이브러리</p>
      </div>
      <figcaption className="text-neutral-500">
        파란 칸은 전역 상태, 흰 칸은 지역 상태입니다. 1번은 값을 만드는 곳이 정해져 있는 경우이고, 2번부터는 React
        안에서 만드는 값입니다.
      </figcaption>
    </figure>
  );
}
