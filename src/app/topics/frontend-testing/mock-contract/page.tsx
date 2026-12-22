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
        title="Mock 데이터와 실서버 응답의 정합성: API 변경을 타입 검사와 CI에서 잡기"
        summary="MSW로 만든 Mock 응답은 개발자가 직접 정한 값입니다. 그래서 서버가 필드 이름을 바꿔도 테스트는 계속 통과합니다. 이런 API 변경은 세 가지 방법으로 배포 전에 잡을 수 있습니다. Mock에 응답 타입을 지정하고, OpenAPI 명세에서 타입과 Mock을 생성하고, 실서버 응답을 명세와 대조하는 방법입니다. 각 방법이 변경을 어느 단계에서 잡는지 데모로 확인합니다."
      />

      <Section label="문제" title="테스트는 모두 통과했는데 화면에 주문번호 대신 undefined가 찍힌다">
        <SubSection title="상황: 시나리오마다 쌓인 JSON Mock 파일">
          <p>
            우아한형제들 주문웹프론트개발팀은 주문서 화면을 JSON Mock 파일로 개발하고 테스트했습니다. 비회원, 멤버십, 만나서 결제,
            주류 포함처럼 시나리오마다 Mock 파일을 하나씩 두었습니다. Mock 파일이 10개를 넘자 문제가 생겼습니다. API가 바뀔 때마다 모든
            파일을 손으로 고쳐야 했고, 하나라도 빠뜨리면 <strong>렌더링 오류를 늦게 발견</strong>했습니다(
            <a href="https://techblog.woowahan.com/22127/" className={link}>
              우아한형제들, 2025
            </a>
            ). Mock 파일은 아래처럼 서버 응답을 그대로 적은 JSON입니다.
          </p>
          <CodeBlock title="mocks/ordersheet.json" lang="json">{`
{
  "orderNumber": "TEST-0001",
  "totalPrice": 52000
}
`}</CodeBlock>
          <p>
            백엔드가 <code>orderNumber</code>를 <code>orderNo</code>로 바꿨다고 해 봅시다. 화면 코드는 여전히{" "}
            <code>order.orderNumber</code>를 읽고, Mock도 여전히 <code>orderNumber</code>를 줍니다. 화면과 Mock이 서로 맞으니
            테스트는 통과합니다. 실제로 어긋난 것은 서버와 화면인데, 테스트는 서버를 보지 않습니다.
          </p>
        </SubSection>

        <SubSection title="직접 확인하기">
          <p>
            아래 데모는 같은 주문 화면을 네 가지 방식(Lv0~Lv3)으로 Mock을 관리하며 개발했다고 가정합니다. 서버 쪽 변경을 고르면
            방식마다 네 단계를 실제로 검사합니다. 단계는 순서대로 타입 검사(CI의 <code>tsc</code>), Mock으로 돌리는 CI 테스트,
            배포 전 스테이징 서버에 요청을 보내는 스모크 검사, 사용자가 보는 화면입니다. 타입 검사는 TypeScript 대신 zod
            스키마로 같은 비교를 흉내 냈습니다.
          </p>
          <ContractDemo />
          <p>
            &quot;명세와 서버가 함께 바뀜&quot;을 고르면 Lv0과 Lv1은 모든 검사를 통과합니다. 그리고 사용자가 &quot;주문번호
            undefined&quot;를 봅니다. Lv1이 Lv0과 결과가 같은 이유는 프론트엔드 개발자가 손으로 쓴 타입이 아직 옛 이름이기
            때문입니다. 누군가 그 타입을 고치면 그 순간 Lv1의 Mock은 모두 컴파일 에러가 됩니다. 즉 Lv1은 변경을 알려 주지는
            않지만, 변경을 알게 된 뒤 고칠 곳은 컴파일러가 찾아 줍니다.
          </p>
        </SubSection>
      </Section>

      <Section label="해결" title="API 변경을 타입 검사와 CI에서 잡는다">
        <p>
          Mock 파일과 서버 응답이 맞는지 사람이 직접 확인하면, Mock 파일이 많아질수록 빠뜨리는 곳이 생깁니다. 아래 네
          단계는 이 확인을 TypeScript 컴파일러와 CI에 맡깁니다. 단계가 올라갈수록 필드 이름 변경 같은 API 변경을 더 이른
          단계에서 찾습니다.
        </p>

        <SubSection title="Lv1. Mock에 응답 타입을 지정한다">
          <p>
            우아한형제들은 Mock 파일을 세 가지로 바꿨습니다. 첫째, JSON 파일을 <code>.ts</code> 파일로 바꿨습니다. 둘째, Mock에 앱이
            쓰는 응답 타입을 지정했습니다. 셋째, 공통 응답은 base 파일 하나에 두고, 시나리오 파일은 달라지는 부분만 덮어쓰게
            했습니다. 그러자 필드 이름이 바뀌어도 base 파일 하나만 고치면 됐고, 고치지 못한 곳은 타입 에러로 드러났습니다.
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
            원문은 <code>as ServerResponse&lt;FetchOrdersheetResponse&gt;</code>로 Mock에 타입을 지정했고, 그 한계도 직접
            밝혔습니다. <code>as</code>는 enum·union 값까지 검사하지 않습니다. 원문에는 없지만, <code>as</code>는 필드가 빠진
            객체도 통과시킵니다. 위 코드처럼 <code>satisfies</code>를 쓰면 빠진 필드와 잘못된 값이 모두 컴파일 에러가 됩니다.
            그래도 문제가 하나 남습니다. <code>FetchOrdersheetResponse</code> 타입도 사람이 손으로 쓰므로, 이 타입 자체가
            서버와 다를 수 있습니다.
          </p>
        </SubSection>

        <SubSection title="Lv2. OpenAPI 명세에서 타입과 Mock을 만든다">
          <p>
            Lv2에서는 타입을 손으로 쓰지 않고 백엔드의 OpenAPI(Swagger) 명세에서 생성합니다. OpenAPI 명세는 API의 경로와
            요청·응답 모양을 정해진 형식으로 적은 문서입니다. 명세가 바뀌면 타입을 다시 생성합니다. 그러면 컴포넌트와 Mock이 새
            타입과 맞지 않는 곳이 모두 컴파일 에러로 드러납니다. 데모의 Lv2가 &quot;명세와 서버가 함께 바뀜&quot;을 타입
            검사에서 잡은 이유입니다. 생성 도구 Orval은 명세에서 API 함수와 React Query 훅을 만들고, 설정에서{" "}
            <code>mock: true</code>를 켜면 MSW 핸들러까지 만듭니다.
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
            생성된 Mock의 값은{" "}
            <Term description="테스트 데이터를 무작위로 만드는 라이브러리. 이름, 숫자, 날짜 같은 값을 실행할 때마다 다르게 채웁니다.">
              faker
            </Term>
            가 채운 무작위 값입니다. 그래서 특정 값을 확인하는 테스트에서는 그 값을 직접 덮어써야 합니다. 선택 필드에는{" "}
            <code>undefined</code>가 섞이기도 합니다. 값은 직접 정하고 경로와 타입만 명세에 맞추고 싶다면 openapi-msw를
            쓰세요. openapi-msw는 명세에 없는 경로나 틀린 응답 모양을 컴파일 에러로 만듭니다.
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
            토스는 서비스별 Swagger 명세를 SwaggerCenter 한곳에 모았습니다. 그리고 사내 MCP 서버로 이 명세를 AI에게 열어,
            AI가 명세를 조회해 연동 코드를 만들게 했습니다(
            <a href="https://toss.tech/article/internal-mcp-server" className={link}>
              토스, 2025
            </a>
            ). 명세를 Single Source of Truth로 두면 사람이 쓴 코드, AI가 쓴 코드, Mock이 모두 같은 명세에서 나옵니다. 이 점은 AI 하네스를
            설계할 때 다시 중요해집니다(
            <Link href="/topics/frontend-testing/ai-harness" className={link}>
              13.6
            </Link>
            ).
          </p>
        </SubSection>

        <SubSection title="Lv3. 실서버 응답을 명세와 대조한다">
          <p>
            Lv2는 Mock을 명세에 맞출 뿐, 명세와 실서버가 같다는 보장은 하지 못합니다. 데모의 &quot;서버만 바뀜&quot;처럼
            백엔드가 명세를 고치지 않고 배포하면 Lv2도 통과합니다. 이 경우는 실서버에 직접 요청을 보내고, 응답을
            명세의 스키마로 검사해야 잡힙니다. 배포 전 스테이징에서 도는 짧은 Playwright 스모크 테스트면 충분합니다.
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
            명세 자체가 바뀌는 것은 PR 단계에서 잡을 수 있습니다. 백엔드 저장소의 CI에서 이전 명세와 새 명세를
            비교합니다. 필드 삭제나 이름 변경 같은{" "}
            <Term description="기존 클라이언트를 깨뜨리는 API 변경. 필드 삭제·이름 변경·타입 변경, 필수 요청 값 추가 등이 해당합니다. 필드 추가는 보통 깨뜨리지 않습니다.">
              breaking change
            </Term>
            가 있으면 CI를 실패시킵니다(예: <code>oasdiff breaking</code>). 그러면 서버만 바뀌기 전에 명세 변경이 먼저
            드러나, 상황이 &quot;명세와 서버가 함께 바뀜&quot;으로 바뀝니다. 그다음은 Lv2가 컴파일 단계에서 잡습니다.
          </p>
        </SubSection>

        <SubSection title="Lv4. Contract Testing은 백엔드 팀이 함께 운영해야 한다">
          <p>
            한 단계 더 가면{" "}
            <Term description="소비자(프론트엔드)가 기대하는 요청과 응답을 계약 파일로 남기고, 공급자(백엔드)가 그 계약을 만족하는지 배포 전에 검증하는 테스트. Pact가 대표적입니다.">
              Contract Testing
            </Term>
            입니다. Contract Testing은 프론트엔드가 기대하는 요청과 응답을 계약 파일로 남기고, 백엔드가 배포 전에 그 계약을
            지키는지 검증하는 테스트입니다. Consumer-Driven Contract Testing(CDC)이라고도 부릅니다. PactFlow는 MSW
            Mock을 그대로 계약 파일로 바꿔 백엔드의 OpenAPI 명세와 비교합니다. 둘이 맞지 않으면 배포를 막습니다(
            <code>can-i-deploy</code>). 네 단계 중 가장 강력하지만, 백엔드 팀이 계약 검증을 배포 절차에 넣어야 합니다.
            프론트엔드 팀이 도구를 설치하는 것만으로는 시작할 수 없습니다. 이번 조사에서는 Contract Testing이나 Lv3을
            운영하는 국내 기업의 공개 사례를 찾지 못했습니다. 공개된 국내 사례는 대부분 Lv1과 Lv2 사이에 있습니다.
          </p>
        </SubSection>
      </Section>

      <Section label="비교" title="단계를 올릴수록 API 변경을 배포 전에 잡는다">
        <p>
          같은 두 가지 서버 변경을 네 방식에 적용한 결과입니다. 단계가 올라갈수록 사용자가 보기 전에, 더 앞 단계에서
          멈춥니다.
        </p>
        <OutcomeTable
          actionLabel="서버 쪽 변경"
          columns={["Lv0 JSON Mock", "Lv1 타입을 지정한 Mock", "Lv2 명세에서 생성", "Lv3 실서버 응답 검증"]}
          rows={[
            {
              action: "명세와 서버가 함께 orderNumber를 orderNo로 바꾼다",
              results: [
                "모든 검사를 통과하고, 사용자가 “주문번호 undefined”를 봅니다",
                "프론트 타입을 고치기 전까지는 Lv0과 같습니다. 고치면 Mock이 모두 컴파일 에러가 됩니다",
                "다시 생성한 타입에 orderNumber가 없어 타입 검사에서 멈춥니다",
                "Lv2처럼 타입 검사에서 멈춥니다",
              ],
            },
            {
              action: "서버만 바뀌고 명세는 그대로다",
              results: [
                "사용자가 발견합니다",
                "사용자가 발견합니다",
                "명세와 Mock이 서로 맞아 통과하고, 사용자가 발견합니다",
                "스테이징 스모크가 실제 응답에 orderNumber가 없다고 알려 줍니다",
              ],
            },
          ]}
        />
        <p>
          &quot;MSW Mock과 실서버 응답이 맞는지를 어떻게 관리하나&quot;라는 질문의 현실적인 답은 네 가지입니다. 첫째, OpenAPI 명세를
          Single Source of Truth로 정합니다. 둘째, 명세에서 타입과 핸들러를 생성해 명세 변경이 컴파일 에러로 드러나게 합니다. 셋째,
          테스트가 확인할 값은 직접 정해 덮어씁니다. 넷째, 그래도 남는 명세와 실서버의 차이는 백엔드 CI의 명세 비교와
          스테이징 스모크 테스트로 잡습니다. 백엔드가 정확한 명세를 내지 못하는 상황이라면 Lv1부터 시작하세요. 응답 타입을 지정하기만
          해도 고칠 곳은 컴파일러가 찾아 줍니다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              어느 단계도 값의 의미가 바뀐 것은 잡지 못합니다. 예를 들어 <code>totalPrice</code>가 배송비 포함에서 미포함으로
              바뀌어도 이름과 타입은 같습니다. 이런 변경은 API 변경 공지와 사람의 리뷰로 잡아야 합니다.
            </li>
            <li>
              Lv2는 백엔드가 정확한 명세를 낸다는 전제가 있어야 합니다. 명세를 구현에서 자동으로 만들지 않고 사람이 따로 쓰면,
              명세도 또 하나의 Mock이 됩니다.
            </li>
            <li>
              Lv3 스모크는 스테이징에 테스트할 데이터(주문 B1-0042)가 있어야 돌아갑니다. 이 데이터를 준비하고 지키는 방법은{" "}
              <Link href="/topics/frontend-testing/e2e" className={link}>
                13.4
              </Link>
              에서 다룹니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/frontend-testing/integration-msw" className={link}>
          ← 13.2 통합 테스트와 MSW
        </Link>
        <Link href="/topics/frontend-testing/e2e" className={link}>
          13.4 E2E 테스트: 핵심 사용자 흐름과 flaky 테스트 →
        </Link>
      </PostFooter>
    </article>
  );
}
