"use client";

import { useState } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { ToneResult, type Outcome } from "../../_components/tone-result";
import { contrastRatio, THRESHOLDS } from "./contrast";

// 글자색과 배경색을 고르면 명암비와 WCAG 기준 통과 여부를 바로 보여 준다

const PRESETS = [
  { label: "#a3a3a3 (문제의 회색)", fg: "#a3a3a3", bg: "#ffffff" },
  { label: "#737373", fg: "#737373", bg: "#ffffff" },
  { label: "#525252 (고친 회색)", fg: "#525252", bg: "#ffffff" },
  { label: "흰 글자 + 주황 버튼", fg: "#ffffff", bg: "#f59e0b" },
];

function judge(ratio: number): Outcome {
  if (ratio >= 7) return { tone: "good", label: "AAA", text: "모든 글자 크기에서 가장 높은 기준(7:1)까지 통과합니다." };
  if (ratio >= 4.5) return { tone: "good", label: "AA", text: "본문 글자에 필요한 4.5:1을 넘습니다. 대부분의 서비스가 목표로 삼는 기준입니다." };
  if (ratio >= 3)
    return {
      tone: "neutral",
      label: "큰 글자만",
      text: "24px 이상(굵게 약 18.7px 이상)의 큰 글자와 아이콘·테두리에만 쓸 수 있습니다. 본문 글자로는 부족합니다.",
    };
  return { tone: "bad", label: "미달", text: "어떤 기준도 통과하지 못합니다. 밝은 곳이나 저시력 사용자에게는 글자가 배경에 묻힙니다." };
}

export function ContrastChecker() {
  const [fg, setFg] = useState("#a3a3a3");
  const [bg, setBg] = useState("#ffffff");
  const ratio = contrastRatio(fg, bg);

  return (
    <LiveDemo
      title="명암비 계산기"
      task="프리셋을 누르거나 글자색·배경색을 바꿔, 본문 기준 4.5:1을 넘는 회색을 찾아보세요."
      action={
        <DemoButton
          variant="quiet"
          onClick={() => {
            setFg("#a3a3a3");
            setBg("#ffffff");
          }}
        >
          초기화
        </DemoButton>
      }
    >
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((preset, index) => (
          <DemoButton
            key={preset.label}
            variant={index === 2 ? "primary" : "outline"}
            aria-pressed={fg === preset.fg && bg === preset.bg}
            onClick={() => {
              setFg(preset.fg);
              setBg(preset.bg);
            }}
          >
            {preset.label}
          </DemoButton>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-[1fr_14rem]">
        {/* 미리보기는 고른 색 그대로 그린다 */}
        <div className="space-y-1 rounded-md border border-neutral-300 p-4 dark:border-neutral-700" style={{ color: fg, background: bg }}>
          <p className="text-sm">12월 15일 주문 · 39,000원 (14px 본문)</p>
          <p className="text-2xl">큰 글자 24px</p>
        </div>
        <div className="space-y-2 text-sm">
          <label className="flex items-center justify-between gap-2">
            글자색
            <span className="flex items-center gap-2 font-mono text-xs">
              {fg}
              <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="h-8 w-10 cursor-pointer" />
            </span>
          </label>
          <label className="flex items-center justify-between gap-2">
            배경색
            <span className="flex items-center gap-2 font-mono text-xs">
              {bg}
              <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="h-8 w-10 cursor-pointer" />
            </span>
          </label>
          <p className="flex items-baseline justify-between border-t border-neutral-200 pt-2 dark:border-neutral-800">
            명암비
            <span className="font-mono text-xl font-semibold tabular-nums" data-stat="contrast-ratio">
              {ratio.toFixed(2)}:1
            </span>
          </p>
        </div>
      </div>
      <ul className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
        {THRESHOLDS.map((threshold) => {
          const pass = ratio >= threshold.min;
          return (
            <li
              key={threshold.id}
              className={`rounded border px-2 py-1.5 ${pass ? "border-emerald-600 dark:border-emerald-500" : "border-dashed border-neutral-400 text-neutral-500"}`}
            >
              <span className="block font-medium text-foreground">{threshold.label}</span>
              {threshold.min}:1 이상 · {pass ? "통과" : "미달"}
            </li>
          );
        })}
      </ul>
      <ToneResult outcome={judge(ratio)} />
    </LiveDemo>
  );
}
