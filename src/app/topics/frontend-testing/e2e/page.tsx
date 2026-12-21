import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { FlakyDemo } from "./_components/flaky-demo";

const link = "underline underline-offset-4";
const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const SERVER_PREP: { problem: string; answer: string; source: string; href: string }[] = [
  {
    problem: "테스트할 데이터",
    answer: "운영과 비슷한 dev 환경에 “2099년에 판매 시작하는 상품”, “품절되지 않는 상품”처럼 변하지 않는 데이터를 이해관계자와 합의해 넣어 두고, 유지는 팀 책임으로 둔다",
    source: "노머스",
    href: "https://tech.knowmerce.com/articles/playwrighte2etestforuser/",
  },
  {
    problem: "로그인",
    answer: "setup 프로젝트에서 한 번 로그인하고 쿠키·스토리지를 파일(storageState)로 저장해 모든 테스트가 재사용한다",
    source: "LY, Playwright Docs",
    href: "https://techblog.lycorp.co.jp/ko/smart-monitoring-system-with-playwright-and-jira",
  },
  {
    problem: "이메일·SMS·CAPTCHA",
    answer: "실제 메일 수신으로 이메일 인증을 처리하고, SMS는 DB에서 인증 코드를 꺼내는 작은 API로, reCAPTCHA는 외부 solver로 넘었다(1분가량 걸림)",
    source: "스티비 (FEConf 2024)",
    href: "https://yozm.wishket.com/magazine/detail/2877/",
  },
  {
    problem: "같은 값으로 두 번 가입",
    answer: "고정 입력값은 다음 실행에서 키 중복으로 실패하므로 Faker로 무작위 값을 쓴다. 테스트끼리 사용자를 나눠 쓴다",
    source: "스티비, 토스인컴",
    href: "https://toss.tech/article/ai-driven-ui-test-automation",
  },
  {
    problem: "외부 결제창",
    answer: "카카오페이·네이버페이 같은 외부 결제창은 자동화하지 않고 여전히 손으로 확인한다",
    source: "미리디, 노머스",
    href: "https://velog.io/@miridih/%EB%AF%B8%EB%A6%AC%EB%94%94-QA-%EC%B1%95%ED%84%B0%EC%9D%98-E2E-%EC%9E%90%EB%8F%99%ED%99%94-%ED%85%8C%EC%8A%A4%ED%8A%B8%EB%A1%9C-%ED%9A%A8%EC%9C%A8%EC%84%B1-%EB%86%92%EC%9D%B4%EA%B8%B0",
  },
];

