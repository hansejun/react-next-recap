"use client";

import { Suspense, use, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Term } from "@/components/term";
import { METRIC } from "../../_components/metric-definitions";
import { initCount, initMapsSdk, loadMapsSdk, type MapsSdk } from "./maps-sdk";

export type SdkVariant = "effect" | "suspense";

const VARIANT_LABEL: Record<SdkVariant, string> = {
  effect: "useEffect + 준비 상태",
  suspense: "use(sdk) + Suspense",
};

interface OpenMetrics {
  initCalls: number;
  spinners: number;
  ready: number;
}

// 한 번 열 때 일어난 일 (이벤트 핸들러와 effect에서만 변경)
interface Recorder {
  ns: string;
  clickedAt: number;
  spinners: number;
}

interface Hooks {
  ns: string;
  onSpinner: () => void;
  onMapReady: () => void;
}

function Spinner({ label, onMount }: { label: string; onMount: () => void }) {
  useLayoutEffect(() => onMount(), [onMount]);
  return <p className="py-3 text-center text-xs text-neutral-400">{label} 준비 중...</p>;
}

/* ---------------- 흔한 구현: 컴포넌트마다 useEffect로 초기화하고 준비 상태를 들고 있다 ---------------- */

function useMapsSdk(ns: string) {
  const [sdk, setSdk] = useState<MapsSdk | null>(null);
  useEffect(() => {
    let cancelled = false;
    // 마운트된 "뒤에" 초기화를 시작한다. 이 훅을 쓰는 컴포넌트마다 init이 따로 실행된다.
    initMapsSdk(ns).then((ready) => {
      if (!cancelled) setSdk(ready);
    });
    return () => {
      cancelled = true;
    };
  }, [ns]);
  return sdk;
}

function EffectStoreMap({ ns, onSpinner, onMapReady }: Hooks) {
  const sdk = useMapsSdk(ns);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!sdk || !ref.current) return;
    sdk.createMap(ref.current, "성수동 매장");
    onMapReady();
  }, [sdk, onMapReady]);

  // 준비되지 않은 상태를 컴포넌트마다 직접 처리해야 한다
  if (!sdk) return <Spinner label="지도" onMount={onSpinner} />;
  return <div ref={ref} className="flex h-24 items-center justify-center rounded bg-neutral-100 text-sm dark:bg-neutral-900" />;
}

function EffectAddressSearch({ ns, onSpinner }: Hooks) {
  const sdk = useMapsSdk(ns);
  const [query, setQuery] = useState("연무장길 12");
  if (!sdk) return <Spinner label="주소 검색" onMount={onSpinner} />;
  return <AddressField query={query} onChange={setQuery} result={sdk.geocode(query)} />;
}

/* ---------------- Suspense: 준비된 SDK를 읽기만 한다. 기다림은 경계가 맡는다 ---------------- */

function SuspenseStoreMap({ ns, onMapReady }: Hooks) {
  // 준비될 때까지 가장 가까운 Suspense에 기다림을 맡긴다. 이 아래에서 sdk는 항상 준비되어 있다.
  const sdk = use(loadMapsSdk(ns));
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    sdk.createMap(ref.current!, "성수동 매장");
    onMapReady();
  }, [sdk, onMapReady]);
  return <div ref={ref} className="flex h-24 items-center justify-center rounded bg-neutral-100 text-sm dark:bg-neutral-900" />;
}

function SuspenseAddressSearch({ ns }: Hooks) {
  // 같은 Promise를 읽으므로 init은 한 번만 실행된다
  const sdk = use(loadMapsSdk(ns));
  const [query, setQuery] = useState("연무장길 12");
  return <AddressField query={query} onChange={setQuery} result={sdk.geocode(query)} />;
}

/* ---------------- 공통 ---------------- */

