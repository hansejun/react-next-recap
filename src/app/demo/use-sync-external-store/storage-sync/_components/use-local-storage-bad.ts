import { useState } from "react";

// 흔한 useLocalStorage: state가 사본이다. 훅을 부르는 컴포넌트마다 따로 가진다.
export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    // 서버에는 localStorage가 없으므로 분기한다
    if (typeof window === "undefined") return initial;
    const raw = localStorage.getItem(key);
    return raw === null ? initial : (JSON.parse(raw) as T);
  });

  const set = (updater: (prev: T) => T) => {
    const next = updater(value);
    setValue(next);
    localStorage.setItem(key, JSON.stringify(next));
  };

  return [value, set] as const;
}
