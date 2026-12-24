"use client";

import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { createRoomServer, type RoomServer } from "./room-server";

const NEW_ROOMS = ["북악", "인왕", "청계", "수락"];
const nextRoom = (rooms: string[]) => NEW_ROOMS.find((name) => !rooms.includes(name));

function View({
  name,
  title,
  server,
  badge,
  rooms,
  adding,
  onAdd,
}: {
  name: string;
  title: string;
  server: RoomServer;
  badge: number | undefined;
  rooms: string[] | undefined;
  adding: boolean;
  onAdd: (room: string) => void;
}) {
  const requests = useSyncExternalStore(server.subscribe, server.getRequests, () => 0);
  const next = rooms && nextRoom(rooms);
  const differs = badge !== undefined && rooms !== undefined && badge !== rooms.length;
  return (
    <LiveDemo title={title} task="'회의실 추가'를 누르고, 머리글의 개수와 목록을 비교하세요.">
      <p className={`rounded-md border p-3 text-sm ${DEMO_TONE[differs ? "bad" : "neutral"].card}`}>
        머리글: 회의실 <strong data-stat={`${name}-badge`}>{badge ?? "…"}</strong>개
      </p>
      <div className={`min-h-28 rounded-md border p-3 text-sm ${DEMO_TONE.neutral.card}`}>
        <p className="mb-1">
          목록: <strong data-stat={`${name}-count`}>{rooms?.length ?? "…"}</strong>개
        </p>
        <p>{rooms ? rooms.join(", ") : "불러오는 중"}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <DemoButton variant="primary" data-action={`${name}-add`} disabled={!next || adding} onClick={() => next && onAdd(next)}>
          {adding ? "추가하는 중" : "회의실 추가"}
        </DemoButton>
        <span className="text-sm">
          목록 요청 <strong data-stat={`${name}-requests`}>{requests}</strong>번
        </span>
      </div>
      <DemoResult>
        {differs
          ? `목록은 ${rooms.length}개인데 머리글은 ${badge}개입니다.`
          : rooms && rooms.length > 2
            ? "추가한 회의실이 머리글과 목록에 함께 나왔습니다."
            : "회의실을 추가하면 결과가 여기에 나옵니다."}
      </DemoResult>
    </LiveDemo>
  );
}

const separateServer = createRoomServer();
const cachedServer = createRoomServer();

/** 컴포넌트마다 따로 요청하고 따로 저장하는 훅 */
function useOwnRooms() {
  const [rooms, setRooms] = useState<string[]>();
  useEffect(() => {
    let ignore = false;
    separateServer.fetchRooms().then((next) => {
      if (!ignore) setRooms(next);
    });
    return () => {
      ignore = true;
    };
  }, []);
  return [rooms, setRooms] as const;
}

export function SeparateDemo() {
  const [badgeRooms] = useOwnRooms(); // 머리글이 부른 훅
  const [rooms, setRooms] = useOwnRooms(); // 목록이 부른 훅
  const [adding, setAdding] = useState(false);
  return (
    <View
      name="separate"
      title="화면마다 따로 요청한 경우"
      server={separateServer}
      badge={badgeRooms?.length}
      rooms={rooms}
      adding={adding}
      onAdd={async (room) => {
        setAdding(true);
        const added = await separateServer.addRoom(room);
        setRooms((prev) => [...(prev ?? []), added]);
        setAdding(false);
      }}
    />
  );
}

const roomsQuery = { queryKey: ["rooms"], queryFn: () => cachedServer.fetchRooms(), staleTime: 60_000 };

function CachedView() {
  const queryClient = useQueryClient();
  const badge = useQuery(roomsQuery); // 머리글이 부른 훅
  const list = useQuery(roomsQuery); // 목록이 부른 훅
  const add = useMutation({
    mutationFn: (room: string) => cachedServer.addRoom(room),
    onSuccess: (added) => {
      queryClient.setQueryData<string[]>(["rooms"], (prev) => [...(prev ?? []), added]);
    },
  });
  return (
    <View
      name="cached"
      title="같은 쿼리 키를 쓴 경우"
      server={cachedServer}
      badge={badge.data?.length}
      rooms={list.data}
      adding={add.isPending}
      onAdd={(room) => add.mutate(room)}
    />
  );
}

function Provider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

export function CachedDemo() {
  return (
    <Provider>
      <CachedView />
    </Provider>
  );
}
