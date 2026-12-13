"use client";

import { useEffect, useState, useTransition, type ReactNode } from "react";
import { ErrorBoundary, getErrorMessage, useErrorBoundary, type FallbackProps } from "react-error-boundary";

type Kind = "render" | "event" | "async";
type Result = "idle" | "caught" | "missed";

const KINDS: { kind: Kind; label: string }[] = [
  { kind: "render", label: "렌더링 중 에러" },
  { kind: "event", label: "이벤트 핸들러 에러" },
  { kind: "async", label: "비동기 에러" },
];

const RESULT_LABEL: Record<Result, string> = {
  idle: "아직 실행 안 함",
  caught: "에러 바운더리가 잡음 → 폴백 표시",
  missed: "바운더리 통과 → 화면 변화 없음 (전역 이벤트로만 감지)",
};

const buttonClass =
  "rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 disabled:opacity-50 dark:border-neutral-700 dark:hover:bg-neutral-900";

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
      <button type="button" data-kind="render" onClick={() => setBroken(true)} className={buttonClass}>
        렌더링 중 에러
      </button>
      <button
        type="button"
        data-kind="event"
        onClick={() => {
          // 이벤트 핸들러는 렌더링이 아니므로 에러 바운더리가 모른다
          throw createError("event");
        }}
        className={buttonClass}
      >
        이벤트 핸들러 에러
      </button>
      <button
        type="button"
        data-kind="async"
        onClick={async () => {
          // await 뒤의 에러는 React의 호출 스택 밖에서 발생한다
          await saveToServer();
        }}
        className={buttonClass}
      >
        비동기 에러
      </button>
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
      <button type="button" data-kind="render" onClick={() => setBroken(true)} className={buttonClass}>
        렌더링 중 에러
      </button>
      <button
        type="button"
        data-kind="event"
        onClick={() => {
          try {
            throw createError("event");
          } catch (error) {
            // 직접 잡아서 가장 가까운 에러 바운더리로 넘긴다
            showBoundary(error);
          }
        }}
        className={buttonClass}
      >
        이벤트 핸들러 에러
      </button>
      <button
        type="button"
        data-kind="async"
        disabled={isPending}
        onClick={() => {
          // 트랜지션(Action) 안에서 던져진 에러는 React가 에러 바운더리로 보낸다
          startTransition(async () => {
            await saveToServer();
          });
        }}
        className={buttonClass}
      >
        {isPending ? "저장 중..." : "비동기 에러"}
      </button>
    </div>
  );
}

function Fallback({ error, resetErrorBoundary }: FallbackProps) {
  return (
    <div role="alert" data-fallback className="flex flex-wrap items-center gap-3 text-sm">
      <span className="text-amber-700 dark:text-amber-400">폴백 UI: {getErrorMessage(error)}</span>
      <button type="button" data-action="reset" onClick={resetErrorBoundary} className={buttonClass}>
        되돌리기
      </button>
    </div>
  );
}

/**
 * 세 가지 유형의 에러를 일으켜 에러 바운더리가 잡는지 확인한다.
 * handled=false: 에러를 그냥 던진다 / handled=true: showBoundary와 트랜지션으로 바운더리에 넘긴다
 */
export function ErrorKindsDemo({ handled }: { handled: boolean }) {
  const [results, setResults] = useState<Record<Kind, Result>>({ render: "idle", event: "idle", async: "idle" });

  const record = (error: unknown, result: Result) => {
    const kind = kindOf(error);
    if (kind) setResults((prev) => ({ ...prev, [kind]: result }));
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

  return (
    <div className="space-y-3 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      <div className="flex min-h-8 items-center">
        <ErrorBoundary FallbackComponent={Fallback} onError={(error) => record(error, "caught")}>
          {handled ? <HandledTriggers /> : <UnhandledTriggers />}
        </ErrorBoundary>
      </div>
      <dl className="space-y-1 border-t border-neutral-200 pt-3 text-xs dark:border-neutral-800">
        {KINDS.map(({ kind, label }) => (
          <div key={kind} className="flex gap-2">
            <dt className="w-32 shrink-0 text-neutral-500">{label}</dt>
            <dd
              data-result={kind}
              data-value={results[kind]}
              className={
                results[kind] === "caught"
                  ? "text-emerald-700 dark:text-emerald-400"
                  : results[kind] === "missed"
                    ? "text-rose-600 dark:text-rose-400"
                    : "text-neutral-400"
              }
            >
              {RESULT_LABEL[results[kind]]}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
