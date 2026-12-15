"use client";

import { DATE_OPTIONS } from "./constants";

// 로케일과 시간대를 코드에 못 박아 서버와 브라우저가 같은 문자열을 만든다
export function PostedAtFixed({ iso }: { iso: string }) {
  return (
    <time data-posted dateTime={iso}>
      {new Date(iso).toLocaleString("ko-KR", { ...DATE_OPTIONS, timeZone: "Asia/Seoul" })}
    </time>
  );
}
