"use client";

import { createContext, Fragment, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createComponentImplementation, type ReactComponentImplementation } from "@a2ui/react";
import { AgentMarkdown } from "./agent-markdown";
import { HighlightedCode } from "./highlighted-code";
import { BASIC_API, CodeBlockApi, OrderListApi, chatCatalog } from "./a2ui-catalog";

// A2UI 컴포넌트의 화면 구현. 기본 카탈로그와 같은 스키마(이름·속성)에 이 사이트의 neutral 톤으로 직접 그린다.
// 상자는 최상위 Card 한 겹만 두고, 글은 패널 본문(14px/24px)과 같은 크기를 쓴다.

/** 화면(surface) 하나의 잠금 상태. 독자가 제출하면 값을 못 바꾸게 하고, 누른 버튼은 "제출함"으로 보여 준다 */
export const SurfaceStateContext = createContext<{ locked: boolean; submittedBy?: string }>({ locked: false });

/** Card가 중첩된 깊이. 바깥 Card만 테두리를 두고 안쪽은 간격으로만 나눈다 */
const CardDepthContext = createContext(0);

type ChildRef = string | { id: string; basePath: string };
type BuildChild = (id: string, basePath?: string) => ReactNode;

function Children({ children, buildChild }: { children?: ChildRef[]; buildChild: BuildChild }) {
  return (children ?? []).map((child) =>
    typeof child === "string" ? (
      <Fragment key={child}>{buildChild(child)}</Fragment>
    ) : (
      <Fragment key={`${child.id}@${child.basePath}`}>{buildChild(child.id, child.basePath)}</Fragment>
    ),
  );
}

const INLINE_CODE =
  "rounded-[5px] border border-black/10 bg-[#f2f2f2] px-[3px] py-[2px] font-mono text-[0.8125em] dark:border-white/15 dark:bg-[#1a1a1a]";

