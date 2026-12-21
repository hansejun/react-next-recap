import type { ReactNode } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";

/**
 * Testing Library의 render처럼, 화면에 붙이지 않은 div에 컴포넌트를 그려 돌려준다.
 * flushSync로 첫 렌더를 바로 끝내므로 돌려받은 container를 곧바로 읽을 수 있다.
 * 다 쓰면 unmount를 불러 정리한다.
 */
export function renderDetached(element: ReactNode) {
  const container = document.createElement("div");
  const root = createRoot(container);
  flushSync(() => root.render(element));
  return {
    container,
    /** 공백을 하나로 줄인 화면 글자. toHaveTextContent가 비교하는 값과 같다 */
    text: () => (container.textContent ?? "").replace(/\s+/g, " ").trim(),
    unmount: () => root.unmount(),
  };
}
