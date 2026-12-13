"use client";

import { memo, useEffect, useRef, useState } from "react";
import { Term } from "@/components/term";
import { listStats, markOperation, sinceLastOperation } from "./key-stats";
import { METRIC } from "./metric-definitions";

export type KeyMode = "index" | "random" | "id";

interface Todo {
  id: string;
  title: string;
}

const ROW_COUNT = 500;
const createTodos = (): Todo[] =>
  Array.from({ length: ROW_COUNT }, (_, i) => ({ id: `todo-${i + 1}`, title: `할 일 ${i + 1}` }));

const MODE_LABEL: Record<KeyMode, string> = {
  index: "key={index}",
  random: "key={Math.random()}",
  id: "key={todo.id}",
};

const buttonClass =
  "rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900";

/**
 * 할 일 한 줄. 체크 여부를 자기 state로 들고 있다.
 * memo로 감싸져 있어 같은 key의 행에 같은 todo가 오면 렌더를 건너뛴다.
 */
const Row = memo(function Row({ todo }: { todo: Todo }) {
  // 체크한 순간의 todo.id를 기억해 둔다. 지금 표시 중인 todo와 다르면 state가 다른 항목으로 옮겨 붙은 것이다.
  const [checkedId, setCheckedId] = useState<string | null>(null);

  useEffect(() => {
    listStats.rowRenders += 1;
  });
  useEffect(() => {
    listStats.mounts += 1;
    return () => {
      listStats.unmounts += 1;
    };
  }, []);

  const checked = checkedId !== null;
  const mismatched = checked && checkedId !== todo.id;

  return (
    <li
      data-row
      data-checked={checked || undefined}
      data-mismatch={mismatched || undefined}
      className={`flex items-center gap-2 border-b border-neutral-100 px-3 py-1.5 text-sm dark:border-neutral-900 ${
        mismatched ? "bg-rose-50 dark:bg-rose-950/40" : ""
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => setCheckedId(e.target.checked ? todo.id : null)}
        aria-label={`${todo.title} 완료`}
      />
      <span className="w-28 shrink-0">{todo.title}</span>
      {mismatched && (
        <span className="text-xs text-rose-600 dark:text-rose-400">원래 {checkedId}에 한 체크</span>
      )}
      {/* 비제어 입력: 값이 React state가 아니라 DOM에 있다 */}
      <input
        placeholder="메모"
        className="ml-auto w-32 rounded border border-neutral-300 bg-transparent px-1.5 py-0.5 text-xs outline-none focus:border-neutral-500 dark:border-neutral-700"
      />
    </li>
  );
});

const PANEL_KEYS = ["mismatched", "checks", "rowRenders", "mounts", "unmounts", "domMutations"] as const;

/** 마지막 조작 이후의 지표를 보여 주는 패널 */
function ListMetrics({ listRef }: { listRef: React.RefObject<HTMLUListElement | null> }) {
  const [values, setValues] = useState({ mismatched: 0, checks: 0, rowRenders: 0, mounts: 0, unmounts: 0, domMutations: 0 });

  useEffect(() => {
    const timer = setInterval(() => {
      const list = listRef.current;
      setValues({
        mismatched: list?.querySelectorAll("[data-mismatch]").length ?? 0,
        checks: list?.querySelectorAll("[data-checked]").length ?? 0,
        ...sinceLastOperation(),
      });
    }, 250);
    return () => clearInterval(timer);
  }, [listRef]);

  return (
    <div className="rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
      <p className="mb-2 text-xs text-neutral-500">실시간 지표 · 렌더·마운트·DOM 변경은 마지막 조작 이후의 값</p>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {PANEL_KEYS.map((key) => (
          <div key={key}>
            <dt className="text-xs text-neutral-500">
              <Term description={METRIC[key].description}>{METRIC[key].name}</Term>
            </dt>
            <dd
              data-metric={key}
              className={`font-mono text-lg tabular-nums ${
                key === "mismatched" && values[key] > 0 ? "text-rose-600 dark:text-rose-400" : ""
              }`}
            >
              {values[key].toLocaleString()}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/**
 * 할 일 500개 목록. modes에 넘긴 key 방식 중 하나로 행의 key를 정한다.
 * 추가·삭제·뒤집기 뒤에 체크가 어느 항목에 붙어 있는지, React가 얼마나 일했는지 관찰한다.
 */
export function KeyListDemo({ modes }: { modes: KeyMode[] }) {
  const [mode, setMode] = useState<KeyMode>(modes[0]);
  const [todos, setTodos] = useState(createTodos);
  const listRef = useRef<HTMLUListElement>(null);
  const addedCount = useRef(0);

  // 목록 DOM에 실제로 일어난 변경(노드 추가·삭제, 텍스트 변경)을 센다
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        listStats.domMutations +=
          record.type === "childList" ? record.addedNodes.length + record.removedNodes.length : 1;
      }
    });
    observer.observe(list, { subtree: true, childList: true, characterData: true });
    return () => observer.disconnect();
    // key 방식을 바꾸면 ul이 새로 만들어지므로 다시 연결한다
  }, [mode]);

  const prepend = () => {
    markOperation();
    addedCount.current += 1;
    const n = addedCount.current;
    setTodos((prev) => [{ id: `new-${n}`, title: `새 할 일 ${n}` }, ...prev]);
  };
  const removeFirst = () => {
    markOperation();
    setTodos((prev) => prev.slice(1));
  };
  const reverse = () => {
    markOperation();
    setTodos((prev) => [...prev].reverse());
  };
  const changeMode = (next: KeyMode) => {
    markOperation();
    setMode(next);
    setTodos(createTodos());
  };

  return (
    <div className="space-y-3">
      <ListMetrics listRef={listRef} />
      <div className="flex flex-wrap items-center gap-2">
        {modes.length > 1 &&
          modes.map((item) => (
            <button
              key={item}
              type="button"
              data-mode={item}
              onClick={() => changeMode(item)}
              className={`rounded border px-2 py-1 font-mono text-xs ${
                item === mode
                  ? "border-foreground bg-foreground text-background"
                  : "border-neutral-300 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
              }`}
            >
              {MODE_LABEL[item]}
            </button>
          ))}
        {modes.length === 1 && <span className="font-mono text-xs text-neutral-500">{MODE_LABEL[mode]}</span>}
        <span className="ml-auto flex gap-2">
          <button type="button" data-action="prepend" onClick={prepend} className={buttonClass}>
            맨 앞에 추가
          </button>
          <button type="button" data-action="remove-first" onClick={removeFirst} className={buttonClass}>
            첫 항목 삭제
          </button>
          <button type="button" data-action="reverse" onClick={reverse} className={buttonClass}>
            순서 뒤집기
          </button>
        </span>
      </div>
      {/* key 방식이 바뀌면 목록 전체를 새로 만든다 (이것도 key의 쓰임이다) */}
      <ul
        key={mode}
        ref={listRef}
        data-list
        className="max-h-80 overflow-y-auto rounded-md border border-neutral-200 dark:border-neutral-800"
      >
        {todos.map((todo, index) => {
          const key =
            mode === "id"
              ? todo.id // 항목 자체의 고유 id
              : mode === "index"
                ? index // 배열에서의 위치
                : // eslint-disable-next-line react-hooks/purity -- 잘못된 예: 렌더할 때마다 key가 바뀐다
                  Math.random();
          return <Row key={key} todo={todo} />;
        })}
      </ul>
    </div>
  );
}
