"use client";

// Next 문서의 InlineScript. 서버에서는 실행되는 스크립트, 클라이언트 렌더에서는 실행되지 않는 text/plain으로 만든다.
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
