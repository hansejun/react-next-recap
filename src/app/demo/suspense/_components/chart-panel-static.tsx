"use client";

import { useEffect, useState } from "react";
import { mark } from "./marks";
import { chartButtonClass } from "./orders-view";
// 정적 import: 차트를 열지 않아도 recharts 전체가 이 페이지의 초기 JS에 포함된다
import SalesChart from "./sales-chart";

export function ChartPanelStatic() {
  const [open, setOpen] = useState(false);
  // 버튼이 하이드레이션되어 클릭에 반응하기 시작한 시각
  useEffect(() => mark("interactive"), []);

  return (
    <section className="space-y-2 rounded-md border border-neutral-200 p-3">
      <button
        type="button"
        data-action="open-chart"
        onClick={() => {
          mark("chartClick");
          setOpen(true);
        }}
        className={chartButtonClass}
      >
        매출 차트 열기
      </button>
      {open && <SalesChart />}
    </section>
  );
}
