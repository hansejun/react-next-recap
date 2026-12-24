// 데모마다 하나씩 만드는 가짜 서버. 목록 요청 횟수를 세어 화면에 알린다.

export function createRoomServer() {
  let rooms = ["남산", "한강"];
  let requests = 0;
  const listeners = new Set<() => void>();
  const wait = () => new Promise((resolve) => setTimeout(resolve, 400));

  return {
    async fetchRooms(): Promise<string[]> {
      requests += 1;
      listeners.forEach((listener) => listener());
      await wait();
      return [...rooms];
    },
    async addRoom(name: string): Promise<string> {
      await wait();
      rooms = [...rooms, name];
      return name;
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getRequests: () => requests,
  };
}

export type RoomServer = ReturnType<typeof createRoomServer>;
