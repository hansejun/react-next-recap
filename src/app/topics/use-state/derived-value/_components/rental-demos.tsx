"use client";

import { useState } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";

interface Item {
  id: string;
  category: string;
  name: string;
  place: string;
}

const ITEMS: Item[] = [
  { id: "r1", category: "회의실", name: "남산", place: "3층" },
  { id: "r2", category: "회의실", name: "한강", place: "5층" },
  { id: "e1", category: "장비", name: "빔프로젝터", place: "총무팀" },
  { id: "e2", category: "장비", name: "웹캠", place: "IT지원실" },
];
const CATEGORIES = ["회의실", "장비"];

function RentalView({
  category,
  items,
  selected,
  onCategory,
  onSelect,
  onReset,
  name,
}: {
  category: string;
  items: Item[];
  selected: Item;
  onCategory: (category: string) => void;
  onSelect: (item: Item) => void;
  onReset: () => void;
  name: string;
}) {
  const matched = items.some((item) => item.id === selected.id);
  return (
    <LiveDemo
      title={name === "copied" ? "상세 정보를 state로 복사한 경우" : "상세 정보를 렌더 중에 계산한 경우"}
      task="'장비'를 누르고, 아래 상세 정보가 목록에 있는 항목인지 보세요."
      action={
        <DemoButton variant="quiet" onClick={onReset}>
          초기화
        </DemoButton>
      }
    >
      <div className="flex gap-2">
        {CATEGORIES.map((each) => (
          <DemoButton
            key={each}
            data-action={`${name}-${each}`}
            aria-pressed={each === category}
            variant={each === "장비" && category !== "장비" ? "primary" : "outline"}
            onClick={() => onCategory(each)}
          >
            {each}
          </DemoButton>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ul className="space-y-1 text-sm">
          {items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onSelect(item)}
                className={`w-full rounded border px-3 py-2 text-left ${
                  item.id === selected.id ? "border-foreground font-semibold" : "border-neutral-300 dark:border-neutral-700"
                }`}
              >
                {item.name}
              </button>
            </li>
          ))}
        </ul>
        <div className={`rounded-md border p-3 text-sm ${DEMO_TONE[matched ? "good" : "bad"].card}`}>
          <p className="text-neutral-600 dark:text-neutral-400">상세 정보</p>
          <p className="mt-1 text-lg font-semibold" data-stat={`${name}-detail`}>
            {selected.name}
          </p>
          <p>
            {selected.category} · {selected.place}
          </p>
        </div>
      </div>
      <DemoResult className="min-h-20 sm:min-h-[3.25rem]">
        <span data-stat={`${name}-result`}>
          {matched
            ? `목록은 ${category}, 상세 정보도 ${selected.category}입니다.`
            : `목록은 ${category}인데 상세 정보는 ${selected.category} '${selected.name}'입니다. 목록에 없는 항목입니다.`}
        </span>
      </DemoResult>
    </LiveDemo>
  );
}

export function CopiedDemo() {
  const [category, setCategory] = useState("회의실");
  const [items, setItems] = useState(() => ITEMS.filter((item) => item.category === "회의실"));
  const [selected, setSelected] = useState(ITEMS[0]);

  function changeCategory(next: string) {
    setCategory(next);
    setItems(ITEMS.filter((item) => item.category === next));
    // setSelected를 빠뜨렸다
  }

  return (
    <RentalView
      name="copied"
      category={category}
      items={items}
      selected={selected}
      onCategory={changeCategory}
      onSelect={setSelected}
      onReset={() => {
        changeCategory("회의실");
        setSelected(ITEMS[0]);
      }}
    />
  );
}

export function DerivedDemo() {
  const [category, setCategory] = useState("회의실");
  const [selectedId, setSelectedId] = useState("r1");

  const items = ITEMS.filter((item) => item.category === category);
  const selected = items.find((item) => item.id === selectedId) ?? items[0];

  return (
    <RentalView
      name="derived"
      category={category}
      items={items}
      selected={selected}
      onCategory={setCategory}
      onSelect={(item) => setSelectedId(item.id)}
      onReset={() => {
        setCategory("회의실");
        setSelectedId("r1");
      }}
    />
  );
}
