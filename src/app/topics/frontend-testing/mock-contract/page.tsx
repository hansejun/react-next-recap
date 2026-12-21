import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { ContractDemo } from "./_components/contract-demo";

const link = "underline underline-offset-4";

export default function MockContractPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="프론트엔드 테스트 · 13.3"
        title="목 데이터와 실서버의 정합성: 사람의 성실함 대신 컴파일러와 CI로"
        summary="MSW 목은 우리가 정한 응답이라, 서버가 필드 이름을 바꿔도 테스트는 계속 통과한다. 목을 응답 타입에 묶고, OpenAPI 명세에서 타입과 목을 만들고, 실서버 응답을 명세와 대조하는 단계를 하나씩 올리며 이 어긋남을 어디서 잡게 되는지 확인한다."
      />

      <Section label="문제" title="테스트는 모두 통과했는데 사용자는 흰 화면을 본다">
        <SubSection title="상황: 시나리오마다 쌓인 JSON 목">
          <p>
            우아한형제들 주문웹프론트개발팀은 주문서 화면을 비회원, 멤버십, 만나서 결제, 주류 포함 같은 시나리오별 JSON 목으로
            개발하고 테스트했다. 목이 10개를 넘자 API가 바뀔 때마다 모든 파일을 손으로 고쳐야 했고, 하나라도 빠뜨리면{" "}
            <strong>렌더링 오류(흰 화면)가 늦게 발견</strong>됐다(
            <a href="https://techblog.woowahan.com/22127/" className={link}>
              우아한형제들, 2025
            </a>
            ).
          </p>
          <CodeBlock title="mocks/ordersheet.json" lang="json">{`
{
  "orderNumber": "TEST-0001",
  "totalPrice": 52000
}
`}</CodeBlock>
          <p>
            백엔드가 <code>orderNumber</code>를 <code>orderNo</code>로 바꿨다고 하자. 화면 코드는 여전히{" "}
            <code>order.orderNumber</code>를 읽고, 목도 여전히 <code>orderNumber</code>를 준다. 둘이 서로 맞으니 테스트는
            통과한다. 서로 맞지 않는 것은 서버와 화면인데, 테스트는 서버를 보지 않는다.
          </p>
        </SubSection>

        <SubSection title="직접 확인하기">
          <p>
            아래 데모는 같은 주문 화면을 네 가지 목 관리 방식으로 개발했다고 두고, 서버 쪽 변경이 일어났을 때 단계마다 실제로
            검사한다. 각 단계는 타입 검사(CI의 <code>tsc</code>), 목으로 돌리는 CI 테스트, 배포 전 스테이징 서버에 보내는 스모크
            검사, 그리고 사용자가 보는 화면이다. 타입 검사는 TypeScript 대신 같은 비교를 zod 스키마로 흉내 냈다.
          </p>
          <ContractDemo />
          <p>
            &quot;명세와 서버가 함께 바뀜&quot;에서 Lv0과 Lv1은 모든 검사를 통과하고 사용자가 &quot;주문번호 undefined&quot;를
            본다. Lv1이 Lv0과 같은 결과인 것은 프론트가 손으로 쓴 타입이 아직 옛 이름이기 때문이다. 누군가 그 타입을 고치는
            순간 Lv1의 목은 모두 컴파일 에러가 된다. Lv1은 변경을 알려 주지는 않지만, 알게 된 뒤 고칠 곳을 컴파일러가 찾아 준다.
          </p>
        </SubSection>
      </Section>

      <Section label="해결" title="명세를 단일 출처로 두고, 어긋남을 기계가 찾게 한다">
        <p>
          정합성을 사람의 기억에 맡기면 목이 많아질수록 빠뜨린다. 단계를 올릴 때마다 어긋남을 찾는 일이 사람에게서 컴파일러로,
          다시 CI로 옮겨 간다.
        </p>

        <SubSection title="Lv1. 목을 응답 타입에 묶는다">
          <p>
            우아한형제들의 해결책은 세 가지였다. JSON을 <code>.ts</code>로 바꿔 앱이 쓰는 응답 타입에 묶었고, 공통 응답은 base
            파일 하나에 두고 시나리오 파일은 차이만 덮어쓰게 했다. 그러자 필드 이름이 바뀌면 base 파일 하나만 고치면 되고, 놓친
            곳은 타입 에러로 드러났다.
          </p>
          <CodeBlock title="mocks/ordersheet/base.ts" lang="ts">{`
// 모든 시나리오가 공유하는 기본 응답. 응답 타입을 만족해야 컴파일된다
export const baseOrdersheet = {
  orderNumber: "TEST-0001",
  totalPrice: 52_000,
  // ... 나머지 필드 생략
} satisfies FetchOrdersheetResponse; // [!code highlight]
`}</CodeBlock>
          <CodeBlock title="mocks/ordersheet/membership.ts" lang="ts">{`
import { produce } from "immer";
import { baseOrdersheet } from "./base";

// 시나리오는 기본 응답에서 달라지는 부분만 덮어쓴다
export const membershipOrdersheet = produce(baseOrdersheet, (draft) => {
  draft.totalPrice = 47_000;
});
`}</CodeBlock>
          <p>
            원문은 <code>as ServerResponse&lt;FetchOrdersheetResponse&gt;</code>로 묶었고, 한계도 스스로 적었다. <code>as</code>
            는 enum·union 값까지 검사하지 않는다. 덧붙이면 <code>as</code>는 필드가 빠진 객체도 통과시킨다. 위처럼{" "}
            <code>satisfies</code>를 쓰면 빠진 필드와 잘못된 값 모두 컴파일 에러가 된다. 그래도 남는 문제는{" "}
            <code>FetchOrdersheetResponse</code> 자체가 서버와 다를 수 있다는 점이다. 이 타입도 사람이 손으로 쓴다.
          </p>
        </SubSection>

        <SubSection title="Lv2. OpenAPI 명세에서 타입과 목을 만든다">
          <p>
            타입을 손으로 쓰지 않고 백엔드의 OpenAPI(Swagger) 명세에서 만든다. 명세가 바뀌면 다시 생성하고, 컴포넌트와 목이 새
            타입과 맞지 않는 곳이 모두 컴파일 에러로 드러난다. 데모의 Lv2가 &quot;명세와 서버가 함께 바뀜&quot;을 타입 검사에서
            잡은 이유다. Orval은 명세에서 API 함수, React Query 훅, MSW 핸들러까지 만든다.
          </p>
          <CodeBlock title="orval.config.ts" lang="ts">{`
import { defineConfig } from "orval";

export default defineConfig({
  orders: {
    input: "./openapi.yaml",
    output: {
      target: "./src/api/generated.ts",
      client: "react-query",
      // 명세의 스키마로 faker 값을 채운 MSW 핸들러를 함께 만든다
      mock: true, // [!code highlight]
    },
  },
});
`}</CodeBlock>
          <p>
            생성된 목은 <Term description="테스트 데이터를 무작위로 만드는 라이브러리. 이름, 숫자, 날짜 같은 값을 실행할 때마다 다르게 채운다.">faker</Term>가 채운
            무작위 값이라, 특정 값을 확인하는 테스트에서는 반드시 덮어써야 한다. 선택 필드에는 <code>undefined</code>가 섞이기도
            한다. 값은 직접 정하고 경로와 타입만 명세에 맞추고 싶다면 openapi-msw가 맞다. 명세에 없는 경로나 틀린 응답 모양을
            컴파일 에러로 만든다.
          </p>
          <CodeBlock title="mocks/handlers.ts" lang="ts">{`
import { createOpenApiHttp } from "openapi-msw";
// openapi-typescript가 명세에서 만든 경로별 타입
import type { paths } from "../api/schema";

const http = createOpenApiHttp<paths>();

export const handlers = [
  // 명세에 없는 경로, 명세와 다른 응답 모양은 컴파일되지 않는다
  http.get("/orders/{orderId}", ({ response }) =>
    response(200).json({ orderNo: "TEST-0001", totalPrice: 52_000 }), // [!code highlight]
  ),
];
`}</CodeBlock>
          <p>
            토스는 서비스별 Swagger 명세를 한곳에 모은 SwaggerCenter를 사내 MCP 서버로 AI에게 열어, AI가 명세를 조회해 연동
            코드를 만들게 했다(
            <a href="https://toss.tech/article/internal-mcp-server" className={link}>
              토스, 2025
            </a>
            ). 명세가 단일 출처이면 사람이 쓴 코드, AI가 쓴 코드, 목이 모두 같은 곳에서 나온다. AI 하네스를 설계할 때 다시
            중요해지는 지점이다(
            <Link href="/topics/frontend-testing/ai-harness" className={link}>
              13.6
            </Link>
            ).
          </p>
        </SubSection>

        <SubSection title="Lv3. 실서버 응답을 명세와 대조한다">
          <p>
            Lv2까지는 목과 명세를 맞출 뿐, 명세와 실서버가 같다는 보장은 없다. 데모의 &quot;서버만 바뀜&quot;처럼 백엔드가 명세를
            갱신하지 않고 배포하면 Lv2도 통과한다. 이 틈은 실서버에 직접 요청을 보내 응답을 명세의 스키마로 검사해서 메운다.
            배포 전 스테이징에서 도는 짧은 Playwright 스모크 테스트면 충분하다.
          </p>
          <CodeBlock title="e2e/contract.smoke.spec.ts" lang="ts">{`
import { expect, test } from "@playwright/test";
// 명세에서 만든 zod 스키마 (orval의 zod 출력 등)
import { OrderResponseSchema } from "../src/api/schemas";

test("주문 API 응답이 명세와 맞다", async ({ request }) => {
  // baseURL은 스테이징 서버
  const response = await request.get("/api/orders/B1-0042");
  expect(response.ok()).toBeTruthy();
  const result = OrderResponseSchema.safeParse(await response.json()); // [!code highlight]
  expect(result.success, JSON.stringify(result.error?.issues)).toBe(true);
});
`}</CodeBlock>
          <p>
            명세 자체의 변경은 PR 단계에서 잡을 수 있다. 백엔드 저장소의 CI에서 이전 명세와 새 명세를 비교해, 필드 삭제나 이름
            변경 같은{" "}
            <Term description="기존 클라이언트를 깨뜨리는 API 변경. 필드 삭제·이름 변경·타입 변경, 필수 요청 값 추가 등이 해당한다. 필드 추가는 보통 깨뜨리지 않는다.">
              breaking change
            </Term>
            가 있으면 실패시키는 것이다(예: <code>oasdiff breaking</code>). 이렇게 하면 &quot;서버만 바뀜&quot;이 일어나기 전에
            &quot;명세와 서버가 함께 바뀜&quot;으로 바뀌고, 그다음은 Lv2가 컴파일 단계에서 잡는다.
          </p>
        </SubSection>

        <SubSection title="Lv4. 계약 테스트는 조직의 합의가 필요하다">
          <p>
            한 단계 더 가면{" "}
            <Term description="소비자(프론트엔드)가 기대하는 요청과 응답을 계약 파일로 남기고, 공급자(백엔드)가 그 계약을 만족하는지 배포 전에 검증하는 테스트. Pact가 대표적이다.">
              계약 테스트
            </Term>
            다. PactFlow는 MSW 목을 그대로 계약으로 바꿔 백엔드의 OpenAPI와 비교하고, 맞지 않으면 배포를 막는다(
            <code>can-i-deploy</code>). 가장 강하지만 백엔드 팀이 계약 검증을 배포 절차에 넣어야 하므로 도구보다 조직의 합의가
            먼저다. 이번 조사에서는 계약 테스트나 Lv3을 운영한다는 국내 기업의 공개 사례를 찾지 못했다. 공개된 국내 사례는 대부분
            Lv1과 Lv2 사이에 있다.
          </p>
        </SubSection>
      </Section>

      <Section label="비교" title="한 단계 올릴 때마다 사용자보다 먼저 알게 된다">
        <OutcomeTable
          actionLabel="서버 쪽 변경"
          columns={["Lv0 JSON 목", "Lv1 타입에 묶은 목", "Lv2 명세에서 생성", "Lv3 실서버 응답 검증"]}
          rows={[
            {
              action: "명세와 서버가 함께 orderNumber를 orderNo로 바꾼다",
              results: [
                "모든 검사를 통과하고 사용자가 “주문번호 undefined”를 본다",
                "프론트 타입을 고치기 전까지 Lv0과 같다. 고치면 목이 모두 컴파일 에러가 된다",
                "다시 생성한 타입에 orderNumber가 없어 타입 검사에서 멈춘다",
                "Lv2와 같이 타입 검사에서 멈춘다",
              ],
            },
            {
              action: "서버만 바뀌고 명세는 그대로다",
              results: [
                "사용자가 발견한다",
                "사용자가 발견한다",
                "명세와 목이 서로 맞아 통과하고, 사용자가 발견한다",
                "스테이징 스모크가 실제 응답에 orderNumber가 없다고 알려 준다",
              ],
            },
          ]}
        />
        <p>
          &quot;MSW 정합성을 어떻게 관리하나&quot;에 대한 현실적인 답은 이렇다. OpenAPI를 단일 출처로 정하고, 타입과 핸들러를
          생성해 명세 변경이 컴파일 에러로 드러나게 한다. 테스트가 확인할 값은 직접 정해 덮어쓴다. 남는 &quot;명세와 실서버의
          차이&quot;는 백엔드 CI의 명세 비교와 스테이징 스모크로 메운다. 백엔드가 정확한 명세를 내지 못하는 상황이라면 Lv1부터
          시작한다. 응답 타입에 묶기만 해도 고칠 곳을 찾는 일은 컴파일러가 맡는다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              어느 단계도 값의 의미가 바뀐 것은 잡지 못한다. <code>totalPrice</code>가 배송비 포함에서 미포함으로 바뀌어도 이름과
              타입은 같다. 이런 변경은 API 변경 공지와 사람의 리뷰가 맡는다.
            </li>
            <li>
              Lv2는 백엔드가 정확한 명세를 낸다는 전제 위에 선다. 명세가 실제 구현에서 자동으로 만들어지지 않고 사람이 따로 쓰면,
              명세 자체가 또 하나의 목이 된다.
            </li>
            <li>
              Lv3 스모크는 스테이징에 테스트할 데이터(주문 B1-0042)가 있어야 돈다. 이 데이터를 어떻게 준비하고 지키는지는{" "}
              <Link href="/topics/frontend-testing/e2e" className={link}>
                13.4
              </Link>
              에서 다룬다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/frontend-testing/integration-msw" className={link}>
          ← 13.2 통합 테스트와 MSW
        </Link>
        <Link href="/topics/frontend-testing/e2e" className={link}>
          13.4 E2E 테스트: 핵심 여정과 플래키 →
        </Link>
      </PostFooter>
    </article>
  );
}
