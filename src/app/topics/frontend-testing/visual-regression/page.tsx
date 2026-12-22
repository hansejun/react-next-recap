import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { VisualDemo } from "./_components/visual-demo";

const link = "underline underline-offset-4";

export default function VisualRegressionPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="프론트엔드 테스트 · 13.5"
        title="시각적 회귀 테스트와 ARIA 스냅샷: 모양, 구조, 동작을 각각 검사하기"
        summary="단위 테스트 커버리지가 90%를 넘어도 버튼 여백이나 색이 바뀐 것은 알 수 없습니다. 이 글은 화면을 기준 이미지와 비교하는 시각적 회귀 테스트, 접근성 트리를 비교하는 ARIA 스냅샷, 동작을 확인하는 단언을 같은 상품 카드에 적용합니다. 그래서 각 검사가 어떤 변경을 잡는지 비교하고, 렌더링 차이로 생기는 오탐과 기준 이미지 승인 문제를 정리합니다."
      />

      <Section label="문제" title="커버리지가 91%인데도 화면이 바뀐 것을 알지 못한다">
        <SubSection title="상황: 단위 테스트로는 보이지 않는 변경">
          <p>
            우아한형제들 우아한공방의 디자인 시스템은 컴포넌트 115개에 단위 테스트 커버리지가 91%였습니다. 그런데도 &quot;단위
            테스트로는 확인할 수 없는 UI 변경&quot;이 있었습니다(
            <a href="https://techblog.woowahan.com/17081/" className={link}>
              우아한형제들, 2024
            </a>
            ). 공용 CSS 변수 하나를 고치면 그 변수를 쓰는 모든 컴포넌트의 모양이 바뀝니다. 그런데 단위 테스트는 글자와 동작만
            확인하므로 모두 통과합니다.
          </p>
          <p>
            <Term description="화면을 이미지로 찍어 미리 승인해 둔 기준 이미지와 픽셀 단위로 비교하는 테스트. Visual Regression Testing(VRT)이라고도 합니다.">
              시각적 회귀 테스트
            </Term>
            는 화면을 캡처해 기준 이미지와 비교합니다. 모양의 변화는 잘 잡지만, 모양이 같으면 구조나 동작이 깨져도 통과합니다.
            반대로 글꼴 렌더링처럼 사람 눈에는 같아 보이는 차이에도 실패합니다.
          </p>
        </SubSection>

        <SubSection title="직접 확인하기">
          <p>
            아래 데모는 상품 카드에 변경을 하나씩 넣고 세 가지 검사를 실행합니다. 브라우저 안에서는 실제 스크린샷을 찍을 수 없어서,
            같은 설정으로 캔버스에 그린 그림을 기준 이미지와 비교합니다. ARIA 스냅샷과 동작 단언은 실제로 렌더한 카드에 실행합니다.
          </p>
          <VisualDemo />
          <p>
            여백과 색은 픽셀 비교만 잡습니다. <code>button</code>을 모양이 같은 <code>div</code>로 바꾸면 픽셀 비교는 통과하고 ARIA
            스냅샷과 동작 단언이 잡습니다. 클릭 처리가 빠진 것은 동작 단언만 잡습니다. 아무것도 바꾸지 않고 다른 OS에서 캡처한
            것처럼 글자를 0.4px 옮기면, 허용 오차가 없는 픽셀 비교는 실패합니다.
          </p>
        </SubSection>
      </Section>

      <Section label="해결" title="스토리별로 같은 환경에서 캡처하고, 기준 이미지 갱신은 사람이 승인한다">
        <SubSection title="1. 상태별 스토리를 하나씩 따로 캡처한다">
          <p>
            우아한형제들은 비용(Chromatic 유료)과 한글 지원(BackstopJS)을 따져 Playwright를 골랐습니다. 그리고 Storybook
            스토리를 iframe으로 하나씩 열어 캡처했습니다. 페이지 전체보다 컴포넌트의 상태별 스토리(기본, 비활성, 오류, 긴 글자)를 캡처하는
            편이 실패 원인을 좁히기 쉽고, 데이터가 바뀌어도 결과가 흔들리지 않습니다. 아래는 스토리 세 개를 캡처해 기준 이미지와
            비교하는 코드입니다.
          </p>
          <CodeBlock title="e2e/visual.spec.ts" lang="ts">{`
import { expect, test } from "@playwright/test";

const stories = ["button--primary", "button--disabled", "product-card--sold-out"];

for (const id of stories) {
  test(\`\${id} 모양\`, async ({ page }) => {
    // Storybook의 iframe에서 스토리 하나만 연다
    await page.goto(\`/iframe.html?id=\${id}&viewMode=story\`);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("#storybook-root")).toHaveScreenshot(\`\${id}.png\`, {
      // CSS 애니메이션과 트랜지션을 멈춘 상태로 찍는다
      animations: "disabled",
      // 다른 픽셀이 1%를 넘으면 실패한다
      maxDiffPixelRatio: 0.01, // [!code highlight]
    });
  });
}
`}</CodeBlock>
          <p>
            처음 실행하면 기준 이미지를 만들고, 다음부터는 비교합니다. Storybook 9는 Vitest 기반 테스트 위젯에서 시각 테스트도
            실행하고, Vitest 4의 Browser Mode에도 <code>toMatchScreenshot</code>이 추가됐습니다. 도구는 달라도 원리는 같습니다.
          </p>
        </SubSection>

        <SubSection title="2. 오탐을 줄인다">
          <p>시각적 회귀 테스트의 오탐은 원인과 해법이 국내 사례에서 거의 같았습니다. 세 가지입니다.</p>
          <ul className="list-disc pl-5">
            <li>
              <strong>OS와 글꼴 렌더링</strong>: 레몬베이스는 약 0.01%의 픽셀 차이가 나는 문제를 Docker로 실행 환경을 통일해
              해결했습니다(
              <a href="https://news.hada.io/topic?id=19878" className={link}>
                GeekNews, 2025
              </a>
              ). Playwright도 기준 이미지를 OS·브라우저별로 따로 저장하고, 기준 이미지를 만든 환경에서 비교하라고 경고합니다. 공식
              Playwright Docker 이미지의 버전은 설치한 Playwright 버전과 맞춰 고정합니다.
            </li>
            <li>
              <strong>렌더링이 끝나기 전에 캡처됨</strong>: 우아한형제들은 <code>networkidle</code>로는 렌더 완료를 보장할 수
              없어서 <code>MutationObserver</code>로 DOM 변경이 멈춘 뒤에 캡처했습니다. 레몬베이스는 특정 글자가 보일 때까지
              기다렸습니다.
            </li>
            <li>
              <strong>시간·애니메이션·외부 위젯</strong>: <code>setTimeout</code> 배너는 테스트에서 끄고, 시간에 따라 바뀌는 동작은
              단위 테스트로 옮겼습니다. 챗봇 같은 서드파티 iframe은 캡처용 CSS로 숨기거나 <code>mask</code>로 가립니다.
            </li>
          </ul>
          <p>
            허용 오차는 마지막 수단입니다. 데모에서 허용 오차를 켜면 글자 어긋남은 통과하지만, 그 오차 안에 들어가는 작은 변경도
            함께 통과합니다. 실행 환경을 먼저 맞추고, 허용 오차는 그래도 남는 차이만큼만 줍니다.
          </p>
        </SubSection>

        <SubSection title="3. 기준 이미지 갱신은 사람이 승인한다">
          <p>
            시각적 회귀 테스트에서 가장 큰 비용은 도구가 아니라 사람의 리뷰 시간입니다. 실패한 이미지를 누군가 보고 &quot;의도한
            변경&quot;인지 판단해서 기준 이미지를 갱신해야 합니다. 우아한형제들은 기준 이미지 갱신(<code>--update-snapshots</code>)을
            CI의 수동 작업으로 분리했습니다. 그래서 테스트를 통과해야 머지할 수 있지만, 기준 이미지는 사람이 버튼을 눌러야
            바뀝니다.
          </p>
          <p>
            이 흐름을 팀이 받아들이지 못하면 도입에 실패합니다. 한 소규모 팀은 Chromatic을 한 달 시범 운영했습니다. 그런데
            디자이너가 Storybook·Jira 외에 Chromatic까지 확인하는 것을 번거로워했습니다. 스토리 범위를 두고 디자이너와 개발자의
            의견도 갈려서, 결국 운영을 이어 가지 못했습니다(
            <a href="https://velog.io/@min_99/뚜까뚜까-chromatic-도입기" className={link}>
              velog, 2024
            </a>
            ). Chromatic을 쓰는 103개 저장소의 PR 307개를 분석한 2026년 연구도 있습니다. 이 연구에서 시각 검사가 붙은 PR은
            머지율에 차이가 없었지만 해결 시간은 약 3.8배, 토론 댓글은 약 10배 많았습니다. 잡힌 결함의 약 18.5%는 스타일이 아닌
            원인(정의되지 않은 상태, 사라진 콘텐츠)이었습니다(
            <a href="https://arxiv.org/abs/2608.07020" className={link}>
              arXiv 2608.07020
            </a>
            ). 이 결과는 시각적 회귀 테스트가 배포를 막는 최종 검사라기보다, PR 리뷰에서 논의를 시작하게 만드는 장치로 쓰인다는
            뜻입니다.
          </p>
          <p>
            스냅샷 수에 따른 비용도 따져야 합니다. Chromatic 무료 플랜은 월 5,000 스냅샷이어서, 컴포넌트 × 테마 × 화면 크기 조합이
            커지면 금방 넘습니다. 바뀌지 않은 스토리를 다시 캡처하지 않는 TurboSnap으로 줄이거나, 자체 구축(Playwright +
            Docker)을 선택합니다.
          </p>
        </SubSection>

        <SubSection title="4. 구조는 ARIA 스냅샷으로 보완한다">
          <p>
            Playwright의 <code>toMatchAriaSnapshot()</code>(1.49+)은 접근성 트리를 YAML 글자로 비교합니다. 글꼴이나 Docker 문제가
            없고, 글자라서 PR diff로 리뷰하기 쉽습니다. 데모의 &quot;button을 div로 바꿈&quot;처럼 모양은 같고 의미가 사라진 변경을
            잡습니다. 자세한 사용법은{" "}
            <Link href="/topics/a11y/testing" className={link}>
              12.7
            </Link>
            에서 다뤘습니다. 다만 ARIA 스냅샷은 버튼이 &quot;있다&quot;는 것만 확인할 뿐 &quot;동작한다&quot;는 것은 확인하지 못합니다.
            클릭 처리가 빠진 변경은 ARIA 스냅샷도 통과합니다.
          </p>
        </SubSection>
      </Section>

      <Section label="비교" title="모양은 픽셀 비교, 구조는 ARIA 스냅샷, 동작은 단언이 검사한다">
        <OutcomeTable
          actionLabel="변경"
          columns={["픽셀 비교", "ARIA 스냅샷", "동작 단언"]}
          rows={[
            {
              action: "버튼 여백을 4px 늘림",
              results: ["버튼 둘레의 픽셀이 달라져 실패합니다", "역할과 이름이 같아 통과합니다", "눌러지므로 통과합니다"],
            },
            {
              action: "버튼 색을 바꿈",
              results: ["버튼 면 전체가 달라져 실패합니다", "통과합니다", "통과합니다"],
            },
            {
              action: "button을 모양이 같은 div로 바꿈",
              results: ["같은 그림이라 통과합니다", "button 줄이 사라져 실패합니다", "역할로 찾지 못해 실패합니다"],
            },
            {
              action: "클릭 처리가 빠짐",
              results: ["통과합니다", "통과합니다", "눌러도 수량이 그대로라 실패합니다"],
            },
            {
              action: "다른 OS에서 캡처 (글자 0.4px 어긋남)",
              results: [
                "허용 오차가 없으면 글자 가장자리 때문에 실패합니다. 허용 오차를 두면 통과합니다",
                "통과합니다",
                "통과합니다",
              ],
            },
          ]}
        />
        <p>
          모양은 픽셀 비교로, 의미 구조는 ARIA 스냅샷으로, 동작은 인터랙션 단언으로 검사합니다. 픽셀 비교는 비용(스냅샷 수,
          리뷰 시간)이 가장 크므로 디자인 시스템 컴포넌트와 핵심 화면에만 두고, ARIA 스냅샷과 단언은 더 넓게 씁니다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              데모의 픽셀 비교는 캔버스 그림끼리의 비교입니다. 실제 스크린샷은 서브픽셀 렌더링, GPU, 글꼴 힌팅이 더해져 차이가 더 크고
              다양합니다.
            </li>
            <li>
              허용 오차 안의 변경은 픽셀 비교가 잡지 못합니다. 1px 여백 변경 같은 작은 회귀는 허용 오차 안에 들어가 통과할 수 있습니다.
            </li>
            <li>
              토스, 당근, 카카오, 네이버가 시각적 회귀 테스트를 어떻게 운영하는지 다룬 공개 글은 이번 조사에서 찾지 못했습니다. 위의
              국내 근거는 우아한형제들, 레몬베이스, 11번가(2021), 개인 블로그입니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/frontend-testing/e2e" className={link}>
          ← 13.4 E2E 테스트: 핵심 사용자 흐름과 flaky 테스트
        </Link>
        <Link href="/topics/frontend-testing/ai-harness" className={link}>
          13.6 AI 하네스: 에이전트의 결과물을 테스트와 CI로 검사하기 →
        </Link>
      </PostFooter>
    </article>
  );
}
