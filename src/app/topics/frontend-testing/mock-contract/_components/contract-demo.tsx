"use client";

import { useState } from "react";
import { CheckIcon, OctagonXIcon, TriangleAlertIcon } from "lucide-react";
import { z } from "zod";
import { DEMO_TONE, DemoButton, LiveDemo } from "@/components/live-demo";
import { SELECTED, ToneResult, type Outcome } from "../../_components/demo-ui";

// 서버가 응답 필드 이름을 orderNumber → orderNo로 바꿨을 때,
// Mock 관리 방식(Lv0~Lv3)마다 어느 단계에서 알게 되는지 실제로 검사해 보여 준다.
// 타입 검사는 TypeScript 대신 zod 스키마로 같은 비교를 흉내 낸다.

type EventId = "none" | "spec-and-server" | "server-only";

const EVENTS: Record<EventId, { label: string; spec: "v1" | "v2"; server: "v1" | "v2" }> = {
  none: { label: "바뀐 것 없음", spec: "v1", server: "v1" },
  "spec-and-server": { label: "명세와 서버가 함께 바뀜", spec: "v2", server: "v2" },
  "server-only": { label: "서버만 바뀜 (명세는 그대로)", spec: "v1", server: "v2" },
};

// OpenAPI 명세에서 만든 스키마. v2에서 필드 이름이 바뀌었다
const SPEC = {
  v1: z.object({ orderNumber: z.string(), totalPrice: z.number() }),
  v2: z.object({ orderNo: z.string(), totalPrice: z.number() }),
};

// 서버가 실제로 보내는 응답
const SERVER_RESPONSE = {
  v1: { orderNumber: "B1-20261221-0042", totalPrice: 52_000 },
  v2: { orderNo: "B1-20261221-0042", totalPrice: 52_000 },
};

// 프론트엔드 개발자가 손으로 쓴 응답 타입. 누군가 고치기 전까지 그대로다
const FRONTEND_TYPE = z.object({ orderNumber: z.string(), totalPrice: z.number() });

// 손으로 쓴 JSON Mock. Lv0과 Lv1이 쓴다
const HANDWRITTEN_MOCK = { orderNumber: "TEST-0001", totalPrice: 52_000 };

// 컴포넌트가 읽는 필드. 이 필드가 타입에 없으면 컴파일 에러가 난다
const READS = ["orderNumber", "totalPrice"] as const;

/** 컴포넌트가 그리는 글자. 필드가 없으면 undefined가 그대로 찍힌다 */
function renderOrder(order: Record<string, unknown>) {
  return `주문번호 ${String(order.orderNumber)} · ${Number(order.totalPrice).toLocaleString("ko-KR")}원`;
}

/** zod 스키마의 예시 값으로 Mock을 만든다. orval·msw-auto-mock이 명세에서 Mock을 만드는 것과 같은 자리다 */
function mockFromSpec(schema: z.ZodObject) {
  return Object.fromEntries(
    Object.entries(schema.shape).map(([key, field]) => [key, field instanceof z.ZodNumber ? 52_000 : "TEST-0001"]),
  );
}

type Check = { status: "pass" | "fail" | "idle"; note: string };

interface LevelResult {
  type: Check;
  test: Check;
  smoke: Check;
  screen: Check;
  foundAt: string;
}

const NONE: Check = { status: "idle", note: "하지 않음" };

function evaluate(level: LevelId, event: EventId): LevelResult {
  const { spec, server } = EVENTS[event];
  const specSchema = SPEC[spec];
  const response = SERVER_RESPONSE[server];

  // 1. 타입 검사 (CI의 tsc)
  let type: Check = NONE;
  if (level === "lv1") {
    const result = FRONTEND_TYPE.safeParse(HANDWRITTEN_MOCK);
    type = result.success ? { status: "pass", note: "Mock과 프론트 타입 일치" } : { status: "fail", note: "Mock과 프론트 타입 불일치" };
  }
  if (level === "lv2" || level === "lv3") {
    // 명세에서 타입을 다시 만들면, 컴포넌트가 읽는 필드가 그 타입에 있는지 컴파일러가 본다
    const missing = READS.filter((key) => !(key in specSchema.shape));
    type = missing.length
      ? { status: "fail", note: `생성된 타입에 ${missing.join(", ")} 없음` }
      : { status: "pass", note: "읽는 필드가 타입에 있음" };
  }

  // 2. CI 테스트: Mock으로 화면을 그려 본다
  const mock = level === "lv0" || level === "lv1" ? HANDWRITTEN_MOCK : mockFromSpec(specSchema);
  const testText = renderOrder(mock);
  const test: Check = testText.includes("undefined")
    ? { status: "fail", note: "Mock으로 그린 화면에 undefined" }
    : { status: "pass", note: "Mock으로 그린 화면 정상" };

  // 3. 스테이징 스모크: 실서버 응답을 명세 스키마로 검사한다 (Lv3만)
  let smoke: Check = NONE;
  if (level === "lv3") {
    const result = specSchema.safeParse(response);
    smoke = result.success
      ? { status: "pass", note: "실제 응답과 명세 일치" }
      : { status: "fail", note: `실제 응답에 ${result.error.issues.map((issue) => issue.path.join(".")).join(", ")} 없음` };
  }

  // 4. 사용자가 보는 화면: 실서버 응답으로 그린다
  const screenText = renderOrder(response);
  const screen: Check = screenText.includes("undefined")
    ? { status: "fail", note: screenText }
    : { status: "pass", note: screenText };

  const foundAt =
    type.status === "fail"
      ? "타입 검사"
      : test.status === "fail"
        ? "CI 테스트"
        : smoke.status === "fail"
          ? "스테이징"
          : screen.status === "fail"
            ? "사용자"
            : "-";
  return { type, test, smoke, screen, foundAt };
}

