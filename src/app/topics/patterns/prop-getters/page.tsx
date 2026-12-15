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
import { FaqDemo } from "./_components/faq-demo";
import { MEASURED, METRIC } from "./_components/metrics";
import { PropGettersDiagram } from "./_components/prop-getters-diagram";

const KEYS = ["opened", "logs", "missingAria"] as const;
const { plain, collection, getter } = MEASURED;

const fromPlain: Metric[] = KEYS.map((k) => ({
  ...METRIC[k],
  before: plain[k],
  after: getter[k],
  change: ({ opened: "-", logs: "-", missingAria: "-100%" } as const)[k],
}));
const fromCollection: Metric[] = KEYS.map((k) => ({
  ...METRIC[k],
  before: collection[k],
  after: getter[k],
  change: ({ opened: "+3개", logs: "-", missingAria: "-" } as const)[k],
}));

const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const TRADEOFFS = [
  {
    item: "장점",
    detail:
      "사용처가 aria 속성·id 연결·핸들러 합성을 외울 필요가 없다. 요소 종류(button, div, a)는 사용처가 고르므로 마크업 자유도가 유지된다. 헤드리스라 스타일 제약이 없다.",
  },
  {
    item: "단점",
    detail:
      "getter 호출을 잊으면 아무 효과가 없고 오류도 없다. 반환 props가 숨겨져 있어 어떤 속성이 붙는지 DevTools로 봐야 알 수 있다. 타입을 잘 달지 않으면 요소별 props(ref, data-*)가 어긋난다. 병합 규칙(핸들러는 합성, 일반 속성은 사용자 우선)을 학습해야 한다.",
  },
  {
    item: "대안",
    detail:
      "Compound Components + asChild(Radix): 컴포넌트가 props를 붙여 주므로 getter 호출을 잊을 수 없다. 컴포넌트로 감싸기(<Accordion.Trigger>): 접근성을 한 곳에 고정한다. 둘 다 요소 선택 자유가 줄거나 컴포넌트 계층이 늘어난다.",
  },
];

