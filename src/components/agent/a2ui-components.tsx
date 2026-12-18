"use client";

import { createContext, Fragment, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createComponentImplementation, type ReactComponentImplementation } from "@a2ui/react";
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import { Button as UiButton } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Tabs as UiTabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { AgentMarkdown } from "./agent-markdown";
import { HighlightedCode } from "./highlighted-code";
import { BASIC_API, CodeBlockApi, OrderListApi, chatCatalog } from "./a2ui-catalog";

// A2UI 컴포넌트의 화면 구현. 기본 카탈로그와 같은 스키마(이름·속성)에 shadcn/ui(radix-luma) 컴포넌트로 그린다.
// 위계: 패널 배경 < 최상위 Card(bg-card) < 입력 부품(bg-input 채움). 상자는 최상위 Card 한 겹만 둔다.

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

// 카드 위의 선택지·라벨 안 인라인 코드. 테두리 없이 한 단계 밝은 바탕으로 구분한다(답변 글의 .agent-a2ui 규칙과 같은 모양)
const INLINE_CODE = "rounded-[5px] bg-foreground/[0.07] px-[3px] py-[2px] font-mono text-[0.8125em]";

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

const Text = createComponentImplementation(BASIC_API.Text, ({ props }) =>
  props.variant === "caption" ? (
    <p className="text-xs leading-5 text-muted-foreground">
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
      <div className={depth === 0 ? "rounded-3xl border border-border bg-card p-5 text-card-foreground shadow-xs" : "py-1"}>
        {props.child ? buildChild(props.child) : null}
      </div>
    </CardDepthContext.Provider>
  );
});

const Divider = createComponentImplementation(BASIC_API.Divider, ({ props }) => (
  <Separator orientation={props.axis === "vertical" ? "vertical" : "horizontal"} className="my-1 data-vertical:self-stretch" />
));

/** A2UI 버튼 종류 → shadcn 버튼 종류. 제출(primary)은 채운 버튼, 기본은 회색 버튼, borderless는 링크 */
const BUTTON_VARIANT = { primary: "default", default: "secondary", borderless: "link" } as const;

const Button = createComponentImplementation(BASIC_API.Button, ({ props, buildChild, context }) => {
  const { locked, submittedBy } = useContext(SurfaceStateContext);
  const submitted = locked && submittedBy === context.componentModel.id;
  return (
    <UiButton
      type="button"
      variant={submitted ? "outline" : BUTTON_VARIANT[props.variant ?? "default"]}
      disabled={locked || props.isValid === false}
      onClick={() => void props.action?.()}
      // 제출한 버튼은 잠겨도 흐리지 않고 "제출함"으로 또렷하게 남긴다
      className={`self-start ${submitted ? "disabled:opacity-100" : ""}`}
    >
      {submitted ? (
        <>
          <CheckIcon data-icon="inline-start" />
          제출함
        </>
      ) : props.child ? (
        buildChild(props.child)
      ) : null}
    </UiButton>
  );
});

