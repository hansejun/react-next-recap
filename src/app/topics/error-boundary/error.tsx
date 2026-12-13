"use client";

import { useEffect } from "react";

/**
 * Next.js의 error 파일 규칙: 이 폴더(/topics/error-boundary) 아래 페이지에서 잡히지 않은 에러가 나면
 * Next.js가 만들어 둔 에러 바운더리가 이 컴포넌트를 폴백으로 보여 준다.
 * 이 버전의 Next.js는 reset 대신 retry를 권장한다 (세그먼트를 다시 가져와 다시 렌더링).
 */
export default function ErrorBoundaryTopicError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    // 에러 수집 도구로 보내는 자리
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="space-y-3 rounded-md border border-amber-300 p-6 dark:border-amber-800">
      <h2 className="font-semibold">이 글을 표시하지 못했습니다</h2>
      <p className="text-sm text-neutral-500">일시적인 문제일 수 있습니다. 다시 시도해 주세요.</p>
      <button
        type="button"
        onClick={() => retry()}
        className="rounded border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
      >
        다시 시도
      </button>
    </div>
  );
}
