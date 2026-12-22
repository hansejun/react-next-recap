"use client";

import { createContext, use, useId, useState, type KeyboardEvent, type ReactNode } from "react";

// 올바른 구현: Context로 상태를 공유하고, 각 부품이 index가 아닌 value로 자신을 식별하는 compound components

interface TabsContextValue {
  value: string;
  setValue: (value: string) => void;
  baseId: string;
}

const TabsContext = createContext<TabsContextValue | null>(null);

/** Provider 밖에서 쓰면 원인을 바로 알 수 있는 에러를 던진다. */
function useTabsContext() {
  const context = use(TabsContext);
  if (!context) throw new Error("Tabs.List, Tabs.Trigger, Tabs.Panel은 <Tabs> 안에서만 쓸 수 있다");
  return context;
}

function TabsRoot({ defaultValue, children }: { defaultValue: string; children: ReactNode }) {
  const [value, setValue] = useState(defaultValue);
  const baseId = useId();
  return <TabsContext value={{ value, setValue, baseId }}>{children}</TabsContext>;
}

export function TabsList({ children }: { children: ReactNode }) {
  // 화살표 키로 이웃 탭으로 이동한다
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]'));
    const current = tabs.indexOf(document.activeElement as HTMLElement);
    const step = event.key === "ArrowRight" ? 1 : -1;
    tabs[(current + step + tabs.length) % tabs.length]?.click();
    tabs[(current + step + tabs.length) % tabs.length]?.focus();
  };

  return (
    <div
      role="tablist"
      onKeyDown={onKeyDown}
      className="flex flex-wrap border-b border-neutral-200 dark:border-neutral-800"
    >
      {children}
    </div>
  );
}

export function TabsTrigger({
  value,
  children,
  ...rest
}: { value: string; children: ReactNode } & { "data-tab"?: string }) {
  const context = useTabsContext();
  const selected = context.value === value;
  return (
    <button
      type="button"
      role="tab"
      id={`${context.baseId}-tab-${value}`}
      aria-selected={selected}
      aria-controls={`${context.baseId}-panel-${value}`}
      tabIndex={selected ? 0 : -1}
      onClick={() => context.setValue(value)}
      {...rest}
      className={`rounded-t border-b-2 px-3 py-1.5 text-sm ${
        selected ? "border-foreground font-medium" : "border-transparent text-neutral-500 hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

export function TabsPanel({ value, children }: { value: string; children: ReactNode }) {
  const context = useTabsContext();
  if (context.value !== value) return null;
  return (
    <div
      role="tabpanel"
      id={`${context.baseId}-panel-${value}`}
      aria-labelledby={`${context.baseId}-tab-${value}`}
      className="pt-3 text-sm"
    >
      {children}
    </div>
  );
}

/** 정적 속성을 타입 안전하게 붙여 주는 헬퍼. 반환 타입이 Root & 하위 컴포넌트라 자동완성이 된다. */
function withSubcomponents<Root extends object, Subs extends Record<string, unknown>>(
  root: Root,
  subcomponents: Subs,
): Root & Subs {
  return Object.assign(root, subcomponents);
}

export const Tabs = withSubcomponents(TabsRoot, {
  List: TabsList,
  Trigger: TabsTrigger,
  Panel: TabsPanel,
});
