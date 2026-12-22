"use client";

import { useState } from "react";
import { QueryClient } from "@tanstack/react-query";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { createServer, useGetStores, useStoreList, type Attempt, type Failure } from "./store-api";

const FAILURES: { id: Failure; label: string }[] = [
  { id: "timeout", label: "서버 타임아웃으로 조회" },
  { id: "network", label: "네트워크가 한 번 끊긴 상태로 조회" },
];

const HOOKS = [
  { id: "generated", name: "useGetStores()", note: "Orval이 생성한 훅", useHook: useGetStores },
  { id: "policy", name: "useStoreList()", note: "정책을 담아 감싼 훅", useHook: useStoreList },
] as const;

function StoreList({ hook, failure }: { hook: (typeof HOOKS)[number]; failure: Failure }) {
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  // 실행할 때마다 key로 다시 마운트되므로 캐시와 서버도 새로 만든다. 기다리는 시간만 기본값(1초부터)보다 줄였다
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { retryDelay: 250 } } }));
  const [getStores] = useState(() => createServer(failure, (attempt) => setAttempts((list) => [...list, attempt])));
  const { data, isPending } = hook.useHook(getStores, client);

  return (
    <>
      <p className="mt-3 h-6 text-sm">
        {isPending ? "불러오는 중" : data ? data.join(", ") : "매장 목록을 불러오지 못했습니다"}
      </p>
      <p className="mt-3 text-xs text-neutral-600 dark:text-neutral-400">
        서버로 보낸 요청 <strong data-stat={`requests-${hook.id}`}>{attempts.length}</strong>번
      </p>
      <ol className="mt-1.5 flex min-h-14 flex-wrap content-start gap-1.5">
        {attempts.map((attempt, index) => (
          <li key={index} className={`h-6 rounded px-1.5 font-mono text-xs leading-6 ${DEMO_TONE[attempt.ok ? "good" : "bad"].pill}`}>
            {index + 1}. {attempt.label}
          </li>
        ))}
      </ol>
    </>
  );
}

export function HookPolicyDemo() {
  const [run, setRun] = useState<{ id: number; failure: Failure } | null>(null);

  return (
    <LiveDemo
      title="같은 매장 목록을 조회하는 훅 두 개"
      task="서버 타임아웃으로 조회한 뒤, 두 훅이 서버로 요청을 몇 번 보내는지 비교하세요."
    >
      <div className="flex flex-wrap gap-2">
        {FAILURES.map((failure, index) => (
          <DemoButton
            key={failure.id}
            variant={index === 0 ? "primary" : "outline"}
            onClick={() => setRun((previous) => ({ id: (previous?.id ?? 0) + 1, failure: failure.id }))}
            data-action={`fetch-${failure.id}`}
          >
            {failure.label}
          </DemoButton>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {HOOKS.map((hook) => (
          <div key={hook.id} className={`rounded-md border p-3 ${DEMO_TONE.neutral.card}`}>
            <p className="font-mono text-sm font-semibold">{hook.name}</p>
            <p className="text-xs text-neutral-500">{hook.note}</p>
            <div className="min-h-32">
              {run ? (
                <StoreList key={run.id} hook={hook} failure={run.failure} />
              ) : (
                <p className="mt-3 text-sm text-neutral-500">조회 전</p>
              )}
            </div>
          </div>
        ))}
      </div>
      <DemoResult className="min-h-28 sm:min-h-20">
        {!run
          ? "“서버 타임아웃으로 조회”를 누르면 두 훅이 보낸 요청이 차례로 쌓입니다."
          : run.failure === "timeout"
            ? "생성된 훅은 응답하지 못하는 서버에 요청을 4번까지 보냅니다. 정책을 담은 훅은 1번만 보내고 멈춥니다. 마지막에 보이는 화면은 같습니다."
            : "네트워크가 한 번 끊긴 경우에는 두 훅 모두 다시 요청해 목록을 가져옵니다. 정책은 재시도를 끄지 않고, 타임아웃만 골라 멈춥니다."}
      </DemoResult>
    </LiveDemo>
  );
}
