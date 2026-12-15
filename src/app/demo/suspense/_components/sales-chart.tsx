"use client";

import { useEffect } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { mark } from "./marks";

// 월별 매출 (학습용 고정 데이터)
const SALES = [
  { month: "1월", sales: 412 },
  { month: "2월", sales: 388 },
  { month: "3월", sales: 455 },
  { month: "4월", sales: 501 },
  { month: "5월", sales: 476 },
  { month: "6월", sales: 538 },
  { month: "7월", sales: 590 },
  { month: "8월", sales: 563 },
  { month: "9월", sales: 611 },
  { month: "10월", sales: 642 },
  { month: "11월", sales: 698 },
  { month: "12월", sales: 735 },
];

/** 매출 차트. 차트 라이브러리(recharts)를 쓰므로 이 파일을 불러오면 라이브러리 전체가 따라온다. */
export default function SalesChart() {
  useEffect(() => mark("chart"), []);

  return (
    <div className="h-48 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={SALES} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
          <XAxis dataKey="month" fontSize={11} />
          <YAxis fontSize={11} />
          <Tooltip />
          <Area type="monotone" dataKey="sales" stroke="#525252" fill="#d4d4d4" isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
