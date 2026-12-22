"use client";

// 실험: useEffect에 300ms 동기 연산을 넣고, 클릭 한 번 뒤 콜백 ref · useLayoutEffect · useEffect · requestAnimationFrame이 실행되는 순서
import { useEffect, useLayoutEffect, useState } from "react";

export default function Demo() {
  const [count, setCount] = useState(0);
  useLayoutEffect(() => {
    console.log("1. layout effect");
    requestAnimationFrame(() => console.log("3. rAF (페인트 직전)"));
  }, [count]);
  useEffect(() => {
    console.log("2. useEffect 시작");
    // 동기적으로 무거운 연산: 300ms 동안 메인 스레드를 붙잡는다
    const start = performance.now();
    while (performance.now() - start < 300) {}
    console.log("2. useEffect 끝 (300ms 연산)");
  }, [count]);
  return (
    <button
      // 콜백 ref: DOM에 붙을 때 노드를, 떨어질 때 null을 받는다
      ref={(node) => {
        console.log(`0. callback ref: ${node ? `<${node.tagName.toLowerCase()}> 연결` : "null (해제)"}`);
      }}
      onClick={() => setCount(count + 1)}
    >
      +1 ({count})
    </button>
  );
}
