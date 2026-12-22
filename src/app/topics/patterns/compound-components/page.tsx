import Link from "next/link";
import {
  Callout,
  CodeBlock,
  MeasureNote,
  OutcomeTable,
  PostFooter,
  PostHeader,
  Section, SubSection,
} from "@/components/post";
import { Term } from "@/components/term";
import { CompoundDiagram } from "./_components/compound-diagram";
import { TabsDemo } from "./_components/tabs-demo";

const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

// 네임스페이스 전략 비교
const NAMESPACE: { name: string; code: string; shaking: string; types: string; rsc: string; autocomplete: string }[] = [
  {
    name: "(a) 정적 속성",
    code: "Object.assign(Tabs, { List, Trigger })",
    shaking: "Tabs를 import하면 하위 컴포넌트도 함께 따라옵니다. 쓰지 않는 컴포넌트도 번들에 남습니다.",
    types: "Object.assign의 반환 타입으로 추론됩니다.",
    rsc: "클라이언트 모듈의 export는 참조로 바뀌므로 서버 컴포넌트에서 Tabs.List 점 표기가 동작하지 않는 경우가 있습니다.",
    autocomplete: "Tabs.까지만 입력하면 후보가 뜹니다.",
  },
  {
    name: "(b) 개별 named export",
    code: "export { TabsList, TabsTrigger }",
    shaking: "쓰는 것만 import하므로 가장 유리합니다.",
    types: "각자 독립된 타입이라 가장 단순합니다.",
    rsc: "각각이 클라이언트 참조로 export되어 서버 컴포넌트에서도 안전합니다.",
    autocomplete: "import 문에서 이름을 직접 골라야 합니다. 이름마다 접두사(Tabs)를 반복해야 합니다.",
  },
  {
    name: "(c) 모듈 네임스페이스",
    code: "import * as Tabs from './tabs'",
    shaking: "번들러가 사용하는 멤버만 남길 수 있습니다.",
    types: "모듈 export가 그대로 타입이 됩니다.",
    rsc: "점 표기 대상이 객체가 아니라 모듈이므로 서버 컴포넌트에서도 동작합니다. Radix가 쓰는 방식입니다.",
    autocomplete: "Tabs. 뒤에 Root, List, Trigger 후보가 뜹니다. 사용하는 쪽에서 import * as를 써야 합니다.",
  },
  {
    name: "(d) 헬퍼 함수로 붙이기",
    code: "withSubcomponents(Root, { List, Trigger })",
    shaking: "(a)와 같습니다. 붙이는 순간 하위 컴포넌트가 모두 연결됩니다.",
    types: "반환 타입이 Root & Subs로 추론되어 타입을 직접 선언할 필요가 없습니다.",
    rsc: "(a)와 같은 제약이 있습니다.",
    autocomplete: "(a)와 같습니다. 붙이는 규칙을 한 곳에 모을 수 있습니다.",
  },
];

