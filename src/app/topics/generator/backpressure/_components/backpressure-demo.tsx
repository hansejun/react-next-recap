"use client";

import { useEffect, useRef, useState } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { fmt, Meter, StatGrid, StatusPill, Verdict } from "../../_components/demo-ui";
import { emptyStats, runPull, runPush, type Stats } from "./event-pipe";

export type BackpressureVariant = "push" | "pull";

export const RUN_MS = 3_000;

const VARIANT_TITLE: Record<BackpressureVariant, string> = {
  push: "push: setInterval이 배열 대기열에 이벤트를 밀어 넣는 방식",
  pull: "pull: for await (const e of logEvents())가 요청할 때만 이벤트를 만드는 방식",
};

// 대기열 막대의 끝. push가 3초 동안 쌓는 양(450건)이다
const QUEUE_SCALE = 450;

export function BackpressureDemo({ variant }: { variant: BackpressureVariant }) {
  const [snapshot, setSnapshot] = useState<Stats | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const stop = useRef<(() => void) | null>(null);

  useEffect(() => () => stop.current?.(), []);

  const start = () => {
    const stats = emptyStats();
    stop.current = variant === "push" ? runPush(stats) : runPull(stats);
    setSnapshot(null);
    setElapsed(0);
    setRunning(true);
    // 100ms마다 화면에 옮기고, 3초 뒤 멈춘다
    const startedAt = performance.now();
    const timer = setInterval(() => {
      const spent = performance.now() - startedAt;
      setSnapshot({ ...stats });
      setElapsed(Math.min(spent, RUN_MS));
      if (spent >= RUN_MS) {
        clearInterval(timer);
        stop.current?.();
        stop.current = null;
        setRunning(false);
      }
    }, 100);
  };

  const done = !running && snapshot !== null;
  const piled = (snapshot?.maxQueue ?? 0) > 10;
  const tone = done ? (piled ? "bad" : "good") : "neutral";
  const state = running ? "running" : done ? "done" : "idle";

  return (
    <LiveDemo
      title={VARIANT_TITLE[variant]}
      task="'3초 동안 실행'을 누르고, 이벤트가 대기열에 쌓이는지 보세요. 생산은 5ms마다, 한 건 전송은 20ms 걸립니다."
    >
      <div className="flex flex-wrap items-center gap-3">
        <DemoButton variant="primary" data-action={`run-${variant}`} onClick={start} disabled={running}>
          {running ? "실행 중..." : "3초 동안 실행"}
        </DemoButton>
        <StatusPill state={state} labels={["대기", "실행 중", "완료"]} />
      </div>
      <div className="space-y-3">
        <Meter
          label="대기열 (만들었지만 아직 못 보낸 이벤트)"
          valueText={`${snapshot ? fmt(snapshot.queue) : 0}건`}
          ratio={snapshot ? snapshot.queue / QUEUE_SCALE : 0}
          tone={snapshot && snapshot.queue > 10 ? "bad" : "neutral"}
        />
        <Meter label="실행 시간" valueText={`${(elapsed / 1000).toFixed(1)} / ${RUN_MS / 1000}초`} ratio={elapsed / RUN_MS} />
      </div>
      <StatGrid
        stats={[
          { metric: "maxQueue", id: `queue-${variant}`, value: snapshot ? `${fmt(snapshot.maxQueue)}건` : null, tone },
          { metric: "latency", id: `latency-${variant}`, value: snapshot ? `${fmt(Math.round(snapshot.latency))}ms` : null, tone },
          {
            metric: "consumed",
            id: `consumed-${variant}`,
            value: snapshot ? `${fmt(snapshot.consumed)} / ${fmt(snapshot.produced)}건` : null,
          },
        ]}
      />
      <Verdict tone={tone}>
        {running
          ? `실행 중입니다. 지금까지 ${snapshot ? fmt(snapshot.produced) : 0}건을 만들고 ${snapshot ? fmt(snapshot.consumed) : 0}건을 보냈습니다. 3초가 지나면 결과가 정리됩니다.`
          : !snapshot
            ? "버튼을 누르면 3초 동안 이벤트를 만들고 보냅니다. 대기열이 0건에 가까울수록 좋습니다."
            : piled
              ? `생산자가 ${fmt(snapshot.produced)}건을 만들었지만 ${fmt(snapshot.consumed)}건만 보냈습니다. 대기열은 최대 ${fmt(snapshot.maxQueue)}건까지 메모리에 쌓였고, 마지막으로 보낸 이벤트는 만들어진 지 ${fmt(Math.round(snapshot.latency))}ms가 지난 것이었습니다.`
              : `만든 ${fmt(snapshot.produced)}건을 거의 그대로 보냈고 대기열은 최대 ${fmt(snapshot.maxQueue)}건이었습니다. 소비자가 요청할 때만 이벤트를 만들기 때문에 쌓일 틈이 없고, 지연도 ${fmt(Math.round(snapshot.latency))}ms입니다.`}
      </Verdict>
    </LiveDemo>
  );
}
