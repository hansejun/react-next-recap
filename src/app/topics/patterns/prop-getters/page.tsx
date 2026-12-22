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
import { FaqDemo } from "./_components/faq-demo";
import { PropGettersDiagram } from "./_components/prop-getters-diagram";

const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const TRADEOFFS = [
  {
    item: "장점",
    detail:
      "사용하는 쪽이 aria 속성, id 연결, 핸들러 합성 방법을 알 필요가 없습니다. 요소 종류(button, div, a)는 사용하는 쪽이 고르므로 마크업을 자유롭게 쓸 수 있습니다. 헤드리스라 스타일 제약이 없습니다.",
  },
  {
    item: "단점",
    detail:
      "getter 호출을 빠뜨려도 오류가 나지 않고 효과만 사라집니다. 반환하는 props가 코드에 보이지 않아 어떤 속성이 붙는지 DevTools로 확인해야 합니다. 타입을 잘 지정하지 않으면 요소별 props(ref, data-*)의 타입이 맞지 않습니다. 병합 규칙(핸들러는 합성, 일반 속성은 사용자 값 우선)을 익혀야 합니다.",
  },
  {
    item: "대안",
    detail:
      "Compound Components와 asChild(Radix)를 쓰면 컴포넌트가 props를 붙여 주므로 getter 호출을 빠뜨릴 수 없습니다. <Accordion.Trigger>처럼 컴포넌트로 감싸면 접근성 속성을 한 곳에서 관리합니다. 둘 다 요소를 고르는 자유가 줄거나 컴포넌트 계층이 늘어납니다.",
  },
];

