"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { SELECTED, TestList, ToneResult, type Outcome } from "../../_components/demo-ui";
import { expect, runTests, waitFor, type TestCase, type TestOutcome } from "../../_components/mini-test";
import { renderDetached } from "../../_components/render-detached";
import { createMockFetch, json, type MockRoute } from "./mock-network";
import {
  FetcherContext,
  ORDERS_FIXTURE,
  OrderList,
  useOrders,
  useOrdersBuggy,
  type Order,
  type UseOrders,
} from "./orders";

// 같은 주문 목록을 두 방식으로 테스트한다.
// - 훅을 mock한 테스트: useOrders를 통째로 가짜로 바꿔, 이미 걸러진 목록을 넣는다
// - 네트워크만 가짜로 둔 테스트: 서버 응답만 정하고 useOrders·React Query·화면은 실제로 돌린다
// 두 번째 묶음은 QueryClient를 테스트마다 새로 만들지, 함께 쓸지 바꿀 수 있다.

type CodeId = "correct" | "buggy";
type ClientMode = "fresh" | "shared";

const CODE: Record<CodeId, { label: string; hook: UseOrders }> = {
  correct: { label: "정상 코드", hook: useOrders },
  buggy: { label: "상태 비교가 틀린 코드", hook: useOrdersBuggy },
};

/** 앱과 같은 기본값. staleTime 동안은 캐시를 믿고 다시 요청하지 않는다. 테스트에서는 재시도를 끈다 */
const makeClient = () => new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 60_000 } } });

// ---------- 훅을 mock한 테스트 ----------

function fakeHook(state: { data?: Order[]; isError?: boolean }): UseOrders {
  const result = { data: state.data, isPending: false, isError: state.isError ?? false, refetch: async () => undefined };
  return () => result as unknown as ReturnType<UseOrders>;
}

const paidOrders = ORDERS_FIXTURE.orders.filter((order) => order.status === "PAID");

const hookMockTests: TestCase[] = [
  {
    name: "결제 완료 주문 2건이 보인다",
    run: () => {
      const view = renderDetached(<OrderList useOrdersHook={fakeHook({ data: paidOrders })} />);
      const text = view.text();
      view.unmount();
      expect(text).toMatch(/결제 완료 2건/);
    },
  },
  {
    name: "주문이 없으면 안내 문구가 보인다",
    run: () => {
      const view = renderDetached(<OrderList useOrdersHook={fakeHook({ data: [] })} />);
      const text = view.text();
      view.unmount();
      expect(text).toMatch(/결제한 주문이 없어요/);
    },
  },
  {
    name: "불러오지 못하면 다시 시도 버튼이 보인다",
    run: () => {
      const view = renderDetached(<OrderList useOrdersHook={fakeHook({ isError: true })} />);
      const button = view.container.querySelector("button")?.textContent ?? null;
      view.unmount();
      expect(button).toBe("다시 시도");
    },
  },
];

// ---------- 네트워크만 가짜로 둔 테스트 ----------

interface NetworkContext {
  client: QueryClient;
  hook: UseOrders;
}

async function renderWithServer({ client, hook }: NetworkContext, route: MockRoute) {
  const view = renderDetached(
    <QueryClientProvider client={client}>
      <FetcherContext value={createMockFetch([route])}>
        <OrderList useOrdersHook={hook} />
      </FetcherContext>
    </QueryClientProvider>,
  );
  return view;
}

const networkTests: TestCase<NetworkContext>[] = [
  {
    name: "결제 완료 주문 2건이 보인다",
    run: async (context) => {
      const view = await renderWithServer(context, { path: "/api/orders", respond: () => json(ORDERS_FIXTURE) });
      try {
        await waitFor(() => expect(view.text()).toMatch(/결제 완료 2건/));
      } finally {
        view.unmount();
      }
    },
  },
  {
    name: "주문이 없으면 안내 문구가 보인다",
    run: async (context) => {
      const view = await renderWithServer(context, { path: "/api/orders", respond: () => json({ orders: [] }) });
      try {
        await waitFor(() => expect(view.text()).toMatch(/결제한 주문이 없어요/));
      } finally {
        view.unmount();
      }
    },
  },
  {
    name: "서버가 500을 주면 다시 시도 버튼이 보인다",
    run: async (context) => {
      const view = await renderWithServer(context, { path: "/api/orders", respond: () => json({}, 500) });
      try {
        await waitFor(() => expect(view.container.querySelector("button")?.textContent ?? null).toBe("다시 시도"));
      } finally {
        view.unmount();
      }
    },
  },
];

async function runAll(code: CodeId, mode: ClientMode) {
  const hookMock = await runTests(hookMockTests, () => undefined);
  // 함께 쓰는 모드에서는 클라이언트를 한 번만 만들어 모든 테스트에 넘긴다
  const shared = makeClient();
  const network = await runTests(networkTests, () => ({
    client: mode === "shared" ? shared : makeClient(),
    hook: CODE[code].hook,
  }));
  return { hookMock, network };
}

