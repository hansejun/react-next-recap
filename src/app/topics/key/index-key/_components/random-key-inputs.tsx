"use client";

import { useState, useSyncExternalStore } from "react";

const FIELDS = ["이름", "이메일", "전화번호"];

/**
 * key를 렌더할 때마다 새로 만들면 생기는 대표 증상: 한 글자 칠 때마다 포커스를 잃는다.
 * 입력 → 부모 state 변경 → 부모 리렌더 → key가 전부 바뀜 → input이 전부 새로 만들어짐.
 */
export function RandomKeyInputs() {
  const [values, setValues] = useState(["", "", ""]);
  // 브라우저에서만 그린다. Next.js는 프리렌더 중의 Math.random() 호출을 빌드 에러로 막는다.
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  if (!isClient) return null;

  return (
    <div className="space-y-2 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      {FIELDS.map((label, index) => (
        <label
          // eslint-disable-next-line react-hooks/purity -- 잘못된 예: 렌더할 때마다 key가 바뀐다
          key={Math.random()}
          className="flex items-center gap-2 text-sm"
        >
          <span className="w-16 shrink-0 text-xs text-neutral-500">{label}</span>
          <input
            data-random-input
            value={values[index]}
            onChange={(e) => setValues((prev) => prev.map((value, i) => (i === index ? e.target.value : value)))}
            placeholder="두 글자 이상 이어서 입력해 보세요"
            className="w-full rounded border border-neutral-300 bg-transparent px-2 py-1 outline-none focus:border-neutral-500 dark:border-neutral-700"
          />
        </label>
      ))}
    </div>
  );
}
