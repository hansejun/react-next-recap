import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { ImmutableListDemo, MutateListDemo } from "./_components/todo-demos";

const OVERVIEW = "/topics/zustand";
const PREV = "/topics/zustand/selector";
const MEMO = "/topics/patterns/memoization";
const FILE = "zustand/immutable-list/_components/todo-demos.tsx";
const link = "underline underline-offset-4";

export default function ImmutableListPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="Zustand · 23.2"
        title="배열 상태를 불변으로 업데이트하기"
        summary="할 일 객체를 직접 고치면 스토어의 값은 바뀌는데 화면은 그대로입니다. 바뀐 항목만 새 객체로 만들고 새 배열에 담으면 화면이 갱신되고, memo를 쓴 나머지 항목은 렌더되지 않습니다."
      />

      <Section label="문제" title="항목을 직접 고치면 화면에 반영되지 않는다">
        <p>
          스토어에는 할 일 배열과 완료를 전환하는 <code>toggle</code>이 있습니다. <code>TodoState</code>는 배열 <code>todos</code>와 함수 <code>add</code>, <code>toggle</code>의 타입입니다. 아래 <code>toggle</code>은 찾은 객체의{" "}
          <code>done</code>을 직접 뒤집고 같은 배열을 다시 넣습니다.
        </p>
        <CodeBlock title={FILE}>{`
import { create } from "zustand";

type Todo = { id: number; title: string; done: boolean };

const useMutateStore = create<TodoState>()((set) => ({
  todos: initialTodos(), // 할 일 세 개
  // ... add 생략
  toggle: (id) =>
    set((state) => {
      const todo = state.todos.find((item) => item.id === id);
      if (todo) todo.done = !todo.done; // [!code highlight]
      return { todos: state.todos }; // 같은 배열
    }),
}));
`}</CodeBlock>
        <p>
          목록은 <code>todos</code>를 구독하고, 항목은 <code>memo</code>로 감싼 <code>TodoItem</code>이 그립니다.
        </p>
        <CodeBlock title={FILE}>{`
const TodoItem = memo(function TodoItem({ todo, store }) {
  const toggle = store((state) => state.toggle);
  // ... 제목, "완료" 또는 "할 일" 글자, toggle(todo.id)를 부르는 '전환' 버튼
});

// 데모의 다른 표시가 바뀔 때 함께 렌더되지 않게 목록도 memo로 감싼다
const TodoList = memo(function TodoList({ store }) {
  const todos = store((state) => state.todos); // [!code highlight]
  return (
    <ul>
      {todos.map((todo) => (
        <TodoItem key={todo.id} todo={todo} store={store} />
      ))}
    </ul>
  );
});
`}</CodeBlock>
        <p>
          <code>store</code>는 데모 두 개가 같은 컴포넌트를 쓰려고 넘기는 스토어 훅입니다.
        </p>
        <MutateListDemo />
        <p>
          &quot;전환&quot;을 눌러도 글자는 &quot;할 일&quot;입니다. &quot;스토어의 값 확인&quot;을 누르면 그 항목은 이미
          완료입니다. <code>setState</code>는 새 상태 객체를 만들어 구독자에게 알립니다. 하지만 selector의 결과인{" "}
          <code>state.todos</code>는 같은 배열입니다. 그래서 <code>TodoList</code>는 렌더되지 않습니다.
        </p>
        <p>
          &quot;할 일 추가&quot;를 누르면 새 배열이 만들어져 목록은 렌더됩니다. 그래도 고친 항목은 &quot;할 일&quot;로
          남습니다. <code>todo</code> prop이 같은 객체여서 <code>memo</code>가 그 항목의 렌더를 건너뜁니다.
        </p>
      </Section>

      <Section label="해결" title="바뀐 항목은 새 객체로, 배열은 새 배열로 만든다">
        <p>
          <code>map</code>은 새 배열을 돌려줍니다. 바꿀 항목만 펼쳐서 새 객체를 만들고 나머지는 원래 객체를 그대로
          담습니다.
        </p>
        <CodeBlock title={FILE}>{`
const useImmutableStore = create<TodoState>()((set) => ({
  todos: initialTodos(),
  // ... add 생략
  toggle: (id) =>
    set((state) => ({
      todos: state.todos.map((todo) =>
        todo.id === id ? { ...todo, done: !todo.done } : todo, // [!code highlight]
      ),
    })),
}));
`}</CodeBlock>
        <ImmutableListDemo />
        <p>
          <code>TodoList</code>는 새 배열을 받아 렌더됩니다. 항목 가운데서는 새 객체를 받은 것만 렌더되고 나머지 두
          개는 &quot;렌더 안 됨&quot;으로 남습니다.
        </p>

        <SubSection title="추가와 삭제">
          <p>추가와 삭제도 같은 방식입니다. 기존 배열을 바꾸지 않고 새 배열을 돌려줍니다.</p>
          <CodeBlock title="새 배열을 만드는 연산">{`
// newTodo는 새로 만든 할 일 객체
// 추가: 펼친 배열 뒤에 붙인다. push는 기존 배열을 바꾼다
set((state) => ({ todos: [...state.todos, newTodo] }));

// 삭제: filter는 새 배열을 돌려준다. splice는 기존 배열을 바꾼다
set((state) => ({ todos: state.todos.filter((todo) => todo.id !== id) }));
`}</CodeBlock>
        </SubSection>
      </Section>

      <Section label="성과" title="전환한 항목이 화면에 반영되고 나머지 항목은 렌더되지 않는다">
        <p>두 데모에서 같은 버튼을 같은 순서로 눌렀습니다.</p>
        <OutcomeTable
          columns={["객체를 직접 고치기", "새 객체와 새 배열"]}
          rows={[
            {
              action: "첫 항목의 '전환'을 누릅니다",
              results: ["스토어만 완료가 되고 화면은 그대로입니다", "첫 항목이 완료로 바뀝니다"],
            },
            {
              action: "렌더 표시를 봅니다",
              results: ["목록과 항목 모두 렌더되지 않습니다", "목록과 첫 항목만 렌더됩니다"],
            },
            {
              action: "이어서 '할 일 추가'를 누릅니다",
              results: ["새 항목은 나타나지만 첫 항목은 '할 일'로 남습니다", "새 항목이 나타나고 첫 항목은 완료로 남습니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              항목 하나를 바꿔도 <code>TodoList</code>는 렌더됩니다. 항목이 많으면 <code>map</code>과 <code>memo</code>의
              비교도 항목 수만큼 실행됩니다.
            </li>
            <li>
              <code>memo</code>를 빼면 목록이 렌더될 때 모든 항목이 렌더됩니다. 새 객체를 만드는 것만으로는 렌더가 줄지
              않습니다.{" "}
              <Link href={MEMO} className={link}>
                08.8 메모이제이션
              </Link>
              에서 <code>memo</code>의 비교 방식을 다룹니다.
            </li>
            <li>중첩이 깊어지면 펼치는 코드가 길어집니다. 이때는 Immer 같은 도구를 검토합니다.</li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href={PREV} className={link}>
          ← 이전: selector와 useShallow
        </Link>
        <Link href={OVERVIEW} className={link}>
          개요: Zustand
        </Link>
      </PostFooter>
    </article>
  );
}
