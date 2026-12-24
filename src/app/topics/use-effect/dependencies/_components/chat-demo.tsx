"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { createChatServer, type ChatServer } from "./chat-server";

const ROOMS = ["디자인", "개발", "공지"];

const onceServer = createChatServer();
const leakyServer = createChatServer();
const fixedServer = createChatServer();

function useOnceConnection(room: string) {
  useEffect(() => {
    const connection = onceServer.connect(room);
    return () => connection.disconnect();
    // room을 빠뜨린 문제를 보여 주려고 규칙을 끈다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

function useLeakyConnection(room: string) {
  useEffect(() => {
    leakyServer.connect(room); // cleanup이 없다
  }, [room]);
}

function useConnection(room: string) {
  useEffect(() => {
    const connection = fixedServer.connect(room);
    return () => connection.disconnect();
  }, [room]);
}

function RoomCard({ name, title, server, room }: { name: string; title: string; server: ChatServer; room: string }) {
  const connected = useSyncExternalStore(server.subscribe, server.getSnapshot, () => "");
  const correct = connected === room;
  return (
    <div className={`min-w-0 rounded-md border p-3 text-sm ${DEMO_TONE[connected === "" ? "neutral" : correct ? "good" : "bad"].card}`}>
      <p className="font-mono text-xs">{title}</p>
      <p className="mt-2 text-neutral-600 dark:text-neutral-400">알림을 받는 방</p>
      <p className="min-h-12 text-base font-semibold" data-stat={`rooms-${name}`}>
        {connected || "연결 전"}
      </p>
      <p>{correct ? "고른 방과 일치" : "고른 방과 다름"}</p>
    </div>
  );
}

function Cards({ room }: { room: string }) {
  useOnceConnection(room);
  useLeakyConnection(room);
  useConnection(room);
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <RoomCard name="once" title="deps []" server={onceServer} room={room} />
      <RoomCard name="leaky" title="[room], cleanup 없음" server={leakyServer} room={room} />
      <RoomCard name="fixed" title="[room] + cleanup" server={fixedServer} room={room} />
    </div>
  );
}

export function ChatDemo() {
  const [room, setRoom] = useState(ROOMS[0]);

  // cleanup이 없는 카드가 다른 글로 옮긴 뒤에도 연결을 남기지 않게 데모가 끝날 때 비운다
  useEffect(() => () => leakyServer.clear(), []);

  return (
    <LiveDemo title="고른 방과 알림을 받는 방 비교" task="'개발' 방으로 옮기고, 세 카드가 어느 방의 알림을 받는지 보세요.">
      <div className="flex flex-wrap gap-2" role="group" aria-label="채팅방">
        {ROOMS.map((each) => (
          <DemoButton
            key={each}
            data-action={`room-${each}`}
            variant={each === "개발" && room === ROOMS[0] ? "primary" : "outline"}
            aria-pressed={each === room}
            onClick={() => setRoom(each)}
          >
            {each}
            {each === room && " (보는 중)"}
          </DemoButton>
        ))}
      </div>
      <Cards room={room} />
      <DemoResult className="min-h-20">
        <span data-stat="room-result">
          {room === ROOMS[0]
            ? "처음에는 세 카드가 모두 디자인 방에 연결됩니다. 방을 옮기면 차이가 나옵니다."
            : `${room} 방을 보고 있습니다. 첫 번째는 디자인 방에 머물고, 두 번째는 들렀던 방의 알림을 모두 받습니다.`}
        </span>
      </DemoResult>
    </LiveDemo>
  );
}
