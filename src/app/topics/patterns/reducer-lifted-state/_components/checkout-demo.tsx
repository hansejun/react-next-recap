"use client";

import { useEffect, useLayoutEffect, useReducer, useRef, useState } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { Term } from "@/components/term";
import { checkoutReducer, type CheckoutState } from "./cart-reducer";
import { METRIC } from "./metrics";

export type Variant = "bad" | "good";

const VARIANT_LABEL: Record<Variant, string> = {
  bad: "useState 여러 개 (isLoading, error, data)",
  good: "Discriminated Union + reducer",
};

const counters: Record<Variant, { impossible: number }> = {
  bad: { impossible: 0 },
  good: { impossible: 0 },
};

/** 결제 요청 흉내: 첫 시도는 실패하고, 재시도부터 성공한다 */
function requestPayment(attempt: number) {
  return new Promise<string>((resolve, reject) => {
    setTimeout(() => (attempt === 1 ? reject(new Error("카드 승인에 실패했습니다")) : resolve("주문번호 A-1024")), 300);
  });
}

interface ViewProps {
  variant: Variant;
  loading: boolean;
  error: string | null;
  receipt: string | null;
  onPay: () => void;
  onReset: () => void;
}

/** 두 방식이 같은 화면 코드를 쓴다. 표시 요소(data-flag)를 DOM에서 세어 불가능한 상태를 감지한다 */
function CheckoutView({ variant, loading, error, receipt, onPay, onReset }: ViewProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (rootRef.current && rootRef.current.querySelectorAll("[data-flag]").length > 1) {
      counters[variant].impossible += 1;
    }
  });

  const idle = !loading && !error && !receipt;
  return (
    <div ref={rootRef} data-checkout-view={variant} className="space-y-3">
      <div className="flex items-center gap-2">
        <DemoButton
          variant="primary"
          data-action={`pay-${variant}`}
          disabled={loading || receipt !== null}
          onClick={onPay}
        >
          {error ? "다시 시도" : "결제하기"}
        </DemoButton>
        {receipt && (
          <DemoButton onClick={onReset}>처음부터</DemoButton>
        )}
      </div>
      <div className="min-h-12 space-y-1 text-sm">
        {loading && (
          <p data-flag="loading" className="text-neutral-700 dark:text-neutral-300">
            결제 처리 중...
          </p>
        )}
        {error && (
          <p data-flag="error" className="text-rose-700 dark:text-rose-300">
            {error}
          </p>
        )}
        {receipt && (
          <p data-flag="data" className="text-emerald-700 dark:text-emerald-300">
            결제 완료 ({receipt})
          </p>
        )}
      </div>
      <DemoResult className="min-h-[5.25rem]">
        {idle ? (
          <p>
            결제하기를 누르면 첫 시도는 실패합니다. 그다음 <strong>다시 시도</strong>를 눌러, 화면에 동시에 뜨면 안 되는 표시가 같이 뜨는지
            보세요.
          </p>
        ) : loading && error ? (
          <p>
            <span className={`mr-2 rounded px-1.5 py-0.5 text-xs font-semibold ${DEMO_TONE.bad.pill}`}>있을 수 없는 상태</span>
            결제 처리 중인데 이전 오류도 함께 보입니다.
          </p>
        ) : receipt && error ? (
          <p>
            <span className={`mr-2 rounded px-1.5 py-0.5 text-xs font-semibold ${DEMO_TONE.bad.pill}`}>있을 수 없는 상태</span>
            결제가 끝났는데 이전 오류가 그대로 남아 있습니다.
          </p>
        ) : loading ? (
          <p>결제 처리 중입니다. 화면에는 이 표시 하나만 보입니다.</p>
        ) : error ? (
          <p>첫 시도가 실패했습니다. 다시 시도를 눌러 보세요.</p>
        ) : (
          <p>
            <span className={`mr-2 rounded px-1.5 py-0.5 text-xs font-semibold ${DEMO_TONE.good.pill}`}>정상</span>
            결제가 완료됐고, 화면에는 완료 표시 하나만 보입니다.
          </p>
        )}
      </DemoResult>
    </div>
  );
}

