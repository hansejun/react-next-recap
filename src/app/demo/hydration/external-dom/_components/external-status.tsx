"use client";

import { useEffect, useState } from "react";

type Kind = "widget" | "body";

// 외부 코드가 넣은 것이 하이드레이션 뒤에도 DOM에 남아 있는지 주기적으로 확인해 보여 준다.
function read(kind: Kind) {
  if (kind === "widget") {
    const inserted = (window as unknown as { __widgetInserted?: boolean }).__widgetInserted;
    if (!inserted) return "삽입 전";
    return document.querySelector("[data-widget]") ? "남아 있음" : "사라짐";
  }
  const kept =
    document.documentElement.hasAttribute("data-extension-html") &&
    document.body.hasAttribute("data-extension-body") &&
    document.querySelector("[data-extension-el]");
  return kept ? "남아 있음" : "사라짐";
}

export function ExternalStatus({ kind, label }: { kind: Kind; label: string }) {
  const [text, setText] = useState("확인 중");

  useEffect(() => {
    const timer = setInterval(() => setText(read(kind)), 200);
    return () => clearInterval(timer);
  }, [kind]);

  return (
    <p className="mt-3 text-xs text-neutral-500">
      {label}: <span data-stat={kind}>{text}</span>
    </p>
  );
}
