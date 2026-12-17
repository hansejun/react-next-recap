"use client";

import { Suspense, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { Emph, Hint, ResultLine, StatTiles } from "../../_components/demo-parts";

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
    <LiveDemo
      title={VARIANT_LABEL[variant]}
      task="'쿠폰 위젯 열기'를 눌러 보세요. 위젯이 처음부터 꾸며진 모습으로 나타나는지, 스타일 없는 모습이 먼저 보이는지 보세요."
    >
      <div>
        <DemoButton variant={open ? "outline" : "primary"} data-action={`coupon-${variant}`} onClick={toggle}>
          {open ? "닫고 처음부터" : "쿠폰 위젯 열기"}
        </DemoButton>
      </div>
      <div className="min-h-[90px]">
        {open && (
          <Suspense fallback={<WidgetFallback />}>
            <CouponWidget href={href} variant={variant} onStyled={onStyled} />
          </Suspense>
        )}
      </div>
      <ResultLine>
        {!metrics ? (
          <Hint>위젯을 열면 스타일 없이 보인 시간이 여기에 나옵니다.</Hint>
        ) : metrics.unstyled >= 100 ? (
          <>
            스타일이 없는 날것의 위젯이 <Emph tone="bad">{metrics.unstyled}ms 동안 먼저 보인 뒤</Emph> 모양이 바뀌었습니다.
          </>
        ) : (
          <>
            위젯이 <Emph tone="good">처음부터 스타일이 적용된 모습으로</Emph> 나타났습니다. 버튼을 누르고 {metrics.open}ms 뒤에 보였습니다.
          </>
        )}
      </ResultLine>
      <StatTiles
        items={[
          { metric: "unstyled", value: metrics && `${metrics.unstyled}ms`, attr: { "data-unstyled": variant }, tone: metrics ? (metrics.unstyled >= 100 ? "bad" : "good") : undefined },
          { metric: "widgetOpen", value: metrics && `${metrics.open}ms`, attr: { "data-open": variant } },
        ]}
      />
    </LiveDemo>
  );
}
