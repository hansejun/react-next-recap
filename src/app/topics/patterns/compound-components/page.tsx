import Link from "next/link";
import {
  Callout,
  CodeBlock,
  MetricTable,
  PostFooter,
  PostHeader,
  Section, SubSection,
  type Metric,
} from "@/components/post";
import { Term } from "@/components/term";
import { CompoundDiagram } from "./_components/compound-diagram";
import { MEASURED, METRIC } from "./_components/metrics";
import { TabsDemo } from "./_components/tabs-demo";

const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

// 네임스페이스 전략 비교
const NAMESPACE: { name: string; code: string; shaking: string; types: string; rsc: string; autocomplete: string }[] = [
  {
    name: "(a) 정적 속성",
    code: "Object.assign(Tabs, { List, Trigger })",
    shaking: "Tabs를 import하면 하위 부품도 함께 딸려 온다. 안 쓰는 부품도 번들에 남는다.",
    types: "Object.assign의 반환 타입으로 추론된다.",
    rsc: "클라이언트 모듈의 export는 참조로 바뀌므로 서버 컴포넌트에서 Tabs.List 점 표기가 안 되는 경우가 있다.",
    autocomplete: "Tabs. 까지만 치면 후보가 뜬다.",
  },
  {
    name: "(b) 개별 named export",
    code: "export { TabsList, TabsTrigger }",
    shaking: "쓰는 것만 import하므로 가장 유리하다.",
    types: "각자 독립된 타입이라 가장 단순하다.",
    rsc: "각각이 클라이언트 참조로 export되어 서버 컴포넌트에서도 안전하다.",
    autocomplete: "import 문에서 이름을 직접 골라야 한다. 이름에 접두사(Tabs)를 반복한다.",
  },
  {
    name: "(c) 모듈 네임스페이스",
    code: "import * as Tabs from './tabs'",
    shaking: "번들러가 사용하는 멤버만 남길 수 있다.",
    types: "모듈 export 그대로 타입이 된다.",
    rsc: "점 표기 대상이 객체가 아니라 모듈이므로 서버 컴포넌트에서도 동작한다. Radix가 쓰는 방식이다.",
    autocomplete: "Tabs. 뒤에 Root, List, Trigger 후보가 뜬다. 사용자가 import * as를 써야 한다.",
  },
  {
    name: "(d) 헬퍼로 붙이기",
    code: "withSubcomponents(Root, { List, Trigger })",
    shaking: "(a)와 같다. 붙이는 순간 모두 연결된다.",
    types: "반환 타입이 Root & Subs로 추론되어 수동 타입 선언이 필요 없다.",
    rsc: "(a)와 같은 제약이 있다.",
    autocomplete: "(a)와 같다. 붙이는 규칙을 한 군데에 모아 둘 수 있다.",
  },
];

const metrics: Metric[] = [
  {
    ...METRIC.propCount,
    before: MEASURED.propCount.bad,
    after: MEASURED.propCount.good,
    change: MEASURED.propCount.change,
  },
  {
    ...METRIC.wrapCorrect,
    before: MEASURED.wrapCorrect.bad,
    after: MEASURED.wrapCorrect.good,
    change: MEASURED.wrapCorrect.change,
  },
  {
    ...METRIC.selectionKept,
    before: MEASURED.selectionKept.bad,
    after: MEASURED.selectionKept.good,
    change: MEASURED.selectionKept.change,
  },
  {
    ...METRIC.lastTabCorrect,
    before: MEASURED.lastTabCorrect.bad,
    after: MEASURED.lastTabCorrect.good,
    change: MEASURED.lastTabCorrect.change,
  },
];

