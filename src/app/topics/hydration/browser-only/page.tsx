import Link from "next/link";
import { Callout, CodeBlock, MeasureNote, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { DemoFrame } from "../_components/demo-frame";
import { FlashTimeline } from "./_components/flash-timeline";
import { METRIC } from "./_components/metrics";

const themeExtra = [
  { stat: "flash", ...METRIC.flash },
  { stat: "commits", ...METRIC.commits },
];

export default function BrowserOnlyPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="Hydration · 09.2"
        title="브라우저에만 있는 값: typeof window와 localStorage"
        summary={`서버에는 window도 localStorage도 없습니다. 렌더 중에 이 값을 읽으면 서버는 기본값으로, 브라우저는 실제 값으로 그려서 불일치가 생깁니다. 저장된 테마를 렌더 중에 읽던 카드는 하이드레이션 오류가 났고, 다크 테마를 저장해 둔 사용자에게 라이트 테마가 먼저 보였습니다. 인라인 스크립트로 바꾸자 오류도 깜빡임도 사라졌습니다.`}
      />

      <Section label="문제" title="저장된 다크 테마가 서버 HTML과 다르게 그려진다">
        <p>
          <code>typeof window !== &quot;undefined&quot;</code> 분기는 서버에서 나는 오류를 막을 뿐, 두 환경의 결과를
          같게 만들지는 못합니다. 서버는 <code>else</code> 쪽을, 브라우저는 <code>if</code> 쪽을 실행해서 첫 렌더 결과가
          달라집니다. 실제 서비스에서는 이런 코드가 자주 나옵니다.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>저장된 설정</strong>: <code>localStorage</code>의 테마, 접힌 사이드바, 마지막으로 연 탭을 렌더 중에
            읽습니다.
          </li>
          <li>
            <strong>최근 본 상품</strong>: <code>localStorage</code>·<code>sessionStorage</code>의 목록으로 첫 화면을 그립니다.
            서버는 빈 목록을 그립니다.
          </li>
          <li>
            <strong>화면 크기 분기</strong>: <code>window.innerWidth</code>나 <code>matchMedia</code>로 모바일·데스크톱 배치를
            고릅니다. 서버는 화면 크기를 모릅니다.
          </li>
          <li>
            <strong>환경 정보</strong>: <code>navigator.onLine</code>, <code>navigator.language</code>를 그대로 그립니다.
          </li>
        </ul>
        <p>
          아래 데모는 첫 번째 경우입니다. 카드가 <code>localStorage</code>의 테마를 읽어 라벨과 색을 정합니다. 먼저{" "}
          <strong>다크 테마 저장</strong>을 누르고 <strong>다시 불러오기</strong>를 누르세요. 서버가 보낸 &quot;라이트
          테마&quot; HTML과 브라우저가 그리려는 &quot;다크 테마&quot;가 서로 다릅니다. (하이드레이션이 무엇이고 불일치 때
          React가 무엇을 하는지는 <Link href="/topics/hydration" className="underline underline-offset-4">개요 글</Link>에
          있습니다.)
        </p>
        <p>
          아래 코드는 렌더 중에 <code>typeof window</code>로 분기해 저장된 테마를 읽는 카드입니다.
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
          오른쪽은 흔히 쓰는 해결 방법입니다. 렌더에서 읽지 않고 <code>useEffect</code>로 옮기면 오류는 사라집니다.
          하지만 JS가 로드되기 전까지는 서버 HTML(기본 테마)이 화면에 보이고, 로드된 뒤에야 저장된 테마로 바뀝니다. 아래는{" "}
          <code>useEffect</code>에서 테마를 읽는 카드입니다.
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
          두 데모는 같은 <code>localStorage</code>를 씁니다. 한쪽에서 저장하고, 양쪽 모두 다시 불러오기로 확인하세요.
          개발자 도구에서 CPU를 느리게 하면 깜빡임이 더 길게 보입니다.
        </p>
        <p>
          왼쪽은 하이드레이션 오류가 나고, 불일치와 상관없는 &quot;상품 상세&quot; 영역까지 서버 HTML이 버려집니다. 오른쪽은
          오류가 없지만 <Term description={METRIC.flash.description}>테마 깜빡임 시간</Term>이 남습니다. 오류가 없어도
          사용자는 라이트 테마가 먼저 보이는 화면을 봅니다.
        </p>
      </Section>

      <Section label="해결" title="값이 필요한 시점에 맞는 방법을 고른다">
        <p>
          원인은 하나입니다. 첫 렌더에서 서버가 쓸 수 없는 값을 읽습니다. 해결 방법은 네 가지입니다.
        </p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>첫 페인트 전에 DOM을 먼저 고칩니다.</li>
          <li>첫 렌더를 서버와 같은 값으로 시작합니다.</li>
          <li>서버 렌더를 건너뜁니다.</li>
          <li>서버가 읽을 수 있는 곳에 값을 둡니다.</li>
        </ol>
        <p>아래 도식은 이 방법이 첫 화면의 깜빡임에 주는 차이를 시간 순서로 보여 줍니다.</p>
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
                <td className="py-3 pr-4">기본값 HTML을 그대로 보냄</td>
                <td className="py-3">스크립트와 상태가 같은 출처를 읽도록 직접 맞춰야 함</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">useSyncExternalStore</td>
                <td className="py-3 pr-4">온라인 여부, 화면 크기처럼 계속 변하는 값</td>
                <td className="py-3 pr-4">서버 값으로 시작해 곧 실제 값으로 바뀜</td>
                <td className="py-3 pr-4">서버 값 HTML을 보냄</td>
                <td className="py-3">서버 스냅샷(기본값)을 정해야 함</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">use(browser()) + Suspense</td>
                <td className="py-3 pr-4">서버가 알 필요 없고 색인도 필요 없는 영역</td>
                <td className="py-3 pr-4">fallback이 먼저 보임</td>
                <td className="py-3 pr-4">HTML에는 fallback만 있음</td>
                <td className="py-3">경계가 필요하고 해당 영역은 SEO에서 빠짐</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">쿠키에 저장</td>
                <td className="py-3 pr-4">서버가 값을 알아야 할 때</td>
                <td className="py-3 pr-4">없음</td>
                <td className="py-3 pr-4">값이 반영된 HTML</td>
                <td className="py-3">요청 API를 읽어 정적 프리렌더를 잃음</td>
              </tr>
            </tbody>
          </table>
        </div>

        <SubSection title="1. 첫 페인트 전에 DOM을 먼저 바꾼다">
          <p>
            테마는 첫 페인트에서 이미 맞아야 합니다. 카드 요소 뒤에 인라인 스크립트를 두면 HTML을 파싱하는 동안 동기로
            실행되어 <code>data-theme</code>을 먼저 바꿉니다. 그러면 React가 하이드레이션할 때 서버가 쓴 값(<code>light</code>)과
            DOM의 값(<code>dark</code>)이 다릅니다. 이 속성에는 <code>suppressHydrationWarning</code>을 붙여 DOM의 값을
            그대로 두게 합니다. React 상태도 스크립트와 같은 출처를 읽는 lazy 초기화로 시작해야 이후 클릭 결과가 DOM과
            다르지 않습니다.
          </p>
          <p>
            아래 첫 번째 코드는 카드 뒤에 놓이는 스크립트이고, 두 번째 코드는 같은 출처에서 상태를 시작하는 카드입니다.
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
          <Callout title="suppressHydrationWarning은 그 요소의 경고만 끕니다">
            이 속성이 허용하는 불일치는 <strong>그 요소의 속성과 바로 아래 텍스트</strong>뿐입니다. 자식 컴포넌트의
            불일치는 허용하지 않습니다. 그래서 라벨은 텍스트를 바꾸는 대신 CSS 선택자로 고르게 했습니다. 또 이 속성은
            서버와 브라우저가 달라지는 원인을 고치지 않고 경고만 끕니다. 스크립트가 만든 값을 믿을 수 있는 곳에만
            쓰세요. 다른 불일치로 React가 서버 HTML을 버리면 스크립트가 고친 값도 함께 사라집니다(스크립트는 다시
            실행되지 않습니다).
          </Callout>
        </SubSection>

        <SubSection title="2. 계속 바뀌는 값은 useSyncExternalStore로 읽는다">
          <p>
            <code>window.innerWidth</code>나 <code>navigator.onLine</code>은 한 번 읽고 끝나는 값이 아니라 계속 바뀌는 외부
            저장소입니다. <code>useSyncExternalStore</code>의 세 번째 인자(<code>getServerSnapshot</code>)가 서버 렌더와
            하이드레이션 중에 쓰는 값입니다. 하이드레이션은 이 값으로 시작하므로 오류가 없고, 곧바로 실제 값으로
            갱신됩니다. 아래는 너비와 온라인 여부를 <code>useSyncExternalStore</code>로 읽는 코드입니다.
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
            task="다시 불러오기를 누르고, 브라우저 너비와 온라인 여부를 읽는 두 방식의 오류 건수를 비교해 보세요."
            items={[
              { path: "browser-only/viewport/bad", label: "렌더 중에 읽기" },
              { path: "browser-only/viewport/good", label: "useSyncExternalStore" },
            ]}
            height={170}
          />
          <p className="text-sm text-neutral-500">
            서버는 1024px, 온라인으로 그립니다. 왼쪽은 브라우저가 실제 너비로 첫 렌더를 해서 불일치가 납니다. 오른쪽은 오류
            없이 실제 너비로 바뀝니다. 개발자 도구에서 오프라인으로 바꾼 뒤 다시 불러와도 결과가 같습니다.
          </p>
        </SubSection>

        <SubSection title="3. 서버가 알 필요 없는 영역은 브라우저에서만 렌더한다">
          <p>
            저장된 초안을 읽는 편집기처럼 서버 HTML이 의미 없는 영역은 <code>use(browser())</code>로 서버 렌더를
            건너뜁니다. 서버 HTML에는 가장 가까운 <code>Suspense</code>의 fallback이 들어가고, 브라우저에서는 곧바로
            저장된 값으로 그립니다. 불일치가 생기지 않는 대신 그 영역은 HTML에 없습니다. 아래는 Suspense로 감싼 카드와
            <code>use(browser())</code>를 호출하는 카드입니다.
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
            <code>browser()</code>는 React 19.3의 API이고, 컴포넌트를 <code>Suspense</code>로 감싸야 합니다. 브라우저에서{" "}
            <code>browser()</code>는 <code>undefined</code>를 돌려주므로 fallback 없이 바로 그립니다.
          </p>
        </SubSection>

        <SubSection title="4. 서버가 읽을 수 있도록 쿠키에 저장한다">
          <p>
            <code>localStorage</code>와 달리 쿠키는 요청에 실려 오므로 서버가 <code>cookies()</code>로 읽고 맞는 테마의 HTML을
            보낼 수 있습니다. 대신 루트 레이아웃에서 읽으면 앱 전체가 정적 프리렌더를 잃습니다(Cache Components에서는 하위
            세그먼트가 블로킹됩니다). 정적 프리렌더를 유지하려면 쿠키를 서버가 아니라 위의 인라인 스크립트가 읽게 하세요.
          </p>
        </SubSection>

        <SubSection title="테마 데모로 두 방법 비교">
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
            왼쪽은 첫 화면부터 저장된 테마입니다. 오른쪽은 오류가 없지만 fallback이 먼저 보이다가 카드가 나타납니다.
          </p>
        </SubSection>
      </Section>

      <Section label="성과" title="오류와 깜빡임이 함께 사라졌다">
        <p>서버는 항상 라이트 테마로 렌더하고 브라우저에는 다크 테마가 저장된 상태에서 느린 네트워크로 카드를 열었습니다. 하이드레이션 오류가 났는지, 첫 페인트 뒤 라이트 테마가 얼마나 보였는지를 확인했습니다.</p>
        <OutcomeTable
          columns={["렌더 중 읽기", "useEffect로 옮기기", "인라인 스크립트", "use(browser())"]}
          rows={[
            {
              action: "저장된 다크 테마로 카드를 연다",
              results: [
                "하이드레이션 오류가 나고, 테마와 상관없는 영역까지 서버 HTML이 버려진 뒤 다시 그려집니다",
                "오류 없이 넘어갑니다",
                "오류 없이 서버 HTML이 그대로 쓰입니다",
                "오류 없이 넘어갑니다. fallback이 실제 카드로 교체됩니다",
              ],
            },
            {
              action: "화면의 테마를 본다",
              results: [
                "라이트 테마가 약 0.7초 보이다가 다크로 바뀝니다",
                "라이트 테마가 약 0.7초 보이다가 다크로 바뀝니다",
                "처음 보이는 화면부터 다크입니다. 깜빡임이 없습니다",
                "fallback이 약 0.7초 보이다가 다크 카드로 바뀝니다",
              ],
            },
          ]}
        />
        <MeasureNote />
        <p>
          <code>useEffect</code>와 <code>use(browser())</code>는 불일치만 없애고 깜빡임은 그대로 남깁니다. 오류가 사라져도
          사용자는 라이트 테마가 먼저 보이는 화면을 봅니다. 화면 크기·온라인 여부는 렌더 중에 읽으면 오류가 났고{" "}
          <code>useSyncExternalStore</code>로 읽으면 나지 않았습니다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <code>useSyncExternalStore</code>는 서버 스냅샷 값(1024px, 온라인)으로 먼저 그린 뒤 실제 값으로 바꿉니다. 오류는
              없지만 그 값이 잠깐 보입니다. 화면 크기에 따른 배치는 가능하면 CSS 미디어 쿼리로 처리해 JS 분기를 없애는 편이
              낫습니다.
            </li>
            <li>
              <code>use(browser())</code>는 깜빡임을 없애지 못하고 fallback을 먼저 보여 줍니다. 해당 영역은 서버 HTML에 없으므로 검색
              노출이 필요한 내용에는 쓰지 않습니다.
            </li>
            <li>
              인라인 스크립트는 첫 페인트 전에 DOM만 고칩니다. 같은 값을 보여 주는 React 상태가 스크립트와 다르지 않도록 같은
              출처에서 직접 읽어야 하고, 이 스크립트는 첫 문서 로드에서만 실행됩니다.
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
