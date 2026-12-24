"use client";

import { useRef, useState } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";

const DATES = ["8월 14일", "8월 15일", "8월 16일"];

function DatePicker({ name, returnFocus }: { name: string; returnFocus: boolean }) {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState<string | null>(null);
  const [focused, setFocused] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);

  function select(next: string) {
    setDate(next);
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
    // 목록이 사라진 뒤 포커스가 어디에 있는지 읽어 화면에 보여 준다
    requestAnimationFrame(() => {
      setFocused(document.activeElement === triggerRef.current ? "날짜 고르기 버튼" : "없음 (문서 전체)");
    });
  }

  const lost = date !== null && !open && focused.startsWith("없음");
  return (
    <LiveDemo
      title={returnFocus ? "버튼으로 포커스를 되돌린 경우" : "목록만 닫은 경우"}
      task="'날짜 고르기'를 누르고 날짜 하나를 고르세요. 고른 뒤 포커스의 위치를 보세요."
    >
      <div className="min-h-24 space-y-2">
        <DemoButton
          ref={triggerRef}
          variant="primary"
          data-action={`${name}-open`}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {date ? `날짜: ${date}` : "날짜 고르기"}
        </DemoButton>
        {open && (
          <div className="flex flex-wrap gap-2">
            {DATES.map((each) => (
              <DemoButton key={each} data-action={`${name}-${each}`} onClick={() => select(each)}>
                {each}
              </DemoButton>
            ))}
          </div>
        )}
      </div>
      <p className={`rounded-md border p-3 text-sm ${DEMO_TONE[date === null || open ? "neutral" : lost ? "bad" : "good"].card}`}>
        고른 뒤 포커스: <strong data-stat={`${name}-focus`}>{date === null || open ? "아직 고르지 않음" : focused}</strong>
      </p>
      <DemoResult className="min-h-20 sm:min-h-[3.25rem]">
        <span>
          {date === null || open
            ? "날짜를 고르면 결과가 여기에 나옵니다."
            : lost
              ? "포커스가 있던 버튼이 사라졌습니다. 키보드 사용자는 있던 자리를 잃습니다."
              : "Tab을 누르면 날짜 버튼 다음 요소로 이어집니다."}
        </span>
      </DemoResult>
    </LiveDemo>
  );
}

export function LostFocusDemo() {
  return <DatePicker name="lost" returnFocus={false} />;
}

export function ReturnFocusDemo() {
  return <DatePicker name="return" returnFocus />;
}

export function InputDemo() {
  const [controlled, setControlled] = useState("");
  const [submitted, setSubmitted] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const field = "mt-1 block w-full rounded-md border border-neutral-400 bg-background px-3 py-2 dark:border-neutral-600";

  return (
    <LiveDemo title="제어 입력과 비제어 입력" task="두 칸에 이름을 입력하고, 아래 글자가 언제 바뀌는지 보세요.">
      <div className="grid gap-4 text-sm sm:grid-cols-2">
        <div className="space-y-2">
          <label className="block">
            제어 입력
            <input
              className={field}
              value={controlled}
              data-action="controlled"
              onChange={(event) => setControlled(event.target.value)}
            />
          </label>
          <p>
            state: <strong data-stat="controlled-value">{controlled || "비어 있음"}</strong>
          </p>
        </div>
        <div className="space-y-2">
          <label className="block">
            비제어 입력
            <input className={field} ref={inputRef} data-action="uncontrolled" defaultValue="" />
          </label>
          <div className="flex items-center gap-3">
            <DemoButton data-action="read" onClick={() => setSubmitted(inputRef.current?.value ?? "")}>
              값 읽기
            </DemoButton>
            <p>
              읽은 값: <strong data-stat="uncontrolled-value">{submitted === null ? "아직 읽지 않음" : submitted || "비어 있음"}</strong>
            </p>
          </div>
        </div>
      </div>
    </LiveDemo>
  );
}
