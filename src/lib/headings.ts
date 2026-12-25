// 글 제목(Section·SubSection)의 번호를 문서에 놓인 순서로 계산한다.
// 본문의 번호는 globals.css의 CSS counter가 그리는데, 그 글자는 JS로 읽을 수 없어 목차와 AI 대화는 여기서 다시 센다.
// 서버 렌더 중에 세지 않는다. 비동기 컴포넌트(CodeBlock)가 있으면 렌더 순서가 화면 순서와 달라진다.

export interface Heading {
  element: HTMLElement;
  level: 2 | 3;
  /** "1." 또는 "1.1" */
  number: string;
  title: string;
}

/** root 안에서 화면에 보이는 제목을 번호와 함께 모은다 */
export function collectHeadings(root: HTMLElement): Heading[] {
  let section = 0;
  let sub = 0;
  return (
    [...root.querySelectorAll<HTMLElement>("[data-toc]")]
      // Cache Components가 숨겨 둔 이전 페이지(display: none)의 제목은 제외한다
      .filter((element) => element.checkVisibility())
      .map((element) => {
        const level = element.dataset.toc === "3" ? 3 : 2;
        if (level === 2) {
          section += 1;
          sub = 0;
        } else sub += 1;
        return {
          element,
          level,
          number: level === 2 ? `${section}.` : `${section}.${sub}`,
          title: element.dataset.tocTitle ?? element.textContent ?? "",
        };
      })
  );
}
