"use client";

import { memo, useState, type ComponentType } from "react";
import { proxy, useSnapshot } from "valtio";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import {
  createRenderLog,
  RenderBadge,
  RenderResult,
  useRenderCount,
  type RenderLog,
} from "@/components/render-count";

// 여행 가방에 넣을 짐 목록. 세 데모가 같은 화면을 쓰고, 항목에 값을 넘기는 방법만 다르다

type ItemId = "passport" | "charger" | "towel";

interface Item {
  id: ItemId;
  name: string;
  packed: boolean;
  quantity: number;
}

const initialItems = (): Item[] => [
  { id: "passport", name: "여권", packed: false, quantity: 1 },
  { id: "charger", name: "충전기", packed: false, quantity: 1 },
  { id: "towel", name: "수건", packed: false, quantity: 2 },
];

const NAMES: Record<ItemId | "list", string> = { list: "목록", passport: "여권", charger: "충전기", towel: "수건" };

type Store = { items: Item[] };
type Log = RenderLog<ItemId | "list">;

const createStore = () => proxy<Store>({ items: initialItems() });
const createLog = (name: string) => createRenderLog<ItemId | "list">(["list", "passport", "charger", "towel"], name);

const objectStore = createStore();
const valueStore = createStore();
const idStore = createStore();
const objectLog = createLog("object");
const valueLog = createLog("value");
const idLog = createLog("id");

const findItem = (store: Store, id: ItemId) => store.items.find((item) => item.id === id)!;

const addPassportQuantity = (store: Store) => {
  ++store.items[0].quantity;
};

const resetStore = (store: Store) => {
  store.items = initialItems();
};

function ItemView({
  log,
  store,
  id,
  name,
  packed,
  quantity,
  onToggleOpen,
}: {
  log: Log;
  store: Store;
  id: ItemId;
  name: string;
  packed: boolean;
  /** 수량을 펼치지 않았으면 null */
  quantity: number | null;
  onToggleOpen: () => void;
}) {
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2">
      <span className="w-14 text-sm font-medium">{name}</span>
      <DemoButton
        data-action={`${log.name}-toggle-${id}`}
        aria-pressed={packed}
        className="w-20 justify-center"
        onClick={() => {
          log.mark(`${NAMES[id]}의 챙김 표시를 바꿨습니다`);
          const item = findItem(store, id);
          item.packed = !item.packed;
        }}
      >
        {packed ? "챙김 ✓" : "안 챙김"}
      </DemoButton>
      <DemoButton
        data-action={`${log.name}-open-${id}`}
        aria-expanded={quantity !== null}
        onClick={() => {
          log.mark(`${NAMES[id]}의 수량을 ${quantity === null ? "열었습니다" : "닫았습니다"}`);
          onToggleOpen();
        }}
      >
        {quantity === null ? "수량 보기" : "수량 닫기"}
      </DemoButton>
      <span className="w-16 font-mono text-sm" data-stat={`${log.name}-quantity-${id}`}>
        {quantity === null ? "" : `${quantity}개`}
      </span>
      <span className="ml-auto">
        <RenderBadge log={log} id={id} compact />
      </span>
    </li>
  );
}

// ── 1. 스냅샷 객체를 통째로 넘긴다 ──

const ObjectItem = memo(function ObjectItem({ item }: { item: Item }) {
  const [open, setOpen] = useState(false);
  // 수량을 펼쳤을 때만 item.quantity를 읽는다
  const quantity = open ? item.quantity : null;
  useRenderCount(objectLog, item.id, `${item.packed} ${quantity}`);
  return (
    <ItemView
      log={objectLog}
      store={objectStore}
      id={item.id}
      name={item.name}
      packed={item.packed}
      quantity={quantity}
      onToggleOpen={() => setOpen(!open)}
    />
  );
});

function ObjectList() {
  const snap = useSnapshot(objectStore);
  useRenderCount(objectLog, "list", snap.items.map((item) => item.id).join());
  return snap.items.map((item) => <ObjectItem key={item.id} item={item} />);
}

// ── 2. 원시 값을 props로 넘긴다 ──

const ValueItem = memo(function ValueItem({ id, name, packed, quantity }: Item) {
  const [open, setOpen] = useState(false);
  const shown = open ? quantity : null;
  useRenderCount(valueLog, id, `${packed} ${shown}`);
  return (
    <ItemView
      log={valueLog}
      store={valueStore}
      id={id}
      name={name}
      packed={packed}
      quantity={shown}
      onToggleOpen={() => setOpen(!open)}
    />
  );
});

