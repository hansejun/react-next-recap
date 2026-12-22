import { createElement, useEffect } from "react";
import { flushSync } from "react-dom";
import { renderDetached } from "../../../frontend-testing/_components/render-detached";
import { expect, type TestCase } from "../../../frontend-testing/_components/mini-test";

// 바코드 스캐너 입력을 받는 훅과, 그 훅을 검사한다고 적힌 테스트 두 개.
// 스캐너는 글자를 키보드처럼 하나씩 보내고 마지막에 Enter를 보낸다.

type OnScan = (code: string) => void;
export type UseScanInput = (options: { target: EventTarget; onScan: OnScan }) => void;

export const useScanInput: UseScanInput = ({ target, onScan }) => {
  useEffect(() => {
    let buffer = "";
    const handleKeyDown = (event: Event) => {
      const { key } = event as KeyboardEvent;
      if (key === "Enter") {
        onScan(buffer);
        buffer = "";
      } else {
        buffer += key;
      }
    };
    target.addEventListener("keydown", handleKeyDown);
    return () => target.removeEventListener("keydown", handleKeyDown);
  }, [target, onScan]);
};

/** 본문을 비운 훅. 스캔해도 아무 일도 하지 않는다 */
export const useEmptyScanInput: UseScanInput = () => {};

/** 스캐너가 "A1"을 읽은 것처럼 키를 차례로 보낸다. 페이지의 다른 단축키와 섞이지 않게 window 대신 target에 보낸다 */
function scan(target: EventTarget) {
  for (const key of ["A", "1", "Enter"]) target.dispatchEvent(new KeyboardEvent("keydown", { key }));
}

export const TESTS: TestCase<UseScanInput>[] = [
  {
    name: "수정 전 테스트: 테스트 안에 리스너를 다시 작성",
    run: () => {
      const target = new EventTarget();
      let called = false;
      // 훅을 부르지 않고 같은 일을 하는 리스너를 직접 붙였다
      target.addEventListener("keydown", (event) => {
        if ((event as KeyboardEvent).key === "Enter") called = true;
      });
      scan(target);
      expect(called).toBe(true);
    },
  },
  {
    name: "수정 후 테스트: 실제 훅을 렌더해서 실행",
    run: (useHook) => {
      const target = new EventTarget();
      let scanned = "";
      const onScan = (code: string) => void (scanned = code);
      function Probe() {
        useHook({ target, onScan });
        return null;
      }
      const view = renderDetached(createElement(Probe));
      try {
        // 이펙트가 리스너를 붙인 뒤에 키를 보낸다
        flushSync(() => {});
        scan(target);
        expect(scanned).toBe("A1");
      } finally {
        view.unmount();
      }
    },
  },
];
