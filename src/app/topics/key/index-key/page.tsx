import Link from "next/link";
import {
  Callout,
  CodeBlock,
  MetricTable,
  PostFooter,
  PostHeader,
  Section,
  type Metric,
} from "@/components/post";
import { KeyListDemo } from "../_components/key-list";
import { MEASURED, MEASUREMENT_ENV, METRIC } from "../_components/metric-definitions";
import { RandomKeyInputs } from "./_components/random-key-inputs";

const KEYS = ["mismatched", "checks", "rowRenders", "mounts", "unmounts", "domMutations", "commitTime"] as const;

// 기준 페이지이므로 두 가지 잘못된 key의 측정값을 나란히 놓는다. 목표는 표 아래에 적는다.
const metrics: Metric[] = KEYS.map((key) => ({
  ...METRIC[key],
  before: MEASURED.index[key],
  after: MEASURED.random[key],
}));

export default function KeyIndexPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="key · 04.1"
        title="잘못된 key: index와 Math.random()"
        summary="가장 흔한 두 가지 잘못된 key를 같은 목록에 적용한다. index는 state를 엉뚱한 항목에 붙이고, Math.random()은 렌더할 때마다 state를 전부 지운다. 개선의 기준이 될 지표를 측정한다."
      />

      <Section label="문제" title="체크한 적 없는 항목이 체크되어 있다">
        <p>
          할 일 500개 목록이다. 각 행은 체크 여부를 자기 state로 갖고 있고, 메모 입력창은 값이 DOM에만 있는 비제어
          입력이다. 다음을 해 보자.
        </p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>&quot;할 일 1&quot;, &quot;할 일 2&quot;를 체크하고 &quot;할 일 1&quot;의 메모에 글자를 적는다.</li>
          <li>
            <strong>&quot;맨 앞에 추가&quot;</strong>를 누른다. 체크와 메모가 제자리에 남아, 방금 추가된 &quot;새 할 일
            1&quot;이 체크된 것처럼 보인다(붉게 표시).
          </li>
          <li>
            <strong>&quot;첫 항목 삭제&quot;</strong>, <strong>&quot;순서 뒤집기&quot;</strong>도 눌러 본다. 내용은
            움직이는데 체크는 자리를 지킨다.
          </li>
          <li>
            위에서 <code>{"key={Math.random()}"}</code>으로 바꾸고 같은 일을 반복한다. 이번에는 조작할 때마다
            체크와 메모가 전부 사라진다.
          </li>
        </ol>
        <KeyListDemo modes={["index", "random"]} />
        <p>
          무작위 key의 증상이 가장 잘 드러나는 곳은 입력 폼이다. 아래 입력창에 두 글자 이상 이어서 입력해 보자. 한
          글자를 칠 때마다 포커스가 풀린다.
        </p>
        <RandomKeyInputs />
      </Section>

      <Section label="해결" title="원인 분석: key가 항목을 가리키지 않는다">
        <p>
          <strong>index key: key가 자리를 가리킨다.</strong> 맨 앞에 추가하기 전과 후에 key 0은 계속 존재한다.
          React는 key가 같으니 같은 컴포넌트라고 판단해 state를 그대로 두고 <code>todo</code> prop만 새 값으로
          바꾼다. 그 결과 0번 자리의 state(체크됨)와 0번 자리에 새로 들어온 데이터(새 할 일)가 한 행에 합쳐진다.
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
            모든 자리의 <code>todo</code>가 바뀌었으므로 <code>memo</code>가 소용없다. 500개 행이 전부 다시 렌더되고
            텍스트를 전부 다시 쓴다.
          </li>
          <li>
            React state만이 아니다. 비제어 입력의 값, 포커스, 스크롤 위치, 재생 중인 미디어, CSS 트랜지션 같은{" "}
            <strong>DOM이 가진 상태</strong>도 DOM 노드와 함께 자리에 남는다.
          </li>
          <li>
            에러도 경고도 없다. 목록 끝에 추가하거나 끝에서 삭제할 때는 정상 동작하므로 테스트에서 놓치기 쉽다.
          </li>
        </ul>

        <p>
          <strong>무작위 key: 같은 항목이 매번 다른 key를 받는다.</strong> 렌더할 때마다 key가 전부 새 값이 된다.
          React는 이전 key를 가진 행이 모두 사라지고 처음 보는 행들이 생겼다고 판단해, 전부 언마운트하고 전부
          새로 마운트한다.
        </p>
        <CodeBlock title="_components/key-list.tsx" highlightLines={[3]}>{`
// 렌더할 때마다 key가 바뀐다 = 매번 처음 보는 컴포넌트다
{todos.map((todo) => (
  <Row key={Math.random()} todo={todo} />
))}
`}</CodeBlock>
        <p>
          입력창 데모에서는 글자를 치면 부모의 state가 바뀌어 부모가 다시 렌더되고, 그때 input이 통째로 새로
          만들어진다. 새 input에는 포커스가 없다. <code>uuid()</code>나 <code>Date.now()</code>를 렌더 중에 호출해
          key로 쓰는 것도 같은 문제다.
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
          key는 자리나 렌더 시점이 아니라 항목 자체에서 나와야 한다. 각 할 일은 이미 고유한 <code>id</code>를
          갖고 있다.{" "}
          <Link href="/topics/key/stable-key" className="underline underline-offset-4">
            다음 글
          </Link>
          에서 key 한 줄만 바꾼다.
        </Callout>
      </Section>

      <Section label="성과" title="기준 지표 (Baseline)">
        <p>
          위에서부터 3개를 체크하고 &quot;맨 앞에 추가&quot;를 한 번 눌렀을 때의 측정값이다. 올바른 key라면 체크
          3개가 원래 항목에 남고, 새 행 1개만 렌더·마운트되어야 한다.
        </p>
        <MetricTable metrics={metrics} beforeLabel="key={index}" afterLabel="key={Math.random()}" />
        <p className="text-xs text-neutral-500">측정 환경: {MEASUREMENT_ENV}</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>index</strong>: 체크 3개가 모두 남았지만 3개 모두 다른 항목에 붙었다. 틀린 데이터를 정상처럼
            보여 주므로 사라지는 것보다 위험하다. 항목 1개를 추가하는 데 행 {MEASURED.index.rowRenders} 렌더, DOM
            변경 {MEASURED.index.domMutations}이 들었다.
          </li>
          <li>
            <strong>Math.random()</strong>: 체크가 전부 사라졌다. 기존 행 {MEASURED.random.unmounts}를 버리고{" "}
            {MEASURED.random.mounts}를 새로 만들어 처리 시간이 index의 약 1.9배다. 이 비용은 목록을 조작할 때만이
            아니라 부모가 다시 렌더될 때마다 발생한다.
          </li>
          <li>
            입력창 데모에 &quot;hello&quot;를 입력하면 첫 글자 &quot;h&quot;만 들어가고 포커스가 풀려 나머지 네
            글자는 입력되지 않았다.
          </li>
        </ul>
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
