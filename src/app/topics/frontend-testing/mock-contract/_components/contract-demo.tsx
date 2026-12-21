"use client";

import { useState } from "react";
import { z } from "zod";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { SELECTED, StatusPill, ToneResult, type Outcome } from "../../_components/demo-ui";

// 서버가 응답 필드 이름을 orderNumber → orderNo로 바꿨을 때,
// 목 관리 방식(Lv0~Lv3)마다 어느 단계에서 알게 되는지 실제로 검사해 보여 준다.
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

// 손으로 쓴 JSON 목. Lv0과 Lv1이 쓴다
const HANDWRITTEN_MOCK = { orderNumber: "TEST-0001", totalPrice: 52_000 };

// 컴포넌트가 읽는 필드. 이 필드가 타입에 없으면 컴파일 에러가 난다
const READS = ["orderNumber", "totalPrice"] as const;

/** 컴포넌트가 그리는 글자. 필드가 없으면 undefined가 그대로 찍힌다 */
function renderOrder(order: Record<string, unknown>) {
  return `주문번호 ${String(order.orderNumber)} · ${Number(order.totalPrice).toLocaleString("ko-KR")}원`;
}

/** zod 스키마의 예시 값으로 목을 만든다. orval·msw-auto-mock이 명세에서 목을 만드는 것과 같은 자리다 */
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
    type = result.success ? { status: "pass", note: "목이 프론트 타입과 맞다" } : { status: "fail", note: "목이 프론트 타입과 다르다" };
  }
  if (level === "lv2" || level === "lv3") {
    // 명세에서 타입을 다시 만들면, 컴포넌트가 읽는 필드가 그 타입에 있는지 컴파일러가 본다
    const missing = READS.filter((key) => !(key in specSchema.shape));
    type = missing.length
      ? { status: "fail", note: `생성된 타입에 ${missing.join(", ")}가 없다` }
      : { status: "pass", note: "컴포넌트가 읽는 필드가 타입에 있다" };
  }

  // 2. CI 테스트: 목으로 화면을 그려 본다
  const mock = level === "lv0" || level === "lv1" ? HANDWRITTEN_MOCK : mockFromSpec(specSchema);
  const testText = renderOrder(mock);
  const test: Check = testText.includes("undefined")
    ? { status: "fail", note: "목으로 그린 화면에 undefined" }
    : { status: "pass", note: "목으로 그린 화면이 맞다" };

  // 3. 스테이징 스모크: 실서버 응답을 명세 스키마로 검사한다 (Lv3만)
  let smoke: Check = NONE;
  if (level === "lv3") {
    const result = specSchema.safeParse(response);
    smoke = result.success
      ? { status: "pass", note: "실제 응답이 명세와 맞다" }
      : { status: "fail", note: `실제 응답에 ${result.error.issues.map((issue) => issue.path.join(".")).join(", ")}가 없다` };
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
  { id: "lv0", name: "Lv0", how: "JSON 목" },
  { id: "lv1", name: "Lv1", how: "손으로 쓴 타입에 묶은 목" },
  { id: "lv2", name: "Lv2", how: "OpenAPI에서 타입·목 생성" },
  { id: "lv3", name: "Lv3", how: "Lv2 + 실서버 응답 검증" },
];

const COLUMNS: { key: keyof Omit<LevelResult, "foundAt">; label: string }[] = [
  { key: "type", label: "타입 검사" },
  { key: "test", label: "CI 테스트" },
  { key: "smoke", label: "스테이징 스모크" },
  { key: "screen", label: "실제 화면" },
];

function Cell({ check }: { check: Check }) {
  return (
    <div className="space-y-0.5">
      <StatusPill status={check.status}>{check.status === "idle" ? "없음" : check.status === "pass" ? "통과" : "실패"}</StatusPill>
      <p className="text-[11px] leading-4 text-neutral-500">{check.note}</p>
    </div>
  );
}

