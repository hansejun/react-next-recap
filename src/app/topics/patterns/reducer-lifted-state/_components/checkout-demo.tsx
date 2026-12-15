"use client";

import { useEffect, useLayoutEffect, useReducer, useRef, useState } from "react";
import { Term } from "@/components/term";
import { checkoutReducer, type CheckoutState } from "./cart-reducer";
import { METRIC } from "./metrics";

export type Variant = "bad" | "good";

const VARIANT_LABEL: Record<Variant, string> = {
  bad: "useState 여러 개 (isLoading, error, data)",
  good: "판별 유니온 + reducer",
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

const buttonClass =
  "rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 disabled:opacity-40 dark:border-neutral-700 dark:hover:bg-neutral-900";

/** 두 방식이 같은 화면 코드를 쓴다. 표시 요소(data-flag)를 DOM에서 세어 불가능한 상태를 감지한다 */
function CheckoutView({ variant, loading, error, receipt, onPay, onReset }: ViewProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (rootRef.current && rootRef.current.querySelectorAll("[data-flag]").length > 1) {
      counters[variant].impossible += 1;
    }
  });

  return (
    <div ref={rootRef} data-checkout-view={variant} className="space-y-2">
      <div className="flex items-center gap-2">
        <button
          type="button"
          data-action={`pay-${variant}`}
          disabled={loading || receipt !== null}
          onClick={onPay}
          className={buttonClass}
        >
          {error ? "다시 시도" : "결제하기"}
        </button>
        {receipt && (
          <button type="button" onClick={onReset} className={buttonClass}>
            처음부터
          </button>
        )}
      </div>
      <div className="min-h-12 space-y-1 text-xs">
        {loading && (
          <p data-flag="loading" className="text-neutral-500">
            결제 처리 중...
          </p>
        )}
        {error && (
          <p data-flag="error" className="text-rose-600 dark:text-rose-400">
            {error}
          </p>
        )}
        {receipt && (
          <p data-flag="data" className="text-emerald-600 dark:text-emerald-400">
            결제 완료 ({receipt})
          </p>
        )}
      </div>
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
    <dl className="border-t border-neutral-200 pt-2 dark:border-neutral-800">
      <dt className="text-xs text-neutral-500">
        <Term description={METRIC.impossibleRenders.description}>{METRIC.impossibleRenders.name}</Term>
      </dt>
      <dd
        data-stat={`impossible-${variant}`}
        className={`font-mono tabular-nums ${impossible > 0 ? "text-rose-600 dark:text-rose-400" : ""}`}
      >
        {impossible}
      </dd>
    </dl>
  );
}

function VariantPanel({ variant }: { variant: Variant }) {
  return (
    <div className="space-y-3 rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
      <p className="font-mono text-xs text-neutral-500">{VARIANT_LABEL[variant]}</p>
      {variant === "bad" ? <BadCheckout /> : <GoodCheckout />}
      <VariantStats variant={variant} />
    </div>
  );
}

/** 결제 실패 → 재시도 흐름에서 상태 표현 방식을 비교한다 */
export function CheckoutDemo({ variants }: { variants: Variant[] }) {
  return (
    <div className={`grid gap-3 ${variants.length > 1 ? "sm:grid-cols-2" : ""}`}>
      {variants.map((variant) => (
        <VariantPanel key={variant} variant={variant} />
      ))}
    </div>
  );
}
