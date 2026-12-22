"use client";

import { useId, useRef, useState } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { ToneResult, type Outcome } from "../../_components/tone-result";

// 저장된 배송지를 지우기 전에 확인 창을 띄운다.
// dialog는 닫힐 때 여는 버튼으로 포커스를 돌려주지만, 삭제하면 그 버튼이 목록과 함께 사라진다.
// plain: 브라우저에 맡긴다. patched: 닫힌 뒤 다음 항목의 삭제 버튼(없으면 목록 제목)으로 포커스를 옮긴다.

type Variant = "plain" | "patched";

const ADDRESSES = [
  { id: "home", name: "집" },
  { id: "office", name: "회사" },
  { id: "parents", name: "부모님 댁" },
];

const IDLE: Outcome = {
  tone: "neutral",
  label: "해 볼 일",
  text: "Tab으로 “집 삭제”에 가서 Enter로 열고, 확인 창의 “삭제”를 눌러 보세요. 닫힌 뒤 포커스가 어디 있는지 알려 줍니다.",
};

export function DeleteConfirmDemo({ variant }: { variant: Variant }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [items, setItems] = useState(ADDRESSES);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<Outcome>(IDLE);
  // 삭제한 뒤 포커스를 보낼 곳. 지우기 전에 정해 둔다
  const nextFocusId = useRef<string | null>(null);
  const titleId = useId();

  const pending = items.find((item) => item.id === pendingId);

  const ask = (id: string) => {
    setPendingId(id);
    dialogRef.current?.showModal();
  };

  const confirmDelete = () => {
    const index = items.findIndex((item) => item.id === pendingId);
    // 다음 항목, 없으면 이전 항목, 그것도 없으면 목록 제목
    const neighbor = items[index + 1] ?? items[index - 1];
    nextFocusId.current = neighbor ? neighbor.id : "heading";
    setItems((prev) => prev.filter((item) => item.id !== pendingId));
    dialogRef.current?.close();
  };

  // close 이벤트는 close() 다음 작업으로 오므로, 그때는 삭제한 항목이 이미 DOM에서 빠져 있다
  const onClose = () => {
    const target = nextFocusId.current;
    nextFocusId.current = null;
    setPendingId(null);
    if (variant === "patched" && target) {
      const next =
        target === "heading"
          ? headingRef.current
          : listRef.current?.querySelector<HTMLElement>(`[data-id="${target}"]`);
      next?.focus();
    }
    report(target !== null);
  };

  // 한 프레임 뒤 포커스가 어디 있는지 알린다
  const report = (deleted: boolean) => {
    requestAnimationFrame(() => {
      const active = document.activeElement;
      if (!active || active === document.body) {
        setOutcome({ tone: "bad", label: "문제", text: "포커스가 body로 사라졌습니다. 돌려받을 “삭제” 버튼이 목록에서 지워졌기 때문입니다. 다음 Tab은 페이지 맨 처음부터 시작합니다." });
        return;
      }
      const label = active.getAttribute("aria-label") ?? active.textContent?.trim() ?? "";
      setOutcome(
        deleted
          ? { tone: "good", label: "통과", text: `삭제한 뒤 포커스가 “${label}”(으)로 옮겨졌습니다. 목록의 같은 자리에서 이어서 조작할 수 있습니다.` }
          : { tone: "neutral", label: "취소", text: `취소하면 여는 버튼 “${label}”이(가) 남아 있어 브라우저가 포커스를 돌려줍니다. 이번에는 “삭제”를 눌러 보세요.` },
      );
    });
  };

  const reset = () => {
    if (dialogRef.current?.open) dialogRef.current.close();
    setItems(ADDRESSES);
    setOutcome(IDLE);
  };

  return (
    <LiveDemo
      title={variant === "plain" ? "포커스 복귀를 브라우저에 맡긴 확인 창" : "닫힌 뒤 포커스를 직접 옮기는 확인 창"}
      task="키보드로 배송지 하나를 삭제하고, 확인 창이 닫힌 뒤 포커스가 어디 있는지 보세요."
      action={
        <DemoButton variant="quiet" onClick={reset}>
          초기화
        </DemoButton>
      }
    >
      <div ref={listRef} className="space-y-2 rounded-md border border-neutral-300 p-3 dark:border-neutral-700">
        {/* 항목이 모두 지워졌을 때 포커스를 받을 수 있게 tabIndex={-1}을 준다 */}
        <h4 ref={headingRef} tabIndex={-1} className="text-sm font-semibold focus-visible:outline-2 focus-visible:outline-foreground">
          저장된 배송지 {items.length}곳
        </h4>
        <ul className="divide-y divide-neutral-200 text-sm dark:divide-neutral-800">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between py-1.5">
              {item.name}
              <DemoButton data-id={item.id} data-action={`delete-${variant}`} aria-label={`${item.name} 삭제`} onClick={() => ask(item.id)}>
                삭제
              </DemoButton>
            </li>
          ))}
          {items.length === 0 && <li className="py-1.5 text-neutral-500">저장된 배송지가 없습니다</li>}
        </ul>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={onClose}
        className="m-auto w-72 space-y-3 rounded-lg bg-background p-4 text-foreground shadow-lg backdrop:bg-black/40"
      >
        <h3 id={titleId} className="text-base font-semibold">
          “{pending?.name}”을(를) 삭제할까요?
        </h3>
        <div className="flex justify-end gap-2">
          <DemoButton onClick={() => dialogRef.current?.close()}>취소</DemoButton>
          <DemoButton variant="primary" data-action={`confirm-${variant}`} onClick={confirmDelete}>
            삭제
          </DemoButton>
        </div>
      </dialog>

      <ToneResult outcome={outcome} />
    </LiveDemo>
  );
}