export default function PropGettersPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="디자인 패턴 · 08.10"
        title="Props Collections & Getters: 요소에 붙일 props를 훅이 만들어 주기"
        summary="헤드리스 훅은 접근성 속성과 이벤트 핸들러를 붙여야 하는 요소가 여러 개일 때, props를 객체로 미리 만들어(Props Collection) 주거나 사용자 props와 합쳐서(Prop Getter) 돌려줍니다. 객체를 그대로 스프레드하면 사용자 핸들러가 내부 핸들러를 덮어쓰는 버그가 생깁니다. getter는 두 핸들러를 합성해서 이 버그를 막습니다."
      />

      <Section title="한눈에 보기: 구조">
        <p>
          훅은 상태와 함께 &quot;이 요소에 붙여야 할 props&quot;를 돌려줍니다. 돌려주는 방식은 두 가지입니다. 하나는 미리 만든
          객체(<Term description="훅이 요소에 붙일 props(onClick, aria-* 등)를 객체 하나로 미리 만들어 돌려주는 방식. 사용하는 쪽은 그 객체를 스프레드합니다.">Props Collection</Term>
          )이고, 다른 하나는 사용자 props를 받아 합쳐 주는 함수(
          <Term description="사용자 props를 인자로 받아 훅 내부 props와 합친 객체를 돌려주는 함수. 핸들러는 둘 다 호출되도록 합성하고, ref는 병합합니다.">Prop Getter</Term>
          )입니다.
        </p>
        <PropGettersDiagram />
      </Section>

      <Section title="언제 쓰는가">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            헤드리스 훅이 <strong>접근성 속성과 이벤트를 붙여야 하는 요소가 여러 개</strong>일 때(토글 버튼과
            패널, 입력창·목록·항목)
          </li>
          <li>사용하는 쪽이 같은 요소에 자기 핸들러, ref, className도 붙이고 싶을 때</li>
          <li>
            Downshift(<code>getInputProps</code>, <code>getMenuProps</code>, <code>getItemProps</code>), React Table
            v7(<code>getTableProps</code>), react-dropzone(<code>getRootProps</code>, <code>getInputProps</code>)이
            대표적입니다. React Aria는 <code>mergeProps</code>로 같은 병합 규칙을 제공합니다.
          </li>
        </ul>
        <Callout title="지금도 쓰는 패턴인가">
          헤드리스 <strong>훅</strong> 라이브러리에서는 지금도 씁니다. 반면 컴포넌트 기반 헤드리스(Radix, Ark UI)는
          <Link href="/topics/patterns/compound-components" className="underline underline-offset-4"> Compound Components </Link>
          와 <code>asChild</code>(<Link href="/topics/patterns/slot" className="underline underline-offset-4">Slot</Link>
          )로 같은 문제를 풉니다. 컴포넌트가 props를 대신 붙이므로 getter를 빠뜨릴 일이 없습니다. 새로 만든다면 사용하는 쪽에 요소를
          고를 자유를 줄지(getter), 접근성을 컴포넌트가 강제할지(compound + asChild)에 따라 고릅니다.
        </Callout>
      </Section>

      <Section label="문제" title="접근성 속성이 빠지거나 토글이 동작하지 않는다">
        <p>
          FAQ 아코디언 3개입니다. 사용하는 쪽에서 클릭 분석 로그(<code>onClick</code>)를 붙입니다. 왼쪽은 상태만 돌려주는
          훅이라 aria 속성을 사용하는 쪽이 직접 붙였고, 오른쪽은 Props Collection을 스프레드한 뒤 <code>onClick</code>을
          추가했습니다. 세 항목을 차례로 누르세요.
        </p>
        <FaqDemo variants={["plain", "collection"]} />

        <p>
          <strong>문제 1: 사용하는 쪽이 aria 속성을 일일이 붙여야 합니다.</strong> 훅이 <code>on</code>과{" "}
          <code>toggle</code>만 주면 aria 속성은 사용하는 쪽이 붙여야 합니다. 동작은 하지만 접근성 속성이 빠져도 오류가 나지 않습니다. 데모의
          2·3번째 항목처럼 항목마다 다른 속성을 빠뜨립니다.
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
          <strong>문제 2: Props Collection의 <code>onClick</code>이 덮어써집니다.</strong> Props Collection을 스프레드한 뒤 <code>onClick</code>을 쓰면 뒤의
          것이 앞의 것을 덮어씁니다. 분석 로그는 남지만 내부 <code>toggle</code>이 사라져 패널이 열리지 않습니다. 순서를 반대로 하면
          이번에는 사용자 핸들러가 무시됩니다. 객체 스프레드는 같은 이름의 키를 합치지 못하고 하나만 남깁니다.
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
          해결 방법은 사용자 props를 <strong>getter의 인자로 넘기는</strong> 것입니다. getter는 키마다 규칙에 따라 합칩니다.
          핸들러는 <code>callAll</code>로 둘 다 호출하고, <code>ref</code>는 <code>mergeRefs</code>로 둘 다 채웁니다.
          aria와 id는 기본값을 주되 사용자 값을 우선합니다. 토글 버튼과 패널의 <code>id</code>는{" "}
          <code>useId</code>로 만들어 서로 연결합니다.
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
          사용하는 쪽은 getter에 자기 핸들러를 넘기기만 하면 됩니다. 패널도 <code>getPanelProps()</code>로 같은 방식입니다.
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
          붙어 있습니다. &quot;닫기&quot;를 누르면 패널이 닫히고 포커스가 토글 버튼으로 돌아갑니다(내부 ref를 쓰는 예).
        </p>
      </Section>

      <Section label="성과" title="세 방식 중 Prop Getter만 토글과 접근성 속성이 모두 동작한다">
        <p>
          세 가지 구현에서 같은 FAQ 세 항목을 위에서부터 한 번씩 눌렀습니다. 그리고 패널이 열리는지, 클릭 분석 로그가 남는지,
          토글 버튼에 aria 속성이 붙어 있는지 확인했습니다.
        </p>
        <OutcomeTable
          columns={["useToggle", "Props Collection", "Prop Getter"]}
          rows={[
            {
              action: "세 항목을 차례로 누릅니다",
              results: [
                "세 패널이 모두 열리고 분석 로그도 남습니다",
                "분석 로그는 남지만 내부 토글이 사라져 패널이 하나도 열리지 않습니다",
                "세 패널이 모두 열리고 분석 로그도 남습니다",
              ],
            },
            {
              action: "토글 버튼의 aria-expanded, aria-controls를 확인합니다",
              results: [
                "사용하는 쪽이 직접 붙이므로 항목에 따라 빠져 있어도 오류가 나지 않습니다",
                "Props Collection이 붙여 주므로 빠지지 않습니다",
                "getter가 붙여 주므로 빠지지 않습니다",
              ],
            },
          ]}
        />
        <MeasureNote />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>getter를 호출하지 않으면 효과가 없습니다.</strong> <code>{"<button onClick={toggle} />"}</code>처럼
              getter를 건너뛰면 aria 속성이 다시 빠집니다. 컴포넌트와 달리 getter 호출을 강제할 방법이 없습니다.
            </li>
            <li>
              <strong>사용자 값이 우선이라 내부 속성도 덮어쓸 수 있습니다.</strong> 사용자가{" "}
              <code>aria-expanded</code>를 넘기면 그 값이 쓰입니다. 의도한 동작이지만 실수로 덮어쓸 수도 있습니다.
            </li>
            <li>
              <strong>패널은 항상 렌더됩니다.</strong> 닫힌 패널은 <code>hidden</code> 상태로 DOM에 남습니다.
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
          <li>props를 붙일 요소가 하나뿐이고 사용하는 쪽이 덧붙일 것이 없으면, 훅이 값만 돌려줘도 충분합니다.</li>
          <li>접근성 속성을 반드시 붙여야 하는 디자인 시스템 내부 컴포넌트는 getter 대신 컴포넌트로 감쌉니다.</li>
          <li>
            서버 컴포넌트에서는 쓸 수 없습니다. 훅이므로 클라이언트 컴포넌트 안에서만 동작합니다.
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
