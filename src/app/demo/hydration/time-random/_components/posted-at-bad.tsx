"use client";

import { DATE_OPTIONS } from "./constants";

// 서버(Node, UTC, en-US)와 브라우저(Asia/Seoul, ko-KR)가 각자 자기 설정으로 포맷한다
export function PostedAtBad({ iso }: { iso: string }) {
  return (
    <time data-posted dateTime={iso}>
      {new Date(iso).toLocaleString(undefined, DATE_OPTIONS)}
    </time>
  );
}
