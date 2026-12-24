"use client";

import { atom, getDefaultStore, Provider, useAtomValue, useSetAtom } from "jotai";
import { useCallback, useEffect, useRef, useState } from "react";
import { proxy, useSnapshot } from "valtio";
import { create } from "zustand";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { createRenderLog, RenderCard, RenderResult, useRenderCount } from "@/components/render-count";

type CardId = "zustand" | "valtio" | "jotaiDefault" | "jotaiProvider";

const NAMES: Record<CardId, string> = {
  zustand: "Zustand",
  valtio: "Valtio",
  jotaiDefault: "Jotai(Provider 없음)",
  jotaiProvider: "Jotai(Provider 안)",
};

const log = createRenderLog<CardId>(["zustand", "valtio", "jotaiDefault", "jotaiProvider"]);

// 안 읽은 알림 수를 세 라이브러리로 하나씩 만든다
const useInboxStore = create(() => ({ unread: 0 }));
const inboxState = proxy({ unread: 0 });
const unreadAtom = atom(0);

// React 밖의 일반 함수. 훅을 쓰지 않는다
function receiveNotification(label: string) {
  log.mark(label);
  useInboxStore.setState((prev) => ({ unread: prev.unread + 1 }));
  inboxState.unread += 1;
  getDefaultStore().set(unreadAtom, (unread) => unread + 1);
}

function ZustandCard() {
  const unread = useInboxStore((state) => state.unread);
  useRenderCount(log, "zustand", String(unread));
  return <RenderCard log={log} id="zustand" title={NAMES.zustand} value={unread} />;
}

function ValtioCard() {
  const snap = useSnapshot(inboxState);
  useRenderCount(log, "valtio", String(snap.unread));
  return <RenderCard log={log} id="valtio" title={NAMES.valtio} value={snap.unread} />;
}

function JotaiDefaultCard() {
  const unread = useAtomValue(unreadAtom);
  useRenderCount(log, "jotaiDefault", String(unread));
  return <RenderCard log={log} id="jotaiDefault" title={NAMES.jotaiDefault} value={unread} />;
}

function JotaiProviderCard() {
  const unread = useAtomValue(unreadAtom);
  const setUnread = useSetAtom(unreadAtom);
  useRenderCount(log, "jotaiProvider", String(unread));
  return (
    <RenderCard log={log} id="jotaiProvider" title={NAMES.jotaiProvider} value={unread}>
      <DemoButton
        data-action="receive-inside"
        onClick={() => {
          log.mark("Provider 안의 버튼");
          setUnread((n) => n + 1);
        }}
      >
        안에서 +1
      </DemoButton>
    </RenderCard>
  );
}

export function InboxDemo() {
  // round를 바꾸면 카드와 Provider를 없애고 새로 만든다
  const [cards, setCards] = useState({ round: 0, remounted: false });

  // "1초 뒤에 받기"로 예약한 타이머. 초기화하거나 데모가 사라지면 모두 취소한다
  const timers = useRef(new Set<number>());
  const cancelTimers = useCallback(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current.clear();
  }, []);
  useEffect(() => cancelTimers, [cancelTimers]);

  const receiveLater = () => {
    const id = window.setTimeout(() => {
      timers.current.delete(id);
      receiveNotification("1초 타이머");
    }, 1000);
    timers.current.add(id);
  };

  const remount = (remounted: boolean) => {
    log.reset();
    setCards((prev) => ({ round: prev.round + 1, remounted }));
  };

  return (
    <LiveDemo
      title="React 밖의 함수로 알림 받기"
      task="“알림 받기”를 누르고 네 카드 중 값이 그대로인 카드를 찾으세요. 그다음 “카드 다시 만들기”를 누르세요."
      action={
        <DemoButton
          variant="quiet"
          data-action="inbox-reset"
          onClick={() => {
            cancelTimers();
            useInboxStore.setState({ unread: 0 });
            inboxState.unread = 0;
            getDefaultStore().set(unreadAtom, 0);
            remount(false);
          }}
        >
          초기화
        </DemoButton>
      }
    >
      <div className="flex flex-wrap gap-2">
        <DemoButton variant="primary" data-action="receive" onClick={() => receiveNotification("알림 받기")}>
          알림 받기
        </DemoButton>
        <DemoButton data-action="receive-later" onClick={receiveLater}>
          1초 뒤에 받기
        </DemoButton>
        <DemoButton data-action="remount" onClick={() => remount(true)}>
          카드 다시 만들기
        </DemoButton>
      </div>
      <div key={cards.round} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <ZustandCard />
        <ValtioCard />
        <JotaiDefaultCard />
        <Provider>
          <JotaiProviderCard />
        </Provider>
      </div>
      <RenderResult
        log={log}
        idle={
          cards.remounted
            ? "카드를 새로 만들었습니다. Provider 안의 Jotai 카드는 0에서 다시 시작하고, 나머지 카드는 받은 알림 수를 보여 줍니다."
            : "“알림 받기”를 누르면 다시 렌더된 카드가 여기에 나옵니다."
        }
      >
        {({ label, rendered }) => (
          <>
            <span className="font-semibold">{label}.</span> 다시 렌더된 카드는{" "}
            {rendered.map((id) => NAMES[id]).join(", ") || "없음"}입니다.
            {rendered.length > 0 && !rendered.includes("jotaiProvider") && " Provider 안의 값은 그대로입니다."}
          </>
        )}
      </RenderResult>
    </LiveDemo>
  );
}
