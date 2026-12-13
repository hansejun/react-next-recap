"use client";

import { useEffect, useState } from "react";
import { priceAt } from "../_lib/data";

/** 화면의 가격 데이터가 언제 만들어졌고, 지금의 실제 가격과 같은지 보여 준다. */
export function Freshness({ price, fetchedAt }: { price: number; fetchedAt: number }) {
  // 현재 시각은 브라우저에서만 읽는다 (서버 렌더 결과에 들어가면 안 되는 값)
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  if (now === null) return <p className="text-xs text-neutral-400">데이터 생성 시각 확인 중</p>;

  const age = Math.max(0, Math.round((now - fetchedAt) / 1000));
  const stale = priceAt(now) !== price;

  return (
    <p data-age={age} data-stale={stale} className={`text-xs ${stale ? "text-rose-600" : "text-emerald-700"}`}>
      {age}초 전 데이터 · {stale ? `지금 실제 가격은 ${priceAt(now).toLocaleString("ko-KR")}원` : "실제 가격과 일치"}
    </p>
  );
}
