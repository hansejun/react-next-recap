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
import { Term } from "@/components/term";
import { MemoDemo } from "./_components/memo-demo";
import { MemoDiagram } from "./_components/memo-diagram";
import { MEASURED, METRIC } from "./_components/metrics";

const KEYS = ["rowRenders", "processTime"] as const;

function compare(
  before: keyof typeof MEASURED,
  after: keyof typeof MEASURED,
  change: Record<(typeof KEYS)[number], string>,
): Metric[] {
  return KEYS.map((k) => ({
    ...METRIC[k],
    before: MEASURED[before][k],
    after: MEASURED[after][k],
    change: change[k],
  }));
}

const noneToBad = compare("none", "badMemo", { rowRenders: "0%", processTime: "-3%" });
const badToGood = compare("badMemo", "goodMemo", { rowRenders: "-100%", processTime: "-97%" });
const noneToStructure = compare("none", "structure", { rowRenders: "-100%", processTime: "-99%" });

const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const TOOLS = [
  {
    tool: "memo",
    what: "컴포넌트 렌더 결과를 재사용",
    cost: "렌더마다 props 비교. props가 불안정하면 비교만 낭비",
    when: "렌더가 비싸고 같은 props로 자주 다시 렌더되는 자식",
  },
  {
    tool: "useMemo",
    what: "계산 결과(값)를 재사용",
    cost: "의존성 비교 + 메모리. 의존성이 틀리면 stale 값",
    when: "정렬·필터 같은 비싼 계산, memo된 자식에 넘길 객체·배열",
  },
  {
    tool: "useCallback",
    what: "함수 참조를 유지",
    cost: "useMemo와 같음. 그 자체로는 아무것도 빠르게 하지 않는다",
    when: "memo된 자식의 props, 다른 훅의 의존성으로 쓰이는 함수",
  },
  {
    tool: "구조 개선",
    what: "state를 쓰는 곳으로 내리기, children으로 넘기기",
    cost: "컴포넌트를 나누는 수고. 런타임 비용 없음",
    when: "먼저 시도할 방법. 자주 바뀌는 state가 무거운 형제와 같은 부모에 있을 때",
  },
  {
    tool: "React Compiler",
    what: "빌드 시 자동으로 메모이제이션 삽입",
    cost: "빌드 설정과 규칙 준수(순수한 렌더) 필요",
    when: "수동 memo·useMemo·useCallback 대부분을 대신한다",
  },
];