export default function E2ePage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="프론트엔드 테스트 · 13.4"
        title="E2E 테스트: 핵심 여정만, 기다릴 조건은 분명하게"
        summary="E2E는 실제 브라우저로 실제 서버까지 지나가는 유일한 테스트지만, 느리고 가끔 이유 없이 실패한다. 고정 시간만큼 기다리는 테스트가 왜 flaky해지는지 직접 20번 돌려 보고, 어떤 시나리오를 E2E로 남길지, 테스트 데이터·로그인·외부 인증 같은 서버 쪽 준비를 어떻게 하는지 정리한다."
      />

      <Section label="문제" title="코드는 그대로인데 서버가 느린 날에만 빨간불이 켜진다">
        <SubSection title="상황: 시간을 정해 두고 기다리는 테스트">
          <p>
            주문하기 버튼을 누르면 서버가 주문을 처리한 뒤 &quot;주문 완료&quot;가 나타난다. 처음 E2E를 쓸 때 흔히 이렇게 쓴다.
            로컬에서 서너 번 돌려 보니 응답이 0.3초 안에 와서, 넉넉하게 0.5초를 기다리기로 했다.
          </p>
          <CodeBlock title="checkout.spec.ts" lang="ts">{`
test("주문하면 완료 화면이 보인다", async ({ page }) => {
  await page.goto("/checkout");
  await page.click("#order-button");
  // 응답이 보통 0.3초 안에 오니까 0.5초면 충분하다고 가정한다
  await page.waitForTimeout(500); // [!code highlight]
  expect(await page.locator(".order-done").isVisible()).toBe(true);
});
`}</CodeBlock>
          <p>
            CI 서버는 로컬보다 느리고, 스테이징 서버는 다른 팀의 배포나 배치 작업으로 가끔 1초 넘게 걸린다. 그날 이 테스트는
            실패하고, 다시 돌리면 통과한다. 이렇게 코드가 그대로인데 결과가 바뀌는 테스트를{" "}
            <Term description="코드 변경 없이 실행할 때마다 통과와 실패가 바뀌는 테스트. 대기 시간, 테스트 간 공유 데이터, 외부 서비스, 실행 순서가 주된 원인이다.">
              flaky 테스트
            </Term>
            라고 부른다.
          </p>
        </SubSection>

        <SubSection title="직접 확인하기">
          <p>
            아래 데모는 응답 시간이 들쭉날쭉한 가짜 주문 페이지에 같은 시나리오를 20번 돌린다. 대부분은 0.15~0.45초에 응답하고,
            일곱 번에 한 번쯤 0.55~1.3초가 걸린다. Playwright의 기본 CI 설정처럼 실패하면 한 번 재시도하고, 첫 시도에 실패했다가
            재시도에 통과하면 flaky로 센다. 페이지와 타이머는 진짜로 돌기 때문에 누를 때마다 결과가 다르다.
          </p>
          <FlakyDemo />
          <p>
            고정 대기는 느린 응답이 섞인 횟수만큼 flaky가 나오고, 운이 나쁘면 재시도까지 느려 실패한다. 빠른 날에도 손해다.
            0.15초에 끝난 응답도 0.5초를 꼬박 기다린다.
          </p>
        </SubSection>
      </Section>

      <Section label="해결" title="기다릴 조건을 단언하고, 여정을 고르고, 서버 쪽 준비를 정한다">
        <SubSection title="1. 시간이 아니라 조건을 기다린다">
          <p>
            Playwright의{" "}
            <Term description="조건이 맞을 때까지 자동으로 다시 확인하는 단언. Playwright의 expect(locator).toBeVisible(), toHaveText(), toHaveCount() 등이 기본 5초 동안 재시도한다.">
              web-first 단언
            </Term>
            은 조건이 맞을 때까지 다시 확인한다. 기다림이 단언 안에 들어 있으므로 따로 기다리는 줄이 필요 없다. 요소는 CSS 선택자
            대신 사용자가 알아보는 역할과 이름으로 찾는다(
            <a href="https://playwright.dev/docs/best-practices" className={link}>
              Playwright Best Practices
            </a>
            ).
          </p>
          <CodeBlock title="checkout.spec.ts" lang="ts">{`
test("주문하면 완료 화면이 보인다", async ({ page }) => {
  await page.goto("/checkout");
  await page.click("#order-button"); // [!code --]
  await page.waitForTimeout(500); // [!code --]
  expect(await page.locator(".order-done").isVisible()).toBe(true); // [!code --]
  await page.getByRole("button", { name: "주문하기" }).click(); // [!code ++]
  // 나타날 때까지 다시 확인한다. 기본 5초
  await expect(page.getByRole("heading", { name: "주문 완료" })).toBeVisible(); // [!code ++]
});
`}</CodeBlock>
          <p>
            노머스는 <code>waitForTimeout</code>을 금지하고, 재시도하지 않는 <code>expect(await list.all()).toHaveLength(3)</code>
            대신 재시도하는 <code>expect(list).toHaveCount(3)</code>을 쓰라고 정했다(
            <a href="https://tech.knowmerce.com/articles/playwrighte2etestforuser/" className={link}>
              노머스, 2023
            </a>
            ). <code>await</code>로 값을 먼저 꺼내면 그 순간의 값으로 한 번만 비교하기 때문이다. LY는 백그라운드 폴링 때문에
            네트워크가 조용해지지 않아 <code>networkidle</code> 대기가 오탐을 내자 <code>load</code>로 바꿨다. &quot;네트워크가
            멈출 때까지&quot;도 결국 조건이 아니라 추측이다.
          </p>
        </SubSection>

        <SubSection title="2. 재시도는 실패를 숨기는 장치가 아니라 분류기다">
          <p>
            재시도를 켜면 flaky 테스트가 통과로 바뀌어 보인다. Playwright는 재시도에서 통과한 테스트를 &quot;flaky&quot;로 따로
            분류해 리포트에 남긴다(
            <a href="https://playwright.dev/docs/test-retries" className={link}>
              Playwright Docs
            </a>
            ). 이 숫자를 버리지 않고 모아야 한다. Google은 테스트의 약 16%가 어느 정도 flaky하다고 밝혔고(2016), Atlassian은 한
            저장소에서만 flaky 조사에 연간 약 15만 개발자 시간이 든다고 추정해 flaky 테스트를 자동으로 격리하고 담당자에게 티켓을
            만드는 도구를 만들었다.
          </p>
          <CodeBlock title="playwright.config.ts" lang="ts">{`
export default defineConfig({
  // CI에서만 한 번 재시도한다. 로컬에서는 바로 실패를 본다
  retries: process.env.CI ? 1 : 0,
  use: {
    // 재시도할 때만 trace를 남겨 실패 원인을 화면·네트워크·콘솔로 되짚는다
    trace: "on-first-retry", // [!code highlight]
  },
});
`}</CodeBlock>
        </SubSection>

        <SubSection title="3. 모든 시나리오가 아니라 핵심 여정만 E2E로 둔다">
          <p>
            국내 사례 모두 E2E로 모든 시나리오를 검증하지 않는다. 노머스는 장바구니의 빈 상태와 채워진 상태를 따로 테스트하지
            않고 &quot;담기 → 장바구니 → 전체 삭제 → 빈 상태 확인&quot;을 한 여정으로 묶었다. 시작 상태와 상관없이 통과하고, 조합
            케이스는 단위·컴포넌트 테스트로 내린다. 미리디 QA 챕터는 주 단위 배포에 맞춰 스모크, 핵심 기능, 결제 순으로 자동화해
            스모크는 20분에서 3분, 핵심 기능은 2시간에서 15분, 결제는 6시간에서 3시간으로 줄였다.
          </p>
          <p>
            고르는 질문은 두 가지다. &quot;이 흐름이 깨지면 배포를 멈출 것인가&quot;, &quot;매출과 바로 이어지는가&quot;. 둘 다
            아니면 아래 계층으로 내린다. 다만 Next.js App Router에서는 E2E로만 테스트할 수 있는 것이 있다. 데이터를{" "}
            <code>await</code>하는 Server Component, 라우팅과 pending 상태, 캐시와 스트리밍이다(
            <Link href="/topics/frontend-testing/unit" className={link}>
              13.1
            </Link>
            ). 이것들은 핵심 여정 안에 함께 넣는다.
          </p>
        </SubSection>

        <SubSection title="4. 서버 쪽 준비는 데이터, 로그인, 외부 장벽 세 가지다">
          <p>
            프론트엔드가 주도하는 E2E에서 &quot;서버도 고쳐야 하는데 어떻게 했나요?&quot;에 대한 국내 사례의 답은 대체로 서버를
            크게 고치지 않는 쪽이다.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="py-2 pr-4 font-medium">문제</th>
                  <th className="py-2 pr-4 font-medium">해결</th>
                  <th className="py-2 font-medium">출처</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {SERVER_PREP.map((row) => (
                  <tr key={row.problem}>
                    <td className="py-3 pr-4 align-top font-medium whitespace-nowrap text-foreground">{row.problem}</td>
                    <td className="py-3 pr-4 align-top">{row.answer}</td>
                    <td className="py-3 align-top text-xs whitespace-nowrap">
                      <a href={row.href} className={link}>
                        {row.source}
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            로그인은 Playwright의 setup 프로젝트로 한 번만 한다. 로그인한 브라우저 상태를 파일로 저장하고, 다른 테스트는 그
            파일로 시작한다.
          </p>
          <CodeBlock title="e2e/auth.setup.ts" lang="ts">{`
import { expect, test as setup } from "@playwright/test";

const authFile = "playwright/.auth/user.json";

setup("테스트 계정으로 로그인", async ({ page }) => {
  await page.goto("/login");
  // 테스트 계정은 CI 비밀 값으로 넣는다
  await page.getByLabel("이메일").fill(process.env.E2E_EMAIL!);
  await page.getByLabel("비밀번호").fill(process.env.E2E_PASSWORD!);
  await page.getByRole("button", { name: "로그인" }).click();
  await expect(page.getByRole("button", { name: "내 계정" })).toBeVisible();
  // 쿠키와 localStorage를 저장한다
  await page.context().storageState({ path: authFile }); // [!code highlight]
});
`}</CodeBlock>
          <CodeBlock title="playwright.config.ts" lang="ts">{`
export default defineConfig({
  projects: [
    { name: "setup", testMatch: /.*\\.setup\\.ts/ },
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], storageState: "playwright/.auth/user.json" }, // [!code highlight]
      // setup이 끝난 뒤에 실행한다
      dependencies: ["setup"],
    },
  ],
});
`}</CodeBlock>
          <p>
            스티비 CTO는 FEConf 2024에서 실행마다 Docker로 DB를 새로 띄우는 임시 환경과 기존 스테이징을 쓰는 지속 환경을
            비교하고 지속 환경을 택했다. 그리고 &quot;데이터 조작 엔드포인트 같은 테스트 전용 API를 만들지 말라&quot;고 강조했다.
            제품 코드와 함께 관리되지 않아 금방 깨지고, 결국 팀이 테스트를 버리게 된다는 이유다. 테스트 전용 API가 꼭 필요하면
            백엔드 저장소에 두고 백엔드 테스트로 지키게 한다.
          </p>
        </SubSection>

        <SubSection title="5. PR에서는 네트워크를 고정하고, 배포 뒤에는 실서버를 본다">
          <p>
            Playwright 공식 권장은 &quot;Only test what you control&quot;이다. 통제할 수 없는 서드파티 응답만{" "}
            <code>page.route()</code>로 고정한다. 노머스는 모킹을 &quot;최후의 수단&quot;으로 보며, 모킹이 실제 백엔드와
            어긋나면 &quot;테스트는 통과하는데 운영은 실패&quot;한다고 경고했다. 토스도 기존 E2E의 문제로 API 모킹에 과하게
            기대는 점을 꼽았다.
          </p>
          <CodeBlock title="e2e/checkout.spec.ts" lang="ts">{`
test.beforeEach(async ({ page }) => {
  // 통제할 수 없는 결제 대행사 API만 고정 응답으로 바꾼다
  await page.route("https://api.payment-gateway.example/**", (route) => // [!code highlight]
    route.fulfill({ json: { status: "APPROVED", approvalNo: "TEST-APPROVAL" } }),
  );
});
`}</CodeBlock>
          <p>
            사례들을 합치면 두 층이 된다. PR CI에서는 외부 의존을 고정한 E2E로 프론트엔드 흐름을 빠르고 일정하게 검증하고, 배포
            뒤 스테이징이나 운영에서는 실서버를 상대로 하는 소수의 스모크 테스트로 서버와의 연결을 확인한다(
            <Link href="/topics/frontend-testing/mock-contract" className={link}>
              13.3
            </Link>
            의 Lv3과 같은 자리다). 이 두 층 구성은 여러 사례를 조합한 정리다. PR마다 백엔드까지 띄우는 임시 환경을 운영한다는
            국내 기업의 공개 사례는 이번 조사에서 찾지 못했다.
          </p>
        </SubSection>

        <Callout title="E2E를 운영 감시로 쓰기">
          LY(LINE NEXT)는 Playwright 시나리오를 1분마다 운영 환경에 돌린다. 시나리오마다 장애 등급을 매기고, 실패하면 Jira 티켓과
          스크린샷이 붙은 Slack 알림을 만들고, 다시 통과하면 티켓을 자동으로 닫는다(
          <a href="https://techblog.lycorp.co.jp/ko/smart-monitoring-system-with-playwright-and-jira" className={link}>
            LY 기술 블로그
          </a>
          ). 운영 감시에서는 flaky가 곧 거짓 장애 알림이므로, 재시도를 2회로 제한하고 &quot;재시도가 모두 실패하고 다음 실행도
          실패할 때&quot;만 알리게 했다.
        </Callout>
      </Section>

      <Section label="비교" title="조건을 기다리면 더 안정적이면서 더 빠르다">
        <OutcomeTable
          columns={["고정 대기 (500ms)", "web-first 단언"]}
          rows={[
            {
              action: "같은 시나리오를 20번 돌린다",
              results: [
                "느린 응답이 섞인 만큼 flaky가 나오고, 재시도도 느리면 실패한다. 누를 때마다 개수가 달라진다",
                "응답이 1.3초 걸려도 5초 안이라 모두 첫 시도에 통과한다",
              ],
            },
            {
              action: "응답이 0.15초 만에 온다",
              results: ["0.5초를 꼬박 기다린다", "응답이 그려지고 다음 확인(50ms 간격)에서 바로 끝난다"],
            },
          ]}
        />
        <p>
          E2E는 실제 브라우저와 서버를 지나가는 유일한 테스트라 줄일 수는 있어도 없앨 수는 없다. 대신 배포를 멈출 만큼 중요한
          여정만 남기고, 기다림은 조건으로 쓰고, 재시도 결과로 flaky를 모아 고친다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              web-first 단언은 대기 때문에 생기는 flaky만 없앤다. 테스트끼리 같은 계정이나 데이터를 나눠 쓰거나, 실행 순서에
              기대는 테스트는 여전히 flaky하다. 토스인컴은 AI가 만든 E2E에서 테스트끼리 사용자 번호가 겹치는 문제를 사용자 번호를
              나눠 해결했다.
            </li>
            <li>
              외부 결제창, 본인 인증처럼 다른 회사의 화면을 지나는 여정은 여전히 손으로 확인한다. 국내 사례 어디에서도 이 부분은
              자동화하지 못했다.
            </li>
            <li>
              국내 기업의 flaky 비율이나 CI 비용 수치는 공개된 것을 찾지 못했다. 위의 16%와 15만 시간은 해외 사례다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/frontend-testing/mock-contract" className={link}>
          ← 13.3 목 데이터와 실서버의 정합성
        </Link>
        <Link href="/topics/frontend-testing/visual-regression" className={link}>
          13.5 시각적 회귀 테스트와 ARIA 스냅샷 →
        </Link>
      </PostFooter>
    </article>
  );
}
