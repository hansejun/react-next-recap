import Link from "next/link";
import {
  Callout,
  CodeBlock,
  MeasureNote,
  OutcomeTable,
  PostFooter,
  PostHeader,
  Section,
  SubSection,
} from "@/components/post";
import { Term } from "@/components/term";
import { ExperimentDemo } from "./_components/experiment-demo";
import { HocDiagram } from "./_components/hoc-diagram";
import { ImpressionDemo } from "./_components/impression-demo";
import { RemountDemo } from "./_components/remount-demo";

const PROS_CONS: { kind: string; items: string }[] = [
  { kind: "장점", items: "원본 컴포넌트를 고치지 않고 기능을 추가할 수 있습니다. 여러 컴포넌트에 공통으로 필요한 기능(횡단 관심사)을 한 곳에 모읍니다. 컴포넌트 바깥에서 감싸므로 원본 코드가 단순해집니다." },
  { kind: "단점", items: "래퍼가 겹겹이 쌓입니다. props가 어디서 주입되는지 코드에 드러나지 않습니다. 제네릭 props의 타입 추론이 어렵습니다. DevTools 트리가 깊어지고, displayName이 없으면 컴포넌트 이름이 Anonymous로 표시됩니다." },
  { kind: "대안", items: "상태 로직은 Custom Hook으로, 구조는 컴포넌트 합성(children, 슬롯)으로, 테스트와 문서화는 데코레이터나 wrapper 옵션으로 대신할 수 있습니다." },
];

