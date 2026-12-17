"use client";

import { Children, isValidElement, memo } from "react";
import Markdown, { type Components, type Options } from "react-markdown";
import remarkGfm from "remark-gfm";
import { HighlightedCode } from "./highlighted-code";

// "1~3"처럼 범위를 뜻하는 물결표 하나가 취소선이 되지 않게 한다 (취소선은 ~~두 개~~만)
const remarkPlugins: Options["remarkPlugins"] = [[remarkGfm, { singleTilde: false }]];

const components: Components = {
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  ),
  // 코드 블록은 색을 입힌 공용 코드 상자로 그린다. 언어 표시가 없으면 추측하지 않고 일반 텍스트로 둔다
  pre: ({ children }) => {
    const child = Children.toArray(children)[0];
    if (!isValidElement<{ className?: string; children?: unknown }>(child)) return <pre>{children}</pre>;
    const lang = /language-(\S+)/.exec(child.props.className ?? "")?.[1];
    return <HighlightedCode code={String(child.props.children ?? "").replace(/\n$/, "")} lang={lang} />;
  },
  // 이미지는 불러오지 않는다. 모델이 쓴 주소로 요청이 나가지 않게 하고 대체 글만 보여 준다
  img: ({ alt }) => (alt ? <span className="text-neutral-500">[이미지: {alt}]</span> : null),
  // 좁은 패널에서 표가 넘치면 표만 가로로 스크롤한다
  table: ({ children }) => (
    <div className="overflow-x-auto">
      <table>{children}</table>
    </div>
  ),
};

/** 에이전트 답변. 새 글자가 올 때 이미 끝난 답변까지 다시 파싱하지 않도록 memo로 감싼다. */
export const AgentMarkdown = memo(function AgentMarkdown({ text }: { text: string }) {
  return (
    <div className="agent-markdown">
      <Markdown remarkPlugins={remarkPlugins} components={components}>
        {text}
      </Markdown>
    </div>
  );
});
