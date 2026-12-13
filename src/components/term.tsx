import type { ReactNode } from "react";

/**
 * hover(또는 키보드 focus) 시 설명이 뜨는 용어 표시.
 * CSS만으로 동작하므로 Server Component에서도 사용할 수 있다.
 */
export function Term({ children, description }: { children: ReactNode; description: string }) {
  return (
    <span className="group relative inline-block">
      <span
        tabIndex={0}
        className="cursor-help underline decoration-neutral-400 decoration-dotted underline-offset-4 outline-none"
      >
        {children}
      </span>
      <span
        role="tooltip"
        className="pointer-events-none invisible absolute bottom-full left-0 z-10 mb-2 w-64 rounded-md bg-neutral-900 px-3 py-2 text-xs font-normal leading-5 text-neutral-100 opacity-0 shadow-lg transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100 dark:bg-neutral-100 dark:text-neutral-900"
      >
        {description}
      </span>
    </span>
  );
}