export default function CompoundComponentsPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="디자인 패턴 · 08.5"
        title="Compound Components: 하위 컴포넌트를 조합해서 쓰는 API 만들기"
        summary="Compound Components는 여러 컴포넌트가 하나의 상태를 공유하며 함께 동작하게 만들고, 배치와 조합은 사용하는 쪽에 맡기는 패턴입니다. props를 계속 늘리는 대신 Context로 하위 컴포넌트를 연결하면, 다른 컴포넌트로 감싸거나 순서를 바꾸거나 동적으로 추가해도 동작합니다."
      />

      <Section title="한눈에 보기: 구조">
        <p>
          <code>{"<Tabs>"}</code>가 선택 상태를 가지고 Context로 제공하면, <code>Tabs.List</code>,{" "}
          <code>Tabs.Trigger</code>, <code>Tabs.Panel</code>이 그 상태를 읽습니다. HTML에서{" "}
          <code>{"<select>"}</code>와 <code>{"<option>"}</code>이 함께 동작하는 것과 같은 구조입니다.
        </p>
        <CompoundDiagram />
        <CodeBlock title="사용하는 모습 (예시)" highlightLines={[1]}>{`
<Tabs defaultValue="a">
  <Tabs.List>
    <Tabs.Trigger value="a">개요</Tabs.Trigger>
    <Tabs.Trigger value="b">스펙</Tabs.Trigger>
  </Tabs.List>
  <Tabs.Panel value="a">개요 내용</Tabs.Panel>
  <Tabs.Panel value="b">스펙 내용</Tabs.Panel>
</Tabs>
`}</CodeBlock>
        <p>
          같은 구조를 &quot;레이아웃의 정해진 자리에 내용을 넣는다&quot;는 관점에서 보면{" "}
          <Link href="/topics/patterns/slot" className="underline underline-offset-4">
            Slot(08.11)
          </Link>
          이 됩니다. 이 글은 하위 컴포넌트들이 <strong>상태를 공유하며 함께 동작</strong>하는 점을, Slot은{" "}
          <strong>자리를 정하고 내용을 넣는</strong> 점을 다룹니다.
        </p>
      </Section>

      <Section title="언제 쓰는가">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            하위 컴포넌트끼리 상태를 공유해야 하는 헤드리스 UI: Tabs, Accordion, Select, Menu, Dialog, Popover
          </li>
          <li>
            사용하는 쪽이 배치를 바꾸고 싶은 컴포넌트: 트리거와 패널 사이에 구분선을 넣거나, 탭 옆에 배지·아이콘을
            붙이거나, 특정 항목만 다른 레이아웃으로 그릴 때
          </li>
          <li>
            대표 사례: Radix UI(<code>Tabs.Root</code>, <code>Tabs.List</code>), Headless UI, Reach UI, React Aria.
            대부분의 헤드리스 UI 라이브러리가 이 패턴을 씁니다.
          </li>
        </ul>
        <Callout title="지금도 쓰는 패턴인가">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>지금도 표준으로 쓰는 패턴입니다.</strong> Context와 <code>use</code>로 구현하는 방식은 Hooks 이후에도
              그대로 유효합니다.
            </li>
            <li>
              <strong>
                <Term description="React.Children.map으로 자식을 순회하며 cloneElement로 props를 끼워 넣는 구현. 자식이 직접 자식이어야 하고 순서(index)에 의존한다.">
                  Children/cloneElement
                </Term>{" "}
                기반 구현은 이제 쓰지 않습니다.
              </strong>{" "}
              React 문서도 <code>Children</code>·<code>cloneElement</code> 사용을 깨지기 쉬운 방식으로 보고 Context 등의
              대안을 권합니다. 아래 &quot;문제&quot;에서 어떻게 깨지는지 직접 확인합니다.
            </li>
            <li>
              <strong>서버 컴포넌트에서는 주의가 필요합니다.</strong> 클라이언트 컴포넌트에 붙인 정적 속성(
              <code>Tabs.List</code>)을 서버 컴포넌트에서 점 표기로 쓰면 오류가 날 수 있습니다. 그래서 개별
              export(<code>TabsList</code>)를 함께 제공하는 라이브러리가 많고, Radix는 모듈 네임스페이스(
              <code>import * as Tabs</code>)로 이 문제를 피합니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <Section label="문제" title="props가 계속 늘어나고, cloneElement 방식은 쉽게 깨진다">
        <SubSection title="1. 모놀리식 API">
          <p>
            탭 목록을 데이터로 받아 컴포넌트 하나가 모든 것을 그리면 처음에는 간단합니다. 하지만 요구사항이 생길 때마다 prop이 늘어납니다.
          </p>
        </SubSection>
        <CodeBlock title="patterns/compound-components/_components/monolithic-tabs.ts (예시)" highlightLines={[1]}>{`
<Tabs
  items={[{ id: "a", label: "개요", icon, content }, ...]}
  defaultId="a"
  renderLabel={(item) => ...}   // 라벨을 바꾸고 싶다
  renderBadge={(item) => ...}   // 탭 옆에 배지를 붙이고 싶다
  showIcon
  iconPosition="right"
  disabledIds={["c"]}
  // 특정 탭만 다른 레이아웃을 쓰고 싶다면? 또 prop을 추가한다
/>
`}</CodeBlock>
        <p>
          children을 뺀 설정 props만 7개입니다. 새 요구사항마다 prop과 분기가 늘고, 일부 기능만 쓰는 사람도 이 API 전체를 알아야
          합니다.
        </p>
        <SubSection title="2. cloneElement 기반 구현">
          <p>
            prop이 늘어나는 것을 피하려고 자식을 직접 쓰게 하고, 부모가 <code>Children.map</code>으로 자식에 props를 넣어 주는 구현입니다.
          </p>
        </SubSection>
        <CodeBlock title="patterns/compound-components/_components/tabs-bad.tsx">{`
function BadTabs({ children, panels }) {
  const [active, setActive] = useState(0);
  return (
    <div role="tablist">
      {Children.map(children, (child, index) =>
        // 직접 자식에게만, 그리고 "순서"로만 상태를 나눠 준다
        cloneElement(child, {
          isActive: index === active, // [!code highlight]
          onSelect: () => setActive(index), // [!code highlight]
        }),
      )}
    </div>
  );
  // ... panels[active]도 같은 index로 고른다
}
`}</CodeBlock>
        <p>
          아래 데모에서 <strong>트리거를 Badge로 감싸기</strong>를 켜고 탭을 클릭하세요. 탭 아래 결과 영역에 &quot;불일치&quot;가 표시됩니다. 감싼{" "}
          <code>WithBadge</code>가 props를 받고 안쪽 트리거에 넘기지 않으므로 어떤 탭도 동작하지 않습니다.{" "}
          <strong>마지막 트리거를 Fragment로 묶기</strong>를 켜면 같은 이유로 마지막 탭이 동작하지 않습니다. 또 리뷰 탭을 선택한 뒤{" "}
          <strong>맨 앞에 탭 추가</strong>를 누르면, 선택이 &quot;리뷰&quot;가 아니라 &quot;2번째 자리&quot;에 남아
          다른 탭의 내용이 보입니다.
        </p>
        <TabsDemo variants={["bad"]} />
      </Section>

      <Section label="해결" title="Context로 연결하고 value로 구분한다">
        <p>
          <strong>원인:</strong> 부모가 자식 요소를 직접 순회하며 props를 넣는 방식은 자식이{" "}
          <strong>직접 자식</strong>이고 <strong>순서가 고정</strong>일 때만 동작합니다. 컴포넌트는 다른 컴포넌트로 감싸고,
          나누고, 조건부로 그리는 일이 흔한데 이 방식은 그런 구성을 허용하지 않습니다.
        </p>
        <p>
          <strong>해결:</strong> 상태를 Context로 제공하면 하위 컴포넌트가 트리의 어디에 있든 상태를 읽을 수 있습니다. 탭은 index가
          아니라 각 컴포넌트가 받는 <code>value</code>로 구분합니다. 그러면 순서가 바뀌거나 탭이 추가되어도 &quot;리뷰 탭&quot;은
          계속 &quot;리뷰 탭&quot;입니다.
        </p>
        <CodeBlock title="patterns/compound-components/_components/tabs-good.tsx">{`
const TabsContext = createContext<TabsContextValue | null>(null);

// Provider 밖에서 쓰면 원인을 알 수 있는 에러를 던진다
function useTabsContext() {
  const context = use(TabsContext);
  if (!context) throw new Error("Tabs.*는 <Tabs> 안에서만 쓸 수 있다"); // [!code highlight]
  return context;
}

function TabsRoot({ defaultValue, children }) {
  const [value, setValue] = useState(defaultValue);
  // ...
  return <TabsContext value={{ value, setValue, baseId }}>{children}</TabsContext>;
}

function TabsTrigger({ value, children }) {
  const context = useTabsContext();
  const selected = context.value === value; // [!code highlight]
  // ... role="tab" aria-selected={selected} onClick={() => context.setValue(value)}
}

function TabsPanel({ value, children }) {
  const context = useTabsContext();
  if (context.value !== value) return null; // [!code highlight]
  // ... role="tabpanel"
}
`}</CodeBlock>
        <p>
          같은 조작을 두 구현에서 나란히 해 보세요. 감싸기, Fragment, 맨 앞에 탭 추가를 켜도 오른쪽(Context)은 정상입니다. 탭 추가는
          <code>tabs.map</code>으로 데이터를 렌더하는 일반적인 방식 그대로입니다. 각 하위 컴포넌트가 <code>value</code>로 자신을
          구분하므로 선택이 유지됩니다.
        </p>
        <TabsDemo variants={["bad", "good"]} />

        <SubSection title="네임스페이스를 붙이는 방법">
          <p>
            <code>Tabs.List</code>처럼 이름을 붙이는 방법은 네 가지입니다. 방법마다 트리 셰이킹, 타입 추론, RSC 호환, 자동완성이
            다릅니다.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="py-2 pr-4 font-medium">방식</th>
                  <th className="py-2 pr-4 font-medium">트리 셰이킹</th>
                  <th className="py-2 pr-4 font-medium">타입 추론</th>
                  <th className="py-2 pr-4 font-medium">RSC 호환</th>
                  <th className="py-2 font-medium">자동완성</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {NAMESPACE.map((row) => (
                  <tr key={row.name} className="align-top">
                    <td className="py-3 pr-4">
                      <p className="font-medium">{row.name}</p>
                      <p className="font-mono text-xs text-neutral-500">{row.code}</p>
                    </td>
                    <td className="py-3 pr-4">{row.shaking}</td>
                    <td className="py-3 pr-4">{row.types}</td>
                    <td className="py-3 pr-4">{row.rsc}</td>
                    <td className="py-3">{row.autocomplete}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <CodeBlock title="patterns/compound-components/_components/tabs-good.tsx">{`
// 정적 속성을 타입 안전하게 붙이는 헬퍼. 반환 타입은 Root & Subs다.
function withSubcomponents<Root extends object, Subs extends Record<string, unknown>>(
  root: Root,
  subcomponents: Subs,
): Root & Subs {
  return Object.assign(root, subcomponents); // [!code highlight]
}

export const Tabs = withSubcomponents(TabsRoot, {
  List: TabsList,
  Trigger: TabsTrigger,
  Panel: TabsPanel,
});
// 서버 컴포넌트에서 쓸 수 있도록 개별 export도 함께 제공한다
export { TabsList, TabsTrigger, TabsPanel };
`}</CodeBlock>
          <Callout title="이 글의 데모가 쓴 방식">
            데모는 (d)로 <code>Tabs.List</code> 점 표기를 만들고 (b)의 개별 export도 함께 둡니다. 이 앱은 데모를 클라이언트
            컴포넌트에서만 쓰므로 둘 다 동작합니다. 라이브러리를 만든다면 서버 컴포넌트에서도 쓸 수 있도록 (b)나 (c)를
            제공하는 편이 안전합니다.
          </Callout>
        </SubSection>

        <SubSection title="테스트하는 방법">
          <p>
            compound 컴포넌트는 사용하는 코드 그대로 렌더해서 사용자 관점에서 검증합니다. role(
            <code>tab</code>, <code>tabpanel</code>)로 요소를 찾고, 클릭이나 키보드 조작 뒤에 접근성 속성과 보이는 패널을
            assert합니다. Context에 어떤 값이 들어 있는지 같은 구현 세부 사항은 테스트하지 않습니다. 그래야 내부 구현을 바꿔도 테스트가
            깨지지 않습니다.
          </p>
          <CodeBlock title="patterns/compound-components/tabs.test.tsx (예시)">{`
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Tabs } from "./_components/tabs-good";

function Example({ extra }: { extra?: boolean }) {
  return (
    <Tabs defaultValue="a">
      <Tabs.List>
        <Tabs.Trigger value="a">개요</Tabs.Trigger>
        <Tabs.Trigger value="b">스펙</Tabs.Trigger>
        {extra && <Tabs.Trigger value="c">리뷰</Tabs.Trigger>}
      </Tabs.List>
      <Tabs.Panel value="a">개요 내용</Tabs.Panel>
      <Tabs.Panel value="b">스펙 내용</Tabs.Panel>
      {extra && <Tabs.Panel value="c">리뷰 내용</Tabs.Panel>}
    </Tabs>
  );
}

it("탭을 클릭하면 해당 패널이 보인다", async () => {
  render(<Example />);
  await userEvent.click(screen.getByRole("tab", { name: "스펙" }));
  expect(screen.getByRole("tab", { name: "스펙" })).toHaveAttribute("aria-selected", "true");
  expect(screen.getByRole("tabpanel")).toHaveTextContent("스펙 내용");
});

it("화살표 키로 이웃 탭으로 이동한다", async () => {
  render(<Example />);
  screen.getByRole("tab", { name: "개요" }).focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(screen.getByRole("tab", { name: "스펙" })).toHaveFocus();
});

it("동적으로 추가한 탭도 동작한다", async () => {
  const { rerender } = render(<Example />);
  rerender(<Example extra />);
  await userEvent.click(screen.getByRole("tab", { name: "리뷰" }));
  expect(screen.getByRole("tabpanel")).toHaveTextContent("리뷰 내용");
});

it("Provider 밖에서 쓰면 에러를 던진다", () => {
  // 의도된 에러가 콘솔을 어지럽히지 않도록 막는다
  vi.spyOn(console, "error").mockImplementation(() => {});
  expect(() => render(<Tabs.Trigger value="a">개요</Tabs.Trigger>)).toThrow(/<Tabs> 안에서만/);
});
`}</CodeBlock>
        </SubSection>
      </Section>

      <Section label="비교" title="감싸거나 순서를 바꿔도 Context 방식만 올바른 패널을 보여 준다">
        <p>
          같은 조작을 두 구현에서 해 보고 화면에서 일어난 일을 적었습니다. 트리거를 감싼 뒤에는 개요·스펙·리뷰 탭을 차례로
          눌렀습니다. 공개 API 크기는 모놀리식이 설정 props 7개, compound가 3개입니다. 새 요구사항이 생기면 모놀리식은 prop이
          늘고, compound는 하위 컴포넌트를 조합해서 해결합니다. 고르는 기준은 아래 트레이드오프에 적었습니다.
        </p>
        <OutcomeTable
          columns={["cloneElement + index", "Context + value"]}
          rows={[
            {
              action: "트리거를 Badge로 감싸고 탭 세 개를 차례로 누른다",
              results: [
                "세 번 중 두 번은 누른 탭과 다른 패널이 보입니다",
                "누른 탭의 패널이 매번 열립니다",
              ],
            },
            {
              action: "리뷰 탭을 고른 뒤 맨 앞에 탭을 추가한다",
              results: [
                "선택이 리뷰가 아니라 같은 자리(index)의 다른 탭으로 옮겨 갑니다",
                "리뷰 탭이 계속 선택되어 있습니다",
              ],
            },
          ]}
        />
        <MeasureNote />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>탭을 추가한 직후 마지막 탭을 누르는 경우는 두 방식 모두 정상이었습니다.</strong> index 기반 구현도 클릭한
              위치의 index로 다시 선택하므로, 추가 직후 새로 클릭하는 경우에는 문제가 없습니다. index 방식이 깨지는 경우는
              이미 선택된 상태를 유지해야 할 때와 자식을 다른 컴포넌트로 감쌌을 때입니다.
            </li>
            <li>
              <strong>Context 값이 바뀌면 다시 렌더됩니다.</strong> 값이 바뀌면 Context를 읽는 모든 하위 컴포넌트가 다시 렌더됩니다. 탭이 수백 개거나
              패널이 무거우면 Context를 상태용과 dispatch용으로 나누거나 <code>memo</code>를 써야 합니다.
            </li>
            <li>
              <strong>잘못된 배치를 막지 못합니다.</strong> <code>Tabs.Trigger</code>를 <code>Tabs.List</code> 밖에 둬도
              타입 오류가 나지 않습니다. 짝이 맞지 않는 <code>value</code>(오타)도 실행해 봐야 알 수 있습니다.
            </li>
            <li>
              <strong>문서화가 필요합니다.</strong> 어떤 하위 컴포넌트를 어떻게 조합해야 하는지 사용하는 쪽이 알아야 하므로 예제와
              문서가 필요합니다.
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
              <tr className="align-top">
                <td className="py-3 pr-4 font-medium">장점</td>
                <td className="py-3">
                  배치·순서·감싸기가 자유롭고, 공개 API가 작으며, 새 요구사항이 와도 prop이 늘지 않고, 접근성 속성을 하위 컴포넌트마다 캡슐화할 수 있습니다.
                </td>
              </tr>
              <tr className="align-top">
                <td className="py-3 pr-4 font-medium">단점</td>
                <td className="py-3">
                  Context 값이 바뀔 때 다시 렌더되고, 잘못된 배치를 막지 못하고, 문서화가 필요하고, 하위 컴포넌트 조합을 타입으로 강제하기 어렵고, 서버 컴포넌트에서 점 표기가 동작하지 않을 수 있습니다.
                </td>
              </tr>
              <tr className="align-top">
                <td className="py-3 pr-4 font-medium">대안</td>
                <td className="py-3">
                  항목이 단순하고 고정이면 설정 객체 props를 씁니다. 정해진 자리에 내용을 넣는 것이 목적이면{" "}
                  <Link href="/topics/patterns/slot" className="underline underline-offset-4">
                    Slot(08.11)
                  </Link>
                  을 씁니다. 동작만 재사용하고 마크업은 사용하는 쪽에 맡기려면{" "}
                  <Link href="/topics/patterns/prop-getters" className="underline underline-offset-4">
                    Prop Getters(08.10)
                  </Link>
                  을 씁니다.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <strong>이럴 땐 쓰지 않습니다.</strong> 하위 컴포넌트 사이에 공유할 상태가 없는 단순한 레이아웃, 항목이 고정되어 있고
          사용하는 쪽이 조합할 일이 없는 내부 전용 컴포넌트, 한 번만 쓰는 화면이 해당합니다. 이때는 props 몇 개로 충분하고 컴포넌트를 쪼개는
          비용이 더 큽니다.
        </p>
      </Section>

      <PostFooter>
        <Link href="/topics/patterns/custom-hooks" className="underline underline-offset-4">
          ← 이전: Custom Hooks
        </Link>
        <Link href="/topics/patterns/render-props" className="underline underline-offset-4">
          다음: Render Props →
        </Link>
      </PostFooter>
    </article>
  );
}
