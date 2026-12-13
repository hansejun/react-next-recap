"use client";

import { useTransition } from "react";
import { revalidateProduct } from "../_lib/actions";

export function RevalidateButton() {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      data-action="revalidate"
      disabled={isPending}
      onClick={() => startTransition(() => revalidateProduct())}
      className="rounded border border-neutral-300 px-2 py-1 text-xs disabled:opacity-50"
    >
      {isPending ? "다시 만드는 중..." : "지금 재검증 (updateTag)"}
    </button>
  );
}