export default function CompoundComponentsPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="디자인 패턴 · 08.5"
        title="Compound Components: 함께 동작하는 부품으로 API 만들기"
        summary="여러 부품이 하나의 상태를 공유하며 짝을 이뤄 동작하게 만들고, 배치와 조립은 사용하는 쪽에 맡기는 패턴이다. props를 하나씩 늘려 가는 대신 Context로 부품을 연결하면, 감싸기·순서 변경·동적 추가에도 깨지지 않는다."
      />

      <Section title="한눈에 보기: 구조">
        <p>
          <code>{"<Tabs>"}</code>가 선택 상태를 들고 Context로 제공하고, <code>Tabs.List</code>,{" "}
          <code>Tabs.Trigger</code>, <code>Tabs.Panel</code>이 그 상태를 읽는다. HTML의{" "}
          <code>{"<select>"}</code>와 <code>{"<option>"}</code>이 짝을 이루는 것과 같은 구조다.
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
          한편 같은 구조를 &quot;레이아웃의 빈자리에 내용을 꽂는다&quot;는 관점에서 보면{" "}
          <Link href="/topics/patterns/slot" className="underline underline-offset-4">
            Slot(08.11)
          </Link>
          이 된다. 이 글은 부품들이 <strong>상태를 공유하며 함께 동작</strong>하는 쪽에, Slot은{" "}
          <strong>자리를 정하고 내용을 꽂는</strong> 쪽에 초점을 둔다.
        </p>
      </Section>

      <Section title="언제 쓰나">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            부품끼리 상태를 공유해야 하는 헤드리스 UI: Tabs, Accordion, Select, Menu, Dialog, Popover.
          </li>
          <li>
            사용하는 쪽이 배치를 바꾸고 싶은 컴포넌트: 트리거와 패널 사이에 구분선을 넣거나, 탭 옆에 배지·아이콘을
            붙이거나, 특정 항목만 다른 레이아웃으로 그릴 때.
          </li>
          <li>
            대표 사례: Radix UI(<code>Tabs.Root</code>, <code>Tabs.List</code>), Headless UI, Reach UI, React Aria.
            대부분의 헤드리스 UI 라이브러리가 이 패턴이다.
          </li>
        </ul>
        <Callout title="지금도 쓰나">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>현역 표준 패턴이다.</strong> Context와 <code>use</code>로 구현하는 방식은 Hooks 이후에도
              그대로 유효하다.
            </li>
            <li>
              <strong>
                <Term description="React.Children.map으로 자식을 순회하며 cloneElement로 props를 끼워 넣는 구현. 자식이 직접 자식이어야 하고 순서(index)에 의존한다.">
                  Children/cloneElement
                </Term>{" "}
                기반 구현은 구식이다.
              </strong>{" "}
              React 문서도 <code>Children</code>·<code>cloneElement</code> 사용을 취약한 방식으로 보고 Context 등의
              대안을 권한다. 아래 &quot;문제&quot;에서 어떻게 깨지는지 직접 본다.
            </li>
            <li>
              <strong>Server Components 주의.</strong> 클라이언트 컴포넌트에 붙인 정적 속성(
              <code>Tabs.List</code>)을 서버 컴포넌트에서 점 표기로 쓰면 문제가 생길 수 있다. 그래서 개별
              export(<code>TabsList</code>)를 함께 제공하는 라이브러리가 많고, Radix는 모듈 네임스페이스(
              <code>import * as Tabs</code>)로 이 문제를 피한다.
            </li>
          </ul>
        </Callout>
      </Section>

      <Section label="문제" title="props 폭발, 그리고 cloneElement가 깨지는 순간">
        <SubSection title="1. 모놀리식 API">
          <p>
            탭 목록을 데이터로 받아 컴포넌트 하나가 모든 것을 그리면 처음엔 간단하다. 하지만 요구가 생길 때마다 prop이 늘어난다.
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
          children을 뺀 설정 props만 7개다. 새 요구마다 prop과 분기가 늘고, 사용하지 않는 사람도 이 API 전체를 알아야
          한다.
        </p>
        <SubSection title="2. cloneElement 기반 구현">
          <p>
            prop 폭발을 피하려고 자식을 직접 쓰게 하되, 부모가 <code>Children.map</code>으로 자식에 props를 끼워 넣는 구현이다.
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
          아래 데모에서 <strong>트리거를 Badge로 감싸기</strong>를 켜고 탭을 클릭해 보자. 탭 아래 결과 칸이 &quot;어긋남&quot;으로 바뀐다. 감싼{" "}
          <code>WithBadge</code>가 props를 받아 버리고 안쪽 트리거에 넘기지 않으므로 아무 탭도 동작하지 않는다.{" "}
          <strong>마지막 트리거를 Fragment로 묶기</strong>도 같은 식으로 마지막 탭이 죽는다. 또 리뷰 탭을 선택한 뒤{" "}
          <strong>맨 앞에 탭 추가</strong>를 누르면, 선택이 &quot;리뷰&quot;가 아니라 &quot;2번째 자리&quot;에 붙어 있어
          다른 탭 내용이 보인다.
        </p>
        <TabsDemo variants={["bad"]} />
      </Section>

      <Section label="해결" title="Context로 연결하고 value로 식별한다">
        <p>
          <strong>원인:</strong> 부모가 자식 요소를 &quot;열어 보고&quot; props를 끼우는 방식은 자식이{" "}
          <strong>정확히 직접 자식</strong>이고 <strong>순서가 고정</strong>이어야만 성립한다. 컴포넌트 구성은 감싸고
          나누고 조건부로 그리는 것이 본질인데, 이 방식은 그 자유를 막는다.
        </p>
        <p>
          <strong>해결:</strong> 상태를 Context로 제공하면 부품이 트리의 어디에 있든 상태를 읽는다. 식별은 index가
          아니라 각 부품이 받는 <code>value</code>로 한다. 그러면 순서가 바뀌거나 탭이 추가되어도 &quot;리뷰 탭&quot;은
          계속 &quot;리뷰 탭&quot;이다.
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
          같은 조작을 나란히 해 보자. 감싸기, Fragment, 맨 앞에 탭 추가를 켜도 오른쪽(Context)은 정상이다. 탭 추가는
          <code>tabs.map</code>으로 데이터를 렌더하는 일반적인 방식 그대로이고, 각 부품이 <code>value</code>로 자신을
          알기 때문에 선택이 유지된다.
        </p>
        <TabsDemo variants={["bad", "good"]} />

        <SubSection title="네임스페이스를 어떻게 붙이나">
          <p>
            <code>Tabs.List</code> 같은 이름 붙이기에는 네 가지 방식이 있고, 트리 셰이킹·타입·RSC·자동완성에서 서로
            다르다.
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
          <Callout title="이 글의 데모는 어떤 방식인가">
            데모는 (d)로 <code>Tabs.List</code> 점 표기를 만들고 (b)의 개별 export도 함께 둔다. 이 앱은 데모를 클라이언트
            컴포넌트에서만 쓰므로 둘 다 동작한다. 라이브러리를 만든다면 서버 컴포넌트 사용을 염두에 두고 (b)나 (c)를
            제공하는 편이 안전하다.
          </Callout>
        </SubSection>

        <SubSection title="보통 어떻게 테스트하나">
          <p>
            compound 컴포넌트는 &quot;사용하는 모양 그대로&quot; 렌더해서 사용자 관점으로 검증한다. role(
            <code>tab</code>, <code>tabpanel</code>)로 요소를 찾고, 클릭·키보드 조작 뒤 접근성 속성과 보이는 패널을
            단언한다. Context에 어떤 값이 들었는지 같은 구현 세부는 테스트하지 않는다. 그래야 내부를 바꿔도 테스트가
            깨지지 않는다.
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

      <Section label="성과" title="props 7개가 3개로, 감싸도 정상 동작">
        <MetricTable metrics={metrics} beforeLabel="모놀리식/cloneElement" afterLabel="Context compound" />
        <p className="text-xs text-neutral-500">
          측정 환경: 설정 props 수는 예제 코드에서 센 값(children 제외). 나머지는 macOS(Apple Silicon) ·
          Chrome(headless) · 프로덕션 빌드 · Playwright로 새 context에서 5회 반복한 중앙값. 시나리오는 (1) 트리거 감싸기를
          켜고 개요·스펙·리뷰를 차례로 클릭, (2) 리뷰 선택 후 맨 앞에 탭 추가, (3) 탭 추가 직후 마지막 탭 클릭이며, 각
          조작 300ms 뒤 보이는 패널을 읽었다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>&quot;탭 추가 직후 마지막 탭 클릭&quot;은 두 방식 모두 정상이었다.</strong> index 기반 구현도 클릭한
              위치의 index로 다시 선택하므로, 추가 직후 새로 클릭하는 경우에는 어긋나지 않는다. index 방식이 깨지는 것은
              &quot;이미 선택된 상태가 유지되어야 할 때&quot;(시나리오 2)와 &quot;자식이 감싸질 때&quot;(시나리오 1)다.
            </li>
            <li>
              <strong>Context 리렌더.</strong> 값이 바뀌면 Context를 읽는 모든 부품이 다시 렌더된다. 탭이 수백 개거나
              패널이 무거우면 값을 분리(상태 Context와 dispatch Context)하거나 <code>memo</code>가 필요하다.
            </li>
            <li>
              <strong>잘못된 배치를 막지 못한다.</strong> <code>Tabs.Trigger</code>를 <code>Tabs.List</code> 밖에 둬도
              타입 오류가 나지 않는다. 짝이 맞지 않는 <code>value</code>(오타)도 런타임에서야 드러난다.
            </li>
            <li>
              <strong>문서화 비용.</strong> 어떤 부품을 어떤 순서로 조립해야 하는지 사용하는 쪽이 알아야 해서 예제와
              문서가 필요하다.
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
                  배치·순서·감싸기의 자유, 작은 공개 API, 새 요구가 와도 prop이 늘지 않음, 부품별 접근성 속성 캡슐화.
                </td>
              </tr>
              <tr className="align-top">
                <td className="py-3 pr-4 font-medium">단점</td>
                <td className="py-3">
                  Context 리렌더, 잘못된 배치를 허용, 문서화 필요, 부품 조합을 타입으로 강제하기 어려움, 서버 컴포넌트와
                  점 표기의 호환 이슈.
                </td>
              </tr>
              <tr className="align-top">
                <td className="py-3 pr-4 font-medium">대안</td>
                <td className="py-3">
                  항목이 단순하고 고정이면 설정 객체 props, 빈자리에 내용을 꽂는 것이 목적이면{" "}
                  <Link href="/topics/patterns/slot" className="underline underline-offset-4">
                    Slot(08.11)
                  </Link>
                  , 동작만 재사용하고 마크업은 완전히 맡기려면{" "}
                  <Link href="/topics/patterns/prop-getters" className="underline underline-offset-4">
                    Prop Getters(08.10)
                  </Link>
                  .
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <strong>이럴 땐 쓰지 않는다:</strong> 부품 사이에 공유할 상태가 없는 단순한 레이아웃, 항목이 고정되어 있고
          사용자가 조립할 일이 없는 내부 전용 컴포넌트, 한 번만 쓰는 화면. 이때는 props 몇 개로 충분하고 부품을 쪼갠
          비용이 더 크다.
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
