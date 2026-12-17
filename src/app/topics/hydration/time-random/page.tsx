import Link from "next/link";
import { Callout, CodeBlock, MetricTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { DemoFrame } from "../_components/demo-frame";
import { METRIC as SHARED } from "../_components/metric-definitions";
import { MEASURE_ENV, MEASURED, METRIC, mainMetrics, randomMetrics } from "./_components/metrics";
import { SameInputDiagram } from "./_components/same-input-diagram";

const WRONG_EXTRA = [{ stat: "wrong", name: METRIC.wrongShown.name, description: METRIC.wrongShown.description }];

const BANNER_EXTRA = [{ stat: "banner", name: METRIC.serverBanner.name, description: METRIC.serverBanner.description }];

const cell = "py-2 pr-4 align-top";

export default function TimeRandomPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="Hydration · 09.1"
        title="시간·난수·로케일: 서버와 브라우저가 다른 값을 계산한다"
        summary={`같은 코드가 서버와 브라우저에서 각자의 시계, 시간대, 로케일로 실행되면 다른 문자열이 나온다. 작성 시각 하나가 하이드레이션 오류 ${MEASURED.bad.errors}과 버려진 서버 요소 ${MEASURED.bad.discardedNodes}를 만들었다. 시각을 prop으로 받고 로케일·시간대를 명시하거나 인라인 스크립트로 맞추면 둘 다 ${MEASURED.prop.errors}, ${MEASURED.prop.discardedNodes}이 된다.`}
      />

      <Section label="문제" title="서버는 UTC, 브라우저는 서울이다">
        <p>
          게시글에 작성 시각을 보여 주는 클라이언트 컴포넌트다. 시각은 <code>2026-06-15T18:00:00Z</code>로 고정되어
          있고, 렌더 중에 <code>toLocaleString()</code>으로 포맷한다. 현재 시각이 아니므로 Suspense 없이도 빌드된다.
          그런데 서버(Node, 시간대 UTC)와 브라우저(Asia/Seoul)는 각자의 설정으로 포맷한다.
        </p>
        <SameInputDiagram />
        <CodeBlock title="demo/hydration/time-random/_components/posted-at-bad.tsx" highlightLines={[6]}>{`
"use client";

export function PostedAtBad({ iso }: { iso: string }) {
  return (
    <time dateTime={iso}>
      {new Date(iso).toLocaleString(undefined, DATE_OPTIONS)}
    </time>
  );
}
`}</CodeBlock>
        <DemoFrame
          items={[{ path: "time-random/bad", label: "개선 전" }]}
          task="다시 불러오기를 누르고, 화면의 시각이 하이드레이션 전후로 어떻게 바뀌는지 보세요."
          extra={WRONG_EXTRA}
          height={230}
        />
        <p>
          서버 HTML에는 &quot;Jun 15, 2026, 6:00 PM&quot;이 들어 있다. 하이드레이션 때 브라우저가 계산한 값은
          &quot;2026. 6. 16. 오전 3:00&quot;이라 텍스트가 어긋나고, React는 불일치를 복구하려고 페이지 전체를 클라이언트에서
          다시 그린다. 시간과 상관없는 본문(<code>article</code>)까지 버려진다. 그동안 사용자는 날짜가 하루 틀린 시각을
          잠깐 본다.
        </p>
        <p>이런 코드는 현실에서 자주 나온다.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>게시글·댓글 작성 시각.</strong> 서버가 UTC로 돌면 한국 사용자에게는 9시간, 날짜까지 다르게 보인다.
          </li>
          <li>
            <strong>&quot;3분 전&quot; 같은 상대 시간.</strong> 서버가 렌더한 시점과 브라우저가 하이드레이션하는 시점 사이에
            시간이 흘러 값이 달라진다. <code>Date.now()</code>를 쓰므로 위에 Suspense가 없으면 빌드도 되지 않는다.
          </li>
          <li>
            <strong>가격의 통화·천 단위 구분.</strong> <code>Intl.NumberFormat()</code>을 로케일 없이 쓰면 사용자의 로케일에
            따라 구분 기호가 서버와 달라질 수 있다.
          </li>
          <li>
            <strong>랜덤 추천 배너, 플레이스홀더 색, 카운트다운.</strong> <code>Math.random()</code>이나 현재 시각을 렌더 중에
            쓰면 서버와 브라우저가 각자 다른 값을 만든다.
          </li>
        </ul>
        <Callout title="로컬 개발에서는 보이지 않는다">
          <code>pnpm dev</code>는 서버와 브라우저가 같은 기기라 시간대와 로케일이 같다. 배포하면 서버는 보통 UTC라서 그때서야
          터진다. 미리 잡으려면 서버만 다른 환경으로 실행한다. 예: <code>TZ=UTC LANG=ja_JP.UTF-8 pnpm dev</code>. 이 글의
          데모는 서버를 <code>TZ=UTC</code>로 실행해 이 차이를 재현한다.
        </Callout>

        <SubSection title="난수: Next는 불일치 대신 빈 fallback을 만든다">
          <p>
            <code>Math.random()</code>을 렌더 중에 쓰는 클라이언트 컴포넌트는 일반 SSR에서는 서버와 브라우저가 서로 다른 값을
            뽑아 불일치를 낸다. 그런데 Cache Components가 켜진 이 프로젝트에서는 그 컴포넌트를 <code>&lt;Suspense&gt;</code>{" "}
            안에 두지 않으면 빌드가 실패하고, 안에 두면 Next가 그 경계를 프리렌더하지 않는다. 서버 HTML에는 fallback만 담기고,
            브라우저가 처음으로 배너를 그린다. 즉 빌드 규칙이 불일치를 구조적으로 막는 대신 증상이 바뀐다. 서버 HTML에 배너가
            없고, fallback이 실제 배너로 교체되며 레이아웃이 움직인다.
          </p>
          <CodeBlock title="demo/hydration/time-random/random-bad/page.tsx" highlightLines={[3, 4, 5]}>{`
export default function Page() {
  return (
    <Suspense fallback={<Skeleton />}>
      <RandomBanner />
    </Suspense>
  );
}
`}</CodeBlock>
          <DemoFrame
            task="다시 불러오기를 누르고 배너가 처음부터 보이는지, 불러오는 중이 먼저 보이는지 두 페이지를 비교해 보세요."
            items={[
              { path: "time-random/random-bad", label: "클라이언트에서 뽑기" },
              { path: "time-random/random-good", label: "서버에서 한 번 뽑기" },
            ]}
            extra={BANNER_EXTRA}
            height={200}
          />
          <p>
            왼쪽은 서버 HTML에 배너가 없어 &quot;불러오는 중&quot;이 먼저 보인다(오류 패널은 0건). 오른쪽은 서버가 요청마다 한 번
            뽑아 HTML에 담으므로 처음부터 배너가 있다. 선택적 하이드레이션이 경계 단위로 일하는 방식은{" "}
            <Link href="/topics/suspense/streaming-hydration" className="underline">
              06.2
            </Link>
            에서 다뤘다.
          </p>
        </SubSection>
      </Section>

      <Section label="해결" title="값을 한 번만 정하거나, 두 환경이 쓰는 옵션을 못 박는다">
        <p>
          원인은 하나다. 렌더 함수가 <strong>실행 환경에 따라 결과가 달라지는 입력</strong>(시간대, 로케일, 현재 시각, 난수)을
          직접 읽는다. 하이드레이션은 서버 HTML과 첫 클라이언트 렌더가 같다고 가정하므로, 그 입력을 렌더 밖에서 정하거나 두
          환경이 같은 값을 보게 만들어야 한다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700">
              <tr>
                <th className={`${cell} font-medium`}>방법</th>
                <th className={`${cell} font-medium`}>언제 쓰나</th>
                <th className={`${cell} font-medium`}>깜빡임</th>
                <th className={`${cell} font-medium`}>SEO</th>
                <th className="py-2 font-medium">비용</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              <tr>
                <td className={cell}>1. prop + 명시적 옵션</td>
                <td className={cell}>모두에게 같은 형식·시간대로 보여도 될 때. 가장 기본</td>
                <td className={cell}>없음</td>
                <td className={cell}>값이 HTML에 들어감</td>
                <td className="py-2 align-top">추가 비용 없음. 사용자 시간대는 반영 안 됨</td>
              </tr>
              <tr>
                <td className={cell}>
                  2. <code>use(browser())</code> + Suspense
                </td>
                <td className={cell}>사용자 시간대로 보여야 하고, 잠깐 대체 라벨이 보여도 될 때</td>
                <td className={cell}>fallback이 보였다가 교체됨</td>
                <td className={cell}>fallback(서버 포맷 라벨)만 색인됨</td>
                <td className="py-2 align-top">그 경계는 브라우저에서만 렌더. 불일치 오류는 없음</td>
              </tr>
              <tr>
                <td className={cell}>3. 인라인 스크립트 + <code>suppressHydrationWarning</code></td>
                <td className={cell}>첫 페인트부터 사용자 시간대여야 할 때</td>
                <td className={cell}>없음(페인트 전에 교체)</td>
                <td className={cell}>서버 포맷 값이 HTML에 들어감</td>
                <td className="py-2 align-top">스크립트 하나 + 한 단계 억제. 범위를 좁게 써야 함</td>
              </tr>
              <tr>
                <td className={cell}>4. <code>useEffect</code>로 두 번 렌더</td>
                <td className={cell}>권하지 않음</td>
                <td className={cell}>있음(서버 값 → 브라우저 값)</td>
                <td className={cell}>서버 값만</td>
                <td className="py-2 align-top">추가 렌더 + 깜빡임. 문서도 2·3번을 먼저 권함</td>
              </tr>
            </tbody>
          </table>
        </div>

        <SubSection title="1. 서버에서 한 번 만들고, 같은 옵션을 쓴다">
          <p>
            시각은 prop으로 받고, 로케일과 <Term description="Asia/Seoul처럼 지역 이름으로 시간대를 가리키는 IANA 시간대 식별자. 서머타임 규칙까지 포함한다.">시간대</Term>를
            코드에 명시한다. 서버와 브라우저가 같은 입력으로 같은 함수를 부르므로 결과가 같다. 현재 시각이 필요하면 서버에서 한
            번 읽어 prop으로 넘기고, 난수도 서버에서 한 번 뽑아 넘긴다(난수 데모의 오른쪽 배너).
          </p>
          <CodeBlock title="demo/hydration/time-random/_components/posted-at-fixed.tsx" highlightLines={[6]}>{`
"use client";

export function PostedAtFixed({ iso }: { iso: string }) {
  return (
    <time dateTime={iso}>
      {new Date(iso).toLocaleString("ko-KR", { ...DATE_OPTIONS, timeZone: "Asia/Seoul" })}
    </time>
  );
}
`}</CodeBlock>
        </SubSection>

        <SubSection title="2. 사용자 시간대: use(browser()) + Suspense">
          <p>
            React 19.3의 <code>browser()</code>는 서버에서 그 컴포넌트를 멈춰 <code>fallback</code>을 HTML로 쓰게 한다.
            fallback에는 서버가 포맷한 대체 라벨을 두고, 브라우저가 사용자 값으로 교체한다. 불일치가 아니라 의도된 교체라 오류가
            나지 않는다. fallback만 색인된다는 점은 감안해야 한다.
          </p>
          <CodeBlock title="demo/hydration/time-random/_components/posted-at-browser.tsx">{`
export function PostedAtBrowser({ iso }: { iso: string }) {
  // 서버에서는 여기서 멈춰 가장 가까운 Suspense의 fallback이 HTML이 된다
  use(browser("작성 시각은 브라우저의 로케일·시간대로 포맷한다.")); // [!code highlight]

  return <time dateTime={iso}>{new Date(iso).toLocaleString(undefined, DATE_OPTIONS)}</time>;
}
`}</CodeBlock>
        </SubSection>

        <SubSection title="3. 첫 페인트부터 사용자 시간대: 인라인 스크립트">
          <p>
            서버가 쓴 글자를 HTML 파싱 중에 실행되는 스크립트가 페인트 전에 바꾼다. React는 DOM과 렌더 결과가 다르다는 것을
            알게 되므로 이 요소에만 <code>suppressHydrationWarning</code>을 붙여 &quot;DOM이 이긴다&quot;고 알려 준다.
          </p>
          <CodeBlock title="demo/hydration/time-random/_components/posted-at-script.tsx" highlightLines={[2, 7]}>{`
<>
  <time id={id} dateTime={iso} suppressHydrationWarning>
    {new Date(iso).toLocaleString(undefined, DATE_OPTIONS)}
  </time>
  {/* 파싱 중에 실행되어 첫 페인트 전에 글자를 바꾼다 */}
  <InlineScript
    html={\`{var n=document.getElementById(\${JSON.stringify(id)});if(n)n.textContent=new Date(\${JSON.stringify(iso)}).toLocaleString(undefined,\${options})}\`}
  />
</>
`}</CodeBlock>
          <p>
            방법 2·3의 데모다. 왼쪽부터 개선 전, 1번(prop + 명시적 옵션), 3번(인라인 스크립트), 2번(<code>use(browser())</code>)이다.
          </p>
          <DemoFrame
            task="다시 불러오기를 누르고 네 페이지의 오류 건수와 화면의 시각을 비교해 보세요."
            items={[
              { path: "time-random/bad", label: "개선 전" },
              { path: "time-random/good-prop", label: "1. prop + 옵션" },
              { path: "time-random/good-script", label: "3. 인라인 스크립트" },
              { path: "time-random/good-browser", label: "2. use(browser())" },
            ]}
            extra={WRONG_EXTRA}
            height={230}
          />
        </SubSection>

        <SubSection title="4. useEffect로 두 번 렌더하는 방법은 비추천">
          <p>
            <code>useEffect</code>에서 state를 바꿔 하이드레이션 뒤에 브라우저 값으로 교체하면 오류는 사라진다. 하지만 사용자는
            서버 값을 먼저 보고, 컴포넌트는 한 번 더 렌더되며, React Compiler 규칙(<code>set-state-in-effect</code>)도 이 패턴을
            경고한다. 같은 목적이면 2번이나 3번이 낫다.
          </p>
          <Callout title="suppressHydrationWarning은 한 단계만, 숨길 뿐이다">
            이 속성은 해당 요소의 텍스트·속성 차이만 눈감아 주고, 자식 요소의 불일치까지 덮지 않는다. 고치는 것이 아니라
            경고를 끄는 것이므로, 위처럼 값을 DOM에 먼저 맞추는 스크립트와 짝으로만 쓴다. 또한 스크립트는 처음 문서 로드에서만
            실행되므로 <code>&lt;Link&gt;</code> 이동 후 렌더에는 클라이언트 렌더 결과가 쓰인다(문서의 InlineScript 패턴).
          </Callout>
        </SubSection>
      </Section>

      <Section label="성과" title="오류와 버려진 서버 HTML이 사라지고, 잘못된 시각이 보이던 시간도 없어진다">
        <p>{MEASURE_ENV}</p>
        <MetricTable metrics={mainMetrics} beforeLabel="개선 전" afterLabel="1. prop + 옵션" />
        <p>방법별로 비교한 값이다. 2번의 버려진 서버 요소는 오류로 인한 복구가 아니라, fallback(UTC 라벨)이 실제 값으로 바뀌며 측정 영역 안 요소가 제거된 것이다(오류는 0건). 이때 &quot;내 시간대가 아닌 시각이 보인 시간&quot;은 fallback이 화면에 머문 시간이다. 오류·버려진 요소는 {SHARED.hydrationErrors.name}, {SHARED.discardedNodes.name} 지표와 같다.</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700">
              <tr>
                <th className="py-2 pr-4 font-medium">지표</th>
                <th className="py-2 pr-4 text-right font-medium">개선 전</th>
                <th className="py-2 pr-4 text-right font-medium">1. prop</th>
                <th className="py-2 pr-4 text-right font-medium">2. browser()</th>
                <th className="py-2 text-right font-medium">3. 스크립트</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 font-mono tabular-nums dark:divide-neutral-800">
              {(
                [
                  [SHARED.hydrationErrors.name, "errors"],
                  [SHARED.discardedNodes.name, "discardedNodes"],
                  [METRIC.wrongShown.name, "wrongMs"],
                ] as const
              ).map(([name, key]) => (
                <tr key={key}>
                  <td className="py-2 pr-4 font-sans">{name}</td>
                  <td className="py-2 pr-4 text-right">{MEASURED.bad[key]}</td>
                  <td className="py-2 pr-4 text-right">{MEASURED.prop[key]}</td>
                  <td className="py-2 pr-4 text-right">{MEASURED.browser[key]}</td>
                  <td className="py-2 text-right">{MEASURED.script[key]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>난수 사례다. 불일치 오류는 두 쪽 모두 나지 않는다. 차이는 서버가 보낸 HTML에 배너가 있느냐다(클라이언트에서 뽑으면 fallback만 있고 배너는 브라우저가 처음 그린다).</p>
        <MetricTable metrics={randomMetrics} beforeLabel="클라이언트에서 뽑기" afterLabel="서버에서 뽑기" />
        <Callout title="개선되지 않은 것">
          1번은 사용자의 시간대를 반영하지 못한다. 서울 시간대로 고정한 값이 다른 나라 사용자에게도 같게 보인다(이
          측정이 {MEASURED.prop.wrongMs}인 것은 측정 브라우저가 서울이기 때문이다). 2번은 fallback이 잠깐 보이고 크롤러는 fallback만 본다. 3번은
          서버 값이 HTML에 남지만 값 자체는 서버 시간대 기준이고, 스크립트와 억제 속성을 유지해야 한다. 또 &quot;3분 전&quot; 같은
          상대 시간은 시간이 흐르므로 처음 값을 맞추더라도 이후 갱신은 별도로 관리해야 한다.
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/hydration" className="hover:underline">
          ← Hydration 개요
        </Link>
        <Link href="/topics/hydration/browser-only" className="hover:underline">
          09.2 브라우저에만 있는 값 →
        </Link>
      </PostFooter>
    </article>
  );
}
