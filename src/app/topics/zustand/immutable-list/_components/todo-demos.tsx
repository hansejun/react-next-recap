"use client";

import { memo, useState } from "react";
import { create } from "zustand";
import { DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { createRenderLog, RenderBadge, useRenderCount, type RenderLog } from "@/components/render-count";

type Todo = { id: number; title: string; done: boolean };
type TodoState = {
  todos: Todo[];
  add: () => void;
  toggle: (id: number) => void;
};

const initialTodos = (): Todo[] => [
  { id: 1, title: "화분에 물 주기", done: false },
  { id: 2, title: "도서관 책 반납", done: false },
  { id: 3, title: "자전거 바람 넣기", done: false },
];

const NEW_TITLES = ["우산 말리기", "전구 갈기", "영수증 정리"];
const withNew = (todos: Todo[]): Todo[] => {
  const id = todos.length + 1;
  return [...todos, { id, title: NEW_TITLES[(id - 4) % NEW_TITLES.length], done: false }];
};

// 개선 전: toggle이 todo 객체를 직접 고치고 같은 배열을 다시 넣는다
const useMutateStore = create<TodoState>()((set) => ({
  todos: initialTodos(),
  add: () => set((state) => ({ todos: withNew(state.todos) })),
  toggle: (id) =>
    set((state) => {
      const todo = state.todos.find((item) => item.id === id);
      if (todo) todo.done = !todo.done;
      return { todos: state.todos };
    }),
}));

// 개선 후: 바뀐 항목만 새 객체로 만들고 배열도 새로 만든다
const useImmutableStore = create<TodoState>()((set) => ({
  todos: initialTodos(),
  add: () => set((state) => ({ todos: withNew(state.todos) })),
  toggle: (id) =>
    set((state) => ({
      todos: state.todos.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo)),
    })),
}));

type ItemId = "list" | `todo-${number}`;
const mutateLog = createRenderLog<ItemId>(["list"], "mutate");
const immutableLog = createRenderLog<ItemId>(["list"], "immutable");

type Variant = { store: typeof useMutateStore; log: RenderLog<ItemId> };

const TodoItem = memo(function TodoItem({ todo, store, log }: { todo: Todo } & Variant) {
  const toggle = store((state) => state.toggle);
  const status = todo.done ? "완료" : "할 일";
  useRenderCount(log, `todo-${todo.id}`, status);
  return (
    <li className="flex flex-wrap items-center gap-2 rounded-md border border-neutral-200 p-2 dark:border-neutral-800">
      <span className={`min-w-0 flex-1 text-sm ${todo.done ? "text-neutral-500 line-through" : ""}`}>{todo.title}</span>
      <span className="w-10 text-xs font-medium">{status}</span>
      <DemoButton
        variant={todo.id === 1 ? "primary" : "outline"}
        data-action={`${log.name}-toggle-${todo.id}`}
        aria-label={`${todo.title} 완료 전환`}
        onClick={() => {
          log.mark(`'${todo.title}' 완료 전환`);
          toggle(todo.id);
        }}
      >
        전환
      </DemoButton>
      <RenderBadge log={log} id={`todo-${todo.id}`} compact />
    </li>
  );
});

// 결과 줄이 바뀌어도 목록이 렌더되지 않게 memo로 감싼다
const TodoList = memo(function TodoList({ store, log }: Variant) {
  const todos = store((state) => state.todos);
  // 항목의 id와 완료 여부가 달라지면 "값이 바뀌어 렌더"로 센다
  useRenderCount(log, "list", todos.map((todo) => `${todo.id}:${todo.done}`).join());
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2 text-sm font-medium">
        <span>TodoList</span>
        <RenderBadge log={log} id="list" compact />
      </div>
      <ul className="space-y-2">
        {todos.map((todo) => (
          <TodoItem key={todo.id} todo={todo} store={store} log={log} />
        ))}
      </ul>
    </div>
  );
});

function ListDemo({ title, task, store, log }: { title: string; task: string } & Variant) {
  // 스토어를 직접 읽은 값. 구독하지 않고 버튼을 누른 순간의 값만 보여 준다
  const [stored, setStored] = useState<string | null>(null);
  const run = (label: string, action: () => void) => {
    setStored(null);
    log.mark(label);
    action();
  };
  return (
    <LiveDemo
      title={title}
      task={task}
      action={
        <DemoButton
          variant="quiet"
          data-action={`${log.name}-reset`}
          aria-label="할 일 목록과 렌더 횟수 초기화"
          onClick={() => {
            store.setState({ todos: initialTodos() });
            log.reset();
            setStored(null);
          }}
        >
          초기화
        </DemoButton>
      }
    >
      <TodoList store={store} log={log} />
      <div className="flex flex-wrap gap-2">
        <DemoButton data-action={`${log.name}-add`} onClick={() => run("할 일 추가", () => store.getState().add())}>
          할 일 추가
        </DemoButton>
        <DemoButton
          data-action={`${log.name}-read`}
          onClick={() => {
            const todos = store.getState().todos;
            const done = todos.filter((todo) => todo.done).map((todo) => todo.title);
            setStored(done.length > 0 ? done.join(", ") : "없음");
          }}
        >
          스토어의 값 확인
        </DemoButton>
      </div>
      <DemoResult className="min-h-20 md:min-h-[3.25rem]">
        {stored === null ? (
          "'전환'을 누른 뒤 '스토어의 값 확인'을 눌러 화면과 비교하세요."
        ) : (
          <span data-stat={`${log.name}-stored`}>스토어에서 완료인 항목: {stored}</span>
        )}
      </DemoResult>
    </LiveDemo>
  );
}

export function MutateListDemo() {
  return (
    <ListDemo
      title="항목 객체를 직접 고치는 스토어"
      task="'화분에 물 주기'의 '전환'을 누르고 화면의 상태 글자를 보세요."
      store={useMutateStore}
      log={mutateLog}
    />
  );
}

export function ImmutableListDemo() {
  return (
    <ListDemo
      title="새 객체와 새 배열을 만드는 스토어"
      task="'화분에 물 주기'의 '전환'을 누르고 항목별 렌더 표시를 보세요."
      store={useImmutableStore}
      log={immutableLog}
    />
  );
}
