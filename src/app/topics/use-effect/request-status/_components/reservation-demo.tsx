"use client";

import { useEffect, useState } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";

type Scenario = "예약 있음" | "예약 없음" | "서버 오류";

/** 서버 응답을 흉내 낸다. 0.8초 뒤 시나리오에 맞는 결과를 돌려준다 */
async function getReservations(scenario: Scenario): Promise<string[]> {
  await new Promise((resolve) => setTimeout(resolve, 800));
  if (scenario === "서버 오류") throw new Error("서버가 응답하지 않습니다");
  return scenario === "예약 있음" ? ["10:00 남산", "14:00 한강"] : [];
}

function ListOnly({ scenario }: { scenario: Scenario }) {
  const [reservations, setReservations] = useState<string[]>([]);

  useEffect(() => {
    let ignore = false;
    getReservations(scenario)
      .then((data) => {
        if (!ignore) setReservations(data);
      })
      .catch(() => {}); // 실패를 화면에 알리지 않는다
    return () => {
      ignore = true;
    };
  }, [scenario]);

  return reservations.length === 0 ? <p>예약이 없습니다</p> : reservations.map((each) => <p key={each}>{each}</p>);
}

type RequestState =
  | { status: "loading" }
  | { status: "success"; reservations: string[] }
  | { status: "error"; message: string };

function WithStatus({ scenario, onRetry }: { scenario: Scenario; onRetry: () => void }) {
  const [request, setRequest] = useState<RequestState>({ status: "loading" });

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const reservations = await getReservations(scenario);
        if (!ignore) setRequest({ status: "success", reservations });
      } catch (error) {
        if (!ignore) setRequest({ status: "error", message: (error as Error).message });
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, [scenario]);

  if (request.status === "loading") return <p>예약을 불러오는 중입니다</p>;
  if (request.status === "error") {
    return (
      <>
        <p role="alert">{request.message}</p>
        <DemoButton data-action="retry" onClick={onRetry} className="mt-2">
          다시 시도
        </DemoButton>
      </>
    );
  }
  if (request.reservations.length === 0) return <p>예약이 없습니다</p>;
  return request.reservations.map((each) => <p key={each}>{each}</p>);
}

const NOTE: Record<Scenario, string> = {
  "예약 있음": "두 카드 모두 예약을 보여 줍니다. 기다리는 동안 왼쪽 카드에는 '예약이 없습니다'가 먼저 나옵니다.",
  "예약 없음": "서버가 빈 목록을 보냈습니다. 두 카드 모두 '예약이 없습니다'가 맞습니다.",
  "서버 오류": "요청이 실패했습니다. 왼쪽 카드는 예약이 없는 것처럼 보이고, 오른쪽 카드만 실패를 알립니다.",
};

export function ReservationDemo() {
  const [request, setRequest] = useState<{ id: number; scenario: Scenario }>({ id: 0, scenario: "예약 있음" });
  const start = (scenario: Scenario) => setRequest((prev) => ({ id: prev.id + 1, scenario }));

  return (
    <LiveDemo title="같은 응답을 받은 두 카드" task="'서버 오류'를 누르고, 두 카드가 무엇이라고 알려 주는지 보세요.">
      <div className="flex flex-wrap gap-2" role="group" aria-label="서버 응답">
        {(["서버 오류", "예약 없음", "예약 있음"] as const).map((scenario) => (
          <DemoButton
            key={scenario}
            data-action={`scenario-${scenario}`}
            variant={scenario === "서버 오류" ? "primary" : "outline"}
            onClick={() => start(scenario)}
          >
            {scenario}
          </DemoButton>
        ))}
      </div>
      <div className="grid gap-3 text-sm sm:grid-cols-2">
        <div className={`min-h-32 rounded-md border p-3 ${DEMO_TONE[request.scenario === "서버 오류" ? "bad" : "neutral"].card}`}>
          <p className="mb-2 font-mono text-xs">배열만 저장</p>
          <div data-stat="list-only">
            <ListOnly key={request.id} scenario={request.scenario} />
          </div>
        </div>
        <div className={`min-h-32 rounded-md border p-3 ${DEMO_TONE.neutral.card}`}>
          <p className="mb-2 font-mono text-xs">status 저장</p>
          <div data-stat="with-status">
            <WithStatus key={request.id} scenario={request.scenario} onRetry={() => start("예약 있음")} />
          </div>
        </div>
      </div>
      <DemoResult className="min-h-20">
        <span data-stat="status-result">{NOTE[request.scenario]}</span>
      </DemoResult>
    </LiveDemo>
  );
}
