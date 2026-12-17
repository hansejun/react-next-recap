import { useId, type CSSProperties, type ReactNode } from "react";

/**
 * hover(또는 키보드 focus) 시 설명이 뜨는 용어 표시.
 * CSS만으로 동작하므로 Server Component에서도 사용할 수 있다.
 * 툴팁은 position: fixed + CSS anchor positioning(globals.css의 .term-tooltip)으로 용어에 붙인다.
 * 숨겨져 있을 때 가로 스크롤을 만들지 않고, 화면 밖으로 나가면 좌우·상하로 자동으로 뒤집힌다.
 * align="end"는 오른쪽 끝에 맞추는 것을 우선하게 한다.
 */
export function Term({
  children,
  description,
  align = "start",
}: {
  children: ReactNode;
  description: string;
  align?: "start" | "end";
}) {
  // 용어마다 앵커 이름이 달라야 하므로 useId로 만든다 (CSS 식별자에 쓸 수 없는 ':'는 뺀다).
  const anchor = `--term-${useId().replace(/:/g, "")}`;
  return (
    <span
      className="group inline-block"
      style={{ anchorName: anchor } as CSSProperties}
    >
      <span
        tabIndex={0}
        className="cursor-help underline decoration-neutral-400 decoration-dotted underline-offset-4 outline-none"
      >
        {children}
      </span>
      <span
        role="tooltip"
        data-align={align}
        style={{ positionAnchor: anchor } as CSSProperties}
        className={`term-tooltip pointer-events-none invisible z-10 w-64 rounded-md bg-neutral-900 px-3 py-2 text-xs font-normal leading-5 text-neutral-100 opacity-0 shadow-lg transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100 dark:bg-neutral-100 dark:text-neutral-900`}
      >
        {description}
      </span>
    </span>
  );
}
