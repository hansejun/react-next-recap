"use client";

import { useEffect, useRef } from "react";

const ROWS = [
  { stat: "inputLookup", name: "id로 못 찾은 입력" },
  { stat: "ariaLookup", name: "id로 못 찾은 aria 대상" },
  { stat: "gradientLookup", name: "id로 못 찾은 그라데이션" },
  { stat: "labelLink", name: "라벨 연결이 끊긴 입력" },
] as const;

/** 같은 경계 안 필드·아이콘의 effect가 끝난 뒤 data-audit-* 를 세어 data-stat 으로 노출한다 */
export function IdAudit() {
  const refs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    const count = (selector: string) => document.querySelectorAll(selector).length;
    const show = (stat: string, failed: number, total: number) => {
      const el = refs.current[stat];
      if (el) el.textContent = `${failed} / ${total}`;
    };
    const fields = count("[data-audit-field]");
    const icons = count("[data-audit-icon]");
    show("inputLookup", count('[data-audit-input="fail"]'), fields);
    show("ariaLookup", count('[data-audit-hint="fail"]'), fields);
    show("gradientLookup", count('[data-audit-gradient="fail"]'), icons);
    show("labelLink", count('[data-audit-label="fail"]'), fields);
  }, []);

  return (
    <dl className="grid grid-cols-2 gap-2 rounded border border-neutral-200 p-2 text-[11px]">
      {ROWS.map((row) => (
        <div key={row.stat}>
          <dt className="text-neutral-500">{row.name}</dt>
          <dd
            ref={(el) => {
              refs.current[row.stat] = el;
            }}
            data-stat={row.stat}
            className="font-mono"
          >
            -
          </dd>
        </div>
      ))}
    </dl>
  );
}
