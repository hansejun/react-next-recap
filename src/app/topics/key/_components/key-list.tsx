"use client";

import { memo, useEffect, useRef, useState } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo, type DemoTone } from "@/components/live-demo";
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
      {mismatched && <span className="text-xs text-rose-600 dark:text-rose-400">원래 {checkedId}에 한 체크</span>}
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
  const [values, setValues] = useState({
    mismatched: 0,
    checks: 0,
    rowRenders: 0,
    mounts: 0,
    unmounts: 0,
    domMutations: 0,
  });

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
      <p className="mb-2 text-xs text-neutral-600 dark:text-neutral-400">
        자세한 지표 · 렌더·마운트·DOM 변경은 마지막 조작 이후의 값
      </p>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {PANEL_KEYS.map((key) => (
          <div key={key}>
            <dt className="text-xs text-neutral-600 dark:text-neutral-400">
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

// 마지막으로 한 조작. 결과 문장이 "무엇을 했고, 하기 전에 체크가 몇 개였는지"를 알아야 해서 조작할 때 적어 둔다.
// 렌더 중이 아니라 이벤트 핸들러에서만 바꾸고, 결과 문장은 주기적으로 읽는다(목록이 다시 렌더되지 않는다).
interface LastOperation {
  label: string;
  /** mode: key 방식 변경, reset: 목록 되돌리기, change: 목록을 바꾸는 조작 */
  kind: "mode" | "reset" | "change";
  checksBefore: number;
  /** 사라져야 마땅한 체크 수(체크된 첫 항목을 삭제한 경우) */
  removedChecks: number;
}
let lastOperation: LastOperation | null = null;
function recordOperation(operation: LastOperation | null) {
  lastOperation = operation;
}

interface ResultView {
  tone: DemoTone;
  badge: string;
  text: string;
}

function describeResult(
  list: HTMLUListElement | null,
  sinceOperation: ReturnType<typeof sinceLastOperation>,
): ResultView {
  const op = lastOperation;
  if (op === null) {
    return {
      tone: "neutral",
      badge: "조작 전",
      text: "할 일 1, 2를 체크하고 할 일 1의 메모에 글자를 적은 뒤, 맨 앞에 추가를 눌러 보세요. 체크와 메모가 어디에 남는지 여기에 알려 줍니다.",
    };
  }
  if (op.kind !== "change") {
    return {
      tone: "neutral",
      badge: op.kind === "mode" ? "방식 변경" : "되돌림",
      text:
        op.kind === "mode"
          ? `${op.label}으로 목록을 새로 만들었습니다. 항목을 체크한 뒤 맨 앞에 추가를 눌러 보세요.`
          : "목록을 처음 상태로 되돌렸습니다. 항목을 체크한 뒤 맨 앞에 추가를 눌러 보세요.",
    };
  }
  if (op.checksBefore === 0) {
    return {
      tone: "neutral",
      badge: op.label,
      text: "체크한 항목이 없어서 차이를 볼 수 없습니다. 목록을 되돌린 뒤 항목을 체크하고 다시 눌러 보세요.",
    };
  }
  const mismatched = list?.querySelectorAll("[data-mismatch]").length ?? 0;
  const checks = list?.querySelectorAll("[data-checked]").length ?? 0;
  const expected = op.checksBefore - op.removedChecks;
  if (mismatched > 0) {
    return {
      tone: "bad",
      badge: op.label,
      text: `체크한 적 없는 항목 ${mismatched}개에 체크가 붙어 있습니다(붉은 행). 체크는 항목이 아니라 자리를 따라갔습니다. 행 ${sinceOperation.rowRenders.toLocaleString()}개를 다시 렌더했습니다.`,
    };
  }
  if (checks < expected) {
    return {
      tone: "bad",
      badge: op.label,
      text: `체크 ${expected}개와 메모가 모두 사라졌습니다. 행 ${sinceOperation.mounts.toLocaleString()}개를 지우고 새로 만들었기 때문입니다.`,
    };
  }
  return {
    tone: "good",
    badge: op.label,
    text: `체크 ${checks}개가 각자의 항목에 그대로 붙어 있습니다. ${
      sinceOperation.rowRenders <= 1
        ? `새로 생긴 행 ${sinceOperation.rowRenders}개만`
        : `행 ${sinceOperation.rowRenders.toLocaleString()}개를`
    } 렌더했습니다.`,
  };
}

/** 방금 조작의 결과 한 줄. 목록과 상관없이 따로 갱신되어, 지표를 읽는 것이 목록의 렌더를 늘리지 않는다. */
function KeyResult({ listRef }: { listRef: React.RefObject<HTMLUListElement | null> }) {
  const [view, setView] = useState<ResultView>(() => describeResult(null, sinceLastOperation()));

  useEffect(() => {
    const timer = setInterval(() => {
      const next = describeResult(listRef.current, sinceLastOperation());
      setView((prev) =>
        prev.badge === next.badge && prev.text === next.text && prev.tone === next.tone ? prev : next,
      );
    }, 250);
    return () => clearInterval(timer);
  }, [listRef]);

  return (
    <DemoResult className="min-h-[8rem] sm:min-h-[5.5rem]">
      <span className={`mr-2 inline-block rounded px-1.5 py-0.5 text-xs font-semibold ${DEMO_TONE[view.tone].pill}`}>
        {view.badge}
      </span>
      {view.text}
    </DemoResult>
  );
}

/**
 * 할 일 500개 목록. modes에 넘긴 key 방식 중 하나로 행의 key를 정한다.
 * 추가·삭제·뒤집기 뒤에 체크가 어느 항목에 붙어 있는지, React가 얼마나 일했는지 관찰한다.
 */
export function KeyListDemo({ modes }: { modes: KeyMode[] }) {
  const [mode, setMode] = useState<KeyMode>(modes[0]);
  const [todos, setTodos] = useState(createTodos);
  // 목록을 처음 상태로 되돌릴 때 올려, ul을 새로 만든다
  const [resetKey, setResetKey] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  const addedCount = useRef(0);

  // 이 데모를 처음 보여 줄 때: 지난 조작 기록을 지우고, 첫 마운트로 쌓인 카운터를 0으로 맞춘다
  // (자식 Row의 effect가 먼저 실행되므로 마운트 횟수가 모두 센 뒤에 기준을 잡는다)
  useEffect(() => {
    recordOperation(null);
    markOperation();
  }, []);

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
    // key 방식을 바꾸거나 목록을 되돌리면 ul이 새로 만들어지므로 다시 연결한다
  }, [mode, resetKey]);

  const checkedCount = () => listRef.current?.querySelectorAll("[data-checked]").length ?? 0;

  const prepend = () => {
    recordOperation({ kind: "change", label: "맨 앞에 추가", checksBefore: checkedCount(), removedChecks: 0 });
    markOperation();
    addedCount.current += 1;
    const n = addedCount.current;
    setTodos((prev) => [{ id: `new-${n}`, title: `새 할 일 ${n}` }, ...prev]);
  };
  const removeFirst = () => {
    const firstChecked = listRef.current?.querySelector("li")?.hasAttribute("data-checked") ?? false;
    recordOperation({
      kind: "change",
      label: "첫 항목 삭제",
      checksBefore: checkedCount(),
      removedChecks: firstChecked ? 1 : 0,
    });
    markOperation();
    setTodos((prev) => prev.slice(1));
  };
  const reverse = () => {
    recordOperation({ kind: "change", label: "순서 뒤집기", checksBefore: checkedCount(), removedChecks: 0 });
    markOperation();
    setTodos((prev) => [...prev].reverse());
  };
  const changeMode = (next: KeyMode) => {
    recordOperation({ kind: "mode", label: MODE_LABEL[next], checksBefore: 0, removedChecks: 0 });
    markOperation();
    setMode(next);
    setTodos(createTodos());
  };
  const reset = () => {
    recordOperation({ kind: "reset", label: "되돌림", checksBefore: 0, removedChecks: 0 });
    markOperation();
    addedCount.current = 0;
    setTodos(createTodos());
    setResetKey((value) => value + 1);
  };

  return (
    <LiveDemo
      title={modes.length > 1 ? "key 방식을 바꿔 가며 목록을 조작" : `${MODE_LABEL[mode]}로 만든 목록`}
      task="할 일 1, 2를 체크하고 할 일 1의 메모에 글자를 적은 뒤, 맨 앞에 추가를 눌러 보세요. 체크와 메모가 어느 항목에 남는지 보세요."
      action={
        <DemoButton variant="quiet" onClick={reset}>
          목록 되돌리기
        </DemoButton>
      }
    >
      <div className="space-y-2">
        {modes.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-16 text-xs text-neutral-600 dark:text-neutral-400">key 방식</span>
            {modes.map((item) => (
              <DemoButton
                key={item}
                data-mode={item}
                aria-pressed={item === mode}
                onClick={() => changeMode(item)}
                className={`font-mono ${item === mode ? "border-foreground bg-neutral-200 dark:bg-neutral-800" : ""}`}
              >
                {MODE_LABEL[item]}
              </DemoButton>
            ))}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <span className="w-16 text-xs text-neutral-600 dark:text-neutral-400">조작</span>
          <DemoButton variant="primary" data-action="prepend" onClick={prepend}>
            맨 앞에 추가
          </DemoButton>
          <DemoButton data-action="remove-first" onClick={removeFirst}>
            첫 항목 삭제
          </DemoButton>
          <DemoButton data-action="reverse" onClick={reverse}>
            순서 뒤집기
          </DemoButton>
        </div>
      </div>
      <KeyResult listRef={listRef} />
      {/* key 방식이 바뀌면 목록 전체를 새로 만든다 (이것도 key의 쓰임이다) */}
      <ul
        key={`${mode}-${resetKey}`}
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
      <ListMetrics listRef={listRef} />
    </LiveDemo>
  );
}
