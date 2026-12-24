// 실제 서버 대신, 지금 연결된 방을 기억하는 작은 객체. 연결 목록이 바뀌면 화면에 알린다.

export interface ChatServer {
  connect(room: string): { disconnect(): void };
  clear(): void;
  subscribe(listener: () => void): () => void;
  /** 연결된 방 이름을 쉼표로 이은 문자열 */
  getSnapshot(): string;
}

export function createChatServer(): ChatServer {
  const connections = new Set<{ room: string }>();
  const listeners = new Set<() => void>();
  let snapshot = "";

  function notify() {
    snapshot = [...new Set([...connections].map((connection) => connection.room))].join(", ");
    listeners.forEach((listener) => listener());
  }

  return {
    connect(room) {
      const connection = { room };
      connections.add(connection);
      notify();
      return {
        disconnect() {
          connections.delete(connection);
          notify();
        },
      };
    },
    clear() {
      connections.clear();
      notify();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnapshot: () => snapshot,
  };
}
