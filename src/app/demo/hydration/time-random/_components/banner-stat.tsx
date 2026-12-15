"use client";

import { useEffect, useState } from "react";

/**
 * 서버가 보낸 HTML에 배너가 들어 있었는지 확인해 data-stat으로 노출한다.
 * 하이드레이션 전에 DOM을 건드리면 그 자체가 불일치가 되므로, 같은 주소를 다시 받아 응답 텍스트만 검사한다.
 */
export function BannerStat() {
  const [text, setText] = useState("확인 중");

  useEffect(() => {
    fetch(window.location.href, { cache: "no-store" })
      .then((res) => res.text())
      .then((html) => setText(html.includes("data-banner") ? "있음" : "없음"));
  }, []);

  return <span data-stat="banner">{text}</span>;
}
