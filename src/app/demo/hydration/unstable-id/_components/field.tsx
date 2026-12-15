"use client";

import { useEffect, useRef } from "react";

/**
 * 라벨·입력·도움말을 id로 연결하는 입력 필드. id를 어떻게 만들지는 바깥(BadField / GoodField)이 정한다.
 * 하이드레이션이 끝난 뒤 effect에서 "React가 가진 id"로 DOM의 자기 요소를 찾을 수 있는지 확인해 data-audit-* 로 남긴다.
 */
export function Field({ id, label, hint }: { id: string; label: string; hint: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLLabelElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);
  const noteRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const input = inputRef.current;
    if (!wrap || !input) return;
    // 브라우저 코드가 id로 요소를 찾는 상황(포커스 이동, 스크롤, aria 참조 확인 등)을 흉내 낸다
    const found = document.getElementById(id) === input;
    const hintFound = document.getElementById(`${id}-hint`) === hintRef.current;
    // 라벨 클릭이 입력으로 이어지는지는 DOM이 결정한다
    const labelLinked = labelRef.current?.control === input;
    wrap.setAttribute("data-audit-input", found ? "ok" : "fail");
    wrap.setAttribute("data-audit-hint", hintFound ? "ok" : "fail");
    wrap.setAttribute("data-audit-label", labelLinked ? "ok" : "fail");
    if (noteRef.current) noteRef.current.textContent = `DOM id=${input.id} · React id=${id}`;
  }, [id]);

  return (
    <div ref={wrapRef} data-audit-field className="space-y-1">
      <label ref={labelRef} htmlFor={id} className="block text-xs font-medium text-neutral-700">
        {label}
      </label>
      <input
        ref={inputRef}
        id={id}
        aria-describedby={`${id}-hint`}
        className="w-full rounded border border-neutral-300 px-2 py-1 text-sm"
      />
      <p ref={hintRef} id={`${id}-hint`} className="text-[11px] text-neutral-500">
        {hint}
      </p>
      <span ref={noteRef} className="block font-mono text-[10px] text-neutral-400" />
    </div>
  );
}
