import Link from "next/link";
import { Callout, CodeBlock, MetricTable, PostFooter, PostHeader, Section, type Metric, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { METRIC as SHARED } from "../_components/metric-definitions";
import { DemoFrame } from "../_components/demo-frame";
import { FlashTimeline } from "./_components/flash-timeline";
import { CHANGE, MEASURED, MEASURE_ENV, METRIC } from "./_components/metrics";

const { bad, effect, good, suspense, viewportBad, viewportGood } = MEASURED;

const metrics: Metric[] = [
  { ...SHARED.hydrationErrors, before: bad.hydrationErrors, after: good.hydrationErrors, change: CHANGE.hydrationErrors },
  { ...SHARED.discardedNodes, before: bad.discardedNodes, after: good.discardedNodes, change: CHANGE.discardedNodes },
  { ...METRIC.flash, before: bad.flash, after: good.flash, change: CHANGE.flash },
  { ...METRIC.commits, before: bad.commits, after: good.commits, change: CHANGE.commits },
];

const themeExtra = [
  { stat: "flash", ...METRIC.flash },
  { stat: "commits", ...METRIC.commits },
];

const variants = [
  { name: "렌더 중 읽기", ...bad },
  { name: "useEffect로 옮기기", ...effect },
  { name: "인라인 스크립트", ...good },
  { name: "use(browser())", ...suspense },
];

export default function BrowserOnlyPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="Hydration · 09.2"
        title="브라우저에만 있는 값: typeof window와 localStorage"
        summary={`서버에는 window도 localStorage도 없다. 렌더 중에 이 값을 읽으면 서버는 기본값으로, 브라우저는 실제 값으로 그려 불일치가 생긴다. 저장된 테마를 렌더 중에 읽던 카드는 하이드레이션 오류 ${bad.hydrationErrors}, 테마 깜빡임 ${bad.flash}였고, 인라인 스크립트로 바꾸자 오류 ${good.hydrationErrors}, 깜빡임 ${good.flash}가 되었다.`}
      />

      <Section label="문제" title="저장된 다크 테마가 서버 HTML과 어긋난다">
        <p>
          <code>typeof window !== &quot;undefined&quot;</code> 분기는 서버에서 터지는 오류를 막아 줄 뿐, 두 환경이 같은 결과를
          내게 해 주지 않는다. 서버는 <code>else</code> 쪽을, 브라우저는 <code>if</code> 쪽을 실행하므로 첫 렌더 결과가
          다르다. 현실에서는 이런 코드가 자주 나온다.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>저장된 설정</strong>: <code>localStorage</code>의 테마, 접힌 사이드바, 마지막으로 연 탭을 렌더 중에
            읽는다.
          </li>
          <li>
            <strong>최근 본 상품</strong>: <code>localStorage</code>·<code>sessionStorage</code>의 목록으로 첫 화면을 그린다.
            서버는 빈 목록이다.
          </li>
          <li>
            <strong>화면 크기 분기</strong>: <code>window.innerWidth</code>나 <code>matchMedia</code>로 모바일·데스크톱 배치를
            고른다. 서버는 화면을 모른다.
          </li>
          <li>
            <strong>환경 정보</strong>: <code>navigator.onLine</code>, <code>navigator.language</code>를 그대로 그린다.
          </li>
        </ul>
        <p>
          아래 데모는 첫 번째 경우다. 카드가 <code>localStorage</code>의 테마를 읽어 라벨과 색을 정한다. 먼저{" "}
          <strong>다크 테마 저장</strong>을 누르고 <strong>다시 불러오기</strong>를 누르면, 서버가 보낸 &quot;라이트 테마&quot;
          HTML과 브라우저가 그리려는 &quot;다크 테마&quot;가 갈라진다. (하이드레이션이 무엇이고 불일치 때 React가 무엇을
          하는지는 <Link href="/topics/hydration" className="underline underline-offset-4">개요 글</Link>에 있다.)
        </p>
        <CodeBlock title="demo/hydration/browser-only/_components/theme-cards.tsx">{`
export function ThemeCardBad() {
  const [theme, setTheme] = useState<Theme>(() =>
    // 서버는 "light", 브라우저는 저장된 값을 돌려준다
    typeof window === "undefined" ? "light" : readTheme(), // [!code highlight]
  );
  // ...
  return <ThemeCardView theme={theme} label={theme === "dark" ? "다크 테마" : "라이트 테마"} />;
}
`}</CodeBlock>
        <p>
          오른쪽은 많은 사람이 고르는 &quot;해결&quot;이다. 렌더에서 읽지 않고 <code>useEffect</code>로 옮기면 오류는 사라진다.
          하지만 서버 HTML(기본 테마)이 먼저 화면에 그려지고, JS가 로드된 뒤에야 저장된 테마로 바뀐다.
        </p>
        <CodeBlock title="demo/hydration/browser-only/_components/theme-cards.tsx">{`
export function ThemeCardEffect() {
  const [theme, setTheme] = useState<Theme>("light");
  useEffect(() => {
    // 하이드레이션이 끝난 뒤 저장된 값으로 한 번 더 그린다
    setTheme(readTheme()); // [!code highlight]
  }, []);
  // ...
}
`}</CodeBlock>
        <DemoFrame
          task="한쪽에서 다크 테마 저장을 누르고 다시 불러오기를 눌러, 오류 건수와 테마 깜빡임 시간을 두 페이지에서 비교해 보세요."
          interact
          items={[
            { path: "browser-only/bad", label: "렌더 중에 읽기" },
            { path: "browser-only/effect", label: "useEffect로 옮기기" },
          ]}
          extra={themeExtra}
          height={250}
        />
        <p className="text-sm text-neutral-500">
          두 데모는 같은 <code>localStorage</code>를 쓴다. 한쪽에서 저장하면 양쪽 모두 다시 불러오기로 확인한다. 개발자
          도구의 CPU 감속을 걸면 깜빡임이 더 길게 보인다.
        </p>
        <p>
          왼쪽은 하이드레이션 오류가 나고, 불일치와 상관없는 &quot;상품 상세&quot; 영역까지 서버 HTML이 버려진다. 오른쪽은 오류가
          없지만 <Term description={METRIC.flash.description}>테마 깜빡임 시간</Term>이 남는다. 오류가 없다고 사용자가 보는
          화면까지 맞는 것은 아니다.
        </p>
      </Section>

      <Section label="해결" title="값이 필요한 시점에 맞춰 출처를 고른다">
        <p>
          원인은 하나다. 서버가 쓸 수 없는 값을 첫 렌더에서 읽었다. 그러면 해법은 (1) 첫 페인트 전에 DOM을 먼저 고치거나,
          (2) 첫 렌더를 서버와 같은 값으로 시작하거나, (3) 서버 렌더 자체를 건너뛰거나, (4) 서버가 알 수 있는 곳에 값을
          두는 것 넷으로 갈린다.
        </p>
        <FlashTimeline />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700">
              <tr>
                <th className="py-2 pr-4 font-medium">방법</th>
                <th className="py-2 pr-4 font-medium">언제 쓰나</th>
                <th className="py-2 pr-4 font-medium">첫 화면 깜빡임</th>
                <th className="py-2 pr-4 font-medium">서버 HTML·SEO</th>
                <th className="py-2 font-medium">비용</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 align-top dark:divide-neutral-800">
              <tr>
                <td className="py-3 pr-4 font-medium">인라인 스크립트 + suppressHydrationWarning</td>
                <td className="py-3 pr-4">테마처럼 첫 페인트 전에 맞아야 하는 값</td>
                <td className="py-3 pr-4">없음</td>
                <td className="py-3 pr-4">기본값 HTML을 그대로 보낸다</td>
                <td className="py-3">스크립트와 상태가 같은 출처를 읽도록 직접 맞춘다</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">useSyncExternalStore</td>
                <td className="py-3 pr-4">온라인 여부, 화면 크기처럼 계속 변하는 값</td>
                <td className="py-3 pr-4">서버 값으로 시작해 곧 실제 값으로 바뀜</td>
                <td className="py-3 pr-4">서버 값 HTML을 보낸다</td>
                <td className="py-3">서버 스냅샷(기본값)을 정해야 한다</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">use(browser()) + Suspense</td>
                <td className="py-3 pr-4">서버가 알 필요 없고 색인도 필요 없는 영역</td>
                <td className="py-3 pr-4">fallback이 먼저 보임</td>
                <td className="py-3 pr-4">HTML에는 fallback만 있다</td>
                <td className="py-3">경계가 필요하고 해당 영역은 SEO에서 빠진다</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">쿠키에 저장</td>
                <td className="py-3 pr-4">서버가 값을 알아야 할 때</td>
                <td className="py-3 pr-4">없음</td>
                <td className="py-3 pr-4">값이 반영된 HTML</td>
                <td className="py-3">요청 API를 읽어 정적 프리렌더를 잃는다</td>
              </tr>
            </tbody>
          </table>
        </div>

        <SubSection title="1. 첫 페인트 전에 DOM을 먼저 바꾼다">
          <p>
            테마는 첫 페인트에서 이미 맞아야 한다. 카드 요소 뒤에 인라인 스크립트를 두면 HTML을 파싱하는 동안 동기로
            실행되어 <code>data-theme</code>을 먼저 바꾼다. 그러면 React가 하이드레이션할 때 서버가 쓴 값(<code>light</code>)과
            DOM의 값(<code>dark</code>)이 다르다. 이 속성은 <code>suppressHydrationWarning</code>으로 &quot;DOM을 그대로
            두라&quot;고 알린다. React 상태도 스크립트와 같은 출처를 읽는 lazy 초기화로 시작해야, 이후 클릭이 DOM과 어긋나지
            않는다.
          </p>
          <CodeBlock title="demo/hydration/browser-only/_components/theme-script.tsx" highlightLines={[5]}>{`
// 카드 요소 뒤에 놓여 HTML 파싱 중 실행된다
const SCRIPT = \`(function(){try{
  var t = localStorage.getItem("demo-theme");
  var c = document.querySelector("[data-theme-card]");
  if (t && c) c.setAttribute("data-theme", t);
}catch(e){}})()\`;
`}</CodeBlock>
          <CodeBlock title="demo/hydration/browser-only/_components/theme-cards.tsx">{`
export function ThemeCardGood() {
  // 스크립트와 같은 출처(localStorage)를 읽어 DOM과 상태를 맞춘다
  const [theme, setTheme] = useState<Theme>(() =>
    typeof window === "undefined" ? "light" : readTheme(),
  );

  return (
    <div
      data-theme-card
      data-theme={theme}
      suppressHydrationWarning // [!code highlight]
    >
      {/* 라벨은 텍스트를 바꾸지 않고 CSS로 고른다 */}
      <span className="group-data-[theme=dark]:hidden">라이트 테마</span>
      <span className="hidden group-data-[theme=dark]:inline">다크 테마</span>
    </div>
  );
}
`}</CodeBlock>
          <Callout title="suppressHydrationWarning은 한 단계만, 그리고 숨길 뿐이다">
            이 속성은 <strong>그 요소의 속성과 바로 아래 텍스트</strong> 불일치만 받아들인다. 자식 컴포넌트의 불일치는
            가려 주지 않는다. 그래서 라벨은 텍스트를 바꾸는 대신 CSS 선택자로 고르게 했다. 또 서버와 브라우저가 왜 다른지
            고쳐 주는 것이 아니라 경고를 끄는 것이므로, 스크립트가 만든 값을 신뢰할 수 있는 곳에만 쓴다. 불일치로
            React가 서버 HTML을 버리면 스크립트가 고친 값도 함께 사라진다(스크립트는 다시 실행되지 않는다).
          </Callout>
        </SubSection>

        <SubSection title="2. 변하는 값은 useSyncExternalStore">
          <p>
            <code>window.innerWidth</code>나 <code>navigator.onLine</code>은 한 번 읽고 끝나는 값이 아니라 계속 바뀌는 외부
            저장소다. <code>useSyncExternalStore</code>의 세 번째 인자(<code>getServerSnapshot</code>)가 서버 렌더와 하이드레이션
            중에 쓰는 값이다. 하이드레이션은 이 값으로 시작하므로 오류가 없고, 곧바로 실제 값으로 갱신된다.
          </p>
          <CodeBlock title="demo/hydration/browser-only/_components/viewport-views.tsx">{`
export function ViewportGood() {
  const width = useSyncExternalStore(
    subscribeResize,
    () => window.innerWidth, // 브라우저에서의 값
    () => 1024, // 서버와 하이드레이션에서의 값 // [!code highlight]
  );
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
  // ...
}
`}</CodeBlock>
          <DemoFrame
            task="다시 불러오기를 누르고 두 페이지의 오류 건수를 비교해 보세요. 브라우저 너비와 온라인 여부를 읽는 방식이 다릅니다."
            items={[
              { path: "browser-only/viewport/bad", label: "렌더 중에 읽기" },
              { path: "browser-only/viewport/good", label: "useSyncExternalStore" },
            ]}
            height={170}
          />
          <p className="text-sm text-neutral-500">
            서버는 1024px, 온라인으로 그린다. 왼쪽은 브라우저가 실제 너비로 첫 렌더를 하다 불일치가 난다. 오른쪽은 오류 없이
            실제 너비로 바뀐다. 개발자 도구에서 오프라인으로 바꾼 뒤 다시 불러와도 같다.
          </p>
        </SubSection>

        <SubSection title="3. 서버가 알 필요 없으면 브라우저에서만 렌더">
          <p>
            저장된 초안을 읽는 편집기처럼 서버 HTML이 의미 없는 영역이라면 <code>use(browser())</code>로 서버 렌더를 건너뛴다.
            서버 HTML에는 가장 가까운 <code>Suspense</code>의 fallback이 들어가고, 브라우저에서는 곧바로 저장된 값으로
            그린다. 불일치가 생기지 않는 대신 그 영역은 HTML에 없다.
          </p>
          <CodeBlock title="demo/hydration/browser-only/suspense/page.tsx">{`
<Suspense fallback={<CardSkeleton />}>
  <ThemeCardBrowserOnly />
</Suspense>

// theme-cards.tsx
export function ThemeCardBrowserOnly() {
  // 서버에서는 여기서 멈추고 fallback을 쓴다
  use(browser("테마는 localStorage에 있다")); // [!code highlight]
  const [theme, setTheme] = useState<Theme>(readTheme);
  // ...
}
`}</CodeBlock>
          <p>
            <code>browser()</code>는 React 19.3의 API이고, 컴포넌트를 <code>Suspense</code>로 감싸야 한다. 브라우저에서{" "}
            <code>browser()</code>는 <code>undefined</code>를 돌려주므로 fallback 없이 바로 그린다.
          </p>
        </SubSection>

        <SubSection title="4. 서버가 읽을 수 있게 쿠키에 저장">
          <p>
            <code>localStorage</code>와 달리 쿠키는 요청에 실려 오므로 서버가 <code>cookies()</code>로 읽고 맞는 테마의 HTML을 보낼
            수 있다. 대신 루트 레이아웃에서 읽으면 앱 전체가 정적 프리렌더를 잃는다(Cache Components에서는 하위 세그먼트가
            블로킹된다). 정적 프리렌더를 유지하려면 쿠키를 서버가 아니라 위의 인라인 스크립트가 읽게 하면 된다.
          </p>
        </SubSection>

        <SubSection title="테마 데모로 비교">
          <DemoFrame
            task="한쪽에서 다크 테마 저장을 누르고 다시 불러오기를 눌러, 첫 화면부터 저장된 테마인지 fallback이 먼저 보이는지 비교해 보세요."
            interact
            items={[
              { path: "browser-only/good", label: "인라인 스크립트" },
              { path: "browser-only/suspense", label: "use(browser()) + Suspense" },
            ]}
            extra={themeExtra}
            height={250}
          />
          <p className="text-sm text-neutral-500">
            왼쪽은 첫 화면부터 저장된 테마다. 오른쪽은 오류가 없지만 fallback이 먼저 보이다가 카드가 나타난다.
          </p>
        </SubSection>
      </Section>

      <Section label="성과" title="오류와 깜빡임이 함께 사라졌다">
        <MetricTable metrics={metrics} beforeLabel="렌더 중 읽기" afterLabel="인라인 스크립트" />
        <p className="text-xs text-neutral-500">
          측정 환경: {MEASURE_ENV} · 서버는 항상 라이트 테마로 렌더 · 깜빡임은 첫 페인트 시각부터 카드의 data-theme이
          저장된 값과 같아진 시각까지.
        </p>
        <p>접근별로 나란히 보면 오류 수와 사용자가 보는 화면이 서로 다른 지표라는 점이 드러난다.</p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700">
              <tr>
                <th className="py-2 pr-4 font-medium">방법</th>
                <th className="py-2 pr-4 text-right font-medium">{SHARED.hydrationErrors.name}</th>
                <th className="py-2 pr-4 text-right font-medium">{SHARED.discardedNodes.name}</th>
                <th className="py-2 pr-4 text-right font-medium">{METRIC.flash.name}</th>
                <th className="py-2 text-right font-medium">{METRIC.commits.name}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {variants.map((v) => (
                <tr key={v.name}>
                  <td className="py-3 pr-4 font-medium text-foreground">{v.name}</td>
                  <td className="py-3 pr-4 text-right font-mono tabular-nums">{v.hydrationErrors}</td>
                  <td className="py-3 pr-4 text-right font-mono tabular-nums">{v.discardedNodes}</td>
                  <td className="py-3 pr-4 text-right font-mono tabular-nums">{v.flash}</td>
                  <td className="py-3 text-right font-mono tabular-nums">{v.commits}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          화면 크기·온라인 여부 데모(viewport)는 렌더 중 읽기에서 오류 {viewportBad.hydrationErrors}, 버려진 서버 요소{" "}
          {viewportBad.discardedNodes}였고, <code>useSyncExternalStore</code>에서는 오류 {viewportGood.hydrationErrors}, 버려진
          요소 {viewportGood.discardedNodes}였다.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>useEffect로 옮기기는 오류만 없앴다</strong>: 오류는 {effect.hydrationErrors}이지만 깜빡임이{" "}
            {effect.flash}로 남고 카드가 한 번 더 커밋된다({effect.commits}).
          </li>
          <li>
            <strong>렌더 중 읽기는 서버 HTML까지 버린다</strong>: 버려진 서버 요소 {bad.discardedNodes}에는 테마와 상관없는 영역이
            포함된다. 카드 커밋은 {bad.commits}로 effect({effect.commits})보다 적다. 복구 렌더가 서버 HTML을 버리고 처음부터
            한 번에 그리기 때문이다. 커밋 수는 적어도 서버 HTML 전체를 다시 만든 비용이고, 깜빡임은 {bad.flash}로
            effect({effect.flash})와 비슷하다.
          </li>
          <li>
            <strong>use(browser())의 버려진 서버 요소 {suspense.discardedNodes}는 오류가 아니다</strong>: 오류는{" "}
            {suspense.hydrationErrors}이다. 서버 HTML의 fallback이 실제 카드로 교체되면서 측정 영역 안의 요소가 DOM에서
            제거된 것을 센 값이다. 깜빡임 {suspense.flash}는 fallback이 보인 시간이라 effect와 비슷하다. 이 방법의 목적은
            깜빡임 제거가 아니라 불일치 제거다.
          </li>
        </ul>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <code>useSyncExternalStore</code>는 서버 스냅샷 값(1024px, 온라인)으로 먼저 그린 뒤 실제 값으로 바꾼다. 오류는
              없지만 그 값이 잠깐 보인다. 화면 크기에 따른 배치는 가능하면 CSS 미디어 쿼리로 처리해 JS 분기를 없애는 편이
              낫다.
            </li>
            <li>
              <code>use(browser())</code>는 깜빡임({suspense.flash})을 없애지 못하고 fallback을 먼저 보여 준다. 해당 영역은 서버 HTML에 없으므로 검색
              노출이 필요한 내용에는 쓰지 않는다.
            </li>
            <li>
              인라인 스크립트는 첫 페인트 전에 DOM만 고친다. 같은 값을 보여 주는 React 상태와 어긋나지 않도록 직접 같은
              출처에서 읽어야 하고, 이 스크립트는 첫 문서 로드에서만 실행된다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/hydration/time-random" className="underline underline-offset-4">
          ← 이전: 시간·난수·로케일
        </Link>
        <Link href="/topics/hydration/invalid-nesting" className="underline underline-offset-4">
          다음: 잘못된 HTML 중첩 →
        </Link>
      </PostFooter>
    </article>
  );
}
