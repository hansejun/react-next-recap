import Link from "next/link";
import {
  Callout,
  CodeBlock,
  MetricTable,
  PostFooter,
  PostHeader,
  Section,
  type Metric,
  SubSection,
} from "@/components/post";
import { Term } from "@/components/term";
import { ExperimentDemo } from "./_components/experiment-demo";
import { HocDiagram } from "./_components/hoc-diagram";
import { ImpressionDemo } from "./_components/impression-demo";
import { MEASURED, METRIC } from "./_components/metrics";
import { RemountDemo } from "./_components/remount-demo";

const { remount } = MEASURED;

const remountMetrics: Metric[] = [
  { ...METRIC.remounts, ...remount.remounts },
  { ...METRIC.inputKept, ...remount.inputKept },
];

const resultMetrics: Metric[] = [
  { ...METRIC.impressions, before: "3", after: MEASURED.impressions, change: "-" },
  { ...METRIC.variantChanges, before: "0", after: MEASURED.variantChanges, change: "-" },
];

const PROS_CONS: { kind: string; items: string }[] = [
  { kind: "장점", items: "원본 컴포넌트를 고치지 않고 기능을 덧붙인다. 횡단 관심사를 한 곳에 모은다. 컴포넌트 바깥에서 감싸므로 원본 코드가 단순해진다." },
  { kind: "단점", items: "래퍼가 겹겹이 쌓인다(래퍼 지옥). props가 어디서 주입되는지 암묵적이다. 제네릭 props의 타입 추론이 어렵다. 디버깅 시 DevTools 트리가 깊고, displayName이 없으면 이름이 흐릿하다." },
  { kind: "대안", items: "상태 로직은 Custom Hook, 구조는 컴포넌트 합성(children, 슬롯), 테스트·문서화는 데코레이터·wrapper 옵션." },
];

