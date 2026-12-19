// 마크업이 사용자에게 전달되는 두 갈래 길: 화면(픽셀)과 접근성 트리(역할·이름·상태)

const STAGES = [
  {
    title: "마크업",
    lines: ['<button aria-expanded="false">', "  메뉴", "</button>"],
    note: "개발자가 쓰는 것",
  },
  {
    title: "DOM",
    lines: ["HTMLButtonElement", 'textContent: "메뉴"', 'aria-expanded: "false"'],
    note: "브라우저가 파싱한 결과",
  },
  {
    title: "접근성 트리",
    lines: ["role: button", 'name: "메뉴"', "expanded: false", "focusable: true"],
    note: "DOM에서 역할·이름·상태만 뽑은 트리",
    highlight: true,
  },
  {
    title: "보조 기술",
    lines: ["스크린 리더, 음성 제어,", "스위치 입력, 점자 단말기"],
    note: "OS 접근성 API로 트리를 읽는다",
  },
  {
    title: "사용자",
    lines: ["“메뉴, 버튼, 접힘”", "Enter·Space로 누른다"],
    note: "화면을 보지 않고 듣고 조작한다",
  },
];

export function PipelineDiagram() {
  return (
    <figure className="space-y-3 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      <ol className="grid gap-2 sm:grid-cols-5">
        {STAGES.map((stage, index) => (
          <li
            key={stage.title}
            className={`relative rounded border p-2 ${
              stage.highlight
                ? "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40"
                : "border-neutral-300 bg-white dark:border-neutral-700 dark:bg-neutral-900"
            }`}
          >
            <p className="text-xs font-semibold">
              {index + 1}. {stage.title}
            </p>
            <pre className="mt-1 font-mono text-[11px] leading-4 whitespace-pre-wrap text-neutral-700 dark:text-neutral-300">
              {stage.lines.join("\n")}
            </pre>
            <p className="mt-2 text-[11px] leading-4 text-neutral-500">{stage.note}</p>
          </li>
        ))}
      </ol>
      <div className="grid gap-2 text-[11px] leading-4 sm:grid-cols-2">
        <p className="rounded border border-neutral-300 px-2 py-1.5 dark:border-neutral-700">
          <span className="font-semibold">눈으로 보는 사용자</span>: DOM → 스타일 → 레이아웃 → 페인트. CSS로 무엇이든
          버튼처럼 <em>보이게</em> 만들 수 있다.
        </p>
        <p className="rounded border border-amber-300 px-2 py-1.5 dark:border-amber-800">
          <span className="font-semibold">보조 기술 사용자</span>: DOM → 접근성 트리. CSS는 이 길에 거의 영향을 주지 않는다.
          <code>div</code>는 아무리 버튼처럼 꾸며도 트리에서는 이름 없는 <code>generic</code>이다.
        </p>
      </div>
      <figcaption className="text-xs text-neutral-500">
        같은 DOM이 두 갈래로 전달된다. 접근성 문제는 대부분 아래 갈래가 비어 있거나 틀린 것이다. 화면은 멀쩡하므로 눈으로
        보는 개발자는 알아채기 어렵다.
      </figcaption>
    </figure>
  );
}
