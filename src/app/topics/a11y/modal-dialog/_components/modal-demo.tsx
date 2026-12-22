"use client";

import { useEffect, useId, useRef, useState, type FocusEvent, type ReactNode } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { FocusAnnouncer } from "../../_components/accessibility-tree";
import { ToneResult, type Outcome } from "../../_components/tone-result";

// 같은 "배송지 변경" 모달을 두 가지로 만든다.
// div: 조건부 렌더한 div를 화면 위에 띄웠다. 포커스는 아무도 옮기지 않는다.
// dialog: <dialog>를 showModal()로 연다. 포커스 이동·뒤 콘텐츠 비활성·Esc·포커스 복귀를 브라우저가 맡는다.

type Variant = "div" | "dialog";

const IDLE: Outcome = {
  tone: "neutral",
  label: "해 볼 일",
  text: "“배송지 변경”을 키보드(Enter)로 열고, Tab을 몇 번 누른 뒤 Esc로 닫아 보세요. 포커스가 간 곳이 아래에 쌓입니다.",
};

// 포커스 기록 한 칸: 어디에 있었는지와, 모달 안이었는지
interface Visit {
  label: string;
  inModal: boolean;
}

function describe(el: Element | null): Visit {
  if (!el || el === document.body) return { label: "body (페이지 맨 처음)", inModal: false };
  const label = el.getAttribute("data-label") ?? el.textContent?.trim() ?? el.tagName.toLowerCase();
  return { label, inModal: !!el.closest("[data-modal]") };
}

