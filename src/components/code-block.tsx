import { transformerNotationDiff, transformerNotationHighlight } from "@shikijs/transformers";
import { codeToHtml } from "shiki";

// 같은 코드·언어면 결과가 항상 같으므로 캐싱한다.
// (Shiki 내부의 Date.now() 호출 때문에 Cache Components 환경에서는 캐시 범위 안에서 실행해야 프리렌더링된다)
async function highlight(code: string, lang: string, highlightLines: number[]) {
  "use cache";
  return codeToHtml(code, {
    lang,
    theme: "github-dark",
    transformers: [
      transformerNotationHighlight(),
      transformerNotationDiff(),
      // 줄 번호(1부터)로 강조: 주석 표기를 쓸 수 없는 JSX 자식 줄용
      {
        line(node, line) {
          if (highlightLines.includes(line)) this.addClassToHast(node, "highlighted");
        },
      },
    ],
  });
}

/**
 * 핵심 코드 발췌 블록 (Server Component).
 * Shiki로 서버에서 문법 하이라이팅을 끝내 HTML만 내려보내므로 클라이언트 번들에 영향이 없다.
 *
 * - 파일 전체가 아니라 개념이 드러나는 부분만 넣고, 생략한 부분은 `// ...`로 표시한다.
 * - 줄 끝에 `// [!code highlight]`를 달면 해당 줄을 강조한다.
 * - 줄 끝에 `// [!code ++]` / `// [!code --]`를 달면 추가/삭제된 줄로 표시한다.
 * - JSX 자식 위치의 줄은 `//`가 주석이 아니므로 `highlightLines`에 줄 번호를 넘겨 강조한다.
 */
export async function CodeBlock({
  title,
  lang = "tsx",
  highlightLines = [],
  children,
}: {
  /** 파일 경로 등 캡션 */
  title?: string;
  lang?: string;
  /** 강조할 줄 번호 (1부터) */
  highlightLines?: number[];
  children: string;
}) {
  const html = await highlight(children.trim(), lang, highlightLines);

  return (
    <figure className="code-block overflow-hidden rounded-md border border-neutral-800 bg-[#24292e]">
      {title && (
        <figcaption className="flex items-center gap-2 border-b border-neutral-700 px-6 py-2.5 font-mono text-[11px] text-neutral-400">
          <span className="flex gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-600" />
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-600" />
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-600" />
          </span>
          {title}
        </figcaption>
      )}
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </figure>
  );
}