/** 나쁜 예: 독립된 state 세 개. 재시도에서 setError(null)을 깜빡했다 */
function BadCheckout() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<string | null>(null);
  const attempts = useRef(0);

  async function pay() {
    attempts.current += 1;
    // 재시도할 때 setError(null)을 빠뜨렸다
    setIsLoading(true);
    try {
      setReceipt(await requestPayment(attempts.current));
    } catch (e) {
      setError(e instanceof Error ? e.message : "알 수 없는 오류");
    } finally {
      setIsLoading(false);
    }
  }

  function reset() {
    attempts.current = 0;
    setError(null);
    setReceipt(null);
  }

  return (
    <CheckoutView variant="bad" loading={isLoading} error={error} receipt={receipt} onPay={pay} onReset={reset} />
  );
}

const IDLE: CheckoutState = { status: "idle" };

/** 좋은 예: status 하나가 상태 전체를 결정한다 */
function GoodCheckout() {
  const [state, dispatch] = useReducer(checkoutReducer, IDLE);
  const attempts = useRef(0);

  async function pay() {
    attempts.current += 1;
    dispatch({ type: "checkout/start" });
    try {
      dispatch({ type: "checkout/success", receipt: await requestPayment(attempts.current) });
    } catch (e) {
      dispatch({ type: "checkout/fail", error: e instanceof Error ? e.message : "알 수 없는 오류" });
    }
  }

  function reset() {
    attempts.current = 0;
    dispatch({ type: "checkout/reset" });
  }

  return (
    <CheckoutView
      variant="good"
      loading={state.status === "loading"}
      error={state.status === "error" ? state.error : null}
      receipt={state.status === "success" ? state.receipt : null}
      onPay={pay}
      onReset={reset}
    />
  );
}

/** 지표 표시. 250ms마다 갱신하는 state를 여기에만 두어, 갱신이 결제 화면을 다시 렌더하지 않게 한다. */
function VariantStats({ variant }: { variant: Variant }) {
  const [impossible, setImpossible] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setImpossible(counters[variant].impossible), 250);
    return () => clearInterval(timer);
  }, [variant]);

  return (
    <dl>
      <dt className="text-xs text-neutral-600 dark:text-neutral-400">
        <Term description={METRIC.impossibleRenders.description}>{METRIC.impossibleRenders.name}</Term>
      </dt>
      <dd
        data-stat={`impossible-${variant}`}
        className={`font-mono text-base font-semibold tabular-nums ${impossible > 0 ? "text-rose-600 dark:text-rose-400" : ""}`}
      >
        {impossible}
      </dd>
    </dl>
  );
}

function VariantPanel({ variant }: { variant: Variant }) {
  return (
    <div className="space-y-3 rounded-md border border-neutral-300 p-3 dark:border-neutral-700">
      <p className="text-sm font-semibold">{VARIANT_LABEL[variant]}</p>
      {variant === "bad" ? <BadCheckout /> : <GoodCheckout />}
      <VariantStats variant={variant} />
    </div>
  );
}

/** 결제 실패 → 재시도 흐름에서 상태 표현 방식을 비교한다 */
export function CheckoutDemo({ variants }: { variants: Variant[] }) {
  return (
    <LiveDemo
      title="결제 실패 후 재시도"
      task={
        <>
          <strong>결제하기</strong>를 누르고, 실패하면 <strong>다시 시도</strong>를 눌러 보세요.
        </>
      }
    >
      <div className={`grid gap-3 ${variants.length > 1 ? "sm:grid-cols-2" : ""}`}>
        {variants.map((variant) => (
          <VariantPanel key={variant} variant={variant} />
        ))}
      </div>
    </LiveDemo>
  );
}
