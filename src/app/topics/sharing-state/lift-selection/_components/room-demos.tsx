"use client";

import { useState } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";

const ROOMS = [
  { id: "r1", name: "남산", detail: "3층 · 6명 · 화상 회의 장비" },
  { id: "r2", name: "한강", detail: "5층 · 12명 · 빔프로젝터" },
  { id: "r3", name: "북악", detail: "7층 · 4명 · 화이트보드" },
];
const nameOf = (id: string) => ROOMS.find((room) => room.id === id)?.name;

function RoomList({ name, selectedId, onSelect }: { name: string; selectedId: string; onSelect: (id: string) => void }) {
  return (
    <div className="rounded-md border border-neutral-300 p-3 dark:border-neutral-700">
      <p className="mb-2 font-mono text-xs">RoomList</p>
      <div className="flex flex-col gap-2">
        {ROOMS.map((room) => (
          <DemoButton
            key={room.id}
            data-action={`${name}-${room.id}`}
            aria-pressed={room.id === selectedId}
            variant={room.id === "r2" && selectedId === "r1" ? "primary" : "outline"}
            onClick={() => onSelect(room.id)}
          >
            {room.name}
            {room.id === selectedId && " (고름)"}
          </DemoButton>
        ))}
      </div>
    </div>
  );
}

function RoomDetails({ name, id, matched }: { name: string; id: string; matched: boolean }) {
  const room = ROOMS.find((each) => each.id === id);
  if (!room) return null;
  return (
    <div className={`rounded-md border p-3 ${DEMO_TONE[matched ? "good" : "bad"].card}`}>
      <p className="mb-2 font-mono text-xs">RoomDetails</p>
      <p className="text-lg font-semibold" data-stat={`${name}-detail`}>
        {room.name}
      </p>
      <p className="text-sm">{room.detail}</p>
    </div>
  );
}

function Frame({ name, title, listId, detailId, onSelect }: { name: string; title: string; listId: string; detailId: string; onSelect: (id: string) => void }) {
  const matched = listId === detailId;
  return (
    <LiveDemo title={title} task="목록에서 '한강'을 누르고 옆의 상세 정보를 보세요.">
      <div className="grid gap-3 sm:grid-cols-2">
        <RoomList name={name} selectedId={listId} onSelect={onSelect} />
        <RoomDetails name={name} id={detailId} matched={matched} />
      </div>
      <DemoResult>
        <span data-stat={`${name}-result`}>
          {matched
            ? `목록과 상세 정보가 모두 ${nameOf(listId)}입니다.`
            : `목록은 ${nameOf(listId)}, 상세 정보는 ${nameOf(detailId)}입니다.`}
        </span>
      </DemoResult>
    </LiveDemo>
  );
}

export function SeparateSelectionDemo() {
  const [listId, setListId] = useState("r1"); // 목록이 가진 선택
  const [detailId] = useState("r1"); // 상세 정보가 따로 가진 선택
  return <Frame name="separate" title="각자 state를 가진 경우" listId={listId} detailId={detailId} onSelect={setListId} />;
}

export function LiftedSelectionDemo() {
  const [selectedId, setSelectedId] = useState("r1");
  return <Frame name="lifted" title="부모가 state를 가진 경우" listId={selectedId} detailId={selectedId} onSelect={setSelectedId} />;
}
