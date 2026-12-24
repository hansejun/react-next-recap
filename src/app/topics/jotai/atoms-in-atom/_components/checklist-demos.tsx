"use client";

import { atom, Provider, useAtom, useSetAtom, type PrimitiveAtom } from "jotai";
import { memo, useCallback, useRef } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import {
  createRenderLog,
  RenderBadge,
  RenderResetButton,
  RenderResult,
  useRenderCount,
  type RenderLog,
} from "@/components/render-count";

interface Todo {
  title: string;
  done: boolean;
}

const INITIAL: Todo[] = [
  { title: "여권 챙기기", done: false },
  { title: "충전기 넣기", done: false },
  { title: "우산 넣기", done: false },
];

// 렌더 기록의 id는 "list"와 항목 제목이다
const arrayLog = createRenderLog<string>([], "array");
const nestedLog = createRenderLog<string>([], "nested");

// ── 항목의 화면. 두 데모가 같이 쓴다 ──

function TodoRow({
  log,
  todo,
  onToggle,
  onRemove,
}: {
  log: RenderLog;
  todo: Todo;
  onToggle: () => void;
  onRemove: () => void;
}) {
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md border border-neutral-300 px-3 py-2 dark:border-neutral-700">
      <span className={`min-w-28 flex-1 text-sm ${todo.done ? "text-neutral-500 line-through" : ""}`}>{todo.title}</span>
      <RenderBadge log={log} id={todo.title} compact />
      <DemoButton
        variant={todo.title === INITIAL[0].title ? "primary" : "outline"}
        data-action={`${log.name}-toggle`}
        aria-pressed={todo.done}
        aria-label={`${todo.title} ${todo.done ? "해제" : "체크"}`}
        onClick={() => {
          log.mark(`‘${todo.title}’의 체크를 바꿨습니다`);
          onToggle();
        }}
      >
        {todo.done ? "해제" : "체크"}
      </DemoButton>
      <DemoButton
        data-action={`${log.name}-remove`}
        aria-label={`${todo.title} 삭제`}
        onClick={() => {
          log.mark(`‘${todo.title}’ 항목을 삭제했습니다`);
          onRemove();
        }}
      >
        삭제
      </DemoButton>
    </li>
  );
}

function ListHeader({ log, count }: { log: RenderLog; count: number }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-medium">
      <span>목록 컴포넌트 · 항목 {count}개</span>
      <RenderBadge log={log} id="list" compact />
    </div>
  );
}

function AddButton({ log, onAdd }: { log: RenderLog; onAdd: (title: string) => void }) {
  const nextNumber = useRef(1);
  return (
    <DemoButton
      data-action={`${log.name}-add`}
      onClick={() => {
        log.mark("항목을 추가했습니다");
        onAdd(`새 준비물 ${nextNumber.current++}`);
      }}
    >
      항목 추가
    </DemoButton>
  );
}

function Result({ log }: { log: RenderLog }) {
  return (
    <RenderResult log={log} idle="체크를 누르면 렌더된 컴포넌트가 여기에 나옵니다.">
      {(s) => {
        const items = s.rendered.filter((id) => id !== "list").length;
        return (
          <>
            <span className="font-semibold">{s.label}.</span> 목록 컴포넌트는{" "}
            {s.rendered.includes("list") ? "렌더됐고" : "렌더되지 않았고"}, 렌더된 항목은{" "}
            <span className="font-mono text-base font-semibold" data-stat={`${log.name}-items`}>
              {items}
            </span>
            개입니다.
          </>
        );
      }}
    </RenderResult>
  );
}

// ── 개선 전: 배열 atom 하나 ──

interface ArrayTodo extends Todo {
  id: string;
}

const todosAtom = atom<ArrayTodo[]>(INITIAL.map((todo) => ({ ...todo, id: todo.title })));