function ValueList() {
  const snap = useSnapshot(valueStore);
  useRenderCount(valueLog, "list", snap.items.map((item) => item.id).join());
  // 목록이 모든 속성을 읽어서 넘긴다
  return snap.items.map((item) => (
    <ValueItem key={item.id} id={item.id} name={item.name} packed={item.packed} quantity={item.quantity} />
  ));
}

// ── 3. id만 넘기고 항목이 useSnapshot을 부른다 ──

const IdItem = memo(function IdItem({ id }: { id: ItemId }) {
  const [open, setOpen] = useState(false);
  // 이 항목의 proxy만 구독한다
  const item = useSnapshot(findItem(idStore, id));
  const quantity = open ? item.quantity : null;
  useRenderCount(idLog, id, `${item.packed} ${quantity}`);
  return (
    <ItemView
      log={idLog}
      store={idStore}
      id={id}
      name={item.name}
      packed={item.packed}
      quantity={quantity}
      onToggleOpen={() => setOpen(!open)}
    />
  );
});

function IdList() {
  const snap = useSnapshot(idStore);
  const ids = snap.items.map((item) => item.id);
  useRenderCount(idLog, "list", ids.join());
  return ids.map((id) => <IdItem key={id} id={id} />);
}

// ── 데모 틀 ──

/** 화면의 수량과 비교할 값. 목록과 따로 구독하므로 목록의 렌더 조건에 영향이 없다 */
function StoredQuantity({ store, name }: { store: Store; name?: string }) {
  const snap = useSnapshot(store);
  return (
    <p className="text-sm text-neutral-600 dark:text-neutral-400">
      proxy에 저장된 여권 수량{" "}
      <span className="font-mono font-semibold text-foreground" data-stat={`${name}-stored`}>
        {snap.items[0].quantity}개
      </span>
    </p>
  );
}

function PackingDemo({
  title,
  task,
  store,
  log,
  List,
  primary,
}: {
  title: string;
  task: string;
  store: Store;
  log: Log;
  List: ComponentType;
  primary?: boolean;
}) {
  // key를 바꿔 목록을 새로 마운트하면 펼친 상태와 읽은 속성 기록도 처음으로 돌아간다
  const [generation, setGeneration] = useState(0);
  return (
    <LiveDemo
      title={title}
      task={task}
      action={
        <DemoButton
          variant="quiet"
          data-action={`${log.name}-restart`}
          onClick={() => {
            log.reset();
            resetStore(store);
            setGeneration((n) => n + 1);
          }}
        >
          처음부터
        </DemoButton>
      }
    >
      <div className="flex flex-wrap items-center gap-3">
        <DemoButton
          variant={primary ? "primary" : "outline"}
          data-action={`${log.name}-add-quantity`}
          onClick={() => {
            log.mark("여권 수량을 1개 늘렸습니다");
            addPassportQuantity(store);
          }}
        >
          여권 수량 +1
        </DemoButton>
        <StoredQuantity store={store} name={log.name} />
      </div>
      <div className="flex items-center justify-between gap-2 border-b border-neutral-200 pb-2 dark:border-neutral-800">
        <span className="text-sm font-medium">목록 컴포넌트</span>
        <RenderBadge log={log} id="list" compact />
      </div>
      <ul key={generation} className="divide-y divide-neutral-200 dark:divide-neutral-800">
        <List />
      </ul>
      <RenderResult log={log} idle="‘여권 수량 +1’을 누르면 렌더된 컴포넌트가 여기에 나옵니다.">
        {(summary) => (
          <>
            <span className="font-semibold">{summary.label}.</span> 렌더된 컴포넌트:{" "}
            <span data-stat={`${log.name}-rendered`}>{summary.rendered.map((id) => NAMES[id]).join(", ") || "없음"}</span>
          </>
        )}
      </RenderResult>
    </LiveDemo>
  );
}

export function ObjectPropDemo() {
  return (
    <PackingDemo
      title="스냅샷 객체를 통째로 넘기는 경우"
      task="‘여권 수량 +1’을 누른 다음 여권의 ‘수량 보기’를 눌러, 저장된 수량과 비교해 보세요."
      store={objectStore}
      log={objectLog}
      List={ObjectList}
      primary
    />
  );
}

export function ValuePropDemo() {
  return (
    <PackingDemo
      title="원시 값을 props로 넘기는 경우"
      task="같은 순서로 누른 뒤, 챙김 표시를 바꿔 목록이 렌더되는지 보세요."
      store={valueStore}
      log={valueLog}
      List={ValueList}
    />
  );
}

export function IdPropDemo() {
  return (
    <PackingDemo
      title="id만 넘기고 항목이 useSnapshot을 부르는 경우"
      task="같은 순서로 누른 뒤, 챙김 표시를 바꿔 목록이 렌더되는지 보세요."
      store={idStore}
      log={idLog}
      List={IdList}
    />
  );
}
