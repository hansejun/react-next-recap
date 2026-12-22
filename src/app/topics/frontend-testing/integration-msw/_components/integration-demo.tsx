"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { CheckIcon, OctagonXIcon } from "lucide-react";
import { DEMO_TONE, DemoButton, LiveDemo } from "@/components/live-demo";
import { SELECTED, ToneResult, type Outcome } from "../../_components/demo-ui";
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

const MODE_LABEL: Record<ClientMode, string> = { fresh: "QueryClient 새로 만듦", shared: "QueryClient 함께 씀" };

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
      text: "서버 응답만 Mock으로 바꾼 테스트가 상태 비교 버그와 캐시 누수를 함께 드러냅니다. 하나씩 바꿔 원인을 구분해 보세요.",
    };
  if (code === "buggy")
    return {
      tone: "bad",
      label: "버그 통과",
      text: "화면에 결제 완료 주문이 하나도 안 보이는 버그인데 훅을 모킹한 테스트는 모두 통과했습니다. 걸러 내는 코드가 훅 안에 있어서, 훅을 모킹하면 그 코드가 실행되지 않습니다.",
    };
  if (mode === "shared")
    return {
      tone: "bad",
      label: "캐시 누수",
      text: "코드는 맞는데 두 번째, 세 번째 테스트가 실패했습니다. 첫 테스트가 캐시에 남긴 주문 2건이 아직 fresh 상태여서, 새 응답을 요청하지 않고 그대로 보여 줬습니다.",
    };
  return {
    tone: "good",
    label: "통과",
    text: "두 묶음 모두 통과합니다. “상태 비교가 틀린 코드”를 고르고 어느 묶음이 버그를 잡는지 보세요.",
  };
}

type Look = "pass" | "caught" | "fail" | "wait";

/** 칸 하나. 색 상자는 결과가 결정된 칸(버그를 잡음, 거짓 실패)에만 두고, 통과는 체크와 진한 글자만 둔다 */
function Cell({ look, label }: { look: Look; label: string }) {
  const text = { pass: "통과", caught: "버그 잡음", fail: "실패", wait: "-" }[look];
  const tone =
    look === "caught"
      ? `font-semibold ${DEMO_TONE.good.card}`
      : look === "fail"
        ? `font-semibold ${DEMO_TONE.bad.card}`
        : look === "pass"
          ? "border-transparent text-neutral-700 dark:text-neutral-300"
          : "border-transparent text-neutral-400 dark:text-neutral-500";
  return (
    <div className={`flex h-12 flex-col items-center justify-center rounded-md border px-1 text-center text-xs leading-4 sm:h-9 sm:flex-row sm:gap-1 sm:text-[13px] ${tone}`}>
      {/* 좁은 화면에서는 위의 머리줄을 숨기므로 칸 안에 열 이름을 적는다 */}
      <span className="mb-0.5 text-[10px] font-normal text-neutral-500 sm:hidden">{label}</span>
      <span className="inline-flex items-center gap-1 whitespace-nowrap">
        {look === "pass" && <CheckIcon aria-hidden className="size-3.5 shrink-0" />}
        {(look === "caught" || look === "fail") && <OctagonXIcon aria-hidden className="size-3.5 shrink-0" />}
        {text}
      </span>
    </div>
  );
}

// 표의 열: 테스트 이름 + 두 묶음. 머리줄과 모든 행이 같은 열을 써서 세로줄이 맞는다
const ROW = "grid grid-cols-2 items-center gap-x-2 sm:grid-cols-[1fr_9rem_9rem]";

const RUNNING: Outcome = { tone: "neutral", label: "실행 중", text: "테스트를 하나씩 실행하고 있습니다. 화면을 기다리는 테스트는 최대 1초까지 기다립니다." };
const IDLE: Outcome = { tone: "neutral", label: "실행 중", text: "처음 설정으로 테스트를 실행하고 있습니다." };

