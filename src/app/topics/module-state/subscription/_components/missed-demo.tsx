"use client";

import { useEffect, useState } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { createStore, type Store } from "../../_components/create-store";
import { useStore } from "../../_components/use-store";

type Cart = { count: number };

const onlyStore = createStore<Cart>({ count: 0 });
const rereadStore = createStore<Cart>({ count: 0 });

// 비교용: 구독만 하고 다시 읽지 않는다
function useStoreWithoutReread(store: Store<Cart>) {
  const [state, setState] = useState(() => store.getState());
  useEffect(() => store.subscribe(() => setState(store.getState())), [store]);
  return state;
}

// 저장해 둔 장바구니를 복원하는 컴포넌트. 배지보다 앞에 있어서 effect도 먼저 실행된다.
function RestoreCart({ store }: { store: Store<Cart> }) {
  useEffect(() => {
    store.setState({ count: 3 });
  }, [store]);
  return null;
}

function Badge({ id, count }: { id: string; count: number }) {
  return (
    <p className="text-sm">
      장바구니 배지{" "}
      <span className="font-mono text-2xl font-semibold tabular-nums" data-stat={`missed-badge-${id}`}>
        {count}
      </span>
    </p>
  );
}

function OnlySubscribeBadge() {
  const { count } = useStoreWithoutReread(onlyStore);
  return <Badge id="only" count={count} />;
}

function RereadBadge() {
  const [{ count }] = useStore(rereadStore);
  return <Badge id="reread" count={count} />;
}

// 스토어의 실제 값. 다시 읽는 useStore를 쓰므로 항상 최신이다.
function StoreValue({ id, store }: { id: string; store: Store<Cart> }) {
  const [{ count }] = useStore(store);
  return (
    <p className="text-sm text-neutral-600 dark:text-neutral-400">
      스토어의 값{" "}
      <span className="font-mono font-semibold tabular-nums" data-stat={`missed-store-${id}`}>
        {count}
      </span>
    </p>
  );
}

export function MissedDemo() {
  const [open, setOpen] = useState(false);
  const [added, setAdded] = useState(false);

  const panel = "space-y-1 rounded-lg border p-3 min-h-28";

  return (
    <LiveDemo
      title="구독하기 전에 값이 바뀌는 경우"
      task="장바구니 열기를 누르고, 두 배지가 스토어의 값 3을 보여 주는지 확인하세요."
      action={
        <DemoButton
          variant="quiet"
          data-action="missed-close"
          onClick={() => {
            setOpen(false);
            setAdded(false);
          }}
        >
          닫기
        </DemoButton>
      }
    >
      <div className="flex flex-wrap gap-2">
        <DemoButton
          variant="primary"
          data-action="missed-open"
          disabled={open}
          onClick={() => {
            onlyStore.setState({ count: 0 });
            rereadStore.setState({ count: 0 });
            setOpen(true);
          }}
        >
          장바구니 열기
        </DemoButton>
        <DemoButton
          data-action="missed-add"
          disabled={!open}
          onClick={() => {
            onlyStore.setState((prev) => ({ count: prev.count + 1 }));
            rereadStore.setState((prev) => ({ count: prev.count + 1 }));
            setAdded(true);
          }}
        >
          양쪽에 +1
        </DemoButton>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className={`${panel} ${DEMO_TONE[open && !added ? "bad" : "neutral"].card}`}>
          <p className="text-sm font-medium">구독만 함</p>
          {open && (
            <>
              <RestoreCart store={onlyStore} />
              <OnlySubscribeBadge />
              <StoreValue id="only" store={onlyStore} />
            </>
          )}
        </div>
        <div className={`${panel} ${DEMO_TONE[open ? "good" : "neutral"].card}`}>
          <p className="text-sm font-medium">구독한 뒤 다시 읽음</p>
          {open && (
            <>
              <RestoreCart store={rereadStore} />
              <RereadBadge />
              <StoreValue id="reread" store={rereadStore} />
            </>
          )}
        </div>
      </div>
      <DemoResult className="min-h-20">
        {!open
          ? "장바구니를 열면 저장된 수량 3이 스토어에 복원됩니다."
          : added
            ? "다음 변경의 알림이 오자 왼쪽 배지도 스토어의 값과 같아졌습니다."
            : "왼쪽 배지는 0에 머물고, 오른쪽 배지는 3을 보여 줍니다. 왼쪽은 구독하기 전에 지나간 변경을 알 수 없습니다."}
      </DemoResult>
    </LiveDemo>
  );
}