function FieldErrors({ errors, errorsRef }: { errors?: string[]; errorsRef?: (element: Element | null) => void }) {
  if (!errors?.length) return null;
  return (
    <p ref={errorsRef} className="text-xs text-destructive">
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
      placeholder: props.placeholder ?? "답을 입력하세요",
      onChange: (event: { target: { value: string } }) => props.setValue(event.target.value),
    };
    return (
      <div className="flex flex-col gap-2">
        {props.label && (
          <Label htmlFor={id}>
            <InlineText text={props.label} />
          </Label>
        )}
        {props.variant === "longText" ? (
          <Textarea {...common} ref={accessibilityRef} rows={3} className="min-h-24 leading-6" />
        ) : (
          <Input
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

/**
 * 선택지 한 줄(선택 카드). 줄 전체가 눌리고, 고르면 테두리와 바탕이 또렷해진다.
 * 표시(RadioGroupItem·Checkbox)는 Radix 컴포넌트라 방향키와 화면 낭독기가 동작한다.
 */
const choiceCard =
  "flex items-start gap-3 rounded-2xl border border-transparent bg-input/30 px-4 py-3 text-sm leading-6 font-normal transition-colors has-[[data-state=checked]]:border-primary/40 has-[[data-state=checked]]:bg-primary/5 has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/30 has-[:disabled]:cursor-default has-[:disabled]:not-has-[[data-state=checked]]:text-muted-foreground dark:has-[[data-state=checked]]:bg-primary/10";
/** 제출해서 잠긴 뒤에도 고른 표시는 흐리지 않는다. 고르지 않은 선택지만 글자를 옅게 한다(choiceCard) */
const choiceMark = "mt-1 disabled:opacity-100";
const choiceHover = "cursor-pointer hover:bg-input/50";

const CheckBox = createComponentImplementation(BASIC_API.CheckBox, ({ props, accessibilityRef }) => {
  const { locked } = useContext(SurfaceStateContext);
  const id = useId();
  return (
    <div ref={accessibilityRef as (element: HTMLDivElement | null) => void}>
      <Label htmlFor={id} className={`${choiceCard} ${locked ? "" : choiceHover}`}>
        <Checkbox id={id} checked={!!props.value} disabled={locked} onCheckedChange={(checked) => props.setValue(checked === true)} className={choiceMark} />
        <span className="min-w-0 flex-1 break-words">
          <InlineText text={props.label} />
        </span>
      </Label>
    </div>
  );
});

const ChoicePicker = createComponentImplementation(
  BASIC_API.ChoicePicker,
  ({ props, accessibilityRef, validationErrorsRef }) => {
    const { locked } = useContext(SurfaceStateContext);
    const id = useId();
    const multiple = props.variant === "multipleSelection";
    const selected: string[] = Array.isArray(props.value) ? props.value : [];
    const options = props.options ?? [];
    const toggle = (value: string) =>
      props.setValue(selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value]);

    // 선택지 한 줄의 글. 표시(라디오·체크박스)만 단일/복수 선택에 따라 다르다
    const row = (value: string, label: string, mark: ReactNode) => (
      <Label key={value} htmlFor={`${id}-${value}`} className={`${choiceCard} ${locked ? "" : choiceHover}`}>
        {mark}
        <span className="min-w-0 flex-1 break-words">
          <InlineText text={label} />
        </span>
      </Label>
    );

    return (
      <div ref={accessibilityRef as (element: HTMLDivElement | null) => void} className="flex flex-col gap-2">
        {props.label && (
          <p className="text-sm font-medium">
            <InlineText text={props.label} />
          </p>
        )}
        {multiple ? (
          <div role="group" aria-label={props.label} className="flex flex-col gap-2">
            {options.map((option) =>
              row(
                option.value,
                option.label,
                <Checkbox
                  id={`${id}-${option.value}`}
                  checked={selected.includes(option.value)}
                  disabled={locked}
                  onCheckedChange={() => toggle(option.value)}
                  className={choiceMark}
                />,
              ),
            )}
          </div>
        ) : (
          <RadioGroup
            aria-label={props.label}
            value={selected[0] ?? ""}
            disabled={locked}
            onValueChange={(value) => props.setValue([value])}
            className="gap-2"
          >
            {options.map((option) =>
              row(option.value, option.label, <RadioGroupItem id={`${id}-${option.value}`} value={option.value} className={choiceMark} />),
            )}
          </RadioGroup>
        )}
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
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-medium">
          <InlineText text={props.label} />
        </span>
        <span className="text-muted-foreground">{props.value ?? min}</span>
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
        className="w-full accent-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
      />
    </div>
  );
});

const Tabs = createComponentImplementation(BASIC_API.Tabs, ({ props, buildChild }) => {
  const tabs = props.tabs ?? [];
  const [active, setActive] = useState("0");
  const current = String(Math.min(Number(active), tabs.length - 1));
  return (
    <UiTabs value={current} onValueChange={setActive} className="gap-3">
      <TabsList className="max-w-full justify-start overflow-x-auto">
        {tabs.map((tab, index) => (
          <TabsTrigger key={index} value={String(index)} className="flex-none">
            <InlineText text={tab.title} />
          </TabsTrigger>
        ))}
      </TabsList>
      {/* 고른 탭의 내용만 만든다. 모델이 만든 하위 화면을 탭마다 미리 그려 두지 않는다 */}
      <div role="tabpanel">{tabs[Number(current)] && buildChild(tabs[Number(current)].child as string)}</div>
    </UiTabs>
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
    <div className="flex flex-col gap-2">
      {props.label && (
        <p className="text-sm font-medium">
          <InlineText text={props.label} />
        </p>
      )}
      <ol className="flex flex-col gap-2">
        {order.map((value, index) => (
          <li
            key={value}
            className="flex min-h-12 items-center gap-3 rounded-2xl bg-input/30 py-1.5 pl-3 pr-1.5 text-sm leading-6"
          >
            <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-secondary text-xs font-medium text-secondary-foreground">
              {index + 1}
            </span>
            <span className="min-w-0 flex-1 break-words">
              <InlineText text={labelOf.get(value)} />
            </span>
            {/* 제출해서 잠긴 뒤에는 옮길 수 없으므로 버튼을 감추고 고른 순서만 또렷하게 남긴다 */}
            {(locked ? [] : (["up", "down"] as const)).map((direction) => (
              <UiButton
                key={direction}
                ref={(element) => {
                  buttons.current.set(`${value}:${direction}`, element);
                }}
                type="button"
                variant="ghost"
                size="icon-sm"
                disabled={locked || (direction === "up" ? index === 0 : index === order.length - 1)}
                aria-label={`${direction === "up" ? "위로" : "아래로"} 이동: ${labelOf.get(value)}`}
                onClick={() => move(value, direction)}
                className="text-muted-foreground disabled:opacity-30"
              >
                {direction === "up" ? <ChevronUpIcon /> : <ChevronDownIcon />}
              </UiButton>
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