export default function HocPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="디자인 패턴 · 08.7"
        title="고차 컴포넌트(HOC): 컴포넌트를 감싸 기능을 덧붙이기"
        summary="HOC는 컴포넌트를 받아 기능이 더해진 새 컴포넌트를 돌려주는 함수다. 상태 로직 재사용은 훅으로 넘어갔지만, 노출 추적·실험 배정·에러 바운더리처럼 컴포넌트 자체를 감싸야 하는 횡단 관심사에는 여전히 쓴다. 단, 렌더 중에 만들면 입력값이 매번 사라진다."
      />

      <Section title="한눈에 보기: 구조">
        <p>
          <Term description="컴포넌트를 인자로 받아 새 컴포넌트를 반환하는 함수. Higher-Order Component의 약자로, 함수형 프로그래밍의 고차 함수와 같은 개념이다.">
            HOC
          </Term>
          는 <code>withX(Component)</code> 형태의 함수다. 반환된 래퍼 컴포넌트가 props를 가로채거나 더하고, 그 안에서
          원본을 렌더한다. 여러 HOC를 겹치면 래퍼가 그만큼 쌓인다.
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

      <Section title="언제 쓰나">
        <p>
          컴포넌트의 <strong>안쪽 내용과 상관없이 바깥에서 덧붙이는 기능</strong>에 맞다. 아래 세 가지를 직접 해 본다.
        </p>

        <SubSection title="1. 로깅 · 노출 추적">
          <p>
            <code>withImpressionLog(ProductCard, {"{ name }"})</code>는 카드가 화면에 50% 이상 보이면 노출 이벤트를 한
            번만 기록하고, 클릭도 기록한다. <code>ProductCard</code>는 로깅을 전혀 모른다.
          </p>
          <ImpressionDemo />
        </SubSection>

        <SubSection title="2. A/B 테스트">
          <p>
            <code>{'withExperiment(VariantA, VariantB, { experiment: "checkout-button" })'}</code>는 사용자 id를 해시해
            변형을 배정하고 노출을 기록한다. 렌더 중 <code>Math.random()</code>을 쓰면 새로 그릴 때마다 변형이 바뀌므로,
            같은 입력이면 같은 결과가 나오는 결정적 해시를 쓴다. id를 바꾸면 변형이 바뀌고, 같은 id로 몇 번을 새로
            그려도 고정이다.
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
            컴포넌트를 테스트하려면 QueryClient, 테마, 라우터 목(mock) 같은 Provider로 감싸야 하는 경우가 많다.
            Testing Library의 <code>render(ui, {"{ wrapper }"})</code> 옵션, Storybook의 decorators가 같은 아이디어다.
            원본과 HOC를 분리해 export하면 원본만 단위 테스트할 수 있다.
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
            그 밖의 사례: 로그인 여부에 따라 접근을 막는 <code>withAuth</code>, 에러를 잡아 대체 UI를 보여 주는{" "}
            <code>withErrorBoundary</code>(<code>react-error-boundary</code>가 제공한다.{" "}
            <Link href="/topics/error-boundary" className="underline underline-offset-4">
              에러 바운더리 주제
            </Link>{" "}
            참고), 과거 Redux의 <code>connect</code> 등이 있다.
          </p>

          <Callout title="지금도 쓰나">
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <strong>상태 로직 재사용은 훅으로 대체됐다.</strong> 같은 일을 하는 <code>useX()</code>가 래퍼도 암묵적
                props도 만들지 않는다.
              </li>
              <li>
                <strong>컴포넌트 자체를 감싸야 하는 횡단 관심사</strong>(에러 바운더리, 노출 추적, 실험 배정, 권한 가드)와{" "}
                <strong>라이브러리 수준</strong>(<code>React.memo</code>)에서는 여전히 쓴다. 훅은 컴포넌트 안에서만
                부를 수 있어서 &quot;렌더 여부 자체&quot;나 &quot;바깥 DOM&quot;을 정하기 어렵다.
              </li>
              <li>
                React 19에서는 ref가 일반 prop이 되어 <code>forwardRef</code> 없이도 HOC가 ref를 그대로 전달한다.
                (<code>{"{...props}"}</code>에 ref가 포함된다.)
              </li>
            </ul>
          </Callout>
        </SubSection>
      </Section>

      <Section label="문제" title="렌더 중에 만들면 입력이 사라진다">
        <p>
          <strong>문제 1: 렌더 중 HOC 생성.</strong> 컴포넌트 본문에서 <code>{"const Enhanced = withLog(Input)"}</code>
          처럼 HOC를 호출하면, 부모가 렌더될 때마다 <strong>새로운 컴포넌트 타입</strong>이 만들어진다. React는 타입이
          달라지면 다른 컴포넌트로 보고 이전 것을 언마운트하고 새로 마운트한다. 입력값과 포커스가 사라진다.
        </p>
        <CodeBlock title="patterns/hoc/_components/remount-demo.tsx">{`
function BadPanel() {
  const counterId = useId();
  const [count, setCount] = useState(0);
  // 렌더마다 withMountCount를 새로 호출 → 렌더마다 새 컴포넌트 타입
  const BadInput = withMountCount(TextInput); // [!code highlight]
  return <BadInput variant="bad" counterId={counterId} />;
}
`}</CodeBlock>
        <p>입력창에 글자를 치고 &quot;관련 없는 버튼&quot;을 눌러 보자.</p>
        <RemountDemo variants={["bad"]} />

        <p>
          <strong>문제 2: props 충돌.</strong> 두 HOC가 같은 이름의 prop을 주입하면 나중에 감싼 쪽이 앞의 값을
          덮는다. 어느 HOC가 어떤 prop을 넣었는지 코드만 봐서는 알 수 없다.
        </p>
        <CodeBlock title="patterns/hoc/collision.tsx (예시)">{`
// 두 HOC가 모두 data라는 이름으로 주입한다
const withUser = (C) => (props) => <C {...props} data={useUser()} />;
const withCart = (C) => (props) => <C {...props} data={useCart()} />; // [!code highlight]

// 안쪽 withUser의 data는 바깥 withCart의 data에 덮여 사라진다
const Page = withCart(withUser(PageView));
`}</CodeBlock>

        <p>
          <strong>문제 3: displayName 누락과 정적 메서드 소실.</strong> 이름을 붙이지 않으면 DevTools에 래퍼가{" "}
          <code>Anonymous</code>로 보인다. 또 원본에 붙은 정적 메서드(<code>Component.getLayout</code> 같은 것)는
          래퍼에 복사되지 않아 사라진다.
        </p>
        <CodeBlock title="patterns/hoc/anonymous.tsx (예시)">{`
const withLog = (C) => (props) => <C {...props} />; // DevTools: Anonymous
ProductCard.getLayout = (page) => <Shell>{page}</Shell>;

const Tracked = withLog(ProductCard);
Tracked.getLayout; // undefined → 정적 메서드 소실
`}</CodeBlock>
      </Section>

      <Section label="해결" title="모듈 최상위에서 한 번, 이름은 명확하게">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>모듈 최상위에서 한 번 생성한다.</strong> 컴포넌트 타입이 고정되어 리마운트되지 않는다. 렌더마다
            달라져야 하는 값은 HOC 인자가 아니라 props로 넘긴다.
          </li>
          <li>
            <strong>prop 이름을 네임스페이스로 구분한다.</strong> <code>data</code> 대신 <code>user</code>,{" "}
            <code>cart</code>처럼 겹치지 않게 한다.
          </li>
          <li>
            <strong><code>displayName</code>을 설정한다.</strong> <code>{"withLog(${name})"}</code> 식이면 DevTools에서
            어떤 래퍼가 어떤 원본을 감쌌는지 보인다. 정적 메서드는 <code>hoist-non-react-statics</code>로 복사하거나
            애초에 의존하지 않는다.
          </li>
          <li>
            <strong>ref는 props로 전달한다.</strong> React 19에서는 <code>forwardRef</code> 없이 <code>{"{...props}"}</code>
            만 펼치면 ref가 원본까지 간다.
          </li>
          <li>
            <strong>체인이 길어지면 <code>compose</code>나 훅으로 바꾼다.</strong>
          </li>
        </ul>
        <CodeBlock title="patterns/hoc/_components/remount-demo.tsx" highlightLines={[2]}>{`
// 모듈 최상위에서 한 번만 만든다 → 렌더마다 같은 컴포넌트 타입이다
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
        <p>두 방식을 나란히 놓았다. 양쪽에 글자를 치고 버튼을 눌러 보자.</p>
        <RemountDemo variants={["bad", "good"]} />
        <Callout title="체인이 길어질 때">
          <code>withA(withB(withC(Page)))</code>처럼 겹치면 읽기도 디버깅도 어렵다. 순서를 평평하게 쓰는{" "}
          <code>compose(withA, withB, withC)(Page)</code>로 바꾸거나, 상태 로직이라면 훅으로 펴는 편이 낫다. 어느
          쪽이든 <strong>모듈 최상위에서 한 번</strong> 만든다는 규칙은 같다.
        </Callout>
      </Section>

      <Section label="성과" title="리마운트 0회, 입력값 유지">
        <MetricTable metrics={remountMetrics} beforeLabel="렌더 중 생성" afterLabel="최상위 생성" />
        <p>HOC가 만든 결과(노출 추적, A/B 배정)는 기대값과 측정값을 비교한다.</p>
        <MetricTable metrics={resultMetrics} beforeLabel="기대값" afterLabel="측정값" />
        <p className="text-xs text-neutral-500">
          측정 환경: macOS(Apple Silicon) · Chrome(headless) · 프로덕션 빌드 · 새 context 5회 반복의 중앙값. 리마운트:
          입력창에 &quot;hello&quot; 입력 후 관련 없는 버튼 5회 클릭 · 노출: 스크롤 영역을 맨 아래로 내렸다가 맨 위로
          되돌린 뒤 · A/B: 같은 사용자 id로 새로 그리기 10회
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>래퍼 한 겹은 그대로 남는다.</strong> 최상위에서 만들어도 래퍼 컴포넌트가 트리에 한 겹 더
              생기고, 체인이 길면 DevTools 트리는 깊어진다.
            </li>
            <li>
              <strong>props 주입은 여전히 암묵적이다.</strong> 네임스페이스로 충돌은 피해도, 원본이 어디서 값을 받는지
              읽기 어려운 점은 같다. 타입 추론도 훅보다 까다롭다.
            </li>
            <li>
              <strong>노출 추적은 IntersectionObserver 지원과 &quot;50% 이상&quot; 정책에 의존한다.</strong> 카드가
              뷰포트보다 큰 경우는 별도 임계값이 필요하다.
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
            <li>컴포넌트 안에서 상태·이펙트 로직만 공유하려는 경우: Custom Hook(08.4).</li>
            <li>
              렌더 위치를 컴포넌트 내부에서 정해야 하는 경우: Render Props나 컴포넌트 props(08.6).
            </li>
            <li>
              HOC를 렌더 중에 호출해야 할 것 같다면, 인자로 넘길 값이 props여야 한다는 신호다.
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
