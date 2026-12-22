"use client";

import { useEffect, useState, useTransition, type ReactNode } from "react";
import { ErrorBoundary, getErrorMessage, useErrorBoundary, type FallbackProps } from "react-error-boundary";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo, type DemoTone } from "@/components/live-demo";

type Kind = "render" | "event" | "async";
type Result = "idle" | "caught" | "missed";

const KINDS: { kind: Kind; label: string }[] = [
  { kind: "render", label: "렌더링 중 에러" },
  { kind: "event", label: "이벤트 핸들러 에러" },
  { kind: "async", label: "비동기 에러" },
];

// 유형별 상태 표시: 색과 함께 글로도 구분한다
const RESULT_VIEW: Record<Result, { tone: DemoTone; label: string }> = {
  idle: { tone: "neutral", label: "아직 실행 안 함" },
  caught: { tone: "good", label: "잡힘 · 폴백 UI 표시" },
  missed: { tone: "bad", label: "통과 · 화면 그대로" },
};

// 방금 조작의 결과 한 문장 (조작 전에는 무엇을 하면 되는지 알려 준다)
const RESULT_SENTENCE: Record<Result, string> = {
  idle: "",
  caught: "에러 바운더리가 잡아서 폴백 UI가 떴습니다.",
  missed: "에러는 났지만 바운더리를 그냥 통과해 화면이 그대로입니다. 전역 이벤트로만 감지됩니다.",
};

// 에러 메시지 앞에 유형을 붙여 두어 어디서 잡혔는지 추적한다
const createError = (kind: Kind) => new Error(`${kind}: ${KINDS.find((k) => k.kind === kind)?.label}`);
const kindOf = (error: unknown): Kind | null => {
  const key = getErrorMessage(error)?.split(":")[0];
  return KINDS.some((k) => k.kind === key) ? (key as Kind) : null;
};

/** 100ms 뒤에 실패하는 저장 요청 흉내 */
function saveToServer(): Promise<never> {
  return new Promise((_, reject) => setTimeout(() => reject(createError("async")), 100));
}

/** 렌더링 중에 에러를 던지는 컴포넌트 */
function BrokenView(): ReactNode {
  throw createError("render");
}

/** 처리하지 않은 버전: 에러를 그냥 던진다 */
function UnhandledTriggers() {
  const [broken, setBroken] = useState(false);

  return (
    <div className="flex flex-wrap gap-2">
      {broken && <BrokenView />}
      <DemoButton variant="primary" data-kind="render" onClick={() => setBroken(true)}>
        렌더링 중 에러
      </DemoButton>
      <DemoButton
        data-kind="event"
        onClick={() => {
          // 이벤트 핸들러는 렌더링이 아니므로 에러 바운더리가 모른다
          throw createError("event");
        }}
      >
        이벤트 핸들러 에러
      </DemoButton>
      <DemoButton
        data-kind="async"
        onClick={async () => {
          // await 뒤의 에러는 React의 호출 스택 밖에서 발생한다
          await saveToServer();
        }}
      >
        비동기 에러
      </DemoButton>
    </div>
  );
}

/** 처리한 버전: 잡을 수 없는 에러를 바운더리로 넘긴다 */
function HandledTriggers() {
  const [broken, setBroken] = useState(false);
  const { showBoundary } = useErrorBoundary();
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex flex-wrap gap-2">
      {broken && <BrokenView />}
      <DemoButton variant="primary" data-kind="render" onClick={() => setBroken(true)}>
        렌더링 중 에러
      </DemoButton>
      <DemoButton
        data-kind="event"
        onClick={() => {
          try {
            throw createError("event");
          } catch (error) {
            // 직접 잡아서 가장 가까운 에러 바운더리로 넘긴다
            showBoundary(error);
          }
        }}
      >
        이벤트 핸들러 에러
      </DemoButton>
      <DemoButton
        data-kind="async"
        disabled={isPending}
        onClick={() => {
          // 트랜지션(Action) 안에서 던져진 에러는 React가 에러 바운더리로 보낸다
          startTransition(async () => {
            await saveToServer();
          });
        }}
      >
        {isPending ? "저장 중..." : "비동기 에러"}
      </DemoButton>
    </div>
  );
}