function AddressField({ query, onChange, result }: { query: string; onChange: (q: string) => void; result: string }) {
  return (
    <div className="space-y-1">
      <input
        value={query}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded border border-neutral-300 bg-transparent px-2 py-1 text-sm outline-none dark:border-neutral-700"
      />
      <p className="text-xs text-neutral-500">{result}</p>
    </div>
  );
}

export function StoreLocatorDemo({ variant, preload = false }: { variant: SdkVariant; preload?: boolean }) {
  const [open, setOpen] = useState(false);
  const [round, setRound] = useState(1);
  const [metrics, setMetrics] = useState<OpenMetrics | null>(null);
  const id = `${variant}${preload ? "-preload" : ""}`;
  const ns = `${id}-${round}`;
  const recorder = useRef<Recorder>({ ns, clickedAt: 0, spinners: 0 });

  const toggle = () => {
    if (open) {
      setOpen(false);
      setMetrics(null);
      // 회차를 바꿔 SDK를 처음 불러오는 상태로 되돌린다
      setRound((r) => r + 1);
      return;
    }
    recorder.current = { ns, clickedAt: performance.now(), spinners: 0 };
    setOpen(true);
  };

  // 컴포넌트에 넘기는 콜백은 ref와 setState만 쓰므로 렌더마다 새로 만들지 않는다
  const [hooks] = useState(() => ({
    onSpinner: () => {
      recorder.current.spinners += 1;
    },
    onMapReady: () => {
      const { ns: current, clickedAt, spinners } = recorder.current;
      setMetrics({
        // init 호출 횟수는 SDK가 직접 센 값을 읽는다
        initCalls: initCount(current),
        spinners,
        ready: Math.round(performance.now() - clickedAt),
      });
    },
  }));

  const props: Hooks = { ns, ...hooks };

  return (
    <div className="space-y-3 rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
      <p className="font-mono text-xs text-neutral-500">
        {VARIANT_LABEL[variant]}
        {preload && " + 마우스를 올리면 미리 초기화"}
      </p>
      <button
        type="button"
        data-action={`open-${id}`}
        // 열기 직전에 초기화를 시작한다. Promise가 컴포넌트 밖에 있으므로 어디서든 먼저 시작할 수 있다.
        onPointerEnter={preload ? () => loadMapsSdk(ns) : undefined}
        onClick={toggle}
        className="rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
      >
        {open ? "닫고 처음부터" : "매장 찾기 열기"}
      </button>
      {open && (
        <div className="space-y-2">
          {variant === "effect" ? (
            <>
              <EffectStoreMap {...props} />
              <EffectAddressSearch {...props} />
            </>
          ) : (
            // 지도와 주소 검색이 하나의 경계 안에서 함께 기다리고 함께 나타난다
            <Suspense fallback={<Spinner label="지도와 주소 검색" onMount={hooks.onSpinner} />}>
              <SuspenseStoreMap {...props} />
              <SuspenseAddressSearch {...props} />
            </Suspense>
          )}
        </div>
      )}
      <dl className="grid grid-cols-3 gap-2 border-t border-neutral-200 pt-2 dark:border-neutral-800">
        <div>
          <dt className="text-xs text-neutral-500">
            <Term description={METRIC.initCalls.description}>{METRIC.initCalls.name}</Term>
          </dt>
          <dd data-init={id} className="font-mono tabular-nums">
            {metrics ? `${metrics.initCalls}회` : "-"}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-neutral-500">
            <Term description={METRIC.spinners.description}>{METRIC.spinners.name}</Term>
          </dt>
          <dd data-spinners={id} className="font-mono tabular-nums">
            {metrics ? `${metrics.spinners}개` : "-"}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-neutral-500">
            <Term description={METRIC.sdkReady.description}>{METRIC.sdkReady.name}</Term>
          </dt>
          <dd data-ready={id} className="font-mono tabular-nums">
            {metrics ? `${metrics.ready}ms` : "-"}
          </dd>
        </div>
      </dl>
    </div>
  );
}
