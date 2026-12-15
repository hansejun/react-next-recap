"use client";

import { Suspense, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { Term } from "@/components/term";
import { METRIC } from "../../_components/metric-definitions";

export type StyleVariant = "plain" | "precedence";

const VARIANT_LABEL: Record<StyleVariant, string> = {
  plain: '<link rel="stylesheet">',
  precedence: '<link rel="stylesheet" precedence>',
};

interface OpenMetrics {
  /** 위젯이 스타일 없이 보인 시간 */
  unstyled: number;
  /** 버튼을 누른 순간부터 스타일이 적용된 위젯이 보이기까지 */
  open: number;
}

/** 자기 스타일 파일을 따로 가진 쿠폰 위젯 */
function CouponWidget({
  href,
  variant,
  onStyled,
}: {
  href: string;
  variant: StyleVariant;
  onStyled: (unstyled: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reportStyled = useEffectEvent(onStyled);

  // 위젯이 화면에 들어온 순간부터 스타일이 적용될 때까지 매 프레임 확인한다
  useLayoutEffect(() => {
    const mountedAt = performance.now();
    let frame = 0;
    const check = () => {
      const el = ref.current;
      if (el && getComputedStyle(el).getPropertyValue("--styled").trim() === "1") {
        reportStyled(Math.round(performance.now() - mountedAt));
        return;
      }
      frame = requestAnimationFrame(check);
    };
    check();
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <>
      {variant === "precedence" ? (
        // precedence가 있으면 React가 <head>로 옮기고, 스타일시트를 다 받을 때까지 이 경계를 보여 주지 않는다
        <link rel="stylesheet" href={href} precedence="suspense-demo" />
      ) : (
        // precedence가 없으면 그 자리에 그대로 넣는다. 위젯은 바로 보이고 스타일은 나중에 입혀진다.
        <link rel="stylesheet" href={href} />
      )}
      <div ref={ref} className="coupon-card">
        <span className="coupon-card__rate">15%</span>
        <span className="coupon-card__body">
          <span className="coupon-card__title">첫 구매 할인 쿠폰</span>
          <span className="coupon-card__hint">원두 2봉 이상 · 12월 31일까지</span>
        </span>
        <button type="button" className="coupon-card__button">
          받기
        </button>
      </div>
    </>
  );
}

function WidgetFallback() {
  return <div className="h-[68px] animate-pulse rounded-xl bg-neutral-100 dark:bg-neutral-900" />;
}

export function CouponDemo({ variant }: { variant: StyleVariant }) {
  const [open, setOpen] = useState(false);
  const [version, setVersion] = useState(1);
  const [metrics, setMetrics] = useState<OpenMetrics | null>(null);
  const clickedAt = useRef(0);
  // 데모마다, 다시 할 때마다 다른 주소를 써서 캐시되지 않은 상태로 만든다
  const href = `/topics/suspense/api/widget-css?variant=${variant}&v=${version}`;

  const toggle = () => {
    if (open) {
      setOpen(false);
      setVersion((v) => v + 1);
      return;
    }
    clickedAt.current = performance.now();
    setMetrics(null);
    setOpen(true);
  };

  const onStyled = (unstyled: number) =>
    setMetrics({ unstyled, open: Math.round(performance.now() - clickedAt.current) });

  return (
    <div className="space-y-3 rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
      <p className="font-mono text-xs text-neutral-500">{VARIANT_LABEL[variant]}</p>
      <button
        type="button"
        data-action={`coupon-${variant}`}
        onClick={toggle}
        className="rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
      >
        {open ? "닫고 처음부터" : "쿠폰 위젯 열기"}
      </button>
      <div className="min-h-[68px]">
        {open && (
          <Suspense fallback={<WidgetFallback />}>
            <CouponWidget href={href} variant={variant} onStyled={onStyled} />
          </Suspense>
        )}
      </div>
      <dl className="grid grid-cols-2 gap-2 border-t border-neutral-200 pt-2 dark:border-neutral-800">
        <div>
          <dt className="text-xs text-neutral-500">
            <Term description={METRIC.unstyled.description}>{METRIC.unstyled.name}</Term>
          </dt>
          <dd data-unstyled={variant} className="font-mono tabular-nums">
            {metrics ? `${metrics.unstyled}ms` : "-"}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-neutral-500">
            <Term description={METRIC.widgetOpen.description}>{METRIC.widgetOpen.name}</Term>
          </dt>
          <dd data-open={variant} className="font-mono tabular-nums">
            {metrics ? `${metrics.open}ms` : "-"}
          </dd>
        </div>
      </dl>
    </div>
  );
}
