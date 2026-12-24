import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { ArrayAtomDemo, AtomsInAtomDemo } from "./_components/checklist-demos";

const link = "underline underline-offset-4";

export default function AtomsInAtomPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="Jotai · 24.2"
        title="배열 항목마다 atom 두기"
        summary="배열을 atom 하나에 담으면 항목 하나를 체크해도 목록 컴포넌트가 다시 렌더됩니다. 배열에 값 대신 항목별 atom을 담으면, 체크한 항목만 렌더됩니다."
      />

      <Section label="문제" title="항목 하나를 체크하면 목록 컴포넌트가 다시 렌더된다">
        <p>
          여행 준비물 목록을 <code>todosAtom</code> 하나에 담았습니다. 항목은 <code>memo</code>로 감쌌고, 항목에 넘기는
          함수는 <code>useCallback</code>으로 고정했습니다.
        </p>
        <CodeBlock title="jotai/atoms-in-atom/_components/checklist-demos.tsx" highlightLines={[3, 7]}>{`
// ArrayTodo 타입은 { id, title, done }, todosAtom은 atom<ArrayTodo[]>
function ArrayList() {
  const [todos, setTodos] = useAtom(todosAtom);
  // 항목 하나를 바꾸려고 배열 전체를 새로 만든다
  const toggle = useCallback(
    (id: string) =>
      setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))),
    [setTodos],
  );
  // ... remove도 같은 방식. ArrayItem은 memo로 감싼 항목 컴포넌트
  return todos.map((todo) => (
    <ArrayItem key={todo.id} todo={todo} toggle={toggle} remove={remove} />
  ));
}
`}</CodeBlock>
        <ArrayAtomDemo />
        <p>
          체크를 누르면 목록 컴포넌트와 체크한 항목이 렌더됩니다. 목록이 화면에 직접 보여 주는 항목 수는 그대로입니다.
        </p>
        <SubSection title="목록이 값 전체를 구독한다">
          <p>
            <code>toggle</code>은 새 배열을 씁니다. <code>todosAtom</code>을 구독하는 <code>ArrayList</code>는 그래서 다시
            렌더되고, 배열을 처음부터 끝까지 다시 그립니다. 다른 항목이 렌더를 건너뛰는 것은 <code>memo</code> 덕분입니다.{" "}
            <code>memo</code>를 빼면 모든 항목이 렌더됩니다.
          </p>
          <p>
            항목을 구별할 <code>id</code>도 직접 만들어 관리해야 합니다.
          </p>
        </SubSection>
      </Section>

      <Section label="해결" title="배열에 값 대신 항목 atom을 담는다">
        <p>
          atom의 값으로 다른 atom을 담을 수 있습니다. 책은 이 패턴을 Atoms-in-Atom이라고 부릅니다. 목록은 atom 배열만
          읽고, 항목은 props로 받은 자기 atom을 읽고 씁니다.
        </p>
        <SubSection title="1. 항목이 자기 atom을 쓴다">
          <CodeBlock title="jotai/atoms-in-atom/_components/checklist-demos.tsx" highlightLines={[6]}>{`
// Todo 타입은 { title, done }. PrimitiveAtom<Todo>는 읽고 쓸 수 있는 atom의 타입이다
const NestedItem = memo(function NestedItem({ todoAtom, remove }) {
  const [todo, setTodo] = useAtom(todoAtom);
  // ...
  // 바뀌는 것은 todoAtom의 값뿐이고 배열은 그대로다
  const onToggle = () => setTodo((prev) => ({ ...prev, done: !prev.done }));
  // ... 삭제 버튼은 remove(todoAtom)을 부른다
});
`}</CodeBlock>
        </SubSection>
        <SubSection title="2. 목록은 atom 배열만 읽는다">
          <CodeBlock title="jotai/atoms-in-atom/_components/checklist-demos.tsx" highlightLines={[1, 15]}>{`
const todoAtomsAtom = atom<PrimitiveAtom<Todo>[]>(INITIAL.map((todo) => atom(todo)));

function NestedList() {
  const [todoAtoms, setTodoAtoms] = useAtom(todoAtomsAtom);
  // id 대신 atom 객체 자체를 비교한다
  const remove = useCallback(
    (target: PrimitiveAtom<Todo>) =>
      setTodoAtoms((prev) => prev.filter((item) => item !== target)),
    [setTodoAtoms],
  );
  // ...
  return todoAtoms.map((todoAtom) => (
    <NestedItem
      // 문자열로 바꾸면 "atom7" 같은 값이 나온다
      key={\`\${todoAtom}\`}
      todoAtom={todoAtom}
      remove={remove}
    />
  ));
}
`}</CodeBlock>
          <p>
            <code>INITIAL</code>은 처음 보여 줄 항목 세 개의 배열입니다. 항목을 추가할 때는{" "}
            <code>{"atom({ title, done: false })"}</code>로 atom을 새로 만들어 배열 끝에 넣습니다. 추가 버튼은{" "}
            <code>useSetAtom</code>을 써서 목록이 바뀌어도 렌더되지 않습니다.
          </p>
          <AtomsInAtomDemo />
          <p>
            체크를 누르면 그 항목만 렌더됩니다. 추가와 삭제는 배열이 바뀌므로 목록 컴포넌트가 렌더됩니다.
          </p>
        </SubSection>

        <SubSection title="atom을 문자열로 바꾼 값을 key로 쓴다">
          <p>
            설치된 3.1.1의 <code>atom</code>은 만들 때마다 전역 카운터를 1 올려 <code>atom1</code>, <code>atom2</code>{" "}
            같은 문자열을 붙이고, <code>toString</code>이 이 값을 돌려줍니다. 그래서 한 페이지에서 만든 atom끼리는 문자열이
            겹치지 않습니다. 개발 모드에서 <code>debugLabel</code>을 지정하면 뒤에 이름이 붙습니다.
          </p>
          <p>
            이 번호는 atom을 만든 순서입니다. 새로고침하거나 서버와 브라우저를 비교하면 같은 항목의 번호가 다를 수
            있습니다. 그래서 렌더 중 key로만 쓰고, 저장하거나 HTML 속성에 넣지 않습니다.
          </p>
        </SubSection>
      </Section>

      <Section label="성과" title="체크한 항목만 렌더되고 id를 만들 필요가 없다">
        <OutcomeTable
          columns={["배열 atom 하나", "atom을 담은 atom"]}
          rows={[
            {
              action: "항목 하나를 체크한다",
              results: ["목록 컴포넌트와 그 항목이 렌더됩니다", "그 항목만 렌더됩니다"],
            },
            {
              action: "항목을 추가한다",
              results: ["목록 컴포넌트와 새 항목이 렌더됩니다", "목록 컴포넌트와 새 항목이 렌더됩니다"],
            },
            {
              action: "항목을 삭제한다",
              results: ["목록 컴포넌트가 렌더됩니다", "목록 컴포넌트가 렌더됩니다"],
            },
            {
              action: "항목을 구별한다",
              results: ["id를 직접 만듭니다", "atom 객체와 그 문자열을 씁니다"],
            },
          ]}
        />
        <p>
          두 방식의 화면과 동작은 같습니다. 차이는 렌더 범위와 코드입니다. 배열을 직접 나누는 대신{" "}
          <code>jotai/utils</code>의 <code>splitAtom</code>으로 배열 atom에서 항목 atom을 만들 수도 있습니다.{" "}
          <code>keyExtractor</code>를 주지 않으면 배열의 위치를 기준으로 항목 atom을 연결하므로, 삭제와 순서 변경이 있는
          목록에는 함께 넘깁니다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>추가와 삭제는 여전히 목록 컴포넌트를 렌더합니다.</li>
            <li>
              &quot;남은 항목 수&quot;처럼 모든 항목을 보는 값은 파생 atom에서 항목 atom을 하나씩 <code>get</code>해야
              합니다.
            </li>
            <li>항목 atom은 객체 참조라서 서버에 저장할 때는 값만 꺼내고, 서버의 식별자가 필요하면 값에 넣어야 합니다.</li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/jotai/derived-atom" className={link}>
          ← 이전: 파생 atom으로 필요한 값만 읽기
        </Link>
        <Link href="/topics/jotai" className={link}>
          개요: Jotai
        </Link>
      </PostFooter>
    </article>
  );
}