const OUTCOME: Record<EventId, Outcome> = {
  none: {
    tone: "neutral",
    label: "해 볼 일",
    text: "지금은 모든 단계가 통과합니다. “명세와 서버가 함께 바뀜”을 눌러, 각 방식이 이 변경을 어디서 알게 되는지 보세요.",
  },
  "spec-and-server": {
    tone: "bad",
    label: "결과",
    text: "Lv0·Lv1은 테스트가 모두 통과한 채 배포되고 사용자가 “주문번호 undefined”를 봅니다. 명세에서 타입을 만드는 Lv2부터는 타입 검사에서 멈춥니다.",
  },
  "server-only": {
    tone: "bad",
    label: "결과",
    text: "명세가 그대로라 Lv2도 통과합니다. 실서버 응답을 명세와 대조하는 Lv3만 스테이징에서 잡습니다.",
  },
};

export function ContractDemo() {
  const [event, setEvent] = useState<EventId>("none");
  const [touched, setTouched] = useState(false);
  const { spec, server } = EVENTS[event];

  const choose = (next: EventId) => {
    setEvent(next);
    setTouched(true);
  };

  return (
    <LiveDemo
      title="서버가 필드 이름을 바꿨을 때, 어디서 알게 되나"
      task="서버 쪽 변경을 골라, 목 관리 방식마다 이 변경을 어느 단계에서 알게 되는지 보세요."
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-neutral-500">서버 쪽 변경</span>
        {(Object.keys(EVENTS) as EventId[]).map((id) => (
          <DemoButton
            key={id}
            // 아직 아무것도 고르지 않았으면 처음 눌러 볼 버튼 하나만 강조한다
            variant={!touched && id === "spec-and-server" ? "primary" : "outline"}
            aria-pressed={event === id}
            onClick={() => choose(id)}
            data-action={`event-${id}`}
            className={event === id ? SELECTED : ""}
          >
            {EVENTS[id].label}
          </DemoButton>
        ))}
      </div>

      <div className="grid gap-2 font-mono text-xs sm:grid-cols-3">
        <Snippet title="OpenAPI 명세의 필드" body={Object.keys(SPEC[spec].shape).join(", ")} changed={spec === "v2"} />
        <Snippet title="서버의 실제 응답" body={Object.keys(SERVER_RESPONSE[server]).join(", ")} changed={server === "v2"} />
        <Snippet title="프론트가 손으로 쓴 타입" body={Object.keys(FRONTEND_TYPE.shape).join(", ")} changed={false} />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] table-fixed text-left text-sm">
          <thead className="border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700">
            <tr>
              <th className="w-36 py-2 pr-3 font-medium">목 관리 방식</th>
              {COLUMNS.map((column) => (
                <th key={column.key} className="py-2 pr-3 font-medium">
                  {column.label}
                </th>
              ))}
              <th className="w-20 py-2 font-medium">알게 되는 곳</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {LEVELS.map((level) => {
              const result = evaluate(level.id, event);
              return (
                <tr key={level.id}>
                  <td className="py-2 pr-3 align-top">
                    <span className="font-semibold">{level.name}</span>
                    <span className="block text-xs text-neutral-500">{level.how}</span>
                  </td>
                  {COLUMNS.map((column, index) => {
                    // 앞 단계에서 실패했으면 배포가 멈추므로 뒤 단계까지 가지 않는다
                    const stoppedBefore = COLUMNS.slice(0, index).some((previous) => result[previous.key].status === "fail");
                    return (
                      <td key={column.key} className="py-2 pr-3 align-top">
                        {stoppedBefore ? <p className="text-xs text-neutral-400">앞 단계에서 멈춤</p> : <Cell check={result[column.key]} />}
                      </td>
                    );
                  })}
                  <td className="py-2 align-top text-xs font-semibold" data-stat={`found-${level.id}`}>
                    {result.foundAt === "사용자" ? <span className="text-rose-700 dark:text-rose-400">사용자</span> : result.foundAt}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ToneResult outcome={OUTCOME[event]} />
    </LiveDemo>
  );
}

function Snippet({ title, body, changed }: { title: string; body: string; changed: boolean }) {
  return (
    <div className="rounded-md border border-neutral-200 px-3 py-2 dark:border-neutral-800">
      <p className="mb-1 font-sans text-[11px] text-neutral-500">
        {title}
        {changed && <span className="ml-1 font-semibold text-foreground">(바뀜)</span>}
      </p>
      <p>{body}</p>
    </div>
  );
}
