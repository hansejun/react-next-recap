"use client";

import { atom, getDefaultStore, Provider, useAtom, useAtomValue } from "jotai";
import { useState } from "react";
import { DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";

const seatAtom = atom(1);
// seatAtom에서 계산하는 파생 atom. 값은 store마다 따로 계산된다
const priceAtom = atom((get) => get(seatAtom) * 12000);

function SeatPanel({ id, title, onAdd }: { id: string; title: string; onAdd: () => void }) {
  return (
    <div className="rounded-lg border border-neutral-300 p-3 dark:border-neutral-700">
      <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">{title}</p>
      <SeatCount id={id} onAdd={onAdd} />
      <SeatPrice id={id} />
    </div>
  );
}

function SeatCount({ id, onAdd }: { id: string; onAdd: () => void }) {
  const [seats, setSeats] = useAtom(seatAtom);
  return (
    <div className="mt-2 flex items-center justify-between gap-2">
      <span className="font-mono text-2xl font-semibold tabular-nums" data-stat={`seats-${id}`}>
        {seats}석
      </span>
      <DemoButton
        variant={id === "a" ? "primary" : "outline"}
        data-action={`seat-${id}`}
        onClick={() => {
          setSeats((n) => n + 1);
          onAdd();
        }}
      >
        +1
      </DemoButton>
    </div>
  );
}

// 버튼과 다른 컴포넌트지만 같은 store를 읽으므로 함께 바뀐다
function SeatPrice({ id }: { id: string }) {
  const price = useAtomValue(priceAtom);
  return (
    <p className="mt-2 text-sm" data-stat={`price-${id}`}>
      합계 {price.toLocaleString("ko-KR")}원
    </p>
  );
}

export function ProviderDemo() {
  const [message, setMessage] = useState("");
  // key를 바꾸면 Provider가 다시 마운트되어 새 store를 만든다
  const [round, setRound] = useState(0);

  return (
    <LiveDemo
      title="seatAtom 하나를 세 곳에서 읽기"
      task="Provider A의 +1을 누르고, 어느 칸의 좌석과 합계가 바뀌는지 보세요."
      action={
        <DemoButton
          variant="quiet"
          data-action="seat-reset"
          onClick={() => {
            // Provider 밖의 값은 기본 store에 직접 써서 되돌린다
            getDefaultStore().set(seatAtom, 1);
            setRound((n) => n + 1);
            setMessage("");
          }}
        >
          초기화
        </DemoButton>
      }
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <Provider key={`a-${round}`}>
          <SeatPanel id="a" title="Provider A" onAdd={() => setMessage("Provider A의 좌석과 합계만 바뀌었습니다.")} />
        </Provider>
        <Provider key={`b-${round}`}>
          <SeatPanel id="b" title="Provider B" onAdd={() => setMessage("Provider B의 좌석과 합계만 바뀌었습니다.")} />
        </Provider>
        <SeatPanel
          id="none"
          title="Provider 없음"
          onAdd={() => setMessage("기본 store의 값만 바뀌었습니다. 두 Provider 칸은 그대로입니다.")}
        />
      </div>
      <DemoResult>{message || "+1을 누르면 값이 바뀐 칸이 여기에 나옵니다."}</DemoResult>
    </LiveDemo>
  );
}
