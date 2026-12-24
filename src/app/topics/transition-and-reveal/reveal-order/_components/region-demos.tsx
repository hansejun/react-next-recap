"use client";

import { Suspense, use, useLayoutEffect, useRef, useState } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { fetchRegions, type Regions } from "./region-api";

function List({ title, items, onShown }: { title: string; items: Promise<string[]>; onShown: (title: string) => void }) {
  const values = use(items);
  useLayoutEffect(() => onShown(title), [items, onShown, title]);
  return (
    <section data-region={title}>
      <p className="font-semibold">{title}</p>
      <ul>
        {values.map((value) => (
          <li key={value}>{value}</li>
        ))}
      </ul>
    </section>
  );
}

const Loading = ({ children }: { children: string }) => <p className="text-neutral-500">{children}</p>;

interface LayoutProps {
  regions: Regions;
  onShown: (title: string) => void;
}

/** 영역마다 경계를 따로 둔다 */
function Separate({ regions, onShown }: LayoutProps) {
  return (
    <>
      <Suspense fallback={<Loading>예약을 불러오는 중</Loading>}>
        <List title="예약" items={regions.bookings} onShown={onShown} />
      </Suspense>
      <Suspense fallback={<Loading>할 일을 불러오는 중</Loading>}>
        <List title="할 일" items={regions.todos} onShown={onShown} />
      </Suspense>
    </>
  );
}

/** 경계 하나로 묶는다: 둘 다 준비되면 함께 나온다 */
function Together({ regions, onShown }: LayoutProps) {
  return (
    <Suspense fallback={<Loading>예약과 할 일을 불러오는 중</Loading>}>
      <List title="예약" items={regions.bookings} onShown={onShown} />
      <List title="할 일" items={regions.todos} onShown={onShown} />
    </Suspense>
  );
}

/** 할 일의 경계를 예약의 경계 안에 넣는다: 예약이 나온 뒤에 할 일이 나온다 */
function Nested({ regions, onShown }: LayoutProps) {
  return (
    <Suspense fallback={<Loading>예약을 불러오는 중</Loading>}>
      <List title="예약" items={regions.bookings} onShown={onShown} />
      <Suspense fallback={<Loading>할 일을 불러오는 중</Loading>}>
        <List title="할 일" items={regions.todos} onShown={onShown} />
      </Suspense>
    </Suspense>
  );
}

/** 할 일이 처음 나온 자리와 두 영역이 모두 나온 뒤의 자리를 비교해 밀린 거리를 잰다 */
function useRevealReport() {
  const box = useRef<HTMLDivElement>(null);
  const seen = useRef<{ order: string[]; todoTop: number }>({ order: [], todoTop: 0 });
  const [report, setReport] = useState<{ order: string[]; shift: number } | null>(null);

  const topOf = (title: string) => {
    const region = box.current?.querySelector(`[data-region="${title}"]`);
    return region && box.current ? region.getBoundingClientRect().top - box.current.getBoundingClientRect().top : 0;
  };

  const [onShown] = useState(() => (title: string) => {
    const { order } = seen.current;
    if (order.includes(title)) return;
    order.push(title);
    if (title === "할 일") seen.current.todoTop = topOf("할 일");
    if (order.length === 2) setReport({ order: [...order], shift: Math.round(topOf("할 일") - seen.current.todoTop) });
  });

  function reset() {
    seen.current = { order: [], todoTop: 0 };
    setReport(null);
  }
  return { box, onShown, report, reset };
}

const describe = (report: { order: string[]; shift: number } | null) =>
  !report
    ? "두 영역이 모두 나오면 결과가 여기에 나옵니다."
    : report.shift > 0
      ? `할 일이 먼저 나왔다가 예약이 나오면서 ${report.shift}px 밀렸습니다.`
      : "할 일의 자리가 한 번도 바뀌지 않았습니다.";

export function SeparateDemo() {
  const [run, setRun] = useState<{ id: number; regions: Regions } | null>(null);
  const { box, onShown, report, reset } = useRevealReport();
  return (
    <LiveDemo title="영역마다 Suspense를 따로 둔 경우" task="'상세 정보 열기'를 누르고 할 일의 자리가 바뀌는지 보세요.">
      <DemoButton
        variant="primary"
        data-action="separate-open"
        onClick={() => {
          reset();
          setRun({ id: (run?.id ?? 0) + 1, regions: fetchRegions("bookings") });
        }}
      >
        {run ? "다시 열기" : "상세 정보 열기"}
      </DemoButton>
      <div
        ref={box}
        className={`min-h-56 space-y-3 rounded-md border p-3 text-sm leading-6 ${
          DEMO_TONE[report && report.shift > 0 ? "bad" : "neutral"].card
        }`}
      >
        {run ? <Separate key={run.id} regions={run.regions} onShown={onShown} /> : "아직 열지 않았습니다"}
      </div>
      <DemoResult>
        <span data-stat="separate-result">{describe(report)}</span>
      </DemoResult>
    </LiveDemo>
  );
}

export function OrderedDemo() {
  const [run, setRun] = useState<{ id: number; regions: Regions } | null>(null);
  const together = useRevealReport();
  const nested = useRevealReport();
  const open = (slow: "bookings" | "todos") => {
    together.reset();
    nested.reset();
    setRun({ id: (run?.id ?? 0) + 1, regions: fetchRegions(slow) });
  };
  const layouts = [
    { name: "together", title: "경계 하나로 묶기", Layout: Together, ...together },
    { name: "nested", title: "경계를 중첩하기", Layout: Nested, ...nested },
  ];
  return (
    <LiveDemo title="경계의 위치를 바꾼 경우" task="두 버튼을 차례로 누르고, 영역이 나오는 순서를 비교하세요.">
      <div className="flex flex-wrap gap-2">
        <DemoButton variant="primary" data-action="ordered-bookings" onClick={() => open("bookings")}>
          예약이 늦을 때
        </DemoButton>
        <DemoButton data-action="ordered-todos" onClick={() => open("todos")}>
          할 일이 늦을 때
        </DemoButton>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {layouts.map(({ name, title, Layout, box, onShown, report }) => (
          <div key={name} className="space-y-2">
            <p className="text-sm font-semibold">{title}</p>
            <div ref={box} data-stat={`${name}-box`} className={`min-h-56 space-y-3 rounded-md border p-3 text-sm leading-6 ${DEMO_TONE.neutral.card}`}>
              {run ? <Layout key={run.id} regions={run.regions} onShown={onShown} /> : "아직 열지 않았습니다"}
            </div>
            <p className="min-h-10 text-sm" data-stat={`${name}-result`}>
              {describe(report)}
            </p>
          </div>
        ))}
      </div>
      <DemoResult>
        {together.report && nested.report
          ? "두 방식 모두 읽던 내용이 밀리지 않았습니다."
          : "버튼을 누르면 두 방식을 함께 비교할 수 있습니다."}
      </DemoResult>
    </LiveDemo>
  );
}