const ArrayItem = memo(function ArrayItem({
  todo,
  toggle,
  remove,
}: {
  todo: ArrayTodo;
  toggle: (id: string) => void;
  remove: (id: string) => void;
}) {
  useRenderCount(arrayLog, todo.title, String(todo.done));
  return (
    <TodoRow log={arrayLog} todo={todo} onToggle={() => toggle(todo.id)} onRemove={() => remove(todo.id)} />
  );
});

function ArrayList() {
  const [todos, setTodos] = useAtom(todosAtom);
  useRenderCount(arrayLog, "list", String(todos.length));

  const toggle = useCallback(
    (id: string) => setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))),
    [setTodos],
  );
  const remove = useCallback((id: string) => setTodos((prev) => prev.filter((t) => t.id !== id)), [setTodos]);

  return (
    <div className="space-y-2">
      <ListHeader log={arrayLog} count={todos.length} />
      <ul className="space-y-2">
        {todos.map((todo) => (
          <ArrayItem key={todo.id} todo={todo} toggle={toggle} remove={remove} />
        ))}
      </ul>
    </div>
  );
}

function ArrayAdd() {
  const setTodos = useSetAtom(todosAtom);
  return <AddButton log={arrayLog} onAdd={(title) => setTodos((prev) => [...prev, { id: title, title, done: false }])} />;
}

export function ArrayAtomDemo() {
  return (
    <LiveDemo
      title="배열 atom 하나에 담은 경우"
      task="첫 항목의 체크를 누르고, 목록 컴포넌트의 렌더 횟수를 보세요."
      action={<RenderResetButton log={arrayLog} />}
    >
      <Provider>
        <ArrayList />
        <ArrayAdd />
      </Provider>
      <Result log={arrayLog} />
    </LiveDemo>
  );
}

// ── 개선 후: atom을 담은 atom ──

const todoAtomsAtom = atom<PrimitiveAtom<Todo>[]>(INITIAL.map((todo) => atom(todo)));

const NestedItem = memo(function NestedItem({
  todoAtom,
  remove,
}: {
  todoAtom: PrimitiveAtom<Todo>;
  remove: (todoAtom: PrimitiveAtom<Todo>) => void;
}) {
  const [todo, setTodo] = useAtom(todoAtom);
  useRenderCount(nestedLog, todo.title, String(todo.done));
  return (
    <TodoRow
      log={nestedLog}
      todo={todo}
      onToggle={() => setTodo((prev) => ({ ...prev, done: !prev.done }))}
      onRemove={() => remove(todoAtom)}
    />
  );
});

function NestedList() {
  const [todoAtoms, setTodoAtoms] = useAtom(todoAtomsAtom);
  useRenderCount(nestedLog, "list", String(todoAtoms.length));

  const remove = useCallback(
    (target: PrimitiveAtom<Todo>) => setTodoAtoms((prev) => prev.filter((item) => item !== target)),
    [setTodoAtoms],
  );

  return (
    <div className="space-y-2">
      <ListHeader log={nestedLog} count={todoAtoms.length} />
      <ul className="space-y-2">
        {todoAtoms.map((todoAtom) => (
          <NestedItem key={`${todoAtom}`} todoAtom={todoAtom} remove={remove} />
        ))}
      </ul>
    </div>
  );
}

function NestedAdd() {
  const setTodoAtoms = useSetAtom(todoAtomsAtom);
  return (
    <AddButton log={nestedLog} onAdd={(title) => setTodoAtoms((prev) => [...prev, atom<Todo>({ title, done: false })])} />
  );
}

export function AtomsInAtomDemo() {
  return (
    <LiveDemo
      title="항목마다 atom을 둔 경우"
      task="같은 체크를 누르고, 위 데모와 비교해 보세요."
      action={<RenderResetButton log={nestedLog} />}
    >
      <Provider>
        <NestedList />
        <NestedAdd />
      </Provider>
      <Result log={nestedLog} />
    </LiveDemo>
  );
}