export function ModalDemo({ variant }: { variant: Variant }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [outcome, setOutcome] = useState<Outcome>(IDLE);
  const titleId = useId();
  // 이벤트 핸들러가 최신 열림 상태를 읽도록 ref에도 둔다
  const openRef = useRef(false);

  const log = (visit: Visit) => setVisits((prev) => [...prev, visit].slice(-7));

  // 포커스가 움직일 때마다 기록한다. 모달 밖으로 빠지면 바로 알린다
  const onFocusIn = (e: FocusEvent) => {
    const visit = describe(e.target);
    log(visit);
    if (openRef.current && !visit.inModal) {
      setOutcome({
        tone: "bad",
        label: "문제",
        text: `모달이 열린 채로 포커스가 뒤 화면의 “${visit.label}”(으)로 빠졌습니다. 보이지 않는 곳을 조작하고 있습니다.`,
      });
    }
  };

  // 열고 닫은 직후 포커스가 어디 있는지 한 프레임 뒤에 확인한다
  const checkAfter = (moment: "open" | "close") => {
    requestAnimationFrame(() => {
      const visit = describe(document.activeElement);
      if (moment === "open") {
        setOutcome(
          visit.inModal
            ? { tone: "good", label: "통과", text: `포커스가 모달 안의 “${visit.label}”(으)로 옮겨졌습니다. Tab을 눌러 밖으로 빠지는지 보세요.` }
            : { tone: "bad", label: "문제", text: "모달이 열렸지만 포커스는 뒤의 여는 버튼에 남아 있습니다. 키보드와 스크린 리더 사용자는 모달이 열린 것을 모릅니다." },
        );
      } else {
        // 포커스가 사라지면 focusin이 생기지 않으므로 여기서 기록한다
        if (visit.label.startsWith("body")) log(visit);
        setOutcome(
          visit.label.startsWith("body")
            ? { tone: "bad", label: "문제", text: "닫자 포커스가 body로 사라졌습니다. 다음 Tab은 페이지 맨 처음부터 다시 시작합니다." }
            : { tone: "good", label: "통과", text: `닫자 포커스가 “${visit.label}”(으)로 돌아왔습니다. 하던 자리에서 이어서 조작할 수 있습니다.` },
        );
      }
    });
  };

  const show = () => {
    openRef.current = true;
    setOpen(true);
    if (variant === "dialog") dialogRef.current?.showModal();
    checkAfter("open");
  };

  const hide = () => {
    openRef.current = false;
    setOpen(false);
    if (variant === "dialog") dialogRef.current?.close();
    checkAfter("close");
  };

  // div 모달: Esc를 처리하지 않았으므로, 눌렀을 때 아무 일도 일어나지 않는다는 것만 알린다
  useEffect(() => {
    if (variant !== "div" || !open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape")
        setOutcome({ tone: "bad", label: "문제", text: "Esc를 눌러도 모달이 닫히지 않습니다. 닫기 버튼을 찾아 Tab으로 이동해야 합니다." });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [variant, open]);

  const reset = () => {
    if (openRef.current) hide();
    setVisits([]);
    setOutcome(IDLE);
  };

  const body: ReactNode = (
    <>
      <h3 id={titleId} className="text-base font-semibold">
        배송지 변경
      </h3>
      <label className="block text-sm">
        <span className="text-neutral-600 dark:text-neutral-400">주소</span>
        <input
          data-label="주소 입력 필드"
          defaultValue="서울시 중구 세종대로 110"
          className="mt-1 block w-full rounded-md border border-neutral-300 bg-transparent px-2 py-1.5 focus-visible:outline-2 focus-visible:outline-foreground dark:border-neutral-700"
        />
      </label>
      <div className="flex justify-end gap-2">
        <DemoButton data-label="취소" onClick={hide}>
          취소
        </DemoButton>
        <DemoButton variant="primary" data-label="저장" onClick={hide}>
          저장
        </DemoButton>
      </div>
    </>
  );

  return (
    <LiveDemo
      title={variant === "div" ? "div로 띄운 모달" : "<dialog>와 showModal()로 띄운 모달"}
      task="키보드만으로 모달을 열고 닫으며, 포커스가 모달 안에 머무는지 확인하세요."
      action={
        <DemoButton variant="quiet" onClick={reset}>
          초기화
        </DemoButton>
      }
    >
      <div ref={rootRef} onFocus={onFocusIn} className="relative space-y-3 rounded-md border border-neutral-300 p-3 dark:border-neutral-700">
        <p className="text-sm text-neutral-600 dark:text-neutral-400">주문서 · 배송지: 서울시 중구 세종대로 110</p>
        <div className="flex flex-wrap gap-2">
          <DemoButton variant="primary" data-label="배송지 변경(여는 버튼)" data-action={`open-${variant}`} onClick={show}>
            배송지 변경
          </DemoButton>
          <DemoButton data-label="쿠폰 적용(뒤 화면)">쿠폰 적용</DemoButton>
          <DemoButton data-label="결제하기(뒤 화면)">결제하기</DemoButton>
        </div>

        {variant === "div" && open && (
          // 화면은 덮지만 포커스·Tab 순서·스크린 리더에는 아무 영향이 없다
          <div className="absolute inset-0 flex items-center justify-center rounded-md bg-black/40">
            <div data-modal className="w-72 space-y-3 rounded-lg bg-background p-4 shadow-lg">
              {body}
            </div>
          </div>
        )}

        {variant === "dialog" && (
          <dialog
            ref={dialogRef}
            data-modal
            aria-labelledby={titleId}
            // Esc로 닫혀도 close 이벤트가 오므로 상태를 여기서 맞춘다
            onClose={() => {
              if (openRef.current) {
                openRef.current = false;
                setOpen(false);
                checkAfter("close");
              }
            }}
            className="m-auto w-72 space-y-3 rounded-lg bg-background p-4 text-foreground shadow-lg backdrop:bg-black/40"
          >
            {body}
          </dialog>
        )}
      </div>

      <ol className="flex min-h-7 flex-wrap items-center gap-1 font-mono text-xs" aria-label="포커스가 간 순서">
        <li className="mr-1 text-neutral-500">포커스 순서:</li>
        {visits.map((visit, index) => (
          <li
            key={index}
            className={`rounded px-1.5 py-0.5 ${visit.inModal ? "bg-emerald-100 dark:bg-emerald-900/60" : "bg-neutral-100 dark:bg-neutral-800"}`}
          >
            {visit.label}
            <span className="text-neutral-500">{visit.inModal ? " · 모달 안" : ""}</span>
          </li>
        ))}
      </ol>
      <FocusAnnouncer target={rootRef} idleText="데모 안의 요소에 포커스가 가면 읽는 문장이 여기에 나옵니다" />
      <ToneResult outcome={outcome} />
    </LiveDemo>
  );
}
