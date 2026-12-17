"use client";

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { buttonClass, DemoCard, StatGrid, TraceTimeline } from "../../_components/demo-ui";
import type { TraceEntry } from "../../_components/flow-types";
import { afterFrame, afterPaint, createRecorder } from "../../_components/recorder";

export type PopoverVariant = "effect" | "layout";

const LABEL: Record<PopoverVariant, string> = {
  effect: "useEffect에서 위치 계산",
  layout: "useLayoutEffect에서 위치 계산",
};

const OPTIONS = ["이름 바꾸기", "복제하기", "삭제하기"];
const recorders = { effect: createRecorder(), layout: createRecorder() };

interface PopoverProps {
  areaRef: RefObject<HTMLDivElement | null>;
}

// 위치 계산을 어느 effect에서 하느냐만 다른 같은 팝오버를 만든다
function createPopover(variant: PopoverVariant, useMeasureEffect: typeof useEffect) {
  const recorder = recorders[variant];
  return function Popover({ areaRef }: PopoverProps) {
    const ref = useRef<HTMLUListElement>(null);
    const [placement, setPlacement] = useState<"bottom" | "top">("bottom");
    recorder.mark("react", placement === "bottom" ? "렌더 1: 아래쪽" : "렌더 2: 위쪽");

    useMeasureEffect(() => {
      // DOM에 붙은 뒤에야 크기를 알 수 있다
      const popover = ref.current!.getBoundingClientRect();
      const area = areaRef.current!.getBoundingClientRect();
      recorder.mark("react", `${variant === "effect" ? "useEffect" : "useLayoutEffect"}: 크기 재고 setPlacement`);
      if (popover.bottom > area.bottom) setPlacement("top");
    }, [areaRef]);

    useLayoutEffect(() => {
      if (placement === "top") recorder.mark("react", "커밋 2: 위쪽으로 이동");
    }, [placement]);

    return (
      <ul
        ref={ref}
        data-placement={placement}
        className={`absolute left-0 w-32 rounded-md border border-neutral-300 bg-background py-1 text-xs shadow-md dark:border-neutral-700 ${
          placement === "bottom" ? "top-full mt-1" : "bottom-full mb-1"
        }`}
      >
        {OPTIONS.map((option) => (
          <li key={option} className="px-3 py-1">
            {option}
          </li>
        ))}
      </ul>
    );
  };
}

const POPOVER = {
  effect: createPopover("effect", useEffect),
  layout: createPopover("layout", useLayoutEffect),
};

export function PopoverDemo({ variant }: { variant: PopoverVariant }) {
  const recorder = recorders[variant];
  const Popover = POPOVER[variant];
  const [open, setOpen] = useState(false);
  const [trace, setTrace] = useState<TraceEntry[] | null>(null);
  const [paint, setPaint] = useState<number | null>(null);
  const [opened, setOpened] = useState({ total: 0, wrong: 0 });
  const areaRef = useRef<HTMLDivElement>(null);

  const toggle = (clickedAt: number) => {
    setOpen((prev) => !prev);
    if (open) return;
    recorder.start(clickedAt);
    recorder.mark("loop", "click 핸들러");
    let wrong = 0;
    let firstPaint: number | null = null;
    // 페인트 직전(rAF)의 DOM이 그 프레임에 그려진다
    const frame = () => {
      const placement = areaRef.current!.querySelector<HTMLElement>("[data-placement]")?.dataset.placement;
      recorder.mark("browser", placement === "bottom" ? "프레임: 아래쪽이 그려짐" : "프레임: 위쪽이 그려짐");
      afterFrame((paintedAt) => {
        firstPaint ??= paintedAt - clickedAt;
      });
      if (placement === "bottom") {
        wrong = 1;
        requestAnimationFrame(frame);
        return;
      }
      afterPaint(() => {
        setTrace(recorder.stop());
        setPaint(firstPaint);
        setOpened((prev) => ({ total: prev.total + 1, wrong: prev.wrong + wrong }));
      });
    };
    requestAnimationFrame(frame);
  };

  return (
    <DemoCard label={LABEL[variant]}>
      <div
        ref={areaRef}
        className="flex h-36 items-end overflow-hidden rounded border border-dashed border-neutral-300 p-3 dark:border-neutral-700"
      >
        <div className="relative">
          <button
            type="button"
            data-run={variant}
            aria-expanded={open}
            onClick={(event) => toggle(event.timeStamp)}
            className={buttonClass}
          >
            더보기
          </button>
          {open && <Popover areaRef={areaRef} />}
        </div>
      </div>
      <StatGrid
        stats={[
          {
            metric: "wrongPaint",
            id: `wrong-${variant}`,
            value: opened.total ? `${opened.wrong} / ${opened.total}회` : null,
            warn: opened.wrong > 0,
          },
          { metric: "nextPaint", id: `paint-${variant}`, value: paint !== null ? `${paint.toFixed(1)}ms` : null },
        ]}
      />
      <TraceTimeline entries={trace} id={variant} />
    </DemoCard>
  );
}
