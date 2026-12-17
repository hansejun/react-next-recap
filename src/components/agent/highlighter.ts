import type { HighlighterCore, ThemedToken } from "shiki";

// 코드 블록 색 입히기. 전체 번들(shiki)이 아니라 core + JavaScript 정규식 엔진 + 필요한 언어와 테마만 쓴다.
// 모두 동적 import라 코드 블록이 처음 나올 때에야 내려받고, 언어는 그 언어가 나올 때 따로 내려받는다.

const LANGUAGES = {
  tsx: () => import("shiki/langs/tsx.mjs"),
  typescript: () => import("shiki/langs/typescript.mjs"),
  jsx: () => import("shiki/langs/jsx.mjs"),
  javascript: () => import("shiki/langs/javascript.mjs"),
  css: () => import("shiki/langs/css.mjs"),
  html: () => import("shiki/langs/html.mjs"),
  json: () => import("shiki/langs/json.mjs"),
  shellscript: () => import("shiki/langs/shellscript.mjs"),
  diff: () => import("shiki/langs/diff.mjs"),
};

const ALIASES: Record<string, keyof typeof LANGUAGES> = {
  tsx: "tsx",
  ts: "typescript",
  typescript: "typescript",
  jsx: "jsx",
  js: "javascript",
  javascript: "javascript",
  mjs: "javascript",
  css: "css",
  html: "html",
  json: "json",
  jsonc: "json",
  bash: "shellscript",
  sh: "shellscript",
  shell: "shellscript",
  zsh: "shellscript",
  diff: "diff",
};

/** 지원하는 언어면 Shiki 언어 이름을, 아니면(언어 표시 없음 포함) undefined를 돌려준다 */
export function resolveLanguage(lang?: string) {
  return lang ? ALIASES[lang.toLowerCase()] : undefined;
}

let highlighterPromise: Promise<HighlighterCore> | undefined;

function getHighlighter() {
  highlighterPromise ??= Promise.all([
    import("shiki/core"),
    import("shiki/engine/javascript"),
    import("shiki/themes/github-dark.mjs"),
  ]).then(([core, engine, theme]) =>
    core.createHighlighterCore({
      themes: [theme.default],
      langs: [],
      engine: engine.createJavaScriptRegexEngine(),
    }),
  );
  return highlighterPromise;
}

export type HighlightedLine = ThemedToken[];

// 끝난 블록은 다시 계산하지 않는다. 같은 코드가 다시 그려질 때(페이지 이동, 새로고침 복원)에도 바로 쓴다
const cache = new Map<string, HighlightedLine[]>();
const MAX_CACHE = 200;

/** 줄마다 색 입힌 조각을 돌려준다. 실패하면 null이고, 호출한 쪽은 색 없는 코드를 그대로 둔다 */
export async function highlightLines(code: string, lang: keyof typeof LANGUAGES): Promise<HighlightedLine[] | null> {
  const key = `${lang}\n${code}`;
  const hit = cache.get(key);
  if (hit) return hit;
  try {
    const highlighter = await getHighlighter();
    await highlighter.loadLanguage(LANGUAGES[lang]());
    const { tokens } = highlighter.codeToTokens(code, { lang, theme: "github-dark" });
    if (cache.size >= MAX_CACHE) cache.delete(cache.keys().next().value!);
    cache.set(key, tokens);
    return tokens;
  } catch {
    return null;
  }
}

export function getCachedLines(code: string, lang: keyof typeof LANGUAGES) {
  return cache.get(`${lang}\n${code}`);
}
