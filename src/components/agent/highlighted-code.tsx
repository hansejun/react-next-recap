"use client";

import { memo, useEffect, useRef, useState } from "react";
import { getCachedLines, highlightLines, resolveLanguage, type HighlightedLine } from "./highlighter";

// 답변 Markdown의 코드 블록과 A2UI CodeBlock이 함께 쓰는 코드 상자.
// 색은 React 요소(span)로 그리므로 HTML 문자열을 끼워 넣지 않는다. 모델이 쓴 <script>나 </code>도 그냥 글자다.

/** 답변이 들어오는 동안 색을 다시 입히는 최소 간격. 글자마다 전체를 다시 계산하지 않는다 */
const THROTTLE_MS = 150;

/**
 * 코드에 색을 입힌 줄을 돌려준다. 같은 코드가 이미 계산돼 있으면 바로 쓰고,
 * 코드가 자라는 중이면 간격을 두고 최신 코드를 계산한다. 아직 계산되지 않은 부분은 색 없이 보여 준다.
 */
function useHighlightedLines(code: string, language: ReturnType<typeof resolveLanguage>) {
  const [lines, setLines] = useState<HighlightedLine[] | null>(null);
  const latest = useRef({ code, language });
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const cached = language ? getCachedLines(code, language) : undefined;

  useEffect(() => {
    latest.current = { code, language };
    if (!language || timer.current || getCachedLines(code, language)) return;

    const run = () => {
      timer.current = undefined;
      const target = latest.current;
      if (!target.language) return;
      void highlightLines(target.code, target.language).then((result) => {
        if (result) setLines(result);
        // 계산하는 사이에 코드가 더 자랐다면 한 번 더
        if (!timer.current && latest.current.code !== target.code) timer.current = setTimeout(run, THROTTLE_MS);
      });
    };
    // 처음에는 기다리지 않고, 이후에는 간격을 둔다
    timer.current = setTimeout(run, lines ? THROTTLE_MS : 0);
    // lines는 첫 계산 여부만 보므로 의존성에서 뺀다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, language]);

  useEffect(
    () => () => {
      clearTimeout(timer.current);
      timer.current = undefined;
    },
    [],
  );

  return cached ?? lines;
}

export const HighlightedCode = memo(function HighlightedCode({ code, lang }: { code: string; lang?: string }) {
  const language = resolveLanguage(lang);
  const lines = useHighlightedLines(code, language);
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(copiedTimer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      return; // 클립보드를 쓸 수 없으면 "복사됨"을 보여 주지 않는다
    }
    setCopied(true);
    clearTimeout(copiedTimer.current);
    copiedTimer.current = setTimeout(() => setCopied(false), 1500);
  };

  return (
    <figure className="min-w-0 overflow-hidden rounded-2xl border border-neutral-800 bg-[#24292e] text-[#e1e4e8]">
      <figcaption className="flex h-8 items-center justify-between gap-2 border-b border-white/10 pl-4 pr-1.5 text-xs text-neutral-400">
        <span className="truncate">{lang || "text"}</span>
        <button
          type="button"
          onClick={copy}
          className="h-6 shrink-0 rounded px-2 transition-colors hover:bg-white/10 hover:text-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-neutral-400"
        >
          {copied ? "복사됨" : "복사"}
        </button>
        <span role="status" className="sr-only">
          {copied ? "코드를 복사했습니다" : ""}
        </span>
      </figcaption>
      {/* 방향키로 가로 스크롤할 수 있게 tabIndex를 둔다. 긴 줄은 상자 안에서만 스크롤된다 */}
      <pre
        tabIndex={0}
        className="overflow-x-auto py-3 font-mono text-xs leading-[1.375rem] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-neutral-400"
      >
        <code className="block w-max min-w-full">
          {code.split("\n").map((text, index) => {
            const tokens = lines?.[index];
            // 코드가 자라는 중에는 이미 색이 입혀진 앞줄만 색을 쓰고, 바뀐 줄은 색 없이 둔다
            const colored = tokens && tokens.map((token) => token.content).join("") === text;
            return (
              <span key={index} className="block min-h-[1.375rem] whitespace-pre px-4">
                {colored
                  ? tokens.map((token, i) => (
                      <span
                        key={i}
                        style={{
                          color: token.color,
                          fontStyle: token.fontStyle && token.fontStyle & 1 ? "italic" : undefined,
                          fontWeight: token.fontStyle && token.fontStyle & 2 ? 700 : undefined,
                          textDecoration: token.fontStyle && token.fontStyle & 4 ? "underline" : undefined,
                        }}
                      >
                        {token.content}
                      </span>
                    ))
                  : text}
              </span>
            );
          })}
        </code>
      </pre>
    </figure>
  );
});
