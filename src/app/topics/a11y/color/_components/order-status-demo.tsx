"use client";

import { Check, Clock, X } from "lucide-react";
import { useState } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { ToneResult, type Outcome } from "../../_components/tone-result";

// 같은 주문 목록을 두 가지로 그린다.
// color-only: 보조 글자는 연한 회색(#a3a3a3, 흰 배경에서 2.5:1), 상태는 색 점으로만 구분한다.
// labeled: 보조 글자는 #525252(7.8:1), 상태는 아이콘 모양과 글자를 함께 쓴다.
// 다크 모드에서도 명암비가 같도록 카드는 흰 배경에 고정 색을 쓴다.

type Variant = "color-only" | "labeled";
type Status = "done" | "failed" | "pending";

const ORDERS: { id: string; item: string; date: string; status: Status }[] = [
  { id: "A-1042", item: "무선 키보드", date: "12월 15일 주문 · 39,000원", status: "done" },
  { id: "A-1043", item: "USB-C 허브", date: "12월 16일 주문 · 27,000원", status: "failed" },
  { id: "A-1044", item: "모니터 받침대", date: "12월 17일 주문 · 18,000원", status: "pending" },
  { id: "A-1045", item: "마우스 패드", date: "12월 18일 주문 · 9,000원", status: "done" },
];

const STATUS: Record<Status, { label: string; dot: string; text: string; Icon: typeof Check }> = {
  done: { label: "배송 완료", dot: "#22c55e", text: "#15803d", Icon: Check },
  failed: { label: "배송 실패", dot: "#ef4444", text: "#b91c1c", Icon: X },
  pending: { label: "배송 중", dot: "#f59e0b", text: "#a16207", Icon: Clock },
};

const IDLE: Outcome = {
  tone: "neutral",
  label: "해 볼 일",
  text: "“적록 색각으로 보기”를 켜고, 배송에 실패한 주문을 하나 눌러 보세요.",
};

export function OrderStatusDemo({ variant }: { variant: Variant }) {
  const [simulate, setSimulate] = useState(false);
  const [outcome, setOutcome] = useState<Outcome>(IDLE);
  const filterId = `deuteranopia-${variant}`;

  const pick = (status: Status) => {
    if (status === "failed") {
      setOutcome(
        simulate && variant === "color-only"
          ? { tone: "neutral", label: "맞음", text: "맞혔지만 점의 색만으로는 확신하기 어렵습니다. 초록 점과 빨간 점이 거의 같은 색으로 보입니다." }
          : { tone: "good", label: "맞음", text: "“배송 실패” 글자와 ✕ 모양으로 색을 구분하지 못해도 바로 찾을 수 있습니다." },
      );
    } else {
      setOutcome({
        tone: "bad",
        label: "틀림",
        text: `고른 주문은 “${STATUS[status].label}”입니다. 색으로만 구분한 표시는 색을 구분하지 못하면 정보가 사라집니다.`,
      });
    }
  };

  return (
    <LiveDemo
      title={variant === "color-only" ? "색 점과 연한 회색 글자로 만든 주문 목록" : "아이콘·글자와 진한 회색으로 만든 주문 목록"}
      task="적록 색각 시뮬레이션을 켠 채로 배송에 실패한 주문을 찾아 누르세요."
      action={
        <DemoButton
          variant="quiet"
          onClick={() => {
            setSimulate(false);
            setOutcome(IDLE);
          }}
        >
          초기화
        </DemoButton>
      }
    >
      {/* 적록 색각(제2색맹)을 흉내 내는 색 행렬. Machado 외(2009)의 심도 1.0 값이다 */}
      <svg width="0" height="0" className="absolute" aria-hidden>
        <filter id={filterId}>
          <feColorMatrix
            type="matrix"
            values="0.367 0.861 -0.228 0 0  0.280 0.673 0.047 0 0  -0.012 0.043 0.969 0 0  0 0 0 1 0"
          />
        </filter>
      </svg>
      <DemoButton variant="primary" aria-pressed={simulate} onClick={() => setSimulate((v) => !v)} data-action={`simulate-${variant}`}>
        {simulate ? "적록 색각으로 보는 중 (끄기)" : "적록 색각으로 보기"}
      </DemoButton>
      <ul
        className="divide-y divide-neutral-200 rounded-md border border-neutral-300 bg-white"
        style={{ filter: simulate ? `url(#${filterId})` : undefined }}
      >
        {ORDERS.map((order) => {
          const status = STATUS[order.status];
          return (
            <li key={order.id}>
              <button
                type="button"
                onClick={() => pick(order.status)}
                className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-neutral-900"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-neutral-900">{order.item}</span>
                  <span className="block text-xs" style={{ color: variant === "color-only" ? "#a3a3a3" : "#525252" }}>
                    {order.date}
                  </span>
                </span>
                {variant === "color-only" ? (
                  // 색 점만 있다. 스크린 리더에도 아무것도 전달되지 않는다
                  <span className="size-3 shrink-0 rounded-full" style={{ background: status.dot }} />
                ) : (
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold" style={{ color: status.text }}>
                    <status.Icon className="size-3.5" aria-hidden strokeWidth={3} />
                    {status.label}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <ToneResult outcome={outcome} />
    </LiveDemo>
  );
}
