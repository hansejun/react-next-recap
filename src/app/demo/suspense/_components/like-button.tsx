"use client";

import { useEffect, useState } from "react";
import { mark } from "./marks";

/** 페이지 위쪽의 좋아요 버튼. 하이드레이션되어야 클릭에 반응한다. */
export function LikeButton() {
  const [likes, setLikes] = useState(0);
  // 버튼이 하이드레이션되어 클릭에 반응하기 시작한 시각
  useEffect(() => mark("interactive"), []);

  return (
    <button
      type="button"
      data-action="like"
      onClick={() => setLikes((n) => n + 1)}
      className="rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100"
    >
      ♥ 좋아요 {likes}
      {/* 클릭이 처리되어 화면에 반영된 시각을 기록한다 */}
      {likes > 0 && <span data-mark="liked" />}
    </button>
  );
}
