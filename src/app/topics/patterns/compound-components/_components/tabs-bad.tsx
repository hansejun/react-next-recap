"use client";

import { Children, cloneElement, Fragment, isValidElement, useState, type ReactNode } from "react";

// 잘못된 구현: 자식의 "순서(index)"로 상태를 나눠 주는 cloneElement 기반 Tabs

interface TriggerInjectedProps {
  isActive?: boolean;
  onSelect?: () => void;
}

/** 트리거. 선택 여부와 선택 함수를 부모가 cloneElement로 "주입해 주기를" 기대한다. */
export function BadTrigger({
  children,
  isActive,
  onSelect,
  ...rest
}: { children: ReactNode } & TriggerInjectedProps & { "data-tab"?: string }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive ?? false}
      onClick={onSelect}
      {...rest}
      className={`rounded-t border-b-2 px-3 py-1.5 text-sm ${
        isActive
          ? "border-foreground font-medium"
          : "border-transparent text-neutral-500 hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

export function BadTabs({ children, panels }: { children: ReactNode; panels: ReactNode[] }) {
  const [active, setActive] = useState(0);

  return (
    <div>
      <div role="tablist" className="flex flex-wrap border-b border-neutral-200 dark:border-neutral-800">
        {Children.map(children, (child, index) => {
          if (!isValidElement(child)) return child;
          // Fragment는 props를 받을 수 없으므로 그대로 둔다 (안쪽 트리거는 아무것도 받지 못한다)
          if (child.type === Fragment) return child;
          // 직접 자식에게만 props를 주입한다. 중간에 다른 컴포넌트가 끼면 전달이 끊긴다.
          return cloneElement(child as React.ReactElement<TriggerInjectedProps>, {
            isActive: index === active,
            onSelect: () => setActive(index),
          });
        })}
      </div>
      {/* 패널도 같은 index로 고른다. 트리거와 패널의 순서를 사용자가 직접 맞춰야 한다. */}
      <div role="tabpanel" className="pt-3 text-sm">
        {panels[active]}
      </div>
    </div>
  );
}
