import type { ReactNode } from "react";
import { DemoButton } from "@/components/live-demo";
import { RenderBadge, WidgetCard, type Variant, type WidgetId } from "./render-stats";

/**
 * 위젯 겉모양. 이름·값·버튼을 그리고, 아래에 렌더 횟수와 상태를 붙인다.
 * 횟수와 상태는 자식 컴포넌트(WidgetCard, RenderBadge)가 따로 읽으므로 표시가 바뀌어도 위젯은 다시 렌더되지 않는다.
 */
export function Widget({
  variant,
  widget,
  title,
  value,
  children,
}: {
  variant: Variant;
  widget: WidgetId;
  title: string;
  value: string;
  children?: ReactNode;
}) {
  return (
    <WidgetCard variant={variant} widget={widget}>
      <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">{title}</p>
      <p className="mt-1 font-mono text-2xl font-semibold tabular-nums">{value}</p>
      <div className="mt-3 flex min-h-9 flex-wrap gap-2">{children}</div>
      <RenderBadge variant={variant} widget={widget} />
    </WidgetCard>
  );
}

export function WidgetButton({
  action,
  primary,
  onClick,
  children,
}: {
  action: string;
  /** 처음 눌러 볼 버튼 하나에만 쓴다 */
  primary?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <DemoButton variant={primary ? "primary" : "outline"} data-action={action} onClick={onClick}>
      {children}
    </DemoButton>
  );
}
