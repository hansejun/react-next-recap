import type { ReactNode } from "react";

/** 위젯 겉모양 (상태를 읽지 않는 표시용 컴포넌트) */
export function Widget({ title, value, children }: { title: string; value: string; children?: ReactNode }) {
  return (
    <div className="space-y-2 rounded border border-neutral-200 p-3 dark:border-neutral-800">
      <p className="text-xs text-neutral-500">{title}</p>
      <p className="font-mono text-lg tabular-nums">{value}</p>
      <div className="min-h-6">{children}</div>
    </div>
  );
}

export function WidgetButton({
  action,
  onClick,
  children,
}: {
  action: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      data-action={action}
      onClick={onClick}
      className="rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
    >
      {children}
    </button>
  );
}
