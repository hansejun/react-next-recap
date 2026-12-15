"use client";

import { use } from "react";
import { browser } from "react-dom";
import { DATE_OPTIONS } from "./constants";

export function PostedAtBrowser({ iso }: { iso: string }) {
  // 서버에서는 여기서 멈춰 가장 가까운 Suspense의 fallback이 HTML이 된다
  use(browser("작성 시각은 브라우저의 로케일·시간대로 포맷한다."));

  return (
    <time data-posted dateTime={iso}>
      {new Date(iso).toLocaleString(undefined, DATE_OPTIONS)}
    </time>
  );
}
