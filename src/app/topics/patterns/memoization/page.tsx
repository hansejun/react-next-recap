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
import { Term } from "@/components/term";
import { MemoDemo } from "./_components/memo-demo";
import { MemoDiagram } from "./_components/memo-diagram";

const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const TOOLS = [
  {
    tool: "memo",
    what: "컴포넌트의 렌더 결과를 재사용합니다",
    cost: "렌더마다 props를 비교합니다. props가 매번 바뀌면 비교 비용만 듭니다",
    when: "렌더 비용이 크고 같은 props로 자주 다시 렌더되는 자식 컴포넌트",
  },
  {
    tool: "useMemo",
    what: "계산 결과(값)를 재사용합니다",
    cost: "의존성을 비교하고 메모리를 씁니다. 의존성이 틀리면 오래된 값(stale)이 남습니다",
    when: "정렬·필터 같은 무거운 계산, memo를 적용한 자식에 넘길 객체·배열",
  },
  {
    tool: "useCallback",
    what: "함수 참조를 유지합니다",
    cost: "useMemo와 같습니다. 그 자체로는 아무것도 빠르게 하지 않습니다",
    when: "memo를 적용한 자식의 props, 다른 훅의 의존성으로 쓰이는 함수",
  },
  {
    tool: "구조 개선",
    what: "state를 쓰는 곳으로 내리거나 children으로 넘깁니다",
    cost: "컴포넌트를 나눠야 합니다. 실행 중 추가 비용은 없습니다",
    when: "가장 먼저 시도할 방법. 자주 바뀌는 state가 무거운 형제 컴포넌트와 같은 부모에 있을 때",
  },
  {
    tool: "React Compiler",
    what: "빌드할 때 메모이제이션을 자동으로 넣습니다",
    cost: "빌드 설정이 필요하고, 렌더가 순수해야 합니다",
    when: "직접 쓰는 memo·useMemo·useCallback 대부분을 대신합니다",
  },
];