function Fallback({ error, resetErrorBoundary }: FallbackProps) {
  return (
    <div role="alert" data-fallback className="flex flex-wrap items-center gap-3 text-sm">
      <span className="text-neutral-800 dark:text-neutral-200">폴백 UI: {getErrorMessage(error)}</span>
      <DemoButton data-action="reset" onClick={resetErrorBoundary}>
        되돌리기
      </DemoButton>
    </div>
  );
}

/**
 * 세 가지 유형의 에러를 일으켜 에러 바운더리가 잡는지 확인한다.
 * handled=false: 에러를 그냥 던진다 / handled=true: showBoundary와 트랜지션으로 바운더리에 넘긴다
 */
export function ErrorKindsDemo({ handled }: { handled: boolean }) {
  const [results, setResults] = useState<Record<Kind, Result>>({ render: "idle", event: "idle", async: "idle" });
  // 가장 최근에 일어난 일: 결과 문장에 쓴다
  const [last, setLast] = useState<{ kind: Kind; result: Result } | null>(null);
  // key를 바꿔 에러 바운더리를 처음 상태로 되돌린다
  const [resetKey, setResetKey] = useState(0);

  const record = (error: unknown, result: Result) => {
    const kind = kindOf(error);
    if (!kind) return;
    setResults((prev) => ({ ...prev, [kind]: result }));
    setLast({ kind, result });
  };

  // 에러 바운더리를 통과한 에러는 전역 이벤트로만 관찰할 수 있다
  useEffect(() => {
    const onError = (event: ErrorEvent) => record(event.error, "missed");
    const onRejection = (event: PromiseRejectionEvent) => record(event.reason, "missed");
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  const lastLabel = last ? KINDS.find((k) => k.kind === last.kind)?.label : null;

  return (
    <LiveDemo
      title={handled ? "showBoundary와 트랜지션으로 넘긴 경우" : "에러를 그냥 던진 경우"}
      task="세 버튼을 위에서부터 하나씩 눌러, 어느 에러를 에러 바운더리가 잡는지 보세요. 폴백 UI가 뜨면 되돌리기를 누르고 다음 버튼을 누르세요."
      action={
        <DemoButton
          variant="quiet"
          onClick={() => {
            setResults({ render: "idle", event: "idle", async: "idle" });
            setLast(null);
            setResetKey((key) => key + 1);
          }}
        >
          처음으로
        </DemoButton>
      }
    >
      <div className="flex min-h-[5.5rem] items-center sm:min-h-9">
        <ErrorBoundary
          key={resetKey}
          FallbackComponent={Fallback}
          onError={(error) => record(error, "caught")}
        >
          {handled ? <HandledTriggers /> : <UnhandledTriggers />}
        </ErrorBoundary>
      </div>
      {/* 유형별 결과는 버튼 바로 아래에 모아 둔다 */}
      <dl className="space-y-2">
        {KINDS.map(({ kind, label }) => (
          <div key={kind} className="flex items-center gap-3 text-sm">
            <dt className="w-36 shrink-0 sm:w-40 text-neutral-700 dark:text-neutral-300">{label}</dt>
            <dd
              data-result={kind}
              data-value={results[kind]}
              className={`whitespace-nowrap rounded px-2 py-0.5 text-xs leading-5 font-medium ${DEMO_TONE[RESULT_VIEW[results[kind]].tone].pill}`}
            >
              {RESULT_VIEW[results[kind]].label}
            </dd>
          </div>
        ))}
      </dl>
      <DemoResult className="min-h-[7rem] sm:min-h-[3.5rem]">
        {last && lastLabel
          ? `${lastLabel}: ${RESULT_SENTENCE[last.result]}`
          : "버튼을 눌러 보세요. 어떤 에러를 바운더리가 잡았는지 여기에 한 문장으로 알려 줍니다."}
      </DemoResult>
    </LiveDemo>
  );
}