function outcomeFor(code: CodeId, mode: ClientMode): Outcome {
  if (code === "buggy" && mode === "shared")
    return {
      tone: "bad",
      label: "실패 두 가지",
      text: "네트워크 테스트가 상태 비교 버그와 캐시 누수를 함께 드러냅니다. 하나씩 바꿔 원인을 나눠 보세요.",
    };
  if (code === "buggy")
    return {
      tone: "bad",
      label: "놓침",
      text: "결제 완료 주문이 하나도 안 보이는 버그인데 훅을 mock한 테스트는 모두 통과했습니다. 걸러 내는 코드가 훅 안에 있어서, 훅을 바꿔 끼우면 그 코드가 실행되지 않습니다.",
    };
  if (mode === "shared")
    return {
      tone: "bad",
      label: "캐시 누수",
      text: "코드는 맞는데 두 번째, 세 번째 테스트가 실패했습니다. 첫 테스트가 캐시에 남긴 주문 2건이 아직 신선해서, 새 응답을 요청하지 않고 그대로 보여 줬습니다.",
    };
  return {
    tone: "good",
    label: "통과",
    text: "두 묶음 모두 통과합니다. 코드를 “상태 비교가 틀린 코드”로 바꾸면 어느 묶음이 버그를 잡는지 보입니다.",
  };
}

const IDLE: Outcome = {
  tone: "neutral",
  label: "해 볼 일",
  text: "“테스트 실행”을 누른 뒤 코드와 QueryClient 설정을 하나씩 바꿔 보세요.",
};

export function IntegrationDemo() {
  const [code, setCode] = useState<CodeId>("correct");
  const [mode, setMode] = useState<ClientMode>("fresh");
  const [results, setResults] = useState<{ hookMock: TestOutcome[]; network: TestOutcome[] } | null>(null);
  const [ran, setRan] = useState<{ code: CodeId; mode: ClientMode } | null>(null);
  const [running, setRunning] = useState(false);
  // 미리 보기는 항상 서버가 주문 세 건을 주는 상황을 그린다. 코드를 바꾸면 새로 마운트한다
  const [preview] = useState(() => ({ client: makeClient(), fetcher: createMockFetch([{ path: "/api/orders", respond: () => json(ORDERS_FIXTURE) }]) }));

  const run = async (nextCode = code, nextMode = mode) => {
    setRunning(true);
    setResults(await runAll(nextCode, nextMode));
    setRan({ code: nextCode, mode: nextMode });
    setRunning(false);
  };

  const chooseCode = (next: CodeId) => {
    setCode(next);
    if (results) void run(next, mode);
  };
  const chooseMode = (next: ClientMode) => {
    setMode(next);
    if (results) void run(code, next);
  };

  const options = (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <DemoButton variant="primary" onClick={() => void run()} disabled={running} data-action="run-integration-tests">
          {running ? "실행 중…" : "테스트 실행"}
        </DemoButton>
        <span className="text-xs text-neutral-500">코드</span>
        {(Object.keys(CODE) as CodeId[]).map((id) => (
          <DemoButton
            key={id}
            aria-pressed={code === id}
            disabled={running}
            onClick={() => chooseCode(id)}
            data-action={`code-${id}`}
            className={code === id ? SELECTED : ""}
          >
            {CODE[id].label}
          </DemoButton>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-neutral-500">QueryClient</span>
        {(
          [
            ["fresh", "테스트마다 새로 만든다"],
            ["shared", "테스트끼리 함께 쓴다"],
          ] as const
        ).map(([id, label]) => (
          <DemoButton
            key={id}
            aria-pressed={mode === id}
            disabled={running}
            onClick={() => chooseMode(id)}
            data-action={`client-${id}`}
            className={mode === id ? SELECTED : ""}
          >
            {label}
          </DemoButton>
        ))}
      </div>
    </div>
  );

  return (
    <LiveDemo
      title="훅을 mock할 것인가, 네트워크만 가짜로 둘 것인가"
      task="테스트를 실행한 뒤 코드를 버그가 있는 쪽으로 바꿔 보고, 다음으로 QueryClient를 함께 쓰게 바꿔 보세요."
    >
      {options}
      <div className="grid gap-4 md:grid-cols-[14rem_1fr]">
        <div className="rounded-md border border-neutral-200 p-3 text-sm dark:border-neutral-800">
          <p className="mb-2 text-xs font-medium text-neutral-500">서버가 주문 3건(결제 2, 취소 1)을 줄 때 화면</p>
          <QueryClientProvider client={preview.client}>
            <FetcherContext value={preview.fetcher}>
              <OrderList key={code} useOrdersHook={CODE[code].hook} />
            </FetcherContext>
          </QueryClientProvider>
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          <TestList title="훅을 mock한 테스트" names={hookMockTests.map((test) => test.name)} outcomes={results?.hookMock ?? null} />
          <TestList
            title="네트워크만 가짜로 둔 테스트"
            names={networkTests.map((test) => test.name)}
            outcomes={results?.network ?? null}
          />
        </div>
      </div>
      <ToneResult outcome={ran && !running ? outcomeFor(ran.code, ran.mode) : running ? RUNNING : IDLE} />
    </LiveDemo>
  );
}

const RUNNING: Outcome = { tone: "neutral", label: "실행 중", text: "테스트를 하나씩 돌리고 있습니다. 화면을 기다리는 테스트는 최대 1초까지 기다립니다." };