export default function HocPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="디자인 패턴 · 08.7"
        title="고차 컴포넌트(HOC): 컴포넌트를 감싸서 기능 추가하기"
        summary="HOC는 컴포넌트를 받아 기능이 추가된 새 컴포넌트를 반환하는 함수입니다. 상태 로직 재사용은 훅이 대신하지만, 노출 추적, 실험 배정, 에러 바운더리처럼 컴포넌트 자체를 감싸야 하는 기능에는 지금도 씁니다. 다만 HOC를 렌더 중에 호출하면 입력창의 값이 렌더마다 사라집니다."
      />

      <Section title="한눈에 보기: 구조">
        <p>
          <Term description="컴포넌트를 인자로 받아 새 컴포넌트를 반환하는 함수. Higher-Order Component의 약자로, 함수형 프로그래밍의 고차 함수와 같은 개념입니다.">
            HOC
          </Term>
          는 <code>withX(Component)</code> 형태의 함수입니다. 반환된 래퍼 컴포넌트가 props를 받아 가공하거나 추가하고, 그 안에서
          원본을 렌더합니다. 여러 HOC를 겹치면 래퍼가 그만큼 쌓입니다.
        </p>
        <HocDiagram />
        <CodeBlock title="patterns/hoc/_components/with-impression-log.tsx" highlightLines={[6]}>{`
export function withImpressionLog<P extends object>(Component: ComponentType<P>, { name }: { name: string }) {
  function WithImpressionLog(props: P & { logId: string }) {
    const { logId, ...rest } = props;
    // ... IntersectionObserver로 노출 기록
    return (
      <div ref={ref} onClick={() => log("click", name)}>
        <Component {...(rest as unknown as P)} />
      </div>
    );
  }
  return WithImpressionLog;
}
`}</CodeBlock>
      </Section>

      <Section title="언제 쓰는가">
        <p>
          HOC는 컴포넌트의 <strong>안쪽 내용과 상관없이 바깥에서 추가하는 기능</strong>에 맞습니다. 아래 세 가지 사례를 직접 확인합니다.
        </p>

        <SubSection title="1. 로깅 · 노출 추적">
          <p>
            <code>withImpressionLog(ProductCard, {"{ name }"})</code>는 카드가 화면에 50% 이상 보이면 노출 이벤트를 한
            번만 기록하고, 클릭도 기록합니다. <code>ProductCard</code>는 로깅을 전혀 모릅니다.
          </p>
          <ImpressionDemo />
        </SubSection>

        <SubSection title="2. A/B 테스트">
          <p>
            <code>{'withExperiment(VariantA, VariantB, { experiment: "checkout-button" })'}</code>는 사용자 id를 해시해
            변형을 배정하고 노출을 기록합니다. 렌더 중에 <code>Math.random()</code>을 쓰면 다시 렌더할 때마다 변형이 바뀝니다. 그래서
            같은 입력이면 항상 같은 결과가 나오는 해시를 씁니다. id를 바꾸면 변형이 바뀌고, 같은 id로는 몇 번을 다시
            렌더해도 같은 변형이 나옵니다.
          </p>
          <ExperimentDemo />
          <CodeBlock title="patterns/hoc/_components/with-experiment.tsx" highlightLines={[3]}>{`
export function assignVariant(userId: string, experiment: string): "A" | "B" {
  let hash = 5381;
  for (const char of \`\${experiment}:\${userId}\`) hash = (hash * 33 + char.charCodeAt(0)) >>> 0;
  return hash % 2 === 0 ? "A" : "B";
}
`}</CodeBlock>
        </SubSection>

        <SubSection title="3. 테스트에서 쓰는 래퍼">
          <p>
            컴포넌트를 테스트하려면 QueryClient, 테마, Mock 라우터 같은 Provider로 감싸야 하는 경우가 많습니다.
            Testing Library의 <code>render(ui, {"{ wrapper }"})</code> 옵션과 Storybook의 decorators가 같은 아이디어입니다.
            원본과 HOC를 따로 export하면 원본만 단위 테스트할 수 있습니다.
          </p>
          <CodeBlock title="patterns/hoc/test-utils.tsx (예시)">{`
// 테스트용 Provider를 한 번에 감싸는 래퍼
function AllProviders({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return (
    <QueryClientProvider client={client}>
      <ThemeProvider theme="light">
        <RouterMock>{children}</RouterMock>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

// Testing Library의 wrapper 옵션: 매 테스트에서 Provider를 반복해 쓰지 않는다
export const renderWithProviders = (ui: ReactElement) => render(ui, { wrapper: AllProviders });

// HOC 형태로 같은 일을 하기도 한다
export const withProviders = <P extends object>(Component: ComponentType<P>) =>
  function WithProviders(props: P) {
    return (
      <AllProviders>
        <Component {...props} />
      </AllProviders>
    );
  };
`}</CodeBlock>
          <CodeBlock title="patterns/hoc/product-card.test.tsx (예시)">{`
// 원본(ProductCard)과 HOC로 감싼 것(TrackedProductCard)을 분리 export하면,
// 원본은 로깅·IntersectionObserver 없이 렌더만 단위 테스트할 수 있다
import { ProductCard } from "./product-card";

it("상품 이름과 가격을 보여 준다", () => {
  render(<ProductCard name="무선 키보드" price="59,000원" />);
  expect(screen.getByText("무선 키보드")).toBeInTheDocument();
});
`}</CodeBlock>

          <p>
            그 밖의 사례로는 로그인 여부에 따라 접근을 막는 <code>withAuth</code>와 과거 Redux의 <code>connect</code>가 있습니다. 에러를 잡아 대체 UI를 보여 주는{" "}
            <code>withErrorBoundary</code>는 <code>react-error-boundary</code>가 제공합니다(
            <Link href="/topics/error-boundary" className="underline underline-offset-4">
              에러 바운더리 주제
            </Link>{" "}
            참고).
          </p>

          <Callout title="지금도 쓰는 패턴인가">
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <strong>상태 로직 재사용은 훅이 대신합니다.</strong> 같은 일을 하는 <code>useX()</code>는 래퍼도, 출처가 보이지 않는
                props도 만들지 않습니다.
              </li>
              <li>
                <strong>컴포넌트 자체를 감싸야 하는 기능</strong>(에러 바운더리, 노출 추적, 실험 배정, 권한 가드)과{" "}
                <strong>라이브러리</strong>(<code>React.memo</code>)에서는 여전히 씁니다. 훅은 컴포넌트 안에서만
                호출할 수 있어서 컴포넌트를 렌더할지 여부나 컴포넌트를 감싸는 바깥 DOM을 정하기 어렵습니다.
              </li>
              <li>
                React 19에서는 ref가 일반 prop이 되어 <code>forwardRef</code> 없이도 HOC가 ref를 그대로 전달합니다.
                (<code>{"{...props}"}</code>에 ref가 포함됩니다.)
              </li>
            </ul>
          </Callout>
        </SubSection>
      </Section>

      <Section label="문제" title="HOC를 렌더 중에 만들면 입력값이 사라진다">
        <p>
          <strong>문제 1: 렌더 중에 HOC를 호출합니다.</strong> 컴포넌트 본문에서 <code>{"const Enhanced = withLog(Input)"}</code>
          처럼 HOC를 호출하면, 부모가 렌더될 때마다 <strong>새로운 컴포넌트 타입</strong>이 만들어집니다. React는 타입이
          달라지면 다른 컴포넌트로 보고 이전 컴포넌트를 언마운트한 뒤 새로 마운트합니다. 그래서 입력값과 포커스가 사라집니다.
        </p>
        <CodeBlock title="patterns/hoc/_components/remount-demo.tsx">{`
function BadPanel() {
  const counterId = useId();
  const [count, setCount] = useState(0);
  // 렌더마다 withMountCount를 새로 호출하므로 렌더마다 새 컴포넌트 타입이 만들어진다
  const BadInput = withMountCount(TextInput); // [!code highlight]
  return <BadInput variant="bad" counterId={counterId} />;
}
`}</CodeBlock>
        <p>입력창에 글자를 입력하고 &quot;관련 없는 버튼&quot;을 누르세요.</p>
        <RemountDemo variants={["bad"]} />

        <p>
          <strong>문제 2: props 이름이 충돌합니다.</strong> 두 HOC가 같은 이름의 prop을 주입하면 나중에 감싼 쪽이 앞의 값을
          덮어씁니다. 어느 HOC가 어떤 prop을 넣었는지 코드만 봐서는 알 수 없습니다.
        </p>
        <CodeBlock title="patterns/hoc/collision.tsx (예시)">{`
// 두 HOC가 모두 data라는 이름으로 주입한다
const withUser = (C) => (props) => <C {...props} data={useUser()} />;
const withCart = (C) => (props) => <C {...props} data={useCart()} />; // [!code highlight]

// 안쪽 withUser의 data는 바깥 withCart의 data로 덮어써진다
const Page = withCart(withUser(PageView));
`}</CodeBlock>

        <p>
          <strong>문제 3: displayName이 없고 정적 메서드가 사라집니다.</strong> displayName을 설정하지 않으면 DevTools에 래퍼가{" "}
          <code>Anonymous</code>로 표시됩니다. 또 원본에 붙은 정적 메서드(<code>Component.getLayout</code> 같은 것)는
          래퍼에 복사되지 않아 사용할 수 없습니다.
        </p>
        <CodeBlock title="patterns/hoc/anonymous.tsx (예시)">{`
const withLog = (C) => (props) => <C {...props} />; // DevTools: Anonymous
ProductCard.getLayout = (page) => <Shell>{page}</Shell>;

const Tracked = withLog(ProductCard);
Tracked.getLayout; // undefined: 정적 메서드가 사라졌다
`}</CodeBlock>
      </Section>

      <Section label="해결" title="HOC는 모듈 최상위에서 한 번만 만들고 displayName을 붙인다">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>모듈 최상위에서 한 번만 호출합니다.</strong> 컴포넌트 타입이 고정되어 다시 마운트되지 않습니다. 렌더마다
            달라지는 값은 HOC 인자가 아니라 props로 넘깁니다.
          </li>
          <li>
            <strong>prop 이름이 겹치지 않게 합니다.</strong> <code>data</code> 대신 <code>user</code>,{" "}
            <code>cart</code>처럼 HOC마다 다른 이름을 씁니다.
          </li>
          <li>
            <strong><code>displayName</code>을 설정합니다.</strong> <code>{"withLog(${name})"}</code> 식으로 지으면 DevTools에서
            어떤 래퍼가 어떤 원본을 감쌌는지 보입니다. 정적 메서드는 <code>hoist-non-react-statics</code>로 복사하거나
            처음부터 정적 메서드에 의존하지 않습니다.
          </li>
          <li>
            <strong>ref는 props로 전달합니다.</strong> React 19에서는 <code>forwardRef</code> 없이 <code>{"{...props}"}</code>
            만 펼치면 ref가 원본까지 전달됩니다.
          </li>
          <li>
            <strong>HOC를 여러 겹 쓰면 <code>compose</code>나 훅으로 바꿉니다.</strong>
          </li>
        </ul>
        <CodeBlock title="patterns/hoc/_components/remount-demo.tsx" highlightLines={[2]}>{`
// 모듈 최상위에서 한 번만 만드므로 렌더마다 같은 컴포넌트 타입이다
const GoodInput = withMountCount(TextInput);

function withMountCount<P extends object>(Component: ComponentType<P>) {
  function WithMountCount({ counterId, ...props }: P & { counterId: string }) {
    // ... 마운트될 때 counterId의 횟수를 센다
    return <Component {...(props as P)} />;
  }
  // DevTools에서 알아볼 수 있는 이름
  WithMountCount.displayName = \`withMountCount(\${Component.displayName ?? Component.name})\`; // [!code highlight]
  return WithMountCount;
}
`}</CodeBlock>
        <p>두 방식을 나란히 놓았습니다. 양쪽 입력창에 글자를 입력하고 버튼을 눌러 비교하세요.</p>
        <RemountDemo variants={["bad", "good"]} />
        <Callout title="HOC를 여러 겹 쓸 때">
          <code>withA(withB(withC(Page)))</code>처럼 겹치면 읽기도 디버깅도 어렵습니다. 중첩 없이 나열하는{" "}
          <code>compose(withA, withB, withC)(Page)</code>로 바꾸거나, 상태 로직이라면 훅으로 바꾸는 편이 낫습니다. 어느
          쪽이든 <strong>모듈 최상위에서 한 번</strong> 만든다는 규칙은 같습니다.
        </Callout>
      </Section>

      <Section label="성과" title="모듈 최상위에서 만들자 입력값이 사라지지 않았다">
        <p>입력창에 <code>hello</code>를 입력하고 관련 없는 버튼을 5번 누르는 동안 입력창이 다시 마운트된 횟수와 입력값을 확인했습니다.</p>
        <OutcomeTable
          columns={["렌더 중 생성", "최상위 생성"]}
          rows={[
            {
              action: (
                <>
                  입력창에 <code>hello</code>를 입력하고, 관련 없는 버튼을 5번 누릅니다
                </>
              ),
              results: [
                "누를 때마다 입력창이 새로 마운트되어 입력한 글자가 사라집니다",
                "입력창이 다시 마운트되지 않아 글자가 그대로 남습니다",
              ],
            },
          ]}
        />
        <MeasureNote />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>래퍼 한 겹은 그대로 남습니다.</strong> 모듈 최상위에서 만들어도 래퍼 컴포넌트가 트리에 한 겹 더
              생기고, HOC를 여러 겹 쓰면 DevTools 트리가 깊어집니다.
            </li>
            <li>
              <strong>props가 어디서 주입되는지는 여전히 코드에 드러나지 않습니다.</strong> prop 이름 충돌은 피해도, 원본이 어디서 값을 받는지
              읽기 어렵다는 점은 같습니다. 타입 추론도 훅보다 까다롭습니다.
            </li>
            <li>
              <strong>노출 추적은 IntersectionObserver와 &quot;50% 이상&quot; 기준에 의존합니다.</strong> 카드가
              뷰포트보다 크면 별도의 임계값이 필요합니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <Section title="트레이드오프">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700">
              <tr>
                <th className="py-2 pr-4 font-medium">구분</th>
                <th className="py-2 font-medium">내용</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {PROS_CONS.map((row) => (
                <tr key={row.kind}>
                  <td className="py-3 pr-4 font-medium">{row.kind}</td>
                  <td className="py-3">{row.items}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Callout title="이럴 땐 쓰지 않는다">
          <ul className="list-disc space-y-1 pl-5">
            <li>컴포넌트 안에서 상태·이펙트 로직만 공유하려는 경우: Custom Hook(08.4)을 씁니다.</li>
            <li>
              컴포넌트 내부의 특정 위치에 그려야 하는 경우: Render Props나 컴포넌트 props(08.6)를 씁니다.
            </li>
            <li>
              HOC를 렌더 중에 호출해야 할 것 같다면, HOC 인자로 넘기려는 값을 props로 바꿔야 합니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/patterns/render-props" className="underline underline-offset-4">
          ← 이전: Render Props
        </Link>
        <Link href="/topics/patterns/memoization" className="underline underline-offset-4">
          다음: 메모이제이션 →
        </Link>
      </PostFooter>
    </article>
  );
}
