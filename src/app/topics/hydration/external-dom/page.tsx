import Link from "next/link";
import { Callout, CodeBlock, MetricTable, PostFooter, PostHeader, Section, type Metric, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { DemoFrame } from "../_components/demo-frame";
import { METRIC as SHARED } from "../_components/metric-definitions";
import { ExternalDomTimeline } from "./_components/external-dom-timeline";
import { MEASURED, METRIC } from "./_components/metrics";

const { inject, isolated, translate, translateNo, bodyPrepend, bodyAttrs, translateAfter, translateSafe, change } = MEASURED;

const injectMetrics: Metric[] = [
  { ...SHARED.hydrationErrors, before: inject.hydrationErrors, after: isolated.hydrationErrors, change: change.injectHydrationErrors },
  { ...SHARED.discardedNodes, before: inject.discardedNodes, after: isolated.discardedNodes, change: change.injectDiscardedNodes },
  { ...METRIC.widgetSurvived, before: inject.widgetSurvived, after: isolated.widgetSurvived, change: change.injectWidgetSurvived },
];

const translateMetrics: Metric[] = [
  { ...SHARED.hydrationErrors, before: translate.hydrationErrors, after: translateNo.hydrationErrors, change: change.translateHydrationErrors },
  { ...SHARED.discardedNodes, before: translate.discardedNodes, after: translateNo.discardedNodes, change: change.translateDiscardedNodes },
];

const bodyMetrics: Metric[] = [
  { ...SHARED.hydrationErrors, before: bodyPrepend.hydrationErrors, after: bodyAttrs.hydrationErrors, change: change.bodyHydrationErrors },
  { ...SHARED.discardedNodes, before: bodyPrepend.discardedNodes, after: bodyAttrs.discardedNodes, change: change.bodyDiscardedNodes },
  { ...METRIC.extensionAttrs, before: bodyPrepend.extensionAttrs, after: bodyAttrs.extensionAttrs, change: change.bodyExtensionAttrs },
];

const lostClickMetrics: Metric[] = [
  { ...METRIC.lostClicks, before: translateAfter.lostClicks, after: translateSafe.lostClicks, change: change.lostClicks },
];

export default function ExternalDomPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="Hydration · 09.4"
        title="하이드레이션 전에 DOM을 바꾸는 외부 코드"
        summary={`우리 코드는 맞는데 React보다 먼저 누군가 서버 HTML을 바꾸면 하이드레이션이 실패한다. 서드파티 요소가 React 영역 안에 있으면 오류 ${inject.hydrationErrors}와 함께 사라지고(생존: ${inject.widgetSurvived}), React가 모르는 빈 자리에서 하이드레이션 후에 붙이면 오류 ${isolated.hydrationErrors}, 생존: ${isolated.widgetSurvived}이다.`}
      />

      <Section label="문제" title="코드는 그대로인데 어떤 사용자에게만 오류가 난다">
        <p>
          지금까지의 불일치는 우리 코드가 서버와 브라우저에서 다른 값을 만든 경우였다. 이번에는 우리 코드가 두 환경에서
          똑같은데도 불일치가 난다. 서버가 보낸 HTML이 브라우저에 도착한 뒤, React가 하이드레이션하기 전에{" "}
          <strong>다른 누군가가 그 HTML을 바꾸기 때문이다.</strong> 현실에서 흔한 경우는 이렇다.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>번역 확장·브라우저 자동 번역.</strong> 텍스트 노드를 <code>{"<font>"}</code>로 감싼 복사본으로 바꾼다.
            React가 기억하는 텍스트 노드는 DOM에서 빠진다.
          </li>
          <li>
            <strong>그 밖의 확장.</strong> Grammarly는 body에 속성을 달고, 비밀번호 관리자·광고 차단기는 요소를 삽입하거나
            제거한다.
          </li>
          <li>
            <strong>서드파티 스크립트.</strong> 채팅 위젯, A/B 테스트 도구가 React가 그린 영역 안에 요소를 넣거나 텍스트를
            바꾼다.
          </li>
          <li>
            <strong>CDN·프록시와 OS.</strong> HTML을 줄이거나 이메일·전화번호를 난독화하는 CDN 기능, iOS Safari의 전화번호
            자동 링크가 서버 HTML과 다른 DOM을 만든다.
          </li>
        </ul>
        <ExternalDomTimeline />
        <p>
          먼저 하이드레이션 전에 바뀌는 경우를 흉내 내 보자. 아래 첫 번째 페이지는 서드파티 스크립트가 HTML을 파싱하는
          도중 프로필 영역 안에 위젯 요소를 붙인다. 두 번째 페이지는 번역 확장이 두 영역의 텍스트를 번역하고{" "}
          <code>{"<font>"}</code>로 감싼다. 번역된 글자는 서버가 보낸 글자와 다르다.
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
          React는 예상한 구조와 DOM이 다르면 서버 HTML을 믿지 않고 클라이언트에서 다시 그린다. 비용이 불일치 난 곳에만
          국한되지 않는 것은 09.1의 데모와 같다. 외부 코드가 넣은 요소는 React가 그린 것이 아니므로 그 과정에서 함께
          사라진다. 사용자 눈에는 채팅 위젯이 잠깐 보이다가 없어지는 현상으로 나타난다.
        </p>
        <p>
          번역 쪽에서 불일치를 만든 것은 감싸기가 아니라 <strong>바뀐 글자</strong>다. 처음 만든 데모는 글자는 그대로 두고{" "}
          <code>{"<font>"}</code>로 감싸기만 했는데, 오류가 0건이었다. 자식이 문자열 하나뿐인 요소는 React가 텍스트 내용만
          비교하기 때문으로 보인다. 실제 번역기는 글자를 바꾸므로, 데모도 글자를 바꾸게 고친 뒤에야 오류가 재현됐다.
        </p>
        <p>
          React 19는 외부 코드가 만든 모든 변화에 실패하는 것은 아니다. 하이드레이션 전에 html·body에 속성만 달거나 body
          끝에 요소를 붙인 경우는 오류 없이 넘어간다. 그러나 확장이 body 맨 앞처럼 React가 그린 요소들 사이에 요소를
          끼우면 구조가 어긋나 불일치가 난다. 두 경우를 나란히 보자.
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
          하이드레이션 <em>후</em>에 바뀌는 경우는 오류가 나지 않아 더 눈에 띄지 않는다. 아래 페이지에서 <strong>번역 확장
          실행</strong>을 누른 뒤 <strong>+1</strong>을 눌러 보자. React는 원래 텍스트 노드를 갱신하지만 그 노드는 이미 DOM에서
          빠졌으므로 화면은 그대로다. 텍스트를 조건부로 렌더하는 컴포넌트에서는 같은 원인으로 <code>removeChild</code>
          오류가 나기도 한다.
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

      <Section label="해결" title="외부 코드가 React와 같은 자리를 쓰지 않게 한다">
        <p>
          확장은 개발자가 막을 수 없다. 우리가 할 수 있는 것은 <strong>외부 코드가 닿을 수 있는 면적을 줄이고, 닿아도
          견디는 구조로 만드는 것</strong>이다. 원인별로 방법이 다르다.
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
                <td className="py-3">한 단계만 적용되고 경고만 숨김</td>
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
            위젯이 붙을 자리를 자식이 없는 빈 <code>{"<div>"}</code>로 렌더한다. React는 이 div에 자식을 그리지 않으므로
            외부 코드가 넣은 요소와 충돌하지 않는다. 스크립트는 <code>next/script</code>의{" "}
            <Term description="Next.js가 첫 번째 하이드레이션이 시작된 뒤에 클라이언트에서 주입해 실행하는 로딩 전략. next/script의 기본값이며 서버 HTML에는 들어가지 않는다.">
              <code>afterInteractive</code>
            </Term>
            로 불러 하이드레이션이 시작된 뒤에 실행한다. 브라우저가 한가할 때 실행하는 <code>lazyOnload</code>는 채팅처럼
            급하지 않은 위젯에 맞다.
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
            주의할 점은 슬롯 안에 서버가 요소를 하나라도 그리면 같은 문제가 생긴다는 것이다. 슬롯은 서버 HTML에서도 비어
            있어야 한다. 클라이언트 컴포넌트에서 ref로 슬롯을 받아 <code>useEffect</code> 안에서 붙이는 방식도 같은 원리다.
            effect는 하이드레이션 뒤에 실행된다.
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

        <SubSection title="2. 번역에 대비한다">
          <p>
            번역기는 <code>translate=&quot;no&quot;</code>가 붙은 영역을 번역하지 않는다. 코드나 상품 ID처럼 번역되면 안 되는
            곳에 쓴다. 번역이 일어날 수 있는 곳에서는 갱신되는 텍스트를 <code>{"<span>"}</code>로 감싼다. 번역기는 span
            안의 텍스트를 바꿀 뿐 span 자체는 남기므로, React는 span의 내용을 통째로 갱신할 수 있다.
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
            불일치가 나지 않는다.
          </p>
          <DemoFrame
            task="다시 불러오기를 누르고 두 페이지의 오류 건수를 비교해 보세요. 번역이 하이드레이션 전에 적용되는 상황입니다."
            items={[
              { path: "external-dom/translate", label: "개선 전: 번역 대상" },
              { path: "external-dom/translate-no", label: "개선 후: translate=\"no\"" },
            ]}
            height={200}
          />
        </SubSection>

        <SubSection title="3. 바뀔 수밖에 없는 속성은 경고를 숨긴다">
          <p>
            Grammarly 같은 확장이 html·body에 다는 속성은 막을 방법이 없다. 이 속성 차이에 한해{" "}
            <code>suppressHydrationWarning</code>으로 경고를 끈다. 해당 요소의 속성과 텍스트에만 적용되고 자식 요소까지
            내려가지 않는다.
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
        <SubSection title="4. CDN과 OS의 변형을 끈다">
          <p>
            CDN의 HTML 자동 압축·이메일 난독화 기능은 끈다. iOS Safari가 숫자 열을 전화번호 링크로 바꾸는 것은 Next의{" "}
            <code>metadata</code>로 막을 수 있다. 이 설정은 <code>{`<meta name="format-detection" content="telephone=no, ...">`}</code>를
            만든다.
          </p>
          <CodeBlock title="app/layout.tsx" highlightLines={[3]}>{`
export const metadata = {
  // 전화번호·이메일·주소를 자동으로 링크로 바꾸지 않는다
  formatDetection: { telephone: false, email: false, address: false },
};
`}</CodeBlock>
          <Callout title="운영에서는 확장이 만든 오류를 구분한다">
            확장이 원인인 오류는 코드를 고쳐도 없어지지 않는다. 오류 리포트에 사용자 에이전트, 확장이 단 속성(예:{" "}
            <code>data-</code> 접두사의 낯선 속성이 body에 있는지), 번역 여부(<code>{"<font>"}</code>가 본문에 있는지)를 함께
            남기면, 재현되지 않는 하이드레이션 오류를 &quot;우리 코드 문제&quot;와 &quot;외부 코드 문제&quot;로 나눠 볼 수 있다.
          </Callout>
        </SubSection>
      </Section>

      <Section label="성과" title="외부 요소가 살아남고, 번역해도 화면이 갱신된다">
        <p>
          측정 환경은 프로덕션 빌드(<code>next start</code>), 서버 <code>TZ=UTC</code>, Playwright Chromium이다. 각
          페이지를 새 브라우저 context로 5번 열어 하이드레이션이 끝난 뒤 중앙값을 썼다. 하이드레이션 후 번역 시나리오는
          &quot;번역 확장 실행&quot;을 누르고 +1을 5번 누른 결과다.
        </p>
        <SubSection title="서드파티 요소: 영역 안에 삽입 vs 빈 슬롯에 하이드레이션 후 삽입">
          <MetricTable metrics={injectMetrics} />
        </SubSection>
        <SubSection title="하이드레이션 전 번역: 번역 대상 vs translate=&quot;no&quot;">
          <MetricTable metrics={translateMetrics} />
        </SubSection>
        <SubSection title="하이드레이션 후 번역: p의 직접 자식 텍스트 vs span으로 감싼 텍스트">
          <MetricTable metrics={lostClickMetrics} />
        </SubSection>
        <SubSection title="html·body에 속성·요소를 붙이는 확장: body 맨 앞에 끼움 vs 속성과 body 끝에 붙임">
          <MetricTable metrics={bodyMetrics} beforeLabel="맨 앞에 끼움" afterLabel="속성·끝에 붙임" />
          <p>
            html·body 속성과 body 끝·head에 붙은 요소는 React 19가 건너뛰지만, React가 그린 형제들 사이(body 앞쪽)에 끼어든
            요소는 불일치로 처리한다. 이 구분은 직접 측정한 결과다. 이 표는 개선 전후가 아니라 어디까지 견디는지 비교한 것이다.
          </p>
          <Callout title="개선되지 않은 것">
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <strong>확장 자체는 막을 수 없다.</strong> 사용자가 하이드레이션 전에 번역을 켜면 <code>translate=&quot;no&quot;</code>가
                없는 영역은 여전히 불일치가 난다.
              </li>
              <li>
                <strong>시뮬레이션이다.</strong> 데모는 확장의 DOM 조작을 단순화해 흉내 낸 것이다. 실제 확장은 종류와 버전마다
                동작이 달라 같은 결과를 보장하지 않는다.
              </li>
              <li>
                <strong>suppressHydrationWarning은 숨길 뿐이다.</strong> 자식 요소가 달라지는 불일치는 이 속성으로 복구되지
                않는다.
              </li>
            </ul>
          </Callout>
          <p className="text-sm text-neutral-500">
            하이드레이션 오류가 일어났을 때 React가 하는 일은{" "}
            <Link href="/topics/hydration" className="underline underline-offset-4">
              Hydration 개요
            </Link>
            에서 다뤘다.
          </p>
        </SubSection>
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