export function IntegrationDemo() {
  const [code, setCode] = useState<CodeId>("correct");
  const [mode, setMode] = useState<ClientMode>("fresh");
  const [results, setResults] = useState<{ hookMock: TestOutcome[]; network: TestOutcome[] } | null>(null);
  const [ran, setRan] = useState<{ code: CodeId; mode: ClientMode } | null>(null);
  const [running, setRunning] = useState(false);
  const [touched, setTouched] = useState(false);

  const run = async (nextCode: CodeId, nextMode: ClientMode) => {
    setRunning(true);
    setResults(await runAll(nextCode, nextMode));
    setRan({ code: nextCode, mode: nextMode });
    setRunning(false);
  };

  // 처음 열면 기본 설정으로 한 번 실행한다. 이후에는 고르는 즉시 실행한다
  useEffect(() => {
    // 테스트가 React 렌더 중에 다른 루트를 렌더하지 않도록 렌더가 끝난 뒤에 시작한다
    const timer = setTimeout(() => {
      void runAll("correct", "fresh").then((next) => {
        setResults(next);
        setRan({ code: "correct", mode: "fresh" });
      });
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const choose = (nextCode: CodeId, nextMode: ClientMode) => {
    setCode(nextCode);
    setMode(nextMode);
    setTouched(true);
    void run(nextCode, nextMode);
  };

  const button = (id: string, selected: boolean, label: string, onClick: () => void, primary = false) => (
    <DemoButton
      key={id}
      variant={primary ? "primary" : "outline"}
      aria-pressed={selected}
      disabled={running}
      onClick={onClick}
      data-action={id}
      className={selected ? SELECTED : ""}
    >
      {label}
    </DemoButton>
  );

  const lookOf = (outcome: TestOutcome | undefined, index: number, network: boolean): Look => {
    if (!outcome || !ran) return "wait";
    if (outcome.pass) return "pass";
    // 코드의 버그 때문에 실패한 칸만 "잡음"으로 본다. 캐시를 함께 쓰는 두 번째 테스트부터의 실패는 캐시 때문이다
    return network && ran.code === "buggy" && (ran.mode === "fresh" || index === 0) ? "caught" : "fail";
  };

  return (
    <LiveDemo
      title="상태 비교가 틀린 코드를 어느 테스트가 잡을까"
      task="코드와 QueryClient 설정을 고르세요. 고르는 즉시 두 묶음의 테스트가 실행됩니다."
    >
      <div>
        <div className="flex flex-wrap items-center gap-2">
          {(Object.keys(CODE) as CodeId[]).map((id) =>
            button(`code-${id}`, code === id, CODE[id].label, () => choose(id, mode), !touched && id === "buggy"),
          )}
          <span aria-hidden className="mx-1 h-5 w-px bg-neutral-200 max-sm:hidden dark:bg-neutral-800" />
          {(Object.keys(MODE_LABEL) as ClientMode[]).map((id) =>
            button(`client-${id}`, mode === id, MODE_LABEL[id], () => choose(code, id)),
          )}
        </div>
        {/* 지금 설정을 한 줄로. 고정 높이라 줄 수가 바뀌어도 아래가 움직이지 않는다 */}
        <p className="mt-3 h-12 text-sm leading-6 text-neutral-600 sm:h-6 dark:text-neutral-400">
          지금 설정: {CODE[code].label}, {MODE_LABEL[mode]}. 서버는 주문 3건(결제 2, 취소 1)을 줍니다.
        </p>
      </div>

      <div className="text-sm">
        <div className={`${ROW} pb-2 text-xs leading-4 text-neutral-500 max-sm:hidden`}>
          <span>테스트</span>
          <span className="text-center">훅 모킹</span>
          <span className="text-center">서버 응답만 Mock</span>
        </div>
        {networkTests.map((test, index) => (
          <div key={test.name} className={`${ROW} gap-y-2 border-t border-neutral-200 py-3 dark:border-neutral-800`}>
            <span className="col-span-2 sm:col-span-1">{test.name}</span>
            <Cell look={lookOf(results?.hookMock[index], index, false)} label="훅 모킹" />
            <Cell look={lookOf(results?.network[index], index, true)} label="서버 응답 Mock" />
          </div>
        ))}
      </div>

      {/* 결과 문장이 두 줄 이상이 되어도 높이가 바뀌지 않게 높이를 잡아 둔다 */}
      <ToneResult outcome={ran && !running ? outcomeFor(ran.code, ran.mode) : running ? RUNNING : IDLE} className="min-h-40 sm:min-h-24" />
    </LiveDemo>
  );
}
