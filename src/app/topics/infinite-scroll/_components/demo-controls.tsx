"use client";

import { useState } from "react";
import { simulation } from "./feed-stats";

/** 서버 상황을 재현하는 조작 버튼: 스크롤 도중 새 글 등록, 요청 실패 */
export function DemoControls() {
  const [newPosts, setNewPosts] = useState(0);
  const [fail, setFail] = useState(false);

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
      <button
        type="button"
        data-action="add-posts"
        onClick={() => {
          simulation.newPosts += 3;
          setNewPosts(simulation.newPosts);
        }}
        className="rounded border border-neutral-300 px-2 py-1 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
      >
        새 글 3개 등록 (누적 {newPosts}개)
      </button>
      <label className="flex items-center gap-1.5">
        <input
          type="checkbox"
          data-action="fail"
          checked={fail}
          onChange={(e) => {
            simulation.fail = e.target.checked;
            setFail(e.target.checked);
          }}
        />
        요청 실패 재현
      </label>
    </div>
  );
}