type LevelId = "lv0" | "lv1" | "lv2" | "lv3";

const LEVELS: { id: LevelId; name: string; how: string }[] = [
  { id: "lv0", name: "Lv0", how: "JSON Mock" },
  { id: "lv1", name: "Lv1", how: "타입을 지정한 Mock" },
  { id: "lv2", name: "Lv2", how: "명세에서 생성" },
  { id: "lv3", name: "Lv3", how: "Lv2 + 실서버 검증" },
];

// 배포까지 거치는 단계. 왼쪽 단계에서 잡을수록 사용자에게서 멀다
const STEPS: { key: keyof Omit<LevelResult, "foundAt">; label: string }[] = [
  { key: "type", label: "타입 검사" },
  { key: "test", label: "CI 테스트" },
  { key: "smoke", label: "스테이징" },
  { key: "screen", label: "사용자 화면" },
];

type StepState = "skip" | "pass" | "missed" | "caught" | "user" | "unreached";

/**
 * 한 칸의 모양. 상자는 변경을 잡은 칸에만 둔다.
 * - 검사를 하지 않는 단계와 진행하지 않은 단계는 연한 글자만 둔다
 * - 검사를 통과한 단계는 체크 표시와 진한 글자로 둔다. 변경이 있는데 통과했다면 "못 잡음"이다
 * - 변경을 잡은 칸은 초록 상자, 사용자가 발견한 칸은 빨강 상자로 둔다
 */
const STEP_LOOK: Record<StepState, { text: string; short?: string; icon?: "check" | "stop" | "alert"; className: string }> = {
  skip: { text: "검사 없음", className: "border-transparent text-neutral-400 dark:text-neutral-500" },
  unreached: { text: "진행 안 됨", className: "border-transparent text-neutral-400 dark:text-neutral-500" },
  pass: { text: "통과", icon: "check", className: "border-transparent text-neutral-700 dark:text-neutral-300" },
  missed: { text: "통과", icon: "check", className: "border-transparent text-neutral-700 dark:text-neutral-300" },
  caught: { text: "여기서 잡힘", short: "잡힘", icon: "stop", className: `font-semibold ${DEMO_TONE.good.card}` },
  user: { text: "사용자가 발견", short: "사용자 발견", icon: "alert", className: `font-semibold ${DEMO_TONE.bad.card}` },
};

const ICON = { check: CheckIcon, stop: OctagonXIcon, alert: TriangleAlertIcon };

function Step({ state, label }: { state: StepState; label: string }) {
  const look = STEP_LOOK[state];
  const Icon = look.icon ? ICON[look.icon] : null;
  return (
    <div
      className={`flex h-12 flex-col items-center justify-center rounded-md border px-1 text-center text-xs leading-4 sm:h-9 sm:flex-row sm:gap-1 sm:text-[13px] ${look.className}`}
    >
      {/* 좁은 화면에서는 위의 단계 이름 줄을 숨기므로 칸 안에 함께 적는다 */}
      <span className="mb-0.5 text-[10px] font-normal text-neutral-500 sm:hidden">{label}</span>
      <span className="inline-flex items-center gap-1 whitespace-nowrap">
        {Icon && <Icon aria-hidden className="size-3.5 shrink-0 max-sm:hidden" />}
        {/* 좁은 칸에서는 줄바꿈되지 않게 짧은 글자를 쓴다 */}
        {look.short ? (
          <>
            <span className="sm:hidden">{look.short}</span>
            <span className="max-sm:hidden">{look.text}</span>
          </>
        ) : (
          look.text
        )}
      </span>
    </div>
  );
}