export default function MemoizationPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="디자인 패턴 · 08.8"
        title="메모이제이션: memo, useMemo, useCallback을 쓰는 기준"
        summary="memo를 붙이기만 한다고 빨라지지 않습니다. props가 얕은 비교로 같을 때만 렌더를 건너뛰므로, 인라인 객체나 함수 하나만 있어도 효과가 사라집니다. memo를 쓰기 전에 state를 아래로 내리는 구조 개선이 더 단순하고 확실한 경우가 많습니다."
      />

      <Section title="한눈에 보기: 구조">
        <p>
          부모가 렌더되면 React는 기본적으로 자식도 모두 렌더합니다. <code>memo</code>는 이 동작을 바꿔, 자식의
          props가 이전과 같으면 렌더를 건너뜁니다. 같은지는 <Term description="Object.is. 원시 값은 값으로, 객체·배열·함수는 참조(같은 메모리인지)로 비교합니다. 내용이 같아도 새로 만든 객체는 다르다고 판단합니다.">얕은 비교</Term>
          로 판단합니다.
        </p>
        <MemoDiagram />
      </Section>

      <Section title="언제 쓰는가">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>렌더 비용이 큰 컴포넌트</strong>가 부모의 관련 없는 state 변경 때문에 같은 props로 자주 다시
            렌더될 때 (큰 목록의 행, 차트, 에디터)
          </li>
          <li>
            <strong>무거운 계산</strong>(대량 데이터의 정렬·필터·집계)을 렌더마다 반복하고 싶지 않을 때: <code>useMemo</code>
          </li>
          <li>
            <strong>참조를 유지해야 할 때</strong>: memo를 적용한 자식에 넘기는 객체·함수, <code>useEffect</code>·
            <code>useMemo</code>의 의존성으로 쓰는 값·함수를 렌더마다 새로 만들지 않도록 고정
          </li>
        </ul>
        <Callout title="지금도 쓰는 패턴인가">
          <p>
            <strong>React Compiler</strong>가 React 19와 함께 안정화되었습니다. 빌드할 때 컴포넌트와 훅을 분석해 필요한
            곳에 메모이제이션을 자동으로 넣어 주므로, 컴파일러를 켜면 직접 쓰는 <code>memo</code>·<code>useMemo</code>·
            <code>useCallback</code>이 필요한 경우가 크게 줄어듭니다. Next.js에서는 <code>reactCompiler</code> 옵션으로
            켭니다.
          </p>
          <p className="mt-2">
            다만 <strong>이 프로젝트는 컴파일러를 켜지 않았습니다</strong>. 그래서 아래 데모에서 memo를 직접 쓰는 것이 의미가 있습니다.
            컴파일러를 켜도 두 가지는 남습니다. 하나는 <strong>구조 개선</strong>(state 내리기)입니다. 컴파일러는 렌더
            범위 자체를 줄이는 구조 변경까지 대신하지 못하고, 구조가 좋으면 memo가 아예 필요 없습니다. 다른 하나는 컴파일러가
            자동으로 최적화하지 못하는 코드(React 규칙을 어긴 렌더, 복잡한 패턴)에서 memo를 직접 써야 한다는 점입니다.
          </p>
        </Callout>
      </Section>

      <Section label="문제" title="memo를 붙였는데 입력할 때마다 1,000행이 다시 렌더된다">
        <p>
          상품 1,000개 목록과 입력란이 있습니다. 입력란은 목록과 아무 관계가 없습니다. 하지만 같은 컴포넌트가{" "}
          <code>note</code> state를 가지고 있어서, 한 글자를 입력할 때마다 부모가 렌더되고 1,000행이 모두 다시 렌더됩니다.
          행 하나를 렌더할 때마다 일부러 지연 시간을 넣었습니다. 왼쪽은 memo가 없는 경우, 오른쪽은{" "}
          <strong>memo를 붙였지만 효과가 없는</strong> 경우입니다.
        </p>
        <MemoDemo variants={["none", "badMemo"]} />
        <p>
          오른쪽 코드는 행을 <code>memo</code>로 감쌌는데도 렌더 횟수가 같습니다. 원인은 props입니다. 부모가 렌더될 때마다{" "}
          <code>{"{ opacity: 1 }"}</code> 객체와 <code>{"(id) => setSelected(id)"}</code> 함수가 새로 만들어져 얕은
          비교가 항상 실패합니다.
        </p>
        <CodeBlock title="patterns/memoization/_components/memo-demo.tsx" highlightLines={[6, 7]}>{`
const MemoRow = memo(Row);

// ...
<MemoRow
  product={p}
  style={{ opacity: 1 }}
  onSelect={(id) => setSelected(id)}
  selected={p.id === selected}
/>
`}</CodeBlock>
        <p>
          반대로 <strong>비용이 거의 없는 값에 <code>useMemo</code>를 과하게 쓰는</strong> 실수도 흔합니다.
          아래 계산은 useMemo의 비용(의존성 비교, 결과 보관)이 계산 자체보다 크거나 비슷합니다. 게다가 의존성을 하나라도
          빠뜨리면 오래된 값을 보여 줍니다.
        </p>
        <CodeBlock title="안티패턴 예시">{`
// 곱셈 한 번을 useMemo로 감쌀 이유가 없다
const total = useMemo(() => price * quantity, [price, quantity]); // [!code --]
const total = price * quantity; // [!code ++]

// 메모해도 새 배열이 렌더마다 만들어지는 곳에서 쓰이면 소용이 없다
const style = useMemo(() => ({ color: "red" }), []); // [!code --]
const style = { color: "red" }; // [!code ++]
`}</CodeBlock>
      </Section>

      <Section label="해결" title="props 비교가 성공하게 만들거나, state를 렌더 범위 밖으로 옮긴다">
        <p>
          <strong>방법 1: props를 안정시켜 memo가 동작하게 합니다.</strong> 객체는 컴포넌트 밖의 상수로 빼고, 함수는{" "}
          <code>useCallback</code>으로 참조를 유지합니다. 그러면 얕은 비교가 성공합니다. 입력하는 동안에는 선택 상태가 바뀐 행이
          없으므로 행 렌더가 0이 됩니다.
        </p>
        <CodeBlock title="patterns/memoization/_components/memo-demo.tsx">{`
// 렌더 밖에서 한 번만 만든 상수이므로 항상 같은 참조다
const ROW_STYLE = { opacity: 1 };

function GoodMemoList() {
  // 참조가 유지되는 함수
  const handleSelect = useCallback((id: number) => setSelected(id), []);
  // ...
  return (
    <MemoRow
      product={p}
      style={ROW_STYLE} // [!code ++]
      onSelect={handleSelect} // [!code ++]
      selected={p.id === selected}
    />
  );
}
`}</CodeBlock>
        <p>
          <strong>방법 2: 구조를 바꿉니다.</strong> 입력 state를 쓰는 곳은 입력란뿐입니다. 그 state를 별도 컴포넌트로 내리면
          입력할 때 목록의 부모가 렌더되지 않습니다. <code>memo</code>도 <code>useCallback</code>도 필요 없습니다. 아래 코드의
          목록 행은 인라인 함수를 그대로 쓰지만 렌더 자체가 일어나지 않습니다.
        </p>
        <CodeBlock title="patterns/memoization/_components/memo-demo.tsx" highlightLines={[3, 11]}>{`
// note state는 입력란 컴포넌트가 가진다
function NoteInput() {
  const [note, setNote] = useState("");
  return <input value={note} onChange={(e) => setNote(e.target.value)} />;
}

function StructureList() {
  const [selected, setSelected] = useState<number | null>(null);
  return (
    <>
      <NoteInput />
      <ul>{/* PRODUCTS.map(...) 메모 없는 Row */}</ul>
    </>
  );
}
`}</CodeBlock>
        <p>두 방식을 나란히 놓았습니다. 글자를 입력하면서 행 렌더 횟수를 비교하세요.</p>
        <MemoDemo variants={["goodMemo", "structure"]} />
        <Callout title="어느 방법을 먼저 쓰는가">
          구조 개선을 먼저 시도합니다. 코드가 더 단순하고, 의존성 배열을 관리할 필요가 없으며, 비교 비용도 없습니다. 구조를 바꿀 수
          없을 때(state가 정말 부모에 있어야 하고 자식이 무거울 때) memo와 안정된 props를 씁니다. 이때 memo와 상수(또는{" "}
          <code>useCallback</code>·<code>useMemo</code>)는 <strong>함께 써야 합니다</strong>. 하나만 쓰면 효과가 없습니다.
        </Callout>
      </Section>

      <Section label="비교" title="props를 안정시키거나 구조를 바꿔야 입력할 때 가벼워진다">
        <p>상품 1,000행(행 하나를 렌더할 때마다 일부러 지연 시간을 넣었습니다)에서 입력란에 10글자를 한 글자씩 입력하고, 글자마다 키 입력부터 React가 화면에 반영하기까지의 시간을 쟀습니다.</p>
        <OutcomeTable
          columns={["memo 없음", "memo + 인라인 props", "memo + 안정된 props", "구조 개선"]}
          rows={[
            {
              action: "입력란에 글자 하나를 입력합니다",
              results: [
                "1,000행이 모두 다시 렌더되어 반영까지 약 68ms 걸립니다",
                "memo를 붙였지만 1,000행이 모두 다시 렌더되어 약 66ms 걸립니다",
                "행이 다시 렌더되지 않아 약 2ms 걸립니다",
                "행이 다시 렌더되지 않아 1ms도 걸리지 않습니다",
              ],
            },
          ]}
        />
        <MeasureNote />
        <p>memo만 붙이면 효과가 없습니다. 방법은 두 가지입니다. 첫째, props를 안정시킵니다. 기존 구조는 그대로 두지만 비교 비용이 남습니다. 둘째, state를 아래로 내립니다. 비교가 필요 없지만 컴포넌트 구조를 바꿔야 합니다. 구조를 바꿀 수 있으면 구조 개선을, 바꾸기 어려우면 안정된 props와 memo를 고릅니다.</p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>첫 렌더 비용은 그대로입니다.</strong> memo는 &quot;다시&quot; 렌더되는 것만 줄입니다. 처음 1,000행을
              그리는 비용은 어떤 방법으로도 줄지 않습니다(이 비용은 가상화로 줄입니다).
            </li>
            <li>
              <strong>memo에도 비용이 있습니다.</strong> 1,000행의 props를 렌더마다 비교하는 비용이 남습니다. 행이 가벼우면
              비교 비용이 렌더 비용과 비슷해져 이득이 사라집니다.
            </li>
            <li>
              <strong>props가 실제로 바뀌면 렌더됩니다.</strong> 행을 클릭해 선택하면 선택이 바뀐 행은 렌더됩니다. memo는
              불필요한 렌더만 막습니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <Section title="트레이드오프">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">도구</th>
                <th className="py-2 pr-4 font-medium">무엇을 재사용하나</th>
                <th className="py-2 pr-4 font-medium">비용·위험</th>
                <th className="py-2 font-medium">쓸 때</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {TOOLS.map((row) => (
                <tr key={row.tool}>
                  <td className="py-3 pr-4 font-mono font-medium">{row.tool}</td>
                  <td className="py-3 pr-4">{row.what}</td>
                  <td className="py-3 pr-4">{row.cost}</td>
                  <td className="py-3">{row.when}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Callout title="이럴 땐 쓰지 않는다">
          <ul className="list-disc space-y-1 pl-5">
            <li>렌더가 가벼운 컴포넌트와 값. 비교하고 보관하는 비용이 이득보다 큽니다.</li>
            <li>
              측정하지 않고 &quot;혹시 몰라서&quot; 감싸는 경우. 먼저 Profiler로 느린 곳을 확인합니다. 의존성 배열이
              틀리면 오래된 값(stale)을 보여 주는 버그가 되고, 코드도 읽기 어려워집니다.
            </li>
            <li>
              props가 매번 새 참조일 수밖에 없는 구조. memo가 아니라 구조를 고칩니다(state 내리기, children으로 넘기기).
            </li>
            <li>
              입력 중 목록 갱신처럼 무거운 렌더를 미뤄도 되는 경우. memo 대신{" "}
              <Link href="/topics/concurrent" className="underline underline-offset-4">
                useDeferredValue
              </Link>
              로 렌더 우선순위를 낮추는 편이 낫습니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/patterns/hoc" className="underline underline-offset-4">
          ← 이전: 고차 컴포넌트
        </Link>
        <Link href="/topics/patterns/virtualization" className="underline underline-offset-4">
          다음: 가상화 →
        </Link>
      </PostFooter>
    </article>
  );
}