export default function PropGettersPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="디자인 패턴 · 08.10"
        title="Props Collections & Getters: 필요한 props를 묶어서 건네기"
        summary="헤드리스 훅이 접근성 속성과 이벤트 핸들러를 정확히 붙여 줘야 하는 요소가 여러 개일 때, 훅이 props를 묶어서(Props Collection) 또는 사용자 props와 합쳐서(Prop Getter) 돌려준다. 단순 스프레드는 사용자 핸들러가 내부 핸들러를 덮어쓰는 버그를 만들고, getter는 이를 합성으로 막는다."
      />

      <Section title="한눈에 보기: 구조">
        <p>
          훅은 상태와 함께 &quot;이 요소에 붙여야 할 props&quot;를 돌려준다. 돌려주는 방식이 둘이다. 하나는 미리 만든
          객체(<Term description="훅이 요소에 붙일 props(onClick, aria-* 등)를 객체 하나로 미리 만들어 돌려주는 방식. 사용처는 그 객체를 스프레드한다.">Props Collection</Term>
          )이고, 다른 하나는 사용자 props를 받아 합쳐 주는 함수(
          <Term description="사용자 props를 인자로 받아 훅 내부 props와 합친 객체를 돌려주는 함수. 핸들러는 둘 다 호출되도록 합성하고, ref는 병합한다.">Prop Getter</Term>
          )다.
        </p>
        <PropGettersDiagram />
      </Section>

      <Section title="언제 쓰나">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            헤드리스 훅이 <strong>접근성 속성과 이벤트를 정확히 붙여야 하는 요소가 여러 개</strong>일 때(토글 버튼과
            패널, 입력창·목록·항목).
          </li>
          <li>사용처가 같은 요소에 자기 핸들러·ref·className도 붙이고 싶을 때.</li>
          <li>
            Downshift(<code>getInputProps</code>, <code>getMenuProps</code>, <code>getItemProps</code>), React Table
            v7(<code>getTableProps</code>), react-dropzone(<code>getRootProps</code>, <code>getInputProps</code>)이
            대표적이다. React Aria는 <code>mergeProps</code>로 같은 병합 규칙을 제공한다.
          </li>
        </ul>
        <Callout title="지금도 쓰나">
          헤드리스 <strong>훅</strong> 라이브러리에서는 지금도 현역이다. 반면 컴포넌트 기반 헤드리스(Radix, Ark UI)는
          <Link href="/topics/patterns/compound-components" className="underline underline-offset-4"> Compound Components </Link>
          와 <code>asChild</code>(<Link href="/topics/patterns/slot" className="underline underline-offset-4">Slot</Link>
          )로 같은 문제를 푼다. 컴포넌트가 props를 대신 붙이므로 getter를 잊을 일이 없다. 새로 만든다면 사용처에 요소
          선택권을 줄지(getter), 접근성을 컴포넌트가 강제할지(compound + asChild)로 고른다.
        </Callout>
      </Section>

      <Section label="문제" title="접근성 속성이 사라지거나, 토글이 멈춘다">
        <p>
          FAQ 아코디언 3개다. 사용처는 클릭 분석 로그(<code>onClick</code>)를 붙인다. 왼쪽은 상태만 돌려주는
          훅이라 aria 속성을 사용처가 직접 붙였고, 오른쪽은 Props Collection을 스프레드한 뒤 <code>onClick</code>을
          덧붙였다. 세 항목을 차례로 눌러 보자.
        </p>
        <FaqDemo variants={["plain", "collection"]} />

        <p>
          <strong>문제 1: 사용처가 내부 props를 일일이 붙여야 한다.</strong> 훅이 <code>on</code>과{" "}
          <code>toggle</code>만 주면 aria는 사용처 몫이다. 동작은 하지만 접근성 속성은 누락돼도 오류가 없다. 데모의
          2·3번째 항목처럼 사용처마다 다르게 빠뜨린다.
        </p>
        <CodeBlock title="patterns/prop-getters/_components/faq-demo.tsx (PlainItem)" highlightLines={[5, 6]}>{`
const { on, toggle } = useToggle();
const panelId = useId();

<button
  aria-expanded={on}
  aria-controls={panelId}
  onClick={() => {
    onTrack(question);
    toggle();
  }}
>
`}</CodeBlock>

        <p>
          <strong>문제 2: Props Collection의 덮어쓰기.</strong> 묶음을 스프레드하고 <code>onClick</code>을 쓰면 뒤의
          것이 이긴다. 분석 로그는 남지만 내부 <code>toggle</code>이 사라져 패널이 열리지 않는다. 순서를 반대로 하면
          이번에는 사용자 핸들러가 무시된다. 객체 스프레드는 같은 이름의 키를 합치지 못하고 하나만 남긴다.
        </p>
        <CodeBlock title="patterns/prop-getters/_components/faq-demo.tsx (CollectionItem)" highlightLines={[3]}>{`
<button
  {...togglerProps}
  onClick={() => onTrack(question)}
>
`}</CodeBlock>
      </Section>

      <Section label="해결" title="getter가 사용자 props를 받아 합친다">
        <p>
          해결은 사용자 props를 <strong>getter의 인자로 넘기는</strong> 것이다. getter는 키마다 규칙대로 합친다.
          핸들러는 <code>callAll</code>로 둘 다 호출하고, <code>ref</code>는 <code>mergeRefs</code>로 둘 다 채우며,
          aria와 id는 기본값을 주되 사용자 값이 우선한다. 토글 버튼과 패널의 <code>id</code>는{" "}
          <code>useId</code>로 만들어 서로 연결한다.
        </p>
        <CodeBlock title="patterns/prop-getters/_components/use-disclosure.ts">{`
function getTogglerProps({ onClick, ref, ...rest }: TogglerProps = {}) {
  return {
    id: togglerId,
    "aria-expanded": open,
    "aria-controls": panelId,
    // 일반 속성은 사용자 값이 이긴다
    ...rest,
    ref: mergeRefs(ref, togglerRef),
    // 사용자 핸들러를 먼저, 내부 핸들러를 나중에 모두 호출한다
    onClick: callAll(onClick, (event) => {
      // 사용자가 preventDefault()를 부르면 내부 동작을 건너뛴다
      if (!event.defaultPrevented) setOpen((value) => !value); // [!code highlight]
    }),
  };
}
`}</CodeBlock>
        <p>
          사용처는 getter에 자기 핸들러를 넘기기만 한다. 패널도 <code>getPanelProps()</code>로 같은 방식이다.
        </p>
        <CodeBlock title="patterns/prop-getters/_components/faq-demo.tsx (GetterItem)" highlightLines={[2, 7]}>{`
<button
  {...getTogglerProps({ onClick: () => onTrack(question) })}
>
  {question}
</button>

<div {...getPanelProps()}>{answer}</div>
`}</CodeBlock>
        <FaqDemo variants={["getter"]} />
        <p>
          세 항목 모두 열리고, 분석 로그가 남고, 버튼마다 <code>aria-expanded</code>와 <code>aria-controls</code>가
          붙어 있다. &quot;닫기&quot;를 누르면 패널이 닫히고 포커스가 토글 버튼으로 돌아간다(내부 ref를 쓰는 예).
        </p>
      </Section>

      <Section label="성과" title="토글 3/3, 로그 3/3, 누락 aria 0">
        <p>상태만 돌려주는 훅과 비교한 결과다.</p>
        <MetricTable metrics={fromPlain} beforeLabel="useToggle" afterLabel="Prop Getter" />
        <p>Props Collection과 비교한 결과다.</p>
        <MetricTable metrics={fromCollection} beforeLabel="Props Collection" afterLabel="Prop Getter" />
        <p className="text-xs text-neutral-500">
          측정 환경: macOS(Apple Silicon) · Chrome(headless) · 프로덕션 빌드 · 변형마다 FAQ 3개를 위에서부터 한 번씩
          클릭하고 400ms 뒤 측정 · 5회 중앙값
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>getter를 부르지 않으면 소용없다.</strong> <code>{"<button onClick={toggle} />"}</code>처럼
              getter를 건너뛰면 aria가 다시 사라진다. 컴포넌트와 달리 강제할 방법이 없다.
            </li>
            <li>
              <strong>사용자 값이 우선이라 내부 속성도 덮을 수 있다.</strong> 사용자가{" "}
              <code>aria-expanded</code>를 넘기면 그 값이 쓰인다. 의도한 확장 지점이지만 실수의 통로이기도 하다.
            </li>
            <li>
              <strong>패널은 항상 렌더된다.</strong> 닫힌 패널은 <code>hidden</code>일 뿐 DOM에 남는다.
            </li>
          </ul>
        </Callout>
      </Section>

      <Section title="트레이드오프">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">구분</th>
                <th className="py-2 font-medium">내용</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {TRADEOFFS.map((row) => (
                <tr key={row.item}>
                  <td className="py-3 pr-4 align-top font-medium">{row.item}</td>
                  <td className="py-3">{row.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="font-medium">이럴 땐 쓰지 않는다</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>props를 붙일 요소가 하나뿐이고 사용처가 덧붙일 것이 없으면 훅이 값만 돌려주는 것으로 충분하다.</li>
          <li>접근성 속성을 반드시 강제해야 하는 디자인 시스템 내부 컴포넌트는 getter 대신 컴포넌트로 감싼다.</li>
          <li>
            Server Component에서 쓸 수는 없다. 훅이므로 Client Component 안에서만 동작한다.
          </li>
        </ul>
      </Section>

      <PostFooter>
        <Link href="/topics/patterns/virtualization" className="underline underline-offset-4">
          ← 이전: 가상화
        </Link>
        <Link href="/topics/patterns/slot" className="underline underline-offset-4">
          다음: Slot →
        </Link>
      </PostFooter>
    </article>
  );
}
