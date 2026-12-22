"use client";

import { useEffect, useId, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { DEMO_TONE, DemoButton, LiveDemo, type DemoTone } from "@/components/live-demo";
import { ToneResult, type Outcome } from "../../_components/tone-result";
import "./dialog-motion.css";

// 12.3의 "배송지 변경" 모달을 showModal()로 연 상태에서 시작한다.
// plain: showModal()만 부른다. 배경 클릭, 스크롤 잠금, 알림의 쌓이는 순서, 닫힘 애니메이션은 비어 있다.
// patched: 위 네 가지를 직접 채운다.

type Variant = "plain" | "patched";
type CheckKey = "backdrop" | "scroll" | "toast";
type CheckState = "unknown" | "bad" | "good";

const CHECKS: { key: CheckKey; label: string }[] = [
  { key: "backdrop", label: "배경을 눌러 닫기" },
  { key: "scroll", label: "뒤 페이지 스크롤 잠금" },
  { key: "toast", label: "알림이 모달 위에 보이기" },
];

const STATE_LOOK: Record<CheckState, { tone: DemoTone; text: string }> = {
  unknown: { tone: "neutral", text: "아직" },
  bad: { tone: "bad", text: "문제" },
  good: { tone: "good", text: "통과" },
};

const IDLE: Outcome = {
  tone: "neutral",
  label: "해 볼 일",
  text: "“배송지 변경”을 열고 주소 검색 누르기, 휠 굴리기, 어두운 배경 누르기를 차례로 해 보세요. 닫힐 때 모양도 지켜보세요.",
};

const INITIAL_CHECKS: Record<CheckKey, CheckState> = { backdrop: "unknown", scroll: "unknown", toast: "unknown" };

// 클릭한 지점이 dialog 상자 바깥(= ::backdrop)인지. 배경 클릭도 target은 dialog 자신이라 좌표로 가른다
function isOnBackdrop(dialog: HTMLDialogElement, e: { target: EventTarget; clientX: number; clientY: number }) {
  if (e.target !== dialog) return false;
  const rect = dialog.getBoundingClientRect();
  return e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom;
}

export function DialogGapsDemo({ variant }: { variant: Variant }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const toastRef = useRef<HTMLDivElement>(null);
  // 누르기 시작한 곳도 배경이었는지. 입력 필드에서 끌다가 배경에서 놓은 경우를 닫기로 치지 않는다
  const pressedOnBackdrop = useRef(false);
  const [open, setOpen] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [checks, setChecks] = useState(INITIAL_CHECKS);
  const [outcome, setOutcome] = useState<Outcome>(IDLE);
  const titleId = useId();

  const mark = (key: CheckKey, state: CheckState, next: Outcome) => {
    setChecks((prev) => ({ ...prev, [key]: state }));
    setOutcome(next);
  };

  const show = () => {
    dialogRef.current?.showModal();
    // 보완: 열려 있는 동안 뒤 페이지가 스크롤되지 않게 한다
    if (variant === "patched") document.documentElement.style.overflow = "hidden";
    setOpen(true);
    setOutcome({ tone: "neutral", label: "열림", text: "열렸습니다. 주소 검색을 누르고, 휠을 굴리고, 어두운 배경을 눌러 보세요." });
  };

  const hide = () => dialogRef.current?.close();

  // Esc, 버튼, 배경 클릭 어느 쪽으로 닫혀도 close 이벤트가 온다
  const onClose = () => {
    if (variant === "patched") document.documentElement.style.overflow = "";
    setOpen(false);
    setToastVisible(false);
  };

  const onPointerDown = (e: PointerEvent<HTMLDialogElement>) => {
    pressedOnBackdrop.current = isOnBackdrop(e.currentTarget, e);
  };

  const onClick = (e: MouseEvent<HTMLDialogElement>) => {
    if (!pressedOnBackdrop.current || !isOnBackdrop(e.currentTarget, e)) return;
    if (variant === "patched") {
      hide();
      mark("backdrop", "good", { tone: "good", label: "통과", text: "배경을 누르자 닫히고, 포커스는 “배송지 변경” 버튼으로 돌아왔습니다." });
    } else {
      mark("backdrop", "bad", { tone: "bad", label: "문제", text: "어두운 배경을 눌렀지만 닫히지 않습니다. showModal()은 배경 클릭을 닫기로 처리하지 않습니다." });
    }
  };

  // 주소 검색 결과를 알림으로 띄운다
  const search = () => {
    if (variant === "patched") toastRef.current?.showPopover();
    setToastVisible(true);
    // 그려진 다음 알림의 가운데에 실제로 무엇이 보이는지 확인한다
    requestAnimationFrame(() => {
      const toast = toastRef.current;
      if (!toast) return;
      const rect = toast.getBoundingClientRect();
      const top = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
      if (top && toast.contains(top)) {
        mark("toast", "good", { tone: "good", label: "통과", text: "알림이 모달과 배경 위에 또렷하게 보입니다. popover로 최상위 레이어에 올렸습니다." });
      } else {
        mark("toast", "bad", { tone: "bad", label: "문제", text: "알림이 어두운 배경 아래에 깔렸습니다. z-index: 9999도 최상위 레이어 위로 올라가지 못합니다." });
      }
    });
  };

  // 알림은 3초 뒤 사라진다
  useEffect(() => {
    if (!toastVisible) return;
    const timer = setTimeout(() => {
      if (variant === "patched" && toastRef.current?.matches(":popover-open")) toastRef.current.hidePopover();
      setToastVisible(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, [toastVisible, variant]);

  // 열려 있는 동안 휠을 굴리면 뒤 페이지가 움직이는지 본다
  useEffect(() => {
    if (!open) return;
    const onScroll = () =>
      mark("scroll", "bad", { tone: "bad", label: "문제", text: "모달이 열린 채로 뒤 페이지가 스크롤됐습니다. 닫으면 보던 위치가 바뀌어 있습니다." });
    const onWheel = () => {
      if (variant === "patched")
        mark("scroll", "good", { tone: "good", label: "통과", text: "휠을 굴려도 뒤 페이지는 움직이지 않습니다. 열려 있는 동안 html의 스크롤을 막았습니다." });
    };
    window.addEventListener("scroll", onScroll);
    window.addEventListener("wheel", onWheel);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
    };
  }, [open, variant]);

  // 열린 채로 페이지를 떠나도 스크롤 잠금이 남지 않게 한다
  useEffect(() => () => void (document.documentElement.style.overflow = ""), []);

  const reset = () => {
    if (dialogRef.current?.open) hide();
    setChecks(INITIAL_CHECKS);
    setOutcome(IDLE);
  };

  const toastLook = "rounded-md bg-foreground px-4 py-2 text-sm text-background shadow-lg";

  return (
    <LiveDemo
      title={variant === "plain" ? "showModal()만 부른 dialog" : "빠진 부분을 구현한 dialog"}
      task="모달을 연 채로 주소 검색, 휠 굴리기, 배경 누르기를 해 보고, 닫힐 때 모양을 보세요."
      action={
        <DemoButton variant="quiet" onClick={reset}>
          초기화
        </DemoButton>
      }
    >
      <div className="space-y-3 rounded-md border border-neutral-300 p-3 dark:border-neutral-700">
        <p className="text-sm text-neutral-600 dark:text-neutral-400">주문서 · 배송지: 서울시 중구 세종대로 110</p>
        <DemoButton variant="primary" data-action={`open-${variant}`} onClick={show}>
          배송지 변경
        </DemoButton>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={onClose}
        onPointerDown={onPointerDown}
        onClick={onClick}
        className={`m-auto w-72 space-y-3 rounded-lg bg-background p-4 text-foreground shadow-lg ${variant === "plain" ? "backdrop:bg-black/40" : "smooth-dialog"}`}
      >
        <h3 id={titleId} className="text-base font-semibold">
          배송지 변경
        </h3>
        <label className="block text-sm">
          <span className="text-neutral-600 dark:text-neutral-400">주소</span>
          <input
            defaultValue="서울시 중구 세종대로 110"
            className="mt-1 block w-full rounded-md border border-neutral-300 bg-transparent px-2 py-1.5 focus-visible:outline-2 focus-visible:outline-foreground dark:border-neutral-700"
          />
        </label>
        <div className="flex justify-between gap-2">
          <DemoButton data-action={`search-${variant}`} onClick={search}>
            주소 검색
          </DemoButton>
          <div className="flex gap-2">
            <DemoButton onClick={hide}>취소</DemoButton>
            <DemoButton variant="primary" onClick={hide}>
              저장
            </DemoButton>
          </div>
        </div>

        {variant === "patched" && (
          // 보완: popover로 띄워 최상위 레이어에 올린다. dialog 안에 두어 inert에서도 빠진다
          <div ref={toastRef} popover="manual" role="status" className={`fixed inset-auto bottom-6 left-1/2 m-0 -translate-x-1/2 ${toastLook}`}>
            검색 결과 3건을 찾았습니다
          </div>
        )}
      </dialog>

      {variant === "plain" && toastVisible && (
        // 문서 맨 위에 그리려고 z-index를 크게 줬지만, 모달은 그보다 위인 최상위 레이어에 있다
        <div ref={toastRef} role="status" className={`fixed bottom-6 left-1/2 z-[9999] -translate-x-1/2 ${toastLook}`}>
          검색 결과 3건을 찾았습니다
        </div>
      )}

      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm" aria-label="확인할 것">
        {CHECKS.map((check) => {
          const look = STATE_LOOK[checks[check.key]];
          return (
            <li key={check.key} className="flex items-center gap-1.5">
              <span className={`inline-block w-9 rounded px-1.5 py-0.5 text-center text-xs font-semibold ${DEMO_TONE[look.tone].pill}`}>
                {look.text}
              </span>
              {check.label}
            </li>
          );
        })}
      </ul>
      <ToneResult outcome={outcome} />
    </LiveDemo>
  );
}
