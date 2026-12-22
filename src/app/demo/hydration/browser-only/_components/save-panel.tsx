"use client";

import { useState } from "react";

const btn =
  "rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100";

/** 다크 테마를 localStorage에 저장·삭제한다. 저장 후 새로고침해야 서버 HTML과 값이 갈라진다. */
export function SavePanel() {
  const [message, setMessage] = useState("");

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        className={btn}
        onClick={() => {
          localStorage.setItem("demo-theme", "dark");
          setMessage("저장했습니다. 다시 불러오면 저장된 값이 적용됩니다.");
        }}
      >
        다크 테마 저장
      </button>
      <button
        type="button"
        className={btn}
        onClick={() => {
          localStorage.removeItem("demo-theme");
          setMessage("저장을 지웠습니다.");
        }}
      >
        저장 지우기
      </button>
      <span className="text-xs text-neutral-500">{message}</span>
    </div>
  );
}
