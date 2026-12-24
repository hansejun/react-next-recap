"use client";

import { useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";

const field = "mt-1 block w-full rounded-md border border-neutral-400 bg-background px-3 py-2 dark:border-neutral-600";

function Field({ label, value, onChange, action }: { label: string; value: string; onChange: (value: string) => void; action: string }) {
  return (
    <label className="block text-sm">
      {label}
      <input className={field} data-action={action} value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function ConditionalForm({ withCoupon }: { withCoupon: boolean }) {
  const [memo, setMemo] = useState("");
  let coupon = null;
  if (withCoupon) {
    // 규칙을 어기면 생기는 오류를 보여 주려고 조건문 안에서 부른다
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const [code, setCode] = useState("");
    coupon = <Field label="쿠폰 번호" action="bad-code" value={code} onChange={setCode} />;
  }
  return (
    <>
      <Field label="배송 메모" action="bad-memo" value={memo} onChange={setMemo} />
      {coupon}
    </>
  );
}

function CouponField() {
  const [code, setCode] = useState("");
  return <Field label="쿠폰 번호" action="good-code" value={code} onChange={setCode} />;
}

function SplitForm({ withCoupon }: { withCoupon: boolean }) {
  const [memo, setMemo] = useState("");
  return (
    <>
      <Field label="배송 메모" action="good-memo" value={memo} onChange={setMemo} />
      {withCoupon && <CouponField />}
    </>
  );
}

function Frame({ name, title, Form }: { name: string; title: string; Form: typeof SplitForm }) {
  const [withCoupon, setWithCoupon] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  function toggle() {
    setWithCoupon(!withCoupon);
    setMessage(null);
  }

  return (
    <LiveDemo title={title} task="배송 메모를 입력한 뒤 '쿠폰 쓰기'를 누르세요.">
      <DemoButton variant="primary" data-action={`${name}-toggle`} aria-pressed={withCoupon} onClick={toggle}>
        {withCoupon ? "쿠폰 쓰지 않기" : "쿠폰 쓰기"}
      </DemoButton>
      <div className={`min-h-44 space-y-3 rounded-md border p-3 ${DEMO_TONE[message ? "bad" : "neutral"].card}`}>
        <ErrorBoundary
          resetKeys={[withCoupon]}
          onError={(error) => setMessage(error instanceof Error ? error.message : String(error))}
          fallbackRender={() => <p className="text-sm font-semibold">주문서를 표시할 수 없습니다</p>}
        >
          <Form withCoupon={withCoupon} />
        </ErrorBoundary>
      </div>
      <DemoResult className="min-h-24">
        <span data-stat={`${name}-result`}>
          {message ? (
            <>
              React 오류: <code className="text-xs break-all">{message}</code>
            </>
          ) : withCoupon ? (
            "쿠폰 칸이 나타났고 배송 메모도 그대로입니다."
          ) : (
            "쿠폰 쓰기를 누르면 결과가 여기에 나옵니다."
          )}
        </span>
      </DemoResult>
    </LiveDemo>
  );
}

export function ConditionalHookDemo() {
  return <Frame name="bad" title="조건문 안에서 useState를 부른 경우" Form={ConditionalForm} />;
}

export function SplitComponentDemo() {
  return <Frame name="good" title="쿠폰 칸을 컴포넌트로 나눈 경우" Form={SplitForm} />;
}
