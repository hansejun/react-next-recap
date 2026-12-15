"use client";

import type { ComponentPropsWithoutRef } from "react";
import { Slot } from "./slot";

const BASE =
  "inline-block rounded border border-neutral-300 px-3 py-1 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900";

/** asChild가 켜지면 button 대신 자식 요소가 버튼의 모양과 동작을 이어받는다 */
export function Button({
  asChild = false,
  className,
  ...props
}: ComponentPropsWithoutRef<"button"> & { asChild?: boolean }) {
  const classes = [BASE, className].filter(Boolean).join(" ");
  if (asChild) return <Slot data-btn="" className={classes} {...props} />;
  return <button type="button" data-btn="" className={classes} {...props} />;
}
