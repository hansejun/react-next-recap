import Link from "next/link";
import {
  Callout,
  CodeBlock,
  MeasureNote,
  OutcomeTable,
  PostFooter,
  PostHeader,
  Section,
} from "@/components/post";
import { KeyListDemo } from "../_components/key-list";
export default function KeyStablePage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="key · 04.2"
        title="고유 id를 key로 쓰기"
        summary="key를 항목의 id로 바꾸는 한 줄 수정이다. 맨 앞에 항목을 추가해도 체크가 원래 항목을 따라가고, 새로 생긴 행 하나만 렌더한다."
      />

      <Section label="문제" title="key가 항목이 아닌 다른 것을 가리켰다">
        <p>
          <Link href="/topics/key/index-key" className="underline underline-offset-4">
            이전 글
          </Link>
          에서 index key는 체크 3개를 모두 엉뚱한 항목에 붙였고, 항목 하나를 추가하는 데 500개 행을 전부 다시
          렌더했다. 무작위 key는 조작할 때마다 체크를 전부 지우고 행을 전부 새로 만들었다. 둘 다 key가 항목
          자체를 가리키지 않는다는 같은 원인에서 나왔다.
        </p>
      </Section>

      <Section label="해결" title="항목이 가진 id를 그대로 쓴다">
        <CodeBlock title="_components/key-list.tsx">{`
{todos.map((todo, index) => (
  <Row key={index} todo={todo} /> // [!code --]
  <Row key={todo.id} todo={todo} /> // [!code ++]
))}
`}</CodeBlock>
        <p>이제 &quot;맨 앞에 추가&quot;를 누르면 React는 이렇게 판단한다.</p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            key <code>todo-1</code>~<code>todo-500</code>은 이전에도 있었다. 같은 컴포넌트이므로 state를 유지한다.
            위치만 한 칸씩 뒤로 갔다.
          </li>
          <li>
            각 행의 <code>todo</code> prop은 이전과 같은 객체다. <code>memo</code>가 렌더를 건너뛴다.
          </li>
          <li>
            key <code>new-1</code>은 처음 본다. 이 행 하나만 새로 마운트해 DOM 맨 앞에 끼워 넣는다.
          </li>
        </ol>
        <CodeBlock title="_components/key-list.tsx">{`
const prepend = () => {
  addedCount.current += 1;
  const n = addedCount.current;
  // id는 항목을 만드는 이 순간에 한 번 정해지고, 이후 렌더에서는 바뀌지 않는다
  setTodos((prev) => [{ id: \`new-\${n}\`, title: \`새 할 일 \${n}\` }, ...prev]); // [!code highlight]
};
`}</CodeBlock>
        <p>
          같은 순서로 해 보자. 몇 개를 체크하고 메모를 적은 뒤 맨 앞에 추가, 첫 항목 삭제, 순서 뒤집기를 눌러도
          체크와 메모가 항목을 따라다닌다.
        </p>
        <KeyListDemo modes={["id"]} />
        <Callout title="key와 memo는 함께 일한다">
          key는 &quot;어느 컴포넌트가 같은 컴포넌트인지&quot;를, memo는 &quot;같은 컴포넌트의 props가 그대로인지&quot;를
          판단한다. index key에서는 모든 자리의 props가 바뀌므로 memo가 있어도 전부 렌더됐다. id key로 같은
          컴포넌트에 같은 props가 오게 되자 비로소 memo가 499개 행의 렌더를 건너뛴다.
        </Callout>
      </Section>

      <Section label="성과" title="체크가 모두 원래 항목에 남고, 추가 한 번에 새 행 하나만 렌더한다">
        <OutcomeTable
          columns={["key={index}", "key={Math.random()}", "key={todo.id}"]}
          rows={[
            {
              action: <>위에서 3개를 체크하고 &quot;맨 앞에 추가&quot;를 누른다</>,
              results: [
                "체크 3개가 모두 다른 항목에 붙는다",
                "체크 3개가 모두 사라진다",
                "체크 3개가 원래 항목에 그대로 남는다",
              ],
            },
            {
              action: "첫 항목 삭제, 순서 뒤집기를 누른다",
              results: [
                "내용만 움직이고 체크는 자리를 지킨다",
                "체크와 메모가 전부 사라진다",
                "체크와 메모가 항목을 따라다닌다",
              ],
            },
            {
              action: "항목 1개를 추가하는 동안 React가 한 일",
              results: [
                "500개 행을 모두 다시 렌더한다",
                "행 500개를 지우고 501개를 새로 만든다",
                "새 행 1개만 렌더하고 마운트한다. 목록이 5,000개여도 같다",
              ],
            },
          ]}
        />
        <MeasureNote />
        <p>위에서부터 3개를 체크한 500개 목록에 항목 하나를 추가해 비교했다.</p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>순서 뒤집기는 여전히 DOM을 많이 움직인다.</strong> 목록을 뒤집으면 id key에서도 DOM이
              많이 바뀐다(노드를 하나씩 떼어 다시 붙인다). 대신 행 렌더는 0회고 체크가 항목을 따라간다. key는 작업을 없애는 것이 아니라 &quot;내용을 고쳐 쓰는
              일&quot;을 &quot;노드를 옮기는 일&quot;로 바꾼다.
            </li>
            <li>
              <strong>id가 없는 데이터에는 쓸 수 없다.</strong> 서버가 id를 주지 않으면 받은 직후에 한 번
              부여하거나, 내용이 고유하다면 그 값을 쓴다. 내용으로 만든 key는 내용을 수정하는 순간 바뀐다는 점에
              주의한다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/key/index-key" className="underline underline-offset-4">
          ← 이전: 잘못된 key
        </Link>
        <Link href="/topics/key/reset-state" className="underline underline-offset-4">
          다음: key로 state 초기화하기 →
        </Link>
      </PostFooter>
    </article>
  );
}
