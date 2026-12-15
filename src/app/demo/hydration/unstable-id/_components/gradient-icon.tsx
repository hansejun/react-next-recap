"use client";

import { useEffect, useRef } from "react";

/** 그라데이션을 id로 참조하는 SVG 아이콘 (fill="url(#id)") */
export function GradientIcon({ id, from, to }: { id: string; from: string; to: string }) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    // React가 가진 id로 이 아이콘 안의 <linearGradient>를 찾을 수 있는가
    const found = document.getElementById(id);
    svg.setAttribute("data-audit-gradient", found && svg.contains(found) ? "ok" : "fail");
  }, [id]);

  return (
    <svg ref={svgRef} data-audit-icon width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="10" fill={`url(#${id})`} />
    </svg>
  );
}
