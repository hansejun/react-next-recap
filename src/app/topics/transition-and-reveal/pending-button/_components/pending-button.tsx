"use client";

import { useTransition, type ComponentProps } from "react";
import { DemoButton } from "@/components/live-demo";

type Props = Omit<ComponentProps<typeof DemoButton>, "onClick"> & {
  /** transition 안에서 실행할 일 */
  action: () => void | Promise<void>;
};

/** 누르면 action을 transition으로 실행하고, 끝날 때까지 자신이 준비 중임을 보여 주는 버튼 */
export function PendingButton({ action, children, ...props }: Props) {
  const [isPending, startTransition] = useTransition();
  return (
    <DemoButton {...props} aria-busy={isPending} onClick={() => startTransition(action)}>
      {children}
      {/* 표시가 나타나도 버튼 폭이 변하지 않게 자리를 미리 잡는다 */}
      <span
        aria-hidden
        className={`ml-2 size-3 rounded-full border-2 border-current border-t-transparent ${
          isPending ? "motion-safe:animate-spin" : "invisible"
        }`}
      />
      {isPending && <span className="sr-only">불러오는 중</span>}
    </DemoButton>
  );
}
