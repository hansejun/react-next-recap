"use client";

import { Children, isValidElement, type ReactNode } from "react";

// 잘못된 카드 두 가지: (1) 설정 props 폭발, (2) 자식의 타입을 검사해 자리를 정하는 방식

/** (1) 모든 변형을 boolean·문자열 props로 표현한다. 요구가 늘 때마다 prop이 늘어난다. */
interface BadCardProps {
  children: ReactNode;
  showHeader?: boolean;
  headerTitle?: string;
  headerIcon?: ReactNode;
  headerAction?: ReactNode;
  showFooter?: boolean;
  footerAlign?: "left" | "right";
  footerText?: string;
  footerAction?: ReactNode;
}

export function BadSettingsCard({
  children,
  showHeader,
  headerTitle,
  headerIcon,
  headerAction,
  showFooter,
  footerAlign = "left",
  footerText,
  footerAction,
}: BadCardProps) {
  return (
    <div className="rounded-md border border-neutral-200 text-sm dark:border-neutral-800">
      {showHeader && (
        <div className="flex items-center gap-2 border-b border-neutral-200 px-3 py-2 dark:border-neutral-800">
          {headerIcon}
          <strong className="flex-1">{headerTitle}</strong>
          {headerAction}
        </div>
      )}
      <div className="px-3 py-3">{children}</div>
      {showFooter && (
        <div
          className={`flex items-center gap-2 border-t border-neutral-200 px-3 py-2 dark:border-neutral-800 ${
            footerAlign === "right" ? "justify-end" : ""
          }`}
        >
          <span className="text-xs text-neutral-500">{footerText}</span>
          {footerAction}
        </div>
      )}
    </div>
  );
}

/** 자리를 표시하는 마커 컴포넌트. 타입으로 식별된다. */
export function CardHeader({ children }: { children: ReactNode }) {
  return <strong>{children}</strong>;
}

export function CardFooter({ children }: { children: ReactNode }) {
  return <span className="text-xs text-neutral-500">{children}</span>;
}

/** (2) 자식의 type을 검사해서 헤더·푸터 자리에 배치한다. */
export function BadTypeCheckCard({ children }: { children: ReactNode }) {
  const kids = Children.toArray(children);
  // 요소의 type이 CardHeader와 "정확히 같을 때만" 헤더로 인정한다
  const header = kids.find((child) => isValidElement(child) && child.type === CardHeader);
  const footer = kids.find((child) => isValidElement(child) && child.type === CardFooter);
  const body = kids.filter((child) => child !== header && child !== footer);

  return (
    <div className="rounded-md border border-neutral-200 text-sm dark:border-neutral-800">
      {header && (
        <div data-slot="header" className="border-b border-neutral-200 px-3 py-2 dark:border-neutral-800">
          {header}
        </div>
      )}
      <div className="px-3 py-3">{body}</div>
      {footer && (
        <div data-slot="footer" className="border-t border-neutral-200 px-3 py-2 dark:border-neutral-800">
          {footer}
        </div>
      )}
    </div>
  );
}
