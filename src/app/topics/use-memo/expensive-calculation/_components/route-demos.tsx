"use client";

import { useMemo, useState } from "react";
import { Term } from "@/components/term";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { DELAY } from "./metrics";
import { planRoutes, type Route } from "./route";

const COLORS = ["bg-sky-600", "bg-emerald-700", "bg-violet-600"];

interface MapState {
  batch: number;
  setBatch: (batch: number) => void;
  color: number;
  setColor: (color: number) => void;
}

function useMapState(): MapState {
  const [batch, setBatch] = useState(0);
  const [color, setColor] = useState(0);
  return { batch, setBatch, color, setColor };
}

function RouteView({ name, title, routes, map }: { name: string; title: string; routes: Route[]; map: MapState }) {
  const [last, setLast] = useState<{ label: string; ms: number } | null>(null);

  // 클릭한 시각부터 다음 화면이 그려진 직후까지 잰다
  function measure(label: string, event: React.MouseEvent, update: () => void) {
    const startedAt = event.timeStamp;
    update();
    requestAnimationFrame(() => {
      setTimeout(() => setLast({ label, ms: Math.round(performance.now() - startedAt) }));
    });
  }

  return (
    <LiveDemo title={title} task="'선 색 바꾸기'를 여러 번 누르고 걸린 시간을 보세요.">
      <div className="flex flex-wrap gap-2">
        <DemoButton
          variant="primary"
          data-action={`${name}-color`}
          onClick={(event) => measure("선 색", event, () => map.setColor((map.color + 1) % COLORS.length))}
        >
          선 색 바꾸기
        </DemoButton>
        <DemoButton
          data-action={`${name}-batch`}
          onClick={(event) => measure("배송지", event, () => map.setBatch(map.batch + 1))}
        >
          다음 배송 묶음
        </DemoButton>
      </div>
      <ul className="space-y-2 text-xs">
        {routes.map((route, vehicle) => (
          <li key={vehicle} className={`rounded px-3 py-2 leading-5 font-medium text-white ${COLORS[map.color]}`}>
            차량 {vehicle + 1}: {route.order.join(" → ")}
          </li>
        ))}
      </ul>
      <p className={`rounded-md border p-3 text-sm ${DEMO_TONE.neutral.card}`}>
        <Term description={DELAY.description}>{DELAY.name}</Term>{" "}
        <strong className="font-mono text-lg tabular-nums" data-stat={`${name}-delay`}>
          {last ? last.ms : "-"}
        </strong>
        ms
      </p>
      <DemoResult>
        {last === null
          ? "버튼을 누르면 걸린 시간이 나옵니다."
          : last.label === "배송지"
            ? "배송지가 바뀌어 경로를 다시 계산했습니다."
            : name === "plain"
              ? "선 색만 바꿨는데 경로도 다시 계산했습니다."
              : "경로는 저장한 결과를 쓰고 선 색만 바꿨습니다."}
      </DemoResult>
    </LiveDemo>
  );
}

export function PlainRouteDemo() {
  const map = useMapState();
  const routes = planRoutes(map.batch);
  return <RouteView name="plain" title="렌더할 때마다 계산하는 경우" routes={routes} map={map} />;
}

export function MemoRouteDemo() {
  const map = useMapState();
  const routes = useMemo(() => planRoutes(map.batch), [map.batch]);
  return <RouteView name="memo" title="useMemo로 결과를 다시 쓰는 경우" routes={routes} map={map} />;
}