/** `코드`와 **굵게** 표시만 처리하는 한 줄 글. 선택지·라벨처럼 짧은 글에 쓴다 */
function InlineText({ text }: { text?: string }) {
  // 코드(`...`)와 굵게(**...**)만 처리한다. 괄호로 감싼 분할이라 홀수 칸이 표시 대상이다
  return (text ?? "").split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((piece, index) => {
    if (index % 2 === 0) return piece;
    if (piece.startsWith("`")) {
      return (
        <code key={index} className={INLINE_CODE}>
          {piece.slice(1, -1)}
        </code>
      );
    }
    // 굵은 글씨 안의 `코드`도 코드로 그린다
    return (
      <strong key={index} className="font-semibold">
        {piece
          .slice(2, -2)
          .split(/`([^`]+)`/)
          .map((inner, innerIndex) =>
            innerIndex % 2 === 1 ? (
              <code key={innerIndex} className={INLINE_CODE}>
                {inner}
              </code>
            ) : (
              inner
            ),
          )}
      </strong>
    );
  });
}

const JUSTIFY: Record<string, string> = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  spaceBetween: "justify-between",
  spaceAround: "justify-around",
  spaceEvenly: "justify-evenly",
  stretch: "justify-stretch",
};
const ALIGN: Record<string, string> = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
};

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500";
const fieldBox =
  "w-full rounded-lg border border-neutral-300 bg-background px-3 py-2 text-base leading-6 outline-none focus:border-neutral-500 sm:text-sm dark:border-neutral-700 dark:focus:border-neutral-400";

const Text = createComponentImplementation(BASIC_API.Text, ({ props }) =>
  props.variant === "caption" ? (
    <p className="text-xs leading-5 text-neutral-500">
      <InlineText text={props.text} />
    </p>
  ) : (
    <AgentMarkdown text={props.text ?? ""} />
  ),
);

const Column = createComponentImplementation(BASIC_API.Column, ({ props, buildChild }) => (
  <div className={`flex flex-col gap-3 ${JUSTIFY[props.justify ?? "start"]} ${ALIGN[props.align ?? "stretch"]}`}>
    <Children buildChild={buildChild}>{props.children}</Children>
  </div>
));

const Row = createComponentImplementation(BASIC_API.Row, ({ props, buildChild }) => (
  <div className={`flex flex-wrap gap-3 ${JUSTIFY[props.justify ?? "start"]} ${ALIGN[props.align ?? "stretch"]}`}>
    <Children buildChild={buildChild}>{props.children}</Children>
  </div>
));

const List = createComponentImplementation(BASIC_API.List, ({ props, buildChild }) => (
  <div
    className={`flex gap-2 ${props.direction === "horizontal" ? "flex-row overflow-x-auto" : "flex-col"} ${ALIGN[props.align ?? "stretch"]}`}
  >
    <Children buildChild={buildChild}>{props.children}</Children>
  </div>
));

const Card = createComponentImplementation(BASIC_API.Card, ({ props, buildChild }) => {
  const depth = useContext(CardDepthContext);
  return (
    <CardDepthContext.Provider value={depth + 1}>
      <div className={depth === 0 ? "rounded-[10px] border border-neutral-200 p-4 dark:border-neutral-800" : "py-1"}>
        {props.child ? buildChild(props.child) : null}
      </div>
    </CardDepthContext.Provider>
  );
});

const Divider = createComponentImplementation(BASIC_API.Divider, ({ props }) =>
  props.axis === "vertical" ? (
    <div role="separator" aria-orientation="vertical" className="w-px self-stretch bg-neutral-200 dark:bg-neutral-800" />
  ) : (
    <hr className="border-neutral-200 dark:border-neutral-800" />
  ),
);

const BUTTON_VARIANT: Record<string, string> = {
  primary: "bg-foreground text-background hover:opacity-85",
  borderless: "text-foreground underline-offset-4 hover:underline",
  default: "border border-neutral-300 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800",
};

const Button = createComponentImplementation(BASIC_API.Button, ({ props, buildChild, context }) => {
  const { locked, submittedBy } = useContext(SurfaceStateContext);
  const submitted = locked && submittedBy === context.componentModel.id;
  const variant = props.variant ?? "default";
  return (
    <button
      type="button"
      disabled={locked || props.isValid === false}
      onClick={() => void props.action?.()}
      className={`h-8 shrink-0 self-start rounded-md text-xs font-medium transition-colors disabled:pointer-events-none disabled:opacity-40 ${variant === "borderless" ? "" : "px-3"} ${submitted ? "border border-neutral-300 text-foreground disabled:opacity-100 dark:border-neutral-700" : BUTTON_VARIANT[variant]} ${focusRing}`}
    >
      {submitted ? "제출함" : props.child ? buildChild(props.child) : null}
    </button>
  );
});

function FieldErrors({ errors, errorsRef }: { errors?: string[]; errorsRef?: (element: Element | null) => void }) {
  if (!errors?.length) return null;
  return (
    <p ref={errorsRef} className="text-xs text-red-600 dark:text-red-400">
      {errors.join(" ")}
    </p>
  );
}

const TextField = createComponentImplementation(
  BASIC_API.TextField,
  ({ props, accessibilityRef, validationErrorsRef }) => {
    const { locked } = useContext(SurfaceStateContext);
    const id = useId();
    const common = {
      id,
      disabled: locked,
      value: props.value ?? "",
      placeholder: props.placeholder,
      onChange: (event: { target: { value: string } }) => props.setValue(event.target.value),
      className: fieldBox,
    };
    return (
      <div className="flex flex-col gap-1.5">
        {props.label && (
          <label htmlFor={id} className="text-sm font-medium">
            <InlineText text={props.label} />
          </label>
        )}
        {props.variant === "longText" ? (
          <textarea {...common} ref={accessibilityRef} rows={3} className={`${fieldBox} field-sizing-content min-h-20 resize-none`} />
        ) : (
          <input
            {...common}
            ref={accessibilityRef}
            type={props.variant === "number" ? "number" : props.variant === "obscured" ? "password" : "text"}
          />
        )}
        <FieldErrors errors={props.validationErrors} errorsRef={validationErrorsRef} />
      </div>
    );
  },
);

/** 선택지 한 줄. 줄 전체가 눌리고, 고르면 테두리와 표시가 또렷해진다. 실제 input을 써서 방향키와 화면 낭독기가 동작한다 */
function ChoiceRow({
  type,
  name,
  checked,
  disabled,
  onChange,
  children,
}: {
  type: "radio" | "checkbox";
  name?: string;
  checked: boolean;
  disabled: boolean;
  onChange: () => void;
  children: ReactNode;
}) {
  return (
    <label
      className={`group relative flex items-start gap-3 rounded-lg border border-neutral-200 px-3 py-2.5 text-sm leading-6 transition-colors has-checked:border-foreground has-checked:bg-neutral-100 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-neutral-500 dark:border-neutral-800 dark:has-checked:bg-neutral-900 ${disabled ? "" : "cursor-pointer hover:bg-neutral-100 dark:hover:bg-neutral-900"}`}
    >
      <input type={type} name={name} checked={checked} disabled={disabled} onChange={onChange} className="peer sr-only" />
      <span
        aria-hidden
        className={`mt-1 grid size-4 shrink-0 place-items-center border border-neutral-400 text-background transition-colors group-has-checked:border-foreground group-has-checked:bg-foreground ${type === "radio" ? "rounded-full group-has-checked:shadow-[inset_0_0_0_3px_var(--background)]" : "rounded"}`}
      >
        {type === "checkbox" && (
          <svg viewBox="0 0 16 16" className="size-3 opacity-0 group-has-checked:opacity-100" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m3.5 8.5 3 3 6-6.5" />
          </svg>
        )}
      </span>
      <span className="min-w-0 flex-1 break-words">{children}</span>
    </label>
  );
}

const CheckBox = createComponentImplementation(BASIC_API.CheckBox, ({ props, accessibilityRef }) => {
  const { locked } = useContext(SurfaceStateContext);
  return (
    <div ref={accessibilityRef as (element: HTMLDivElement | null) => void}>
      <ChoiceRow type="checkbox" checked={!!props.value} disabled={locked} onChange={() => props.setValue(!props.value)}>
        <InlineText text={props.label} />
      </ChoiceRow>
    </div>
  );
});

const ChoicePicker = createComponentImplementation(
  BASIC_API.ChoicePicker,
  ({ props, accessibilityRef, validationErrorsRef }) => {
    const { locked } = useContext(SurfaceStateContext);
    const name = useId();
    const multiple = props.variant === "multipleSelection";
    const selected: string[] = Array.isArray(props.value) ? props.value : [];
    const toggle = (value: string) =>
      props.setValue(
        multiple ? (selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value]) : [value],
      );
    return (
      <div role={multiple ? "group" : "radiogroup"} aria-label={props.label} ref={accessibilityRef as (element: HTMLDivElement | null) => void} className="flex flex-col gap-1.5">
        {props.label && (
          <p className="text-sm font-medium">
            <InlineText text={props.label} />
          </p>
        )}
        <div className="flex flex-col gap-1.5">
          {(props.options ?? []).map((option) => (
            <ChoiceRow
              key={option.value}
              type={multiple ? "checkbox" : "radio"}
              name={name}
              checked={selected.includes(option.value)}
              disabled={locked}
              onChange={() => toggle(option.value)}
            >
              <InlineText text={option.label} />
            </ChoiceRow>
          ))}
        </div>
        <FieldErrors errors={props.validationErrors} errorsRef={validationErrorsRef} />
      </div>
    );
  },
);

const Slider = createComponentImplementation(BASIC_API.Slider, ({ props, accessibilityRef }) => {
  const { locked } = useContext(SurfaceStateContext);
  const min = props.min ?? 0;
  const step = props.steps ? (props.max - min) / props.steps : "any";
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-medium">
          <InlineText text={props.label} />
        </span>
        <span className="text-neutral-500">{props.value ?? min}</span>
      </div>
      <input
        ref={accessibilityRef as (element: HTMLInputElement | null) => void}
        type="range"
        min={min}
        max={props.max}
        step={step}
        value={props.value ?? min}
        disabled={locked}
        aria-label={props.label}
        onChange={(event) => props.setValue(Number(event.target.value))}
        className={`w-full accent-neutral-900 dark:accent-neutral-100 ${focusRing}`}
      />
    </div>
  );
});

const Tabs = createComponentImplementation(BASIC_API.Tabs, ({ props, buildChild }) => {
  const id = useId();
  const tabs = props.tabs ?? [];
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = Math.min(active, tabs.length - 1);
  const move = (index: number) => {
    const next = (index + tabs.length) % tabs.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  };
  return (
    <div className="flex flex-col gap-3">
      <div role="tablist" className="flex gap-4 overflow-x-auto border-b border-neutral-200 dark:border-neutral-800">
        {tabs.map((tab, index) => (
          <button
            key={index}
            ref={(element) => {
              tabRefs.current[index] = element;
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            aria-selected={index === current}
            aria-controls={`${id}-panel`}
            tabIndex={index === current ? 0 : -1}
            onClick={() => setActive(index)}
            onKeyDown={(event) => {
              const keys: Record<string, number> = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 };
              if (event.key in keys) {
                event.preventDefault();
                move(keys[event.key]);
              }
            }}
            className={`-mb-px shrink-0 border-b-2 py-1.5 text-sm transition-colors ${index === current ? "border-foreground font-medium" : "border-transparent text-neutral-500 hover:text-foreground"} ${focusRing}`}
          >
            <InlineText text={tab.title} />
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${current}`}>
        {tabs[current] && buildChild(tabs[current].child as string)}
      </div>
    </div>
  );
});

