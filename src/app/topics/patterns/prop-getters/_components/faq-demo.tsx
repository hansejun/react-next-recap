"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Term } from "@/components/term";
import { METRIC } from "./metrics";
import { useDisclosure, useDisclosureCollection, useToggle } from "./use-disclosure";

export type Variant = "plain" | "collection" | "getter";

const VARIANT_LABEL: Record<Variant, string> = {
  plain: "상태만 돌려주는 훅 (useToggle)",
  collection: "Props Collection (togglerProps)",
  getter: "Prop Getter (getTogglerProps)",
};

const FAQS = [
  { question: "배송은 얼마나 걸리나요?", answer: "결제 후 영업일 기준 2~3일 안에 도착합니다." },
  { question: "환불은 어떻게 하나요?", answer: "수령 후 7일 안에 마이페이지에서 신청할 수 있습니다." },
  { question: "해외 배송도 되나요?", answer: "현재는 국내 배송만 지원합니다." },
];

interface ItemProps {
  index: number;
  question: string;
  answer: string;
  /** 사용처가 붙이는 클릭 분석 로그 */
  onTrack: (question: string) => void;
}

const buttonClass = "flex w-full items-center justify-between px-3 py-2 text-left text-sm";
const panelClass = "border-t border-neutral-200 px-3 py-2 text-xs text-neutral-500 dark:border-neutral-800";
const frameClass = "rounded border border-neutral-200 dark:border-neutral-800";

/** ① 훅은 상태만 준다. aria 속성과 id 연결은 사용처가 직접 한다 */
function PlainItem({ index, question, answer, onTrack }: ItemProps) {
  const { on, toggle } = useToggle();
  const panelId = useId();
  return (
    <div className={frameClass}>
      <button
        type="button"
        data-faq-button
        data-action={`faq-plain-${index}`}
        onClick={() => {
          onTrack(question);
          toggle();
        }}
        // 사용처마다 빠뜨리는 속성이 다르다: 1번은 둘 다, 2번은 aria-controls, 3번은 둘 다 없다
        aria-expanded={index < 2 ? on : undefined}
        aria-controls={index < 1 ? panelId : undefined}
        className={buttonClass}
      >
        {question}
        <span aria-hidden>{on ? "−" : "+"}</span>
      </button>
      <div id={panelId} data-faq-panel hidden={!on} className={panelClass}>
        {answer}
      </div>
    </div>
  );
}

/** ② Props Collection을 펼친 뒤 onClick을 붙인다: 내부 onClick이 사라진다 */
function CollectionItem({ index, question, answer, onTrack }: ItemProps) {
  const { on, togglerProps, panelProps } = useDisclosureCollection();
  return (
    <div className={frameClass}>
      <button
        type="button"
        {...togglerProps}
        // 스프레드 뒤에 온 onClick이 togglerProps.onClick(toggle)을 덮어쓴다
        onClick={() => onTrack(question)}
        data-faq-button
        data-action={`faq-collection-${index}`}
        className={buttonClass}
      >
        {question}
        <span aria-hidden>{on ? "−" : "+"}</span>
      </button>
      <div {...panelProps} data-faq-panel className={panelClass}>
        {answer}
      </div>
    </div>
  );
}

/** ③ Prop Getter: 사용자 onClick을 getter에 넘기면 내부 동작과 합쳐진다 */
function GetterItem({ index, question, answer, onTrack }: ItemProps) {
  const { open, close, getTogglerProps, getPanelProps } = useDisclosure();
  return (
    <div className={frameClass}>
      <button
        type="button"
        {...getTogglerProps({ onClick: () => onTrack(question) })}
        data-faq-button
        data-action={`faq-getter-${index}`}
        className={buttonClass}
      >
        {question}
        <span aria-hidden>{open ? "−" : "+"}</span>
      </button>
      <div {...getPanelProps()} data-faq-panel className={panelClass}>
        {answer}
        <button
          type="button"
          onClick={close}
          className="ml-2 underline underline-offset-2"
        >
          닫기
        </button>
      </div>
    </div>
  );
}

function inspect(root: HTMLElement) {
  let missingAria = 0;
  for (const button of root.querySelectorAll("[data-faq-button]")) {
    if (!button.hasAttribute("aria-expanded")) missingAria += 1;
    // aria-controls가 없거나, 가리키는 id의 요소가 없으면 누락이다
    const target = button.getAttribute("aria-controls");
    if (!target || !root.ownerDocument.getElementById(target)) missingAria += 1;
  }
  return {
    opened: root.querySelectorAll("[data-faq-panel]:not([hidden])").length,
    logs: root.querySelectorAll("[data-faq-log]").length,
    missingAria,
  };
}

function VariantPanel({ variant }: { variant: Variant }) {
  const [logs, setLogs] = useState<string[]>([]);
  const [values, setValues] = useState({ opened: 0, logs: 0, missingAria: 0 });
  const rootRef = useRef<HTMLDivElement>(null);

  // DOM을 직접 검사해 지표를 갱신한다
  useEffect(() => {
    const timer = setInterval(() => {
      if (rootRef.current) setValues(inspect(rootRef.current));
    }, 250);
    return () => clearInterval(timer);
  }, []);

  const track = (question: string) => setLogs((prev) => [...prev, question]);
  const Item = variant === "plain" ? PlainItem : variant === "collection" ? CollectionItem : GetterItem;

  return (
    <div ref={rootRef} className="space-y-3 rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
      <p className="font-mono text-xs text-neutral-500">{VARIANT_LABEL[variant]}</p>
      <div className="space-y-2">
        {FAQS.map((faq, index) => (
          <Item key={faq.question} index={index} {...faq} onTrack={track} />
        ))}
      </div>
      <ul className="min-h-5 space-y-0.5 text-xs text-neutral-500">
        {logs.map((question, index) => (
          <li key={index} data-faq-log>
            분석 로그: &quot;{question}&quot; 클릭
          </li>
        ))}
      </ul>
      <dl className="grid grid-cols-3 gap-2 border-t border-neutral-200 pt-2 dark:border-neutral-800">
        <div>
          <dt className="text-xs text-neutral-500">
            <Term description={METRIC.opened.description}>{METRIC.opened.name}</Term>
          </dt>
          <dd data-stat={`opened-${variant}`} className="font-mono tabular-nums">
            {values.opened}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-neutral-500">
            <Term description={METRIC.logs.description}>{METRIC.logs.name}</Term>
          </dt>
          <dd data-stat={`logs-${variant}`} className="font-mono tabular-nums">
            {values.logs}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-neutral-500">
            <Term description={METRIC.missingAria.description} align="end">{METRIC.missingAria.name}</Term>
          </dt>
          <dd
            data-stat={`missing-${variant}`}
            className={`font-mono tabular-nums ${values.missingAria > 0 ? "text-rose-600 dark:text-rose-400" : ""}`}
          >
            {values.missingAria}
          </dd>
        </div>
      </dl>
    </div>
  );
}

/** FAQ 아코디언 3개를 방식별로 비교한다. 사용처는 클릭 분석 로그(onClick)를 붙인다 */
export function FaqDemo({ variants }: { variants: Variant[] }) {
  return (
    <div className={`grid gap-3 ${variants.length > 1 ? "sm:grid-cols-2" : ""}`}>
      {variants.map((variant) => (
        <VariantPanel key={variant} variant={variant} />
      ))}
    </div>
  );
}
