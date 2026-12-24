"use client";

import { useState, type ReactNode } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { createRenderLog, RenderCard, RenderResetButton, RenderResult, useRenderCount } from "@/components/render-count";

// 가격 상한을 누를 때마다 1만 → 2만 → 3만 → 1만 원 순서로 바꾼다
const PRICES = [8000, 9500, 15000, 18000, 24000, 29000];
const nextLimit = (limit: number) => (limit >= 30000 ? 10000 : limit + 10000);
const won = (value: number) => `${value / 10000}만원`;

type FilterId = "price" | "count" | "banner";
type Log = ReturnType<typeof createRenderLog<FilterId>>;

const inlineLog = createRenderLog<FilterId>(["price", "count", "banner"], "inline");
const childrenLog = createRenderLog<FilterId | "store">(["store", "price", "count", "banner"], "children");

function PriceControl({ log, limit, onRaise }: { log: Log; limit: number; onRaise: () => void }) {
  useRenderCount(log, "price", won(limit));
  return (
    <RenderCard log={log} id="price" title="가격 상한" value={won(limit)}>
      <DemoButton
        variant="primary"
        data-action={`${log.name}-raise`}
        onClick={() => {
          log.mark("가격 상한 바꾸기");
          onRaise();
        }}
      >
        상한 바꾸기
      </DemoButton>
    </RenderCard>
  );
}

function MatchCount({ log, limit }: { log: Log; limit: number }) {
  const count = PRICES.filter((price) => price <= limit).length;
  useRenderCount(log, "count", String(count));
  return <RenderCard log={log} id="count" title="조건에 맞는 상품" value={`${count}개`} />;
}

// props도 state도 없는 안내 배너
function DeliveryBanner({ log }: { log: Log }) {
  useRenderCount(log, "banner", "내일 도착");
  return <RenderCard log={log} id="banner" title="안내 배너" value="내일 도착" />;
}

// 개선 전: 배너 element를 state를 가진 컴포넌트가 만든다
function InlineBannerFilter() {
  const [limit, setLimit] = useState(20000);
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <PriceControl log={inlineLog} limit={limit} onRaise={() => setLimit(nextLimit)} />
      <MatchCount log={inlineLog} limit={limit} />
      <DeliveryBanner log={inlineLog} />
    </div>
  );
}

// 개선 후: 배너 element를 부모에게서 children으로 받는다
function ChildrenBannerFilter({ children }: { children: ReactNode }) {
  const [limit, setLimit] = useState(20000);
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <PriceControl log={childrenLog} limit={limit} onRaise={() => setLimit(nextLimit)} />
      <MatchCount log={childrenLog} limit={limit} />
      {children}
    </div>
  );
}

// 배너 element를 만드는 쪽. 자기 state(매장)가 바뀌면 element도 새로 만든다
function StorePage() {
  const [store, setStore] = useState("성수점");
  useRenderCount(childrenLog, "store", store);
  return (
    <div className="space-y-3">
      <RenderCard log={childrenLog} id="store" title="매장 (바깥 컴포넌트의 state)" value={store}>
        <DemoButton
          data-action="children-store"
          onClick={() => {
            childrenLog.mark("매장 바꾸기");
            setStore((name) => (name === "성수점" ? "망원점" : "성수점"));
          }}
        >
          매장 바꾸기
        </DemoButton>
      </RenderCard>
      <ChildrenBannerFilter>
        <DeliveryBanner log={childrenLog} />
      </ChildrenBannerFilter>
    </div>
  );
}

export function InlineBannerDemo() {
  return (
    <LiveDemo
      title="배너를 필터 안에서 만든 경우"
      task="'상한 바꾸기'를 누르고 안내 배너의 렌더 표시를 보세요."
      action={<RenderResetButton log={inlineLog} />}
    >
      <InlineBannerFilter />
      <RenderResult log={inlineLog} idle="'상한 바꾸기'를 누르면 다시 렌더된 카드 수가 나옵니다." />
    </LiveDemo>
  );
}

export function ChildrenBannerDemo() {
  return (
    <LiveDemo
      title="배너를 children으로 받는 경우"
      task="'상한 바꾸기'를 누른 뒤 '매장 바꾸기'를 눌러 안내 배너를 비교하세요."
      action={<RenderResetButton log={childrenLog} />}
    >
      <StorePage />
      <RenderResult log={childrenLog} idle="'상한 바꾸기'를 누르면 다시 렌더된 카드 수가 나옵니다." />
    </LiveDemo>
  );
}
