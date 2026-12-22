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
import { RandomKeyInputs } from "./_components/random-key-inputs";

export default function KeyIndexPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="key · 04.1"
        title="잘못된 key: index와 Math.random()"
        summary="가장 흔한 두 가지 잘못된 key를 같은 목록에 적용합니다. index는 state를 다른 항목에 붙이고, Math.random()은 렌더할 때마다 state를 전부 지웁니다. 두 key의 결과를 나란히 비교합니다."
      />

      <Section label="문제" title="체크한 적 없는 항목이 체크되어 있다">
        <p>
          할 일 500개 목록입니다. 각 행은 체크 여부를 자기 state로 갖고 있고, 메모 입력창은 값이 DOM에만 있는 비제어
          입력입니다. 아래 순서로 조작해 보세요.
        </p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>&quot;할 일 1&quot;, &quot;할 일 2&quot;를 체크하고 &quot;할 일 1&quot;의 메모에 글자를 적으세요.</li>
          <li>
            <strong>&quot;맨 앞에 추가&quot;</strong>를 누르세요. 체크와 메모가 제자리에 남아, 방금 추가된 &quot;새 할 일
            1&quot;이 체크된 것처럼 보입니다(붉게 표시).
          </li>
          <li>
            <strong>&quot;첫 항목 삭제&quot;</strong>, <strong>&quot;순서 뒤집기&quot;</strong>도 눌러 보세요. 내용은
            움직이는데 체크는 자리를 지킵니다.
          </li>
          <li>
            위에서 <code>{"key={Math.random()}"}</code>으로 바꾸고 같은 일을 반복하세요. 이번에는 조작할 때마다
            체크와 메모가 전부 사라집니다.
          </li>
        </ol>
        <KeyListDemo modes={["index", "random"]} />
        <p>
          무작위 key의 증상이 가장 잘 드러나는 곳은 입력 폼입니다. 아래 입력창에 두 글자 이상 이어서 입력해 보세요. 한
          글자를 칠 때마다 포커스가 풀립니다.
        </p>
        <RandomKeyInputs />
      </Section>

      <Section label="해결" title="원인 분석: key가 항목을 가리키지 않는다">
        <p>
          <strong>index key는 항목이 아니라 자리를 가리킵니다.</strong> 맨 앞에 추가하기 전과 후에 key 0은 계속 존재합니다.
          React는 key가 같으니 같은 컴포넌트라고 판단해 state를 그대로 두고 <code>todo</code> prop만 새 값으로
          바꿉니다. 그 결과 0번 자리의 state(체크됨)와 0번 자리에 새로 들어온 데이터(새 할 일)가 한 행에 합쳐집니다.
        </p>
        <CodeBlock title="_components/key-list.tsx" highlightLines={[3]}>{`
// key 0은 추가 전에도 후에도 "첫 번째 자리"다. 그 자리에 누가 있는지는 알려 주지 않는다.
{todos.map((todo, index) => (
  <Row key={index} todo={todo} />
))}
`}</CodeBlock>
        <CodeBlock title="_components/key-list.tsx">{`
const Row = memo(function Row({ todo }) {
  // 이 state는 "key가 같은 Row"에 이어진다. todo가 다른 항목으로 바뀌어도 그대로다.
  const [checkedId, setCheckedId] = useState(null); // [!code highlight]
  // ...
});
`}</CodeBlock>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            모든 자리의 <code>todo</code>가 바뀌었으므로 <code>memo</code>가 소용없습니다. 500개 행이 전부 다시 렌더되고
            텍스트를 전부 다시 씁니다.
          </li>
          <li>
            React state만이 아닙니다. 비제어 입력의 값, 포커스, 스크롤 위치, 재생 중인 미디어, CSS 트랜지션 같은{" "}
            <strong>DOM이 가진 상태</strong>도 DOM 노드와 함께 자리에 남습니다.
          </li>
          <li>
            에러도 경고도 없습니다. 목록 끝에 추가하거나 끝에서 삭제할 때는 정상 동작하므로 테스트에서 놓치기 쉽습니다.
          </li>
        </ul>

        <p>
          <strong>무작위 key는 같은 항목이 매번 다른 key를 받습니다.</strong> 렌더할 때마다 key가 전부 새 값이 됩니다.
          React는 이전 key를 가진 행이 모두 사라지고 처음 보는 행이 생겼다고 판단합니다. 그래서 전부 언마운트하고 전부
          새로 마운트합니다.
        </p>
        <CodeBlock title="_components/key-list.tsx" highlightLines={[3]}>{`
// 렌더할 때마다 key가 바뀐다 = 매번 처음 보는 컴포넌트다
{todos.map((todo) => (
  <Row key={Math.random()} todo={todo} />
))}
`}</CodeBlock>
        <p>
          입력창 데모에서는 글자를 치면 부모의 state가 바뀌어 부모가 다시 렌더되고, 그때 input이 통째로 새로
          만들어집니다. 새 input에는 포커스가 없습니다. <code>uuid()</code>나 <code>Date.now()</code>를 렌더 중에 호출해
          key로 쓰는 것도 같은 문제입니다.
        </p>
        <CodeBlock title="index-key/_components/random-key-inputs.tsx" highlightLines={[3]}>{`
// 입력 → setValues → 리렌더 → key 변경 → input 재생성 → 포커스 소실
{FIELDS.map((label, index) => (
  <label key={Math.random()}>
    <input value={values[index]} onChange={/* setValues */} />
  </label>
))}
`}</CodeBlock>
        <Callout title="해결 방향">
          key는 자리나 렌더 시점이 아니라 항목 자체에서 나와야 합니다. 각 할 일은 이미 고유한 <code>id</code>를
          갖고 있습니다.{" "}
          <Link href="/topics/key/stable-key" className="underline underline-offset-4">
            다음 글
          </Link>
          에서 key 한 줄만 바꿉니다.
        </Callout>
      </Section>

      <Section label="비교" title="index key는 체크를 다른 항목에 붙이고, 무작위 key는 전부 지운다">
        <p>위에서부터 3개를 체크한 500개 목록에 항목 하나를 추가해 비교했습니다.</p>
        <OutcomeTable
          columns={["key={index}", "key={Math.random()}"]}
          rows={[
            {
              action: <>위에서 3개를 체크하고 &quot;맨 앞에 추가&quot;를 누른다</>,
              results: [
                "체크 3개가 모두 남지만 3개 모두 다른 항목에 붙습니다. 틀린 데이터를 정상처럼 보여 줍니다",
                "체크 3개가 모두 사라집니다",
              ],
            },
            {
              action: "항목 1개를 추가하는 동안 React가 한 일",
              results: [
                "500개 행을 모두 다시 렌더하고 텍스트를 다시 씁니다",
                "기존 행 500개를 지우고 501개를 새로 만듭니다. 부모가 다시 렌더될 때마다 같은 일이 일어납니다",
              ],
            },
          ]}
        />
        <MeasureNote />
        <p>입력창 데모에서 &quot;hello&quot;를 입력하면 무작위 key는 첫 글자 &quot;h&quot;만 들어가고 포커스가 풀려 나머지 네 글자가 입력되지 않았습니다. 어느 쪽도 쓰면 안 됩니다. key는 자리나 렌더 시점이 아니라 항목 자체에서 나와야 하고, 항목이 이미 가진 <code>id</code>를 그대로 쓰면 됩니다. 올바른 key라면 체크 3개가 원래 항목에 남고 새 행 1개만 렌더·마운트됩니다.</p>
      </Section>

      <PostFooter>
        <Link href="/topics/key" className="underline underline-offset-4">
          ← key 개요
        </Link>
        <Link href="/topics/key/stable-key" className="underline underline-offset-4">
          다음: 고유 id를 key로 쓰기 →
        </Link>
      </PostFooter>
    </article>
  );
}