// 표의 열: 방식 이름 + 네 단계. 머리줄과 모든 행이 같은 열을 써서 세로줄이 맞는다
const ROW = "grid grid-cols-4 items-center gap-x-2 sm:grid-cols-[9rem_repeat(4,minmax(0,1fr))]";

const OUTCOME: Record<EventId, Outcome> = {
  none: {
    tone: "neutral",
    label: "해 볼 일",
    text: "위의 변경 하나를 고르세요. 방식마다 변경을 잡은 단계에 색이 칠해집니다.",
  },
  "spec-and-server": {
    tone: "bad",
    label: "결과",
    text: "Lv0·Lv1은 모든 검사를 통과해 사용자 화면에 “주문번호 undefined”가 찍힙니다. 명세에서 타입을 다시 만드는 Lv2부터는 타입 검사에서 잡힙니다.",
  },
  "server-only": {
    tone: "bad",
    label: "결과",
    text: "명세가 그대로라 Lv2까지는 모든 검사를 통과합니다. 실서버 응답을 명세와 대조하는 Lv3만 스테이징에서 잡습니다.",
  },
};

export function ContractDemo() {
  const [event, setEvent] = useState<EventId>("none");
  const { spec } = EVENTS[event];

  return (
    <LiveDemo
      title="서버가 필드 이름을 바꾸면, 어느 단계에서 잡힐까"
      task="서버 쪽 변경을 하나 고르세요. Mock을 관리하는 네 가지 방식이 이 변경을 어디서 잡는지 보여 줍니다."
      action={
        <DemoButton variant="quiet" onClick={() => setEvent("none")} data-action="event-none" disabled={event === "none"}>
          초기화
        </DemoButton>
      }
    >
      <div>
        <div className="flex flex-wrap gap-2">
          {(["spec-and-server", "server-only"] as const).map((id) => (
            <DemoButton
              key={id}
              // 아직 아무것도 고르지 않았으면 처음 눌러 볼 버튼 하나만 강조한다
              variant={event === "none" && id === "spec-and-server" ? "primary" : "outline"}
              aria-pressed={event === id}
              onClick={() => setEvent(id)}
              data-action={`event-${id}`}
              className={event === id ? SELECTED : ""}
            >
              {EVENTS[id].label}
            </DemoButton>
          ))}
        </div>
        {/* 무엇이 바뀌었는지 한 줄로. 고르기 전에도 같은 높이를 차지한다 */}
        <p className="mt-3 h-12 text-sm leading-6 text-neutral-600 sm:h-6 dark:text-neutral-400">
          {event === "none" ? (
            "아직 바뀐 것이 없습니다."
          ) : (
            <>
              서버 응답의 <code>orderNumber</code>가 <code>orderNo</code>로 바뀌었습니다. OpenAPI 명세는{" "}
              {spec === "v2" ? "함께 바뀌었습니다" : "그대로입니다"}.
            </>
          )}
        </p>
      </div>

      <div className="text-sm">
        <div className={`${ROW} pb-2 text-xs text-neutral-500 max-sm:hidden`}>
          <span>방식</span>
          {STEPS.map((step, index) => (
            <span key={step.key} className="text-center">
              {index + 1}. {step.label}
            </span>
          ))}
        </div>
        {LEVELS.map((level) => {
          const result = evaluate(level.id, event);
          let stopped = false;
          const states = STEPS.map(({ key }): StepState => {
            // 앞 단계에서 잡히면 배포가 멈추므로 뒤 단계는 진행하지 않는다
            if (stopped) return "unreached";
            const check = result[key];
            if (check.status === "fail") {
              stopped = true;
              return key === "screen" ? "user" : "caught";
            }
            if (check.status === "idle") return "skip";
            // 변경이 있는데 통과했다면 이 단계는 변경을 놓친 것이다
            return event === "none" ? "pass" : "missed";
          });
          return (
            <div
              key={level.id}
              className={`${ROW} gap-y-2 border-t border-neutral-200 py-3 dark:border-neutral-800`}
              data-stat={`found-${level.id}`}
              data-found={result.foundAt}
            >
              <span className="col-span-4 sm:col-span-1">
                <span className="font-semibold">{level.name}</span>{" "}
                <span className="text-xs text-neutral-500">{level.how}</span>
              </span>
              {states.map((state, index) => (
                <Step key={STEPS[index].key} state={state} label={STEPS[index].label} />
              ))}
            </div>
          );
        })}
      </div>

      {/* 결과 문장이 두 줄이 되어도 높이가 바뀌지 않게 두 줄 높이를 잡아 둔다 */}
      <ToneResult outcome={OUTCOME[event]} className="min-h-40 sm:min-h-20" />
    </LiveDemo>
  );
}
