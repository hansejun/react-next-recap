"use client";

import { useEffect, useState } from "react";
import { DATE_OPTIONS } from "./constants";

declare global {
  interface Window {
    __wrong?: { start: number; end: number | null };
  }
}

// 작성 시각 <time data-posted> 아래에 두는 스크립트(서버 컴포넌트에서 쓰는 HTML 문자열).
// 스크립트가 실행된 시각부터 요소의 글자가 "이 브라우저의 로케일·시간대로 만든 값"과 같아질 때까지의 시간을 잰다.
export const WRONG_TIME_SCRIPT = `
(function () {
  var w = (window.__wrong = { start: performance.now(), end: null });
  function ok() {
    var e = document.querySelector("time[data-posted]");
    return !!e && e.textContent === new Date(e.getAttribute("datetime")).toLocaleString(undefined, ${JSON.stringify(DATE_OPTIONS)});
  }
  if (ok()) { w.end = w.start; return; }
  new MutationObserver(function (_, o) {
    if (ok()) { w.end = performance.now(); o.disconnect(); }
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
})();
`;

/** 측정값을 data-stat으로 노출한다. 서버·첫 클라이언트 렌더는 항상 "측정 중"이라 이 컴포넌트는 불일치를 만들지 않는다. */
export function WrongTimeStat() {
  const [text, setText] = useState("측정 중");

  useEffect(() => {
    const id = setInterval(() => {
      const w = window.__wrong;
      if (w && w.end !== null) {
        setText(`${Math.round(w.end - w.start)}ms`);
        clearInterval(id);
      }
    }, 100);
    return () => clearInterval(id);
  }, []);

  return <span data-stat="wrong">{text}</span>;
}
