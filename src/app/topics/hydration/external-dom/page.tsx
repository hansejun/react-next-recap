import Link from "next/link";
import { Callout, CodeBlock, MeasureNote, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { DemoFrame } from "../_components/demo-frame";
import { ExternalDomTimeline } from "./_components/external-dom-timeline";
import { METRIC } from "./_components/metrics";

export default function ExternalDomPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="Hydration · 09.4"
        title="하이드레이션 전에 DOM을 바꾸는 외부 코드"
        summary={`코드에 문제가 없어도 React보다 먼저 외부 코드가 서버 HTML을 바꾸면 하이드레이션이 실패합니다. 서드파티 요소가 React가 그린 영역 안에 있으면 오류가 나고 그 요소도 함께 사라집니다. React가 그리지 않는 빈 자리에 하이드레이션 후에 붙이면 오류도 없고 요소도 남습니다.`}
      />

      <Section label="문제" title="코드는 그대로인데 일부 사용자에게만 오류가 난다">
        <p>
          앞선 글의 불일치는 코드가 서버와 브라우저에서 다른 값을 만든 경우였습니다. 이번에는 코드가 두 환경에서
          똑같은데도 불일치가 납니다. 서버가 보낸 HTML이 브라우저에 도착한 뒤 React가 하이드레이션하기 전에{" "}
          <strong>외부 코드가 그 HTML을 바꾸기 때문입니다.</strong> 실제 서비스에서는 아래 네 경우가 흔합니다.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>번역 확장·브라우저 자동 번역.</strong> 텍스트 노드를 <code>{"<font>"}</code>로 감싼 복사본으로 바꿉니다.
            React가 기억하는 텍스트 노드는 DOM에서 빠집니다.
          </li>
          <li>
            <strong>그 밖의 확장.</strong> Grammarly는 body에 속성을 달고, 비밀번호 관리자·광고 차단기는 요소를 삽입하거나
            제거합니다.
          </li>
          <li>
            <strong>서드파티 스크립트.</strong> 채팅 위젯, A/B 테스트 도구가 React가 그린 영역 안에 요소를 넣거나 텍스트를
            바꿉니다.
          </li>
          <li>
            <strong>CDN·프록시와 OS.</strong> HTML을 줄이거나 이메일·전화번호를 난독화하는 CDN 기능, iOS Safari의 전화번호
            자동 링크가 서버 HTML과 다른 DOM을 만듭니다.
          </li>
        </ul>
        <ExternalDomTimeline />
        <p>
          먼저 하이드레이션 전에 바뀌는 경우를 흉내 낸 데모입니다. 첫 번째 페이지는 서드파티 스크립트가 HTML을 파싱하는
          도중 프로필 영역 안에 위젯 요소를 붙입니다. 두 번째 페이지는 번역 확장이 두 영역의 텍스트를 번역하고{" "}
          <code>{"<font>"}</code>로 감쌉니다. 번역된 글자는 서버가 보낸 글자와 다릅니다. 아래 코드는 첫 번째 페이지에서
          위젯을 붙이는 부분입니다.
        </p>
        <CodeBlock title="demo/hydration/external-dom/inject/page.tsx" highlightLines={[3]}>{`
<ProfileCard />
{/* HTML을 파싱하는 도중 실행되어 profile 영역에 요소를 붙인다 */}
<InlineScript fn={mountBanner} arg='[data-probe="profile"]' />
<ArticleBlurb />
`}</CodeBlock>
        <DemoFrame
          task="다시 불러오기를 누르고 두 페이지의 오류 건수와 외부 요소가 남아 있는지를 비교해 보세요."
          items={[
            { path: "external-dom/inject", label: "서드파티가 영역 안에 삽입" },
            { path: "external-dom/translate", label: "번역 확장이 텍스트를 감쌈" },
          ]}
          extra={[{ stat: "widget", name: METRIC.widgetSurvived.name, description: METRIC.widgetSurvived.description }]}
          height={230}
        />
        <p>
          React는 예상한 구조와 DOM이 다르면 서버 HTML을 버리고 클라이언트에서 다시 그립니다. 버려지는 범위가 불일치 난
          곳에만 한정되지 않는 것은 09.1의 데모와 같습니다. 외부 코드가 넣은 요소는 React가 그린 것이 아니므로 그
          과정에서 함께 사라집니다. 사용자에게는 채팅 위젯이 잠깐 보이다가 없어지는 현상으로 나타납니다.
        </p>
        <p>
          번역에서 불일치를 만든 것은 <code>{"<font>"}</code>로 감싸는 동작이 아니라 <strong>바뀐 글자</strong>입니다.
          처음 만든 데모는 글자는 그대로 두고 <code>{"<font>"}</code>로 감싸기만 했는데, 오류가 0건이었습니다. 자식이
          문자열 하나뿐인 요소는 React가 텍스트 내용만 비교하기 때문으로 보입니다. 실제 번역기는 글자를 바꾸므로, 데모도
          글자를 바꾸게 고친 뒤에야 오류가 재현됐습니다.
        </p>
        <p>
          React 19는 외부 코드가 만든 모든 변화에서 실패하지는 않습니다. 하이드레이션 전에 html·body에 속성만 달거나 body
          끝에 요소를 붙인 경우는 오류 없이 넘어갑니다. 그러나 확장이 body 맨 앞처럼 React가 그린 요소들 사이에 요소를
          끼우면 구조가 달라져 불일치가 납니다. 아래 데모는 두 경우를 나란히 보여 줍니다.
        </p>
        <DemoFrame
          task="다시 불러오기를 누르고 두 페이지의 오류 건수를 비교해 보세요. 외부 코드가 요소를 붙이는 위치가 다릅니다."
          items={[
            { path: "external-dom/body-attrs", label: "속성 + body 끝에 붙임" },
            { path: "external-dom/body-prepend", label: "body 맨 앞에 끼움" },
          ]}
          extra={[{ stat: "body", name: METRIC.extensionAttrs.name, description: METRIC.extensionAttrs.description }]}
          height={200}
        />
        <p>
          하이드레이션 <em>후</em>에 바뀌는 경우는 오류가 나지 않아 알아채기 더 어렵습니다. 아래 페이지에서{" "}
          <strong>번역 확장 실행</strong>을 누른 뒤 <strong>+1</strong>을 눌러 보세요. React는 원래 텍스트 노드를 갱신하지만
          그 노드는 이미 DOM에서 빠졌으므로 화면은 그대로입니다. 텍스트를 조건부로 렌더하는 컴포넌트에서는 같은 원인으로{" "}
          <code>removeChild</code> 오류가 나기도 합니다. 아래 코드는 번역될 텍스트를 가진 카운터입니다.
        </p>
        <CodeBlock title="demo/hydration/external-dom/_components/translatable-counter.tsx" highlightLines={[1]}>{`
<>횟수: {count}</>
`}</CodeBlock>
        <DemoFrame
          task="번역 확장 실행을 누른 뒤 +1을 눌러 보세요. 숫자가 화면에서 바뀌는지, 눌렀는데 반영되지 않은 클릭이 몇 번인지 보세요."
          interact
          items={[{ path: "external-dom/translate-after", label: "하이드레이션 후 번역" }]}
          extra={[{ stat: "lost", name: METRIC.lostClicks.name, description: METRIC.lostClicks.description }]}
          height={170}
        />
      </Section>

      <Section label="해결" title="외부 코드가 React가 그린 영역을 건드리지 않게 한다">
        <p>
          개발자가 확장을 막을 수는 없습니다. 대신 <strong>외부 코드가 건드릴 수 있는 범위를 줄이고, 건드려도
          문제가 생기지 않게 구조를 바꿉니다.</strong> 원인별 방법은 아래 표와 같습니다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700">
              <tr>
                <th className="py-2 pr-4 font-medium">원인</th>
                <th className="py-2 pr-4 font-medium">방법</th>
                <th className="py-2 font-medium">한계</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 align-top dark:divide-neutral-800">
              <tr>
                <td className="py-3 pr-4">서드파티 스크립트</td>
                <td className="py-3 pr-4">React가 그리지 않는 빈 마운트 지점을 두고, 스크립트는 하이드레이션 후에 실행</td>
                <td className="py-3">스크립트가 React 영역을 직접 고르는 경우는 위젯 설정을 바꿔야 함</td>
              </tr>
              <tr>
                <td className="py-3 pr-4">번역</td>
                <td className="py-3 pr-4">번역하면 안 되는 영역에 <code>translate=&quot;no&quot;</code>, 갱신 텍스트는 <code>{"<span>"}</code>로 감싸기</td>
                <td className="py-3">하이드레이션 전 번역은 막을 수 없는 사용자도 있음</td>
              </tr>
              <tr>
                <td className="py-3 pr-4">html·body 속성</td>
                <td className="py-3 pr-4">
                  <code>suppressHydrationWarning</code>
                </td>
                <td className="py-3">한 단계만 적용되고 경고만 끔</td>
              </tr>
              <tr>
                <td className="py-3 pr-4">CDN·OS의 변형</td>
                <td className="py-3 pr-4">
                  CDN 변형 기능 끄기, <code>format-detection</code> 메타
                </td>
                <td className="py-3">인프라 설정이 코드와 따로 관리됨</td>
              </tr>
            </tbody>
          </table>
        </div>

        <SubSection title="1. 서드파티는 React 트리 밖에 붙이고, 하이드레이션 후에 실행한다">
          <p>
            위젯이 붙을 자리를 자식이 없는 빈 <code>{"<div>"}</code>로 렌더합니다. React는 이 div에 자식을 그리지 않으므로
            외부 코드가 넣은 요소와 충돌하지 않습니다. 스크립트는 <code>next/script</code>의{" "}
            <Term description="Next.js가 첫 번째 하이드레이션이 시작된 뒤에 클라이언트에서 주입해 실행하는 로딩 전략. next/script의 기본값이며 서버 HTML에는 들어가지 않습니다.">
              <code>afterInteractive</code>
            </Term>
            로 불러 하이드레이션이 시작된 뒤에 실행합니다. 브라우저가 한가할 때 실행하는 <code>lazyOnload</code>는 채팅처럼
            급하지 않은 위젯에 맞습니다. 아래 코드는 빈 슬롯을 두고 스크립트를 <code>afterInteractive</code>로 불러오는
            페이지입니다.
          </p>
          <CodeBlock title="demo/hydration/external-dom/isolated/page.tsx" highlightLines={[3, 5, 6, 7]}>{`
<ProfileCard />
{/* React는 이 div에 자식을 그리지 않는다. 서드파티의 전용 자리다 */}
<div id="widget-slot" />
<ArticleBlurb />
<Script id="chat-widget" strategy="afterInteractive">
  {\`(\${mountBanner.toString()})("#widget-slot")\`}
</Script>
`}</CodeBlock>
          <p>
            슬롯 안에 서버가 요소를 하나라도 그리면 같은 문제가 생깁니다. 슬롯은 서버 HTML에서도 비어 있어야 합니다.
            클라이언트 컴포넌트에서 ref로 슬롯을 받아 <code>useEffect</code> 안에서 붙이는 방식도 같은 원리입니다. effect는
            하이드레이션 뒤에 실행되기 때문입니다.
          </p>
          <DemoFrame
            task="다시 불러오기를 누르고 두 페이지에서 외부 요소가 하이드레이션 뒤에도 남아 있는지 비교해 보세요."
            items={[
              { path: "external-dom/inject", label: "개선 전: 영역 안에 삽입" },
              { path: "external-dom/isolated", label: "개선 후: 빈 슬롯에 하이드레이션 후 삽입" },
            ]}
            extra={[{ stat: "widget", name: METRIC.widgetSurvived.name, description: METRIC.widgetSurvived.description }]}
            height={230}
          />
        </SubSection>

        <SubSection title="2. 번역되어도 문제가 없게 만든다">
          <p>
            번역기는 <code>translate=&quot;no&quot;</code>가 붙은 영역을 번역하지 않습니다. 코드나 상품 ID처럼 번역되면 안 되는
            곳에 씁니다. 번역이 일어날 수 있는 곳에서는 갱신되는 텍스트를 <code>{"<span>"}</code>로 감쌉니다. 번역기는 span
            안의 텍스트를 바꿀 뿐 span 자체는 남기므로, React는 span의 내용을 통째로 갱신할 수 있습니다. 아래는 카운터
            숫자를 span으로 감싼 코드입니다.
          </p>
          <CodeBlock title="demo/hydration/external-dom/_components/translatable-counter.tsx" highlightLines={[3]}>{`
<>
  횟수:{" "}
  <span>{count}</span>
</>
`}</CodeBlock>
          <DemoFrame
            task="두 페이지에서 번역 확장 실행을 누른 뒤 +1을 눌러, 숫자가 화면에 반영되는지 비교해 보세요."
            interact
            items={[
              { path: "external-dom/translate-after", label: "개선 전: 텍스트가 p의 직접 자식" },
              { path: "external-dom/translate-safe", label: "개선 후: span으로 감쌈" },
            ]}
            extra={[{ stat: "lost", name: METRIC.lostClicks.name, description: METRIC.lostClicks.description }]}
            height={170}
          />
          <p>
            하이드레이션 전에 번역되는 경우도 <code>translate=&quot;no&quot;</code>를 단 영역은 번역기가 건드리지 않으므로
            불일치가 나지 않습니다.
          </p>
          <DemoFrame
            task="다시 불러오기를 누르고, 번역이 하이드레이션 전에 적용되는 두 페이지의 오류 건수를 비교해 보세요."
            items={[
              { path: "external-dom/translate", label: "개선 전: 번역 대상" },
              { path: "external-dom/translate-no", label: "개선 후: translate=\"no\"" },
            ]}
            height={200}
          />
        </SubSection>

        <SubSection title="3. 바뀔 수밖에 없는 속성은 경고를 끈다">
          <p>
            Grammarly 같은 확장이 html·body에 다는 속성은 막을 방법이 없습니다. 이 속성 차이에 한해{" "}
            <code>suppressHydrationWarning</code>으로 경고를 끕니다. 이 속성은 해당 요소의 속성과 텍스트에만 적용되고
            자식 요소에는 적용되지 않습니다.
          </p>
          <CodeBlock title="app/layout.tsx" highlightLines={[3]}>{`
export default function RootLayout({ children }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
`}</CodeBlock>
        </SubSection>
        <SubSection title="4. CDN과 OS가 HTML을 바꾸지 않게 한다">
          <p>
            CDN의 HTML 자동 압축·이메일 난독화 기능은 끕니다. iOS Safari가 숫자 열을 전화번호 링크로 바꾸는 것은 Next의{" "}
            <code>metadata</code>로 막을 수 있습니다. 이 설정은 <code>{`<meta name="format-detection" content="telephone=no, ...">`}</code>를
            만듭니다.
          </p>
          <CodeBlock title="app/layout.tsx" highlightLines={[3]}>{`
export const metadata = {
  // 전화번호·이메일·주소를 자동으로 링크로 바꾸지 않는다
  formatDetection: { telephone: false, email: false, address: false },
};
`}</CodeBlock>
          <Callout title="운영에서는 확장이 원인인 오류를 따로 구분합니다">
            확장이 원인인 오류는 코드를 고쳐도 없어지지 않습니다. 오류 리포트에 사용자 에이전트를 함께 남기세요. 확장이 단 속성(예:{" "}
          <code>data-</code> 접두사의 낯선 속성이 body에 있는지)과 번역 여부(<code>{"<font>"}</code>가 본문에 있는지)도
          남깁니다. 그러면 재현되지 않는 하이드레이션 오류가 서비스 코드 때문인지 외부 코드 때문인지 나눠 볼 수 있습니다.
        </Callout>
        </SubSection>
      </Section>

      <Section label="성과" title="외부 요소가 살아남고, 번역해도 화면이 갱신된다">
        <p>외부 코드가 서버 HTML을 바꾸는 네 상황을 개선 전과 개선 후 구조로 각각 열었습니다. 하이드레이션 오류가 났는지, 화면에서 무슨 일이 일어났는지를 확인했습니다.</p>
        <OutcomeTable
          actionLabel="상황"
          columns={["개선 전", "개선 후"]}
          rows={[
            {
              action: "서드파티 위젯이 하이드레이션 전에 React가 그린 영역 안에 요소를 넣는다",
              results: [
                "하이드레이션 오류가 나고 서버 HTML이 버려지면서 위젯 요소도 함께 사라집니다",
                "빈 슬롯을 두고 하이드레이션 후에 붙이면 오류 없이 위젯이 남습니다",
              ],
            },
            {
              action: "번역 확장이 하이드레이션 전에 글자를 바꾼다",
              results: [
                "하이드레이션 오류가 나고 서버 HTML이 버려집니다",
                <>
                  <code>translate=&quot;no&quot;</code>를 단 영역은 번역되지 않아 오류가 나지 않습니다
                </>,
              ],
            },
            {
              action: "하이드레이션 후 번역되고 +1을 누른다",
              results: [
                "텍스트가 p의 직접 자식이면 눌러도 화면 숫자가 그대로입니다",
                <>
                  텍스트를 <code>{"<span>"}</code>로 감싸면 누를 때마다 숫자가 바뀝니다
                </>,
              ],
            },
            {
              action: "확장이 body에 요소를 붙인다",
              results: [
                "body 맨 앞에 끼어들면 오류가 나고 확장이 붙인 요소도 사라집니다",
                "html·body 속성이나 body 끝에 붙이면 오류 없이 그대로 남습니다",
              ],
            },
          ]}
        />
        <MeasureNote />
        <p>
          html·body 속성과 body 끝·head에 붙은 요소는 React 19가 건너뛰지만, React가 그린 형제 요소 사이에 끼어든 요소는
          불일치 오류를 냅니다. 마지막 행은 개선 전후 비교가 아니라, 어디까지 오류 없이 넘어가는지 보여 줍니다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>확장 자체는 막을 수 없습니다.</strong> 사용자가 하이드레이션 전에 번역을 켜면 <code>translate=&quot;no&quot;</code>가
              없는 영역은 여전히 불일치가 납니다.
            </li>
            <li>
              <strong>데모는 시뮬레이션입니다.</strong> 확장의 DOM 조작을 단순화해 흉내 냈습니다. 실제 확장은 종류와 버전마다
              동작이 달라 같은 결과를 보장하지 않습니다.
            </li>
            <li>
              <strong>suppressHydrationWarning은 경고만 끕니다.</strong> 자식 요소가 달라지는 불일치는 이 속성으로 복구되지
              않습니다.
            </li>
          </ul>
        </Callout>
        <p className="text-sm text-neutral-500">
          하이드레이션 오류가 일어났을 때 React가 하는 일은{" "}
          <Link href="/topics/hydration" className="underline underline-offset-4">
            Hydration 개요
          </Link>
          에서 다뤘습니다.
        </p>
      </Section>

      <PostFooter>
        <Link href="/topics/hydration/invalid-nesting" className="underline underline-offset-4">
          ← 이전: 잘못된 HTML 중첩
        </Link>
        <Link href="/topics/hydration/unstable-id" className="underline underline-offset-4">
          다음: 렌더마다 달라지는 ID →
        </Link>
      </PostFooter>
    </article>
  );
}
