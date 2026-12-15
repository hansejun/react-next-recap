import { useCallback, useMemo, useSyncExternalStore } from "react";

// 같은 탭 안의 변경을 알리는 구독자 목록. storage 이벤트는 값을 바꾼 탭 자신에게는 오지 않는다.
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  // 다른 탭에서 바뀐 경우
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

export function useLocalStorage<T>(key: string, initial: T) {
  // 스냅샷은 파싱 전의 문자열이다. 같은 값이면 Object.is가 true라 다시 렌더하지 않는다.
  const raw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key),
    // 서버는 저장된 값을 모른다. 하이드레이션은 이 값으로 시작한다.
    () => null,
  );

  // 문자열이 바뀔 때만 파싱한다. 매번 JSON.parse한 객체를 스냅샷으로 주면 렌더마다 새 객체라 무한 루프가 된다.
  const value = useMemo(() => (raw === null ? initial : (JSON.parse(raw) as T)), [raw, initial]);

  const setValue = useCallback(
    (updater: (prev: T) => T) => {
      const current = localStorage.getItem(key);
      const prev = current === null ? initial : (JSON.parse(current) as T);
      localStorage.setItem(key, JSON.stringify(updater(prev)));
      // 같은 탭의 다른 컴포넌트에게 알린다
      listeners.forEach((listener) => listener());
    },
    [key, initial],
  );

  return [value, setValue] as const;
}