export default function MemoizationPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="디자인 패턴 · 08.8"
        title="메모이제이션: memo, useMemo, useCallback을 언제 쓰나"
        summary="memo는 붙인다고 빨라지지 않는다. props가 얕은 비교로 같을 때만 렌더를 건너뛰므로, 인라인 객체·함수 하나가 효과를 없앤다. 그리고 메모 전에 state를 내리는 구조 개선이 더 단순하고 확실한 경우가 많다."
      />

      <Section title="한눈에 보기: 구조">
        <p>
          부모가 렌더되면 React는 기본적으로 자식도 모두 렌더한다. <code>memo</code>는 이 기본값을 바꿔, 자식의
          props가 이전과 같으면 렌더를 건너뛰게 한다. 같은지는 <Term description="Object.is. 원시 값은 값으로, 객체·배열·함수는 참조(같은 메모리인지)로 비교한다. 내용이 같아도 새로 만든 객체는 다르다고 판단한다.">얕은 비교</Term>
          로 판단한다.
        </p>
        <MemoDiagram />
      </Section>

      <Section title="언제 쓰나">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>렌더 비용이 큰 컴포넌트</strong>가 부모의 무관한 state 변경 때문에 같은 props로 자주 다시
            렌더될 때 (큰 목록의 행, 차트, 에디터)
          </li>
          <li>
            <strong>비싼 계산</strong>(대량 데이터의 정렬·필터·집계)을 렌더마다 반복하고 싶지 않을 때: <code>useMemo</code>
          </li>
          <li>
            <strong>참조 안정성이 필요할 때</strong>: memo된 자식에 넘기는 객체·함수, <code>useEffect</code>·
            <code>useMemo</code>의 의존성으로 쓰이는 값·함수를 매 렌더 새로 만들지 않도록 고정
          </li>
        </ul>
        <Callout title="지금도 쓰나">
          <p>
            <strong>React Compiler</strong>가 React 19와 함께 안정화되었다. 빌드 시 컴포넌트와 훅을 분석해 필요한
            곳에 메모이제이션을 자동으로 넣어 주므로, 컴파일러를 켜면 수동 <code>memo</code>·<code>useMemo</code>·
            <code>useCallback</code>이 필요한 경우가 크게 줄어든다. Next.js에서는 <code>reactCompiler</code> 옵션으로
            켠다.
          </p>
          <p className="mt-2">
            다만 <strong>이 프로젝트는 컴파일러를 켜지 않았다</strong>. 그래서 아래 데모의 수동 메모가 의미가 있다.
            컴파일러를 켜도 두 가지는 남는다. 하나는 <strong>구조 개선</strong>(state 내리기)이다. 컴파일러는 렌더
            범위 자체를 줄이는 구조 변경까지 대신하지 못하고, 구조가 좋으면 메모가 아예 필요 없다. 다른 하나는 컴파일러가
            자동으로 처리하지 못하는 코드(규칙을 어긴 렌더, 일부 복잡한 패턴)에서 수동 메모가 탈출구로 쓰인다는 점이다.
          </p>
        </Callout>
      </Section>

      <Section label="문제" title="memo를 붙였는데 입력할 때마다 1,000행이 다시 렌더된다">
        <p>
          상품 1,000개 목록과 메모 입력란이 있다. 메모 입력은 목록과 아무 관계가 없지만, 같은 컴포넌트가{" "}
          <code>note</code> state를 갖고 있어서 한 글자를 입력할 때마다 부모가 렌더되고 1,000행이 모두 다시 렌더된다.
          행 하나의 렌더에는 약간의 인위적 비용을 넣었다. 왼쪽은 메모가 없는 경우, 오른쪽은{" "}
          <strong>memo를 붙였지만 효과가 없는</strong> 경우다.
        </p>
        <MemoDemo variants={["none", "badMemo"]} />
        <p>
          오른쪽 코드는 행을 <code>memo</code>로 감쌌는데도 렌더 횟수가 같다. 원인은 props다. 부모가 렌더될 때마다{" "}
          <code>{"{ opacity: 1 }"}</code> 객체와 <code>{"(id) => setSelected(id)"}</code> 함수가 새로 만들어져 얕은
          비교가 항상 실패한다.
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
          반대 방향의 실수도 흔하다. <strong>비용이 거의 없는 값에 <code>useMemo</code>를 남발</strong>하는 것이다.
          아래 계산은 메모하는 비용(의존성 비교, 캐시 보관)이 계산 자체보다 크거나 비슷하다. 게다가 의존성을 하나라도
          빠뜨리면 오래된 값을 보여 준다.
        </p>
        <CodeBlock title="안티패턴 예시">{`
// 곱셈 한 번을 메모할 이유가 없다
const total = useMemo(() => price * quantity, [price, quantity]); // [!code --]
const total = price * quantity; // [!code ++]

// 메모해도 새 배열이 렌더마다 만들어지는 곳에서 쓰이면 소용이 없다
const style = useMemo(() => ({ color: "red" }), []); // [!code --]
const style = { color: "red" }; // [!code ++]
`}</CodeBlock>
      </Section>

      <Section label="해결" title="비교가 성공하게 만들거나, 아예 렌더 범위 밖으로 빼낸다">
        <p>
          <strong>방법 1: 안정된 props로 memo가 동작하게 한다.</strong> 객체는 컴포넌트 밖의 상수로 빼고, 함수는{" "}
          <code>useCallback</code>으로 참조를 유지한다. 그러면 얕은 비교가 성공하고, 입력 중에는 선택 상태가 바뀐 행이
          없으므로 행 렌더가 0이 된다.
        </p>
        <CodeBlock title="patterns/memoization/_components/memo-demo.tsx">{`
// 렌더 밖에서 한 번만 만든 상수 → 항상 같은 참조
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
          <strong>방법 2: 구조를 바꾼다.</strong> 입력 state를 쓰는 곳은 입력란뿐이다. 그 state를 별도 컴포넌트로 내리면
          입력할 때 목록의 부모가 렌더되지 않는다. <code>memo</code>도, <code>useCallback</code>도 없다. 아래 코드의
          목록 행은 인라인 함수를 그대로 쓰지만 렌더 자체가 일어나지 않는다.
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
        <p>두 방식을 나란히 놓았다. 글자를 입력하며 행 렌더 횟수를 비교해 보자.</p>
        <MemoDemo variants={["goodMemo", "structure"]} />
        <Callout title="어느 쪽을 먼저 쓰나">
          구조 개선이 먼저다. 코드가 더 단순하고, 의존성 배열을 관리할 필요가 없으며, 비교 비용도 없다. 구조를 바꿀 수
          없을 때(state가 정말 부모에 있어야 하고 자식이 무거울 때) memo와 안정된 props를 쓴다. 이때 memo, 상수 또는{" "}
          <code>useCallback</code>·<code>useMemo</code>는 <strong>세트</strong>다. 한쪽만 있으면 효과가 없다.
        </Callout>
      </Section>

      <Section label="성과" title="행 렌더 횟수를 1,000에서 0으로">
        <p>메모가 없을 때 대비 잘못된 memo의 결과다.</p>
        <MetricTable metrics={noneToBad} beforeLabel="메모 없음" afterLabel="memo + 인라인 props" />
        <p>잘못된 memo를 안정된 props로 고쳤을 때의 결과다.</p>
        <MetricTable metrics={badToGood} beforeLabel="memo + 인라인 props" afterLabel="memo + 안정된 props" />
        <p>메모 없이 구조만 바꿨을 때의 결과다.</p>
        <MetricTable metrics={noneToStructure} beforeLabel="메모 없음" afterLabel="구조 개선" />
        <p className="text-xs text-neutral-500">
          측정 환경: macOS(Apple Silicon) · Chrome(headless) · 프로덕션 빌드 · 상품 1,000행, 행 하나의 렌더에
          sqrt 30,000회 계산을 넣은 인위적 비용 · 입력란에 10글자를 한 글자씩 입력한 중앙값 · 5회 반복. 처리 시간은
          키 입력 이벤트부터 React 커밋까지이며 페인트는 포함하지 않는다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>첫 렌더 비용은 그대로다.</strong> 메모는 &quot;다시&quot; 렌더되는 것만 줄인다. 처음 1,000행을
              그리는 비용은 어떤 방법으로도 줄지 않는다(그건 가상화의 영역이다).
            </li>
            <li>
              <strong>메모에도 비용이 있다.</strong> 1,000행의 props를 렌더마다 비교하는 비용이 남는다. 행이 가벼우면
              비교 비용이 렌더 비용과 비슷해져 이득이 사라진다.
            </li>
            <li>
              <strong>props가 실제로 바뀌면 렌더된다.</strong> 행을 클릭해 선택하면 선택이 바뀐 행은 렌더된다. memo는
              &quot;불필요한&quot; 렌더만 막는다.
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
            <li>렌더가 가벼운 컴포넌트와 값. 비교·보관 비용이 이득보다 크다.</li>
            <li>
              측정하지 않고 &quot;혹시 몰라서&quot; 감싸는 경우. 먼저 Profiler로 병목을 확인한다. 의존성 배열이
              틀리면 오래된 값(stale)을 보여 주는 버그가 되고, 코드 읽기도 어려워진다.
            </li>
            <li>
              props가 매번 새 참조일 수밖에 없는 구조. memo가 아니라 구조를 고친다(state 내리기, children으로 넘기기).
            </li>
            <li>
              입력 중 목록 갱신처럼 &quot;무거운 렌더를 미뤄도 되는&quot; 경우. 메모 대신{" "}
              <Link href="/topics/concurrent" className="underline underline-offset-4">
                useDeferredValue
              </Link>
              로 우선순위를 낮추는 편이 낫다.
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
