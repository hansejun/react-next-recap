import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { IntegrationDemo } from "./_components/integration-demo";

const link = "underline underline-offset-4";

export default function IntegrationMswPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="프론트엔드 테스트 · 13.2"
        title="통합 테스트와 MSW: 서버 응답만 Mock으로 바꾸고 나머지는 실제로 실행하기"
        summary="데이터를 가져오는 훅을 통째로 모킹하면 테스트는 편해지지만, 응답을 걸러 내고 바꾸는 코드가 한 번도 실행되지 않습니다. 서버 응답만 MSW로 정하고 훅·React Query·화면은 실제로 실행하는 통합 테스트로 바꾸면 이 코드도 검증됩니다. 테스트 사이에 캐시가 남는 문제도 함께 막습니다."
      />

      <Section label="문제" title="훅을 모킹한 테스트는 데이터 처리 버그를 잡지 못한다">
        <SubSection title="상황: 결제 완료 주문만 보여 주는 목록">
          <p>
            주문 내역 화면은 서버에서 주문 목록을 받아 결제 완료(<code>PAID</code>) 주문만 보여 줍니다. 걸러 내는 일은 React
            Query의 <code>select</code>가 합니다.
          </p>
          <CodeBlock title="use-orders.ts" lang="ts">{`
export function useOrders() {
  return useQuery({
    queryKey: ["orders"],
    queryFn: async () => {
      const response = await fetch("/api/orders");
      if (!response.ok) throw new Error(\`HTTP \${response.status}\`);
      return (await response.json()) as { orders: Order[] };
    },
    // 서버 응답에서 결제 완료 주문만 남긴다
    select: (data) => data.orders.filter((order) => order.status === "PAID"), // [!code highlight]
  });
}
`}</CodeBlock>
          <p>
            <code>OrderList</code> 컴포넌트는 이 훅의 <code>data</code>, <code>isPending</code>, <code>isError</code>로
            &quot;결제 완료 2건&quot;, &quot;결제한 주문이 없어요&quot;, &quot;다시 시도&quot; 버튼 중 하나를 그립니다. 서버 없이
            테스트할 때 가장 먼저 떠올리는 방법은 훅을 통째로 모킹하는 방식입니다.
          </p>
          <CodeBlock title="order-list.test.tsx (훅을 모킹한 테스트)" lang="tsx">{`
import { render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { useOrders } from "./use-orders";
import { OrderList } from "./order-list";

vi.mock("./use-orders");

test("결제 완료 주문 2건이 보인다", () => {
  // 이미 걸러진 목록을 훅이 돌려준다고 정한다
  vi.mocked(useOrders).mockReturnValue({ data: [keyboard, monitorArm], isPending: false, isError: false } as never); // [!code highlight]
  render(<OrderList />);
  expect(screen.getByText("결제 완료 2건")).toBeInTheDocument();
});
`}</CodeBlock>
          <p>
            <code>keyboard</code>와 <code>monitorArm</code>은 결제 완료 상태의 주문 객체입니다. 이 테스트에서 <code>select</code>는
            실행되지 않습니다. 테스트가 확인하는 것은 &quot;배열을 받으면 개수를 센다&quot;뿐입니다.
          </p>
        </SubSection>

        <SubSection title="직접 확인하기">
          <p>
            아래 데모는 같은 목록을 두 방식으로 테스트합니다. &quot;상태 비교가 틀린 코드&quot;는 <code>select</code>에서 <code>&quot;PAID&quot;</code> 대신 소문자{" "}
            <code>&quot;paid&quot;</code>와 비교합니다. 서버는 대문자를 주는데 프론트엔드가 소문자로 비교하는, 실무에서 흔한
            실수입니다.
          </p>
          <IntegrationDemo />
          <p>
            버그가 있는 코드에서는 화면에 &quot;결제한 주문이 없어요&quot;가 뜨는데, 훅을 모킹한 테스트 세 개는 그대로
            통과합니다. 서버 응답만 Mock으로 바꾼 테스트는 첫 번째에서 실패합니다. 서버 응답부터 화면까지 실제 코드가 실행되기
            때문입니다.
          </p>
        </SubSection>
      </Section>

      <Section label="해결" title="서버 응답만 Mock으로 바꾸고 나머지는 실제로 실행한다">
        <p>
          우아한형제들의 통합 테스트 글은 목적을 한 문장으로 정리합니다. &quot;통합 테스트의 주요 목적은 웹 API 서버를 검증하는
          것이 아니라, API를 통해 전달된 데이터를 처리하는 애플리케이션의 동작을 검증하는 것&quot;입니다(
          <a href="https://techblog.woowahan.com/19509/" className={link}>
            우아한형제들, 2024
          </a>
          ). 그래서 Mock으로 바꾸는 범위를 서버 응답까지만 잡습니다. 컴포넌트, 훅, Provider, React Query는 실제 코드를 쓰고,
          서버 응답만 Mock으로 정합니다.
        </p>

        <SubSection title="1. MSW로 네트워크 요청을 가로챈다">
          <p>
            <Term description="Mock Service Worker. 요청을 네트워크 수준에서 가로채 정해 둔 응답을 돌려주는 라이브러리. 브라우저에서는 Service Worker로, Node(Vitest·Jest)에서는 요청 모듈을 가로채 동작하므로 앱 코드를 바꾸지 않습니다.">
              MSW
            </Term>
            는 <code>fetch</code>나 axios가 실제로 보내는 요청을 가로채 정해 둔 응답을 돌려줍니다. 앱 코드는 바꾸지 않습니다.
            공식 권장 구조는 기본 핸들러에 성공 응답만 두고, 다른 경우는 테스트마다 <code>server.use()</code>로 덮어쓰는
            것입니다(
            <a href="https://mswjs.io/docs/best-practices/structuring-handlers" className={link}>
              MSW Docs
            </a>
            ).
          </p>
          <CodeBlock title="mocks/handlers.ts" lang="ts">{`
import { http, HttpResponse } from "msw";

// 기본 핸들러는 성공 응답 하나만 둔다
export const handlers = [
  http.get("/api/orders", () => HttpResponse.json(ORDERS_FIXTURE)),
];
`}</CodeBlock>
          <CodeBlock title="vitest.setup.ts" lang="ts">{`
import { setupServer } from "msw/node";
import { handlers } from "./mocks/handlers";

export const server = setupServer(...handlers);

// 핸들러가 없는 요청은 조용히 통과시키지 않고 테스트를 실패시킨다
beforeAll(() => server.listen({ onUnhandledRequest: "error" })); // [!code highlight]
// 테스트에서 덮어쓴 핸들러를 기본값으로 되돌린다
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
`}</CodeBlock>
          <p>
            <code>ORDERS_FIXTURE</code>는 결제 완료 2건, 취소 1건이 들어 있는 응답입니다. <code>onUnhandledRequest: &quot;error&quot;</code>
            는 핸들러가 없는 엔드포인트를 호출하면 바로 테스트를 실패시킵니다. 그래서 엔드포인트 주소를 잘못 적은 코드가 우연히
            통과하는 일을 막습니다.
          </p>
        </SubSection>

        <SubSection title="2. 테스트마다 응답을 바꿔 가며 화면을 확인한다">
          <p>아래 테스트는 기본 핸들러로 성공 응답을 확인하고, 서버 오류는 응답을 덮어써서 확인합니다.</p>
          <CodeBlock title="order-list.test.tsx (서버 응답만 Mock으로 바꾼 테스트)" lang="tsx">{`
import { render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { server } from "../vitest.setup";

test("결제 완료 주문 2건이 보인다", async () => {
  renderWithClient(<OrderList />);
  // 기본 핸들러가 3건을 준다. select가 실제로 돌아 2건만 남는다
  expect(await screen.findByText("결제 완료 2건")).toBeInTheDocument(); // [!code highlight]
});

test("서버가 500을 주면 다시 시도 버튼이 보인다", async () => {
  // 이 테스트에서만 응답을 바꾼다
  server.use(http.get("/api/orders", () => new HttpResponse(null, { status: 500 })));
  renderWithClient(<OrderList />);
  expect(await screen.findByRole("button", { name: "다시 시도" })).toBeInTheDocument();
});
`}</CodeBlock>
          <p>
            <code>renderWithClient</code>는 컴포넌트를 <code>QueryClientProvider</code>로 감싸 렌더하는 테스트 도우미입니다.
            이 함수가 <code>QueryClient</code>를 어떻게 만드는지는 다음 단계에서 설명합니다. <code>findBy...</code>는
            요소가 나타날 때까지 기다리는 쿼리입니다. 응답이 비동기로 오기 때문에 <code>getBy...</code> 대신 씁니다.
          </p>
        </SubSection>

        <SubSection title="3. 테스트마다 QueryClient를 새로 만든다">
          <p>
            데모에서 &quot;QueryClient 함께 씀&quot;을 고르면 코드가 맞는데도 두 테스트가 실패합니다. 첫 테스트가
            받은 주문 2건이 캐시에 남고, 앱 설정의 <code>staleTime</code>(1분) 동안은 최신 데이터로 취급되어 다음 테스트가
            서버에 다시 요청하지 않습니다. 그래서 &quot;주문이 없어요&quot;를 기다리는 테스트에 &quot;결제 완료 2건&quot;이 보입니다.
          </p>
          <p>
            노머스도 같은 문제를 겪었습니다. <code>server.use()</code>로 응답을 덮어썼는데도 React Query 캐시에 이전 데이터가 남아
            있었습니다. 그래서 테스트 설정에서 캐시를 비워야 했습니다(
            <a href="https://tech.knowmerce.com/articles/msw/" className={link}>
              노머스, 2025
            </a>
            ). MSW 핸들러를 되돌리는 것만으로는 부족합니다. 앱이 가진 상태도 테스트마다 새로 만들어야 합니다.
          </p>
          <p>아래 <code>renderWithClient</code>는 테스트마다 새 <code>QueryClient</code>를 만들어 캐시를 분리합니다.</p>
          <CodeBlock title="test-utils.tsx" lang="tsx">{`
export function renderWithClient(ui: React.ReactElement) {
  // 테스트마다 새 캐시로 시작한다. 실패를 재시도하면 에러 테스트가 느려지므로 끈다
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } }); // [!code highlight]
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}
`}</CodeBlock>
          <p>
            Zustand나 Redux 같은 전역 스토어, <code>localStorage</code>도 같은 문제를 만듭니다. 우아한형제들은 &quot;전역 상태나
            mock 값이 테스트 사이에 남으면 간헐적 실패가 생긴다&quot;고 정리했습니다. 실무에서 통합 테스트가 막히는 지점은 MSW의
            API가 아니라 테스트끼리 상태를 분리하는 일입니다.
          </p>
        </SubSection>

        <SubSection title="4. 세부 케이스는 단위 테스트로 옮기고, 중복되는 테스트는 지운다">
          <p>
            통합 테스트는 범위가 넓은 만큼 느리고, 실패했을 때 원인을 좁히기 어렵습니다. 우아한형제들은 계산 로직(
            <code>getAvailablePoint</code> 등)과 세부 조합은 단위 테스트로 옮기고, &quot;중복되는 고수준 테스트는 과감히
            제거&quot;하라고 권합니다. 통합 테스트에는 응답의 종류마다(성공, 빈 목록, 서버 오류, 권한 없음) 화면이 어떻게
            달라지는지만 남깁니다.
          </p>
          <p>
            MSW 대신 의존성 주입을 쓰는 팀도 있습니다. 토스페이먼츠는 서버 호출 계층을 <code>APIClient</code> 인터페이스로 만들고
            테스트에서는 Provider로 Mock 구현을 넣었습니다. 데모가 <code>fetch</code>를 교체한 방식이 이쪽에 가깝습니다. 대신
            테스트마다 Provider를 여러 겹 감싸야 한다고 적었습니다(
            <a href="https://toss.tech/article/restructuring" className={link}>
              토스페이먼츠, 2024
            </a>
            ). MSW는 앱 코드를 바꾸지 않아도 되고, 같은 핸들러를 개발 서버와 Storybook에서도 쓸 수 있다는 점이 다릅니다.
          </p>
        </SubSection>
      </Section>

      <Section label="비교" title="서버 응답만 Mock으로 바꿔야 데이터 처리 코드가 테스트된다">
        <OutcomeTable
          columns={["훅을 모킹한 테스트", "서버 응답만 Mock으로 바꾼 테스트"]}
          rows={[
            {
              action: "select의 상태 비교를 소문자로 잘못 바꿈",
              results: [
                "세 테스트 모두 통과합니다. 걸러 내는 코드가 실행되지 않았습니다",
                "“결제 완료 2건” 테스트가 실패하고, 화면에 “결제한 주문이 없어요”가 보였다고 알려 줍니다",
              ],
            },
            {
              action: "QueryClient를 테스트끼리 함께 씀",
              results: [
                "영향이 없습니다. React Query를 쓰지 않기 때문입니다",
                "빈 목록·서버 오류 테스트가 이전 테스트의 캐시를 보여 주며 실패합니다. 테스트마다 새로 만들면 통과합니다",
              ],
            },
          ]}
        />
        <p>
          훅을 모킹한 테스트는 &quot;받은 배열을 그리는가&quot;만 확인합니다. 그래서 화면만 그리는 컴포넌트를 따로 테스트할 때만
          쓸모가 있습니다. 데이터를 받아 가공하는 기능은 서버 응답만 Mock으로 바꿔서 테스트해야 합니다. 대신 캐시와 전역
          상태를 테스트마다 새로 만들어야 합니다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              MSW가 돌려주는 응답은 개발자가 직접 정한 값입니다. 서버가 실제로 <code>status</code>를 소문자로 바꿔 보내기 시작해도 이
              테스트는 통과합니다. Mock과 실서버 응답을 맞추는 방법은{" "}
              <Link href="/topics/frontend-testing/mock-contract" className={link}>
                13.3
              </Link>
              에서 다룹니다.
            </li>
            <li>
              jsdom에서 실행하는 통합 테스트는 실제 브라우저의 레이아웃, 라우팅, async 서버 컴포넌트를 확인하지 못합니다. 이 부분은{" "}
              <Link href="/topics/frontend-testing/e2e" className={link}>
                13.4
              </Link>
              의 E2E로 확인합니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/frontend-testing/unit" className={link}>
          ← 13.1 단위 테스트와 리팩터링 내성
        </Link>
        <Link href="/topics/frontend-testing/mock-contract" className={link}>
          13.3 Mock 데이터와 실서버 응답의 정합성 →
        </Link>
      </PostFooter>
    </article>
  );
}
