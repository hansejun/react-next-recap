"use client";

import { Heart } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { AccessibilityTreeView, FocusAnnouncer } from "../../_components/accessibility-tree";
import { ToneResult, type Outcome } from "../../_components/tone-result";

// 같은 상품 카드를 div로 만든 버전과 HTML 요소로 만든 버전. 모양은 똑같고 마크업만 다르다.
// 키보드로 "담기"까지 갈 수 있는지, 스크린 리더가 무엇을 받는지를 옆에서 바로 보여 준다.

type Variant = "div" | "semantic";

// 외부 요청을 만들지 않도록 상품 사진은 data URI SVG로 둔다
const PHOTO =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 72"><rect width="120" height="72" rx="6" fill="#e5e5e5"/><rect x="14" y="22" width="92" height="30" rx="4" fill="#262626"/><g fill="#737373">${Array.from({ length: 24 }, (_, i) => `<rect x="${19 + (i % 12) * 7}" y="${27 + Math.floor(i / 12) * 8}" width="5" height="5" rx="1"/>`).join("")}</g><rect x="34" y="44" width="52" height="4" rx="1" fill="#737373"/></svg>`,
  );

const IDLE: Outcome = { tone: "neutral", label: "해 볼 일", text: "“여기서 시작”을 누른 뒤 Tab 키로 카드 안을 이동해, 담기 버튼에서 Enter를 눌러 보세요." };

export function ProductCardDemo({ variant }: { variant: Variant }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const startRef = useRef<HTMLSpanElement>(null);
  const titleId = useId();
  const [cart, setCart] = useState(0);
  const [liked, setLiked] = useState(false);
  const [outcome, setOutcome] = useState<Outcome>(IDLE);
  // 담기 버튼에 키보드 포커스가 한 번이라도 갔는지
  const reachedAdd = useRef(false);

  const add = (by: "mouse" | "keyboard") => {
    setCart((n) => n + 1);
    setOutcome(
      by === "keyboard"
        ? { tone: "good", label: "통과", text: "키보드로 담았습니다. 마우스 없이도 카드의 모든 기능을 쓸 수 있습니다." }
        : { tone: "neutral", label: "마우스", text: "마우스로 담았습니다. 이번에는 “여기서 시작”을 누르고 키보드만으로 해 보세요." },
    );
  };

  const reset = () => {
    setCart(0);
    setLiked(false);
    reachedAdd.current = false;
    setOutcome(IDLE);
  };

  // div 버전: 클릭만 받는다. 키보드 이벤트를 받을 수단이 없다
  const divCard = (
    <div className="flex gap-3 rounded-md border border-neutral-300 bg-white p-3 dark:border-neutral-700 dark:bg-neutral-950">
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- 문제 상황 재현: alt 없는 이미지 */}
      <img src={PHOTO} width={96} height={58} className="shrink-0 rounded" />
      <div className="min-w-0 flex-1">
        <div className="text-base font-semibold">무선 키보드</div>
        <div className="text-sm text-neutral-600 dark:text-neutral-400">39,000원</div>
        <div className="mt-2 flex gap-2">
          <div
            onClick={() => setLiked((v) => !v)}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-neutral-300 dark:border-neutral-700"
          >
            <Heart className={`size-4 ${liked ? "fill-rose-500 text-rose-500" : ""}`} aria-hidden />
          </div>
          <div
            data-action="add-div"
            onClick={() => add("mouse")}
            className="inline-flex h-8 cursor-pointer items-center rounded-md bg-foreground px-3 text-sm font-medium text-background"
          >
            담기
          </div>
        </div>
      </div>
    </div>
  );

  const semanticCard = (
    <article
      aria-labelledby={titleId}
      className="flex gap-3 rounded-md border border-neutral-300 bg-white p-3 dark:border-neutral-700 dark:bg-neutral-950"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- data URI 데모 이미지 */}
      <img src={PHOTO} width={96} height={58} alt="검은색 무선 키보드 정면 사진" className="shrink-0 rounded" />
      <div className="min-w-0 flex-1">
        <h3 id={titleId} className="text-base font-semibold">
          무선 키보드
        </h3>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">39,000원</p>
        <div className="mt-2 flex gap-2">
          <button
            type="button"
            aria-label="찜하기"
            aria-pressed={liked}
            onClick={() => setLiked((v) => !v)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-neutral-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground dark:border-neutral-700"
          >
            <Heart className={`size-4 ${liked ? "fill-rose-500 text-rose-500" : ""}`} aria-hidden />
          </button>
          <button
            type="button"
            data-action="add-semantic"
            // Enter와 Space도 click 이벤트로 들어온다. detail이 0이면 키보드로 누른 것이다
            onClick={(e) => add(e.detail === 0 ? "keyboard" : "mouse")}
            onFocus={() => (reachedAdd.current = true)}
            className="inline-flex h-8 items-center rounded-md bg-foreground px-3 text-sm font-medium text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            담기
          </button>
        </div>
      </div>
    </article>
  );

  // 카드 뒤의 끝 표시에 포커스가 오면, 그 사이 담기 버튼에 멈췄는지 판단한다
  const onEndFocus = () => {
    if (variant === "div" || !reachedAdd.current) {
      setOutcome({
        tone: "bad",
        label: "문제",
        text: "Tab이 카드를 그냥 지나쳤습니다. 찜·담기 버튼에 한 번도 멈추지 않아 키보드로는 담을 수 없습니다.",
      });
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") startRef.current?.querySelector("button")?.focus();
  };

  return (
    <LiveDemo
      title={variant === "div" ? "div와 onClick으로 만든 카드" : "button·h3·alt로 만든 카드"}
      task="Tab 키만으로 카드의 담기 버튼을 눌러 보고, 오른쪽에서 스크린 리더가 받는 정보를 확인하세요."
      action={
        <DemoButton variant="quiet" onClick={reset}>
          초기화
        </DemoButton>
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3" onKeyDown={onKeyDown}>
          <span ref={startRef}>
            <DemoButton variant="primary" data-action={`start-${variant}`}>
              여기서 시작
            </DemoButton>
          </span>
          <div ref={cardRef}>{variant === "div" ? divCard : semanticCard}</div>
          <p className="flex items-center justify-between text-xs text-neutral-500">
            <span>
              장바구니 <span data-stat={`cart-${variant}`}>{cart}</span>개 · 찜 {liked ? "함" : "안 함"}
            </span>
            {/* 포커스가 카드를 벗어났는지 알기 위한 끝 표시 */}
            <button
              type="button"
              onFocus={onEndFocus}
              data-ax-ignore
              className="rounded px-1 underline-offset-4 focus-visible:underline focus-visible:outline-2 focus-visible:outline-foreground"
            >
              카드 끝
            </button>
          </p>
          <FocusAnnouncer target={cardRef} idleText="카드 안의 요소에 포커스가 가면 읽는 문장이 여기에 나옵니다" />
        </div>
        <AccessibilityTreeView target={cardRef} />
      </div>
      <ToneResult outcome={outcome} />
    </LiveDemo>
  );
}