const CodeBlock = createComponentImplementation(CodeBlockApi, ({ props }) => (
  <HighlightedCode code={props.code ?? ""} lang={props.language} />
));

const OrderList = createComponentImplementation(OrderListApi, ({ props }) => {
  const { locked } = useContext(SurfaceStateContext);
  const items = props.items ?? [];
  const labelOf = new Map(items.map((item) => [item.value, item.label]));
  // 데이터 모델의 순서에서 없는 항목은 버리고, 빠진 항목은 원래 순서대로 뒤에 붙인다
  const saved = Array.isArray(props.value) ? props.value.filter((value, i, all) => labelOf.has(value) && all.indexOf(value) === i) : [];
  const order = [...saved, ...items.map((item) => item.value).filter((value) => !saved.includes(value))];
  const synced = saved.length === items.length;
  const { setValue } = props;
  const orderKey = order.join("\n");

  // 데이터 모델이 비어 있으면 보이는 순서를 그대로 기록해 두어 제출할 때 함께 전달되게 한다
  useEffect(() => {
    if (!synced) setValue(orderKey.split("\n"));
  }, [synced, setValue, orderKey]);

  const buttons = useRef(new Map<string, HTMLButtonElement | null>());
  const [moved, setMoved] = useState<{ value: string; direction: "up" | "down"; at: number } | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const move = (value: string, direction: "up" | "down") => {
    const from = order.indexOf(value);
    const to = direction === "up" ? from - 1 : from + 1;
    if (to < 0 || to >= order.length) return;
    const next = [...order];
    next.splice(to, 0, next.splice(from, 1)[0]);
    props.setValue(next);
    setMoved({ value, direction, at: to });
    setAnnouncement(`${labelOf.get(value)}, ${order.length}개 중 ${to + 1}번째로 이동`);
  };

  // 옮긴 뒤에도 같은 항목의 버튼에 포커스를 둔다. 맨 끝에 닿아 버튼이 비활성이 되면 반대쪽 버튼으로 옮긴다
  useEffect(() => {
    if (!moved) return;
    const atEdge = moved.direction === "up" ? moved.at === 0 : moved.at === order.length - 1;
    const key = `${moved.value}:${atEdge ? (moved.direction === "up" ? "down" : "up") : moved.direction}`;
    buttons.current.get(key)?.focus();
  }, [moved, order.length]);

  return (
    <div className="flex flex-col gap-1.5">
      {props.label && (
        <p className="text-sm font-medium">
          <InlineText text={props.label} />
        </p>
      )}
      <ol className="flex flex-col gap-1.5">
        {order.map((value, index) => (
          <li
            key={value}
            className="flex min-h-11 items-center gap-3 rounded-lg border border-neutral-200 py-1.5 pl-3 pr-1.5 text-sm leading-6 dark:border-neutral-800"
          >
            <span aria-hidden className="w-4 shrink-0 text-center text-xs text-neutral-500">
              {index + 1}
            </span>
            <span className="min-w-0 flex-1 break-words">
              <InlineText text={labelOf.get(value)} />
            </span>
            {/* 제출해서 잠긴 뒤에는 옮길 수 없으므로 버튼을 감추고 고른 순서만 또렷하게 남긴다 */}
            {(locked ? [] : (["up", "down"] as const)).map((direction) => (
              <button
                key={direction}
                ref={(element) => {
                  buttons.current.set(`${value}:${direction}`, element);
                }}
                type="button"
                disabled={locked || (direction === "up" ? index === 0 : index === order.length - 1)}
                aria-label={`${direction === "up" ? "위로" : "아래로"} 이동: ${labelOf.get(value)}`}
                onClick={() => move(value, direction)}
                className={`inline-flex size-8 shrink-0 items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-foreground disabled:pointer-events-none disabled:opacity-30 dark:hover:bg-neutral-800 ${focusRing}`}
              >
                <svg aria-hidden viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d={direction === "up" ? "m4 10 4-4 4 4" : "m4 6 4 4 4-4"} />
                </svg>
              </button>
            ))}
          </li>
        ))}
      </ol>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  );
});

// 서버와 같은 스키마(chatCatalog)에 구현만 바꿔 끼운다. 카탈로그 id와 함수는 그대로 이어진다
const implementations: ReactComponentImplementation[] = [
  Text, Row, Column, List, Card, Tabs, Divider, Button, TextField, CheckBox, ChoicePicker, Slider, CodeBlock, OrderList,
];

export const reactChatCatalog = chatCatalog.copyWith({ components: implementations });
