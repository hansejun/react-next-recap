"use client";

import { createContext, useContext, useState, type Dispatch, type SetStateAction } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo, type DemoTone } from "@/components/live-demo";
import { createStateContext } from "./create-state-context";

type GuestState = [number, Dispatch<SetStateAction<number>>];

// ── 개선 전: 그럴듯한 기본값 ──

const DefaultGuestContext = createContext<GuestState>([0, () => {}]);

function DefaultGuestProvider({ children }: { children: React.ReactNode }) {
  const state = useState(2);
  return <DefaultGuestContext value={state}>{children}</DefaultGuestContext>;
}

// ── 개선 후: 팩토리로 만든 Provider와 훅 ──

const useNumberState = (initialValue = 0) => useState(initialValue);

const [GuestProvider, useGuests] = createStateContext(useNumberState, "Guest");

// ── 화면 ──

function GuestRow({ count, onAdd, action }: { count: number; onAdd: () => void; action: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="text-sm">
        예약 인원 <span className="font-mono text-2xl font-semibold tabular-nums">{count}</span>명
      </p>
      <DemoButton data-action={action} onClick={onAdd}>
        +1
      </DemoButton>
    </div>
  );
}

function DefaultGuestCounter({ onAdd }: { onAdd: (count: number) => void }) {
  const [count, setCount] = useContext(DefaultGuestContext);
  return (
    <GuestRow
      count={count}
      action="add-default"
      onAdd={() => {
        onAdd(count);
        setCount((c) => c + 1);
      }}
    />
  );
}

function FactoryGuestCounter({ onAdd }: { onAdd: () => void }) {
  const [count, setCount] = useGuests();
  return (
    <GuestRow
      count={count}
      action="add-factory"
      onAdd={() => {
        onAdd();
        setCount((c) => c + 1);
      }}
    />
  );
}

function ProviderToggle({ wrapped, action, onToggle }: { wrapped: boolean; action: string; onToggle: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <DemoButton variant="primary" data-action={action} onClick={onToggle}>
        {wrapped ? "Provider 빼기" : "Provider 감싸기"}
      </DemoButton>
      <span className="text-sm text-neutral-600 dark:text-neutral-400">
        지금: Provider {wrapped ? "있음" : "없음"}
      </span>
    </div>
  );
}

interface Status {
  tone: DemoTone;
  text: string;
}

function Box({ tone, children }: { tone: DemoTone; children: React.ReactNode }) {
  return <div className={`flex min-h-24 flex-col justify-center rounded-lg border p-3 ${DEMO_TONE[tone].card}`}>{children}</div>;
}

export function DefaultValueDemo() {
  const [wrapped, setWrapped] = useState(true);
  const [status, setStatus] = useState<Status>({ tone: "neutral", text: "Provider를 뺀 뒤 +1을 눌러 보세요." });

  const counter = (
    <DefaultGuestCounter
      onAdd={(count) =>
        setStatus(
          wrapped
            ? { tone: "good", text: "Provider의 상태가 바뀌어 인원이 1명 늘었습니다." }
            : { tone: "bad", text: `+1을 눌렀지만 ${count}명 그대로입니다. 오류 메시지는 없습니다.` },
        )
      }
    />
  );

  return (
    <LiveDemo title="기본값이 있는 Context" task="Provider를 빼고 +1을 눌러, 화면에 무엇이 남는지 보세요.">
      <ProviderToggle
        wrapped={wrapped}
        action="toggle-default"
        onToggle={() => {
          setWrapped(!wrapped);
          setStatus(
            wrapped
              ? { tone: "bad", text: "Provider를 뺐더니 기본값 0명이 보입니다. +1을 눌러 보세요." }
              : { tone: "neutral", text: "Provider를 다시 감쌌습니다. 인원은 2명에서 새로 시작합니다." },
          );
        }}
      />
      <Box tone={status.tone}>{wrapped ? <DefaultGuestProvider>{counter}</DefaultGuestProvider> : counter}</Box>
      <DemoResult className="min-h-20 sm:min-h-[3.25rem]">{status.text}</DemoResult>
    </LiveDemo>
  );
}

export function FactoryDemo() {
  const [wrapped, setWrapped] = useState(true);
  const [status, setStatus] = useState<Status>({ tone: "neutral", text: "Provider를 빼 보세요." });

  const counter = (
    <FactoryGuestCounter onAdd={() => setStatus({ tone: "good", text: "Provider의 상태가 바뀌어 인원이 1명 늘었습니다." })} />
  );
  const restore = () => {
    setWrapped(true);
    setStatus({ tone: "neutral", text: "Provider를 다시 감쌌습니다. 인원은 2명에서 새로 시작합니다." });
  };

  return (
    <LiveDemo title="createStateContext로 만든 Context" task="같은 방법으로 Provider를 빼고, 위 데모와 비교해 보세요.">
      <ProviderToggle
        wrapped={wrapped}
        action="toggle-factory"
        onToggle={() => {
          if (!wrapped) return restore();
          setWrapped(false);
          setStatus({ tone: "good", text: "useGuests가 오류를 던져, 빠진 Provider의 이름이 바로 보입니다." });
        }}
      />
      <Box tone={status.tone}>
        {/* 일부러 내는 오류를 이 상자 안에 가둔다. wrapped가 바뀌면 바운더리를 초기화한다 */}
        <ErrorBoundary
          resetKeys={[wrapped]}
          fallbackRender={({ error, resetErrorBoundary }) => (
            <div role="alert" className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-sm break-keep">{error instanceof Error ? error.message : String(error)}</p>
              <DemoButton
                data-action="retry-factory"
                onClick={() => {
                  restore();
                  resetErrorBoundary();
                }}
              >
                다시 시도
              </DemoButton>
            </div>
          )}
        >
          {wrapped ? <GuestProvider initialValue={2}>{counter}</GuestProvider> : counter}
        </ErrorBoundary>
      </Box>
      <DemoResult className="min-h-20 sm:min-h-[3.25rem]">{status.text}</DemoResult>
    </LiveDemo>
  );
}
