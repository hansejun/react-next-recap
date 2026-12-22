import Link from "next/link";
import { Callout, CodeBlock, MeasureNote, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { DemoFrame } from "../_components/demo-frame";
import { METRIC } from "./_components/metrics";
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
        summary={`같은 코드가 서버와 브라우저에서 각자의 시계, 시간대, 로케일로 실행되면 다른 문자열이 나옵니다. 작성 시각 하나 때문에 하이드레이션 오류가 나고 서버 요소가 버려졌습니다. 시각을 prop으로 받고 로케일·시간대를 명시하거나 인라인 스크립트로 맞추면 오류와 버려지는 요소가 모두 없어집니다.`}
      />

      <Section label="문제" title="서버는 UTC로, 브라우저는 서울 시간대로 포맷한다">
        <p>
          게시글의 작성 시각을 보여 주는 클라이언트 컴포넌트입니다. 시각은 <code>2026-06-15T18:00:00Z</code>로 고정되어
          있고, 렌더 중에 <code>toLocaleString()</code>으로 포맷합니다. 현재 시각이 아니므로 Suspense 없이도 빌드됩니다.
          그런데 서버(Node, 시간대 UTC)와 브라우저(Asia/Seoul)는 각자의 설정으로 포맷합니다. 아래 도식은 같은 입력이
          두 환경에서 다른 문자열이 되는 과정입니다.
        </p>
        <SameInputDiagram />
        <p>아래 코드는 <code>toLocaleString()</code>을 로케일과 시간대 없이 렌더 중에 호출합니다.</p>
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
          서버 HTML에는 &quot;Jun 15, 2026, 6:00 PM&quot;이 들어 있습니다. 하이드레이션 때 브라우저가 계산한 값은
          &quot;2026. 6. 16. 오전 3:00&quot;이라서 텍스트가 서로 다릅니다. 그러면 React는 불일치를 복구하려고 페이지
          전체를 클라이언트에서 다시 그립니다. 시간과 상관없는 본문(<code>article</code>)까지 버려집니다. 그동안
          사용자는 날짜가 하루 틀린 시각을 잠깐 봅니다.
        </p>
        <p>이런 코드는 실제 서비스에서 자주 나옵니다.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>게시글·댓글 작성 시각.</strong> 서버가 UTC로 돌면 한국 사용자에게는 9시간 차이가 나고, 날짜까지 다르게 보일 수 있습니다.
          </li>
          <li>
            <strong>&quot;3분 전&quot; 같은 상대 시간.</strong> 서버가 렌더한 시점과 브라우저가 하이드레이션하는 시점 사이에
            시간이 흘러 값이 달라집니다. <code>Date.now()</code>를 쓰므로 위에 Suspense가 없으면 빌드도 되지 않습니다.
          </li>
          <li>
            <strong>가격의 통화·천 단위 구분.</strong> <code>Intl.NumberFormat()</code>을 로케일 없이 쓰면 사용자의 로케일에
            따라 구분 기호가 서버와 달라집니다.
          </li>
          <li>
            <strong>랜덤 추천 배너, 플레이스홀더 색, 카운트다운.</strong> <code>Math.random()</code>이나 현재 시각을 렌더 중에
            쓰면 서버와 브라우저가 각자 다른 값을 만듭니다.
          </li>
        </ul>
        <Callout title="개발 서버에서는 오류가 나지 않습니다">
          <code>pnpm dev</code>는 서버와 브라우저가 같은 기기에서 돌아서 시간대와 로케일이 같습니다. 배포하면 서버는
          보통 UTC로 돌기 때문에 그때서야 오류가 나타납니다. 미리 확인하려면 서버만 다른 환경으로 실행하세요. 예:{" "}
          <code>TZ=UTC LANG=ja_JP.UTF-8 pnpm dev</code>. 이 글의 데모는 서버를 <code>TZ=UTC</code>로 실행해서 이 차이를
          재현합니다.
        </Callout>

        <SubSection title="난수는 불일치 대신 fallback만 있는 서버 HTML을 만든다">
          <p>
            <code>Math.random()</code>을 렌더 중에 쓰는 클라이언트 컴포넌트는 일반 SSR에서 서버와 브라우저가 서로 다른 값을
            뽑아 불일치를 냅니다. 그런데 Cache Components를 켠 이 프로젝트에서는 그 컴포넌트를{" "}
            <code>&lt;Suspense&gt;</code> 안에 두지 않으면 빌드가 실패합니다. 안에 두면 Next가 그 경계를 프리렌더하지
            않으므로 서버 HTML에는 fallback만 담기고, 브라우저가 처음으로 배너를 그립니다. 즉 빌드 규칙이 불일치를
            막는 대신 증상이 바뀝니다. 서버 HTML에 배너가 없고, fallback이 실제 배너로 교체되면서 레이아웃이 움직입니다.
          </p>
          <p>
            아래는 <code>Math.random()</code>을 쓰는 <code>RandomBanner</code>를 Suspense로 감싼 페이지입니다.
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
            왼쪽은 서버 HTML에 배너가 없어서 &quot;불러오는 중&quot;이 먼저 보입니다(오류는 0건). 오른쪽은 서버가 요청마다 한
            번 뽑아 HTML에 담으므로 처음부터 배너가 있습니다. 선택적 하이드레이션이 경계 단위로 동작하는 방식은{" "}
            <Link href="/topics/suspense/streaming-hydration" className="underline">
              06.2
            </Link>
            에서 다뤘습니다.
          </p>
        </SubSection>
      </Section>

      <Section label="해결" title="값을 서버에서 한 번만 정하거나, 두 환경에 같은 옵션을 명시한다">
        <p>
          원인은 하나입니다. 렌더 함수가 <strong>실행 환경에 따라 결과가 달라지는 입력</strong>(시간대, 로케일, 현재 시각,
          난수)을 직접 읽습니다. 하이드레이션은 서버 HTML과 첫 클라이언트 렌더가 같다고 가정합니다. 그러므로 그 입력을
          렌더 밖에서 정하거나, 두 환경이 같은 값을 보게 해야 합니다. 방법은 네 가지입니다.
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
                <td className={cell}>모두에게 같은 형식·시간대로 보여도 될 때. 기본 방법</td>
                <td className={cell}>없음</td>
                <td className={cell}>값이 HTML에 들어감</td>
                <td className="py-2 align-top">추가 비용 없음. 사용자 시간대는 반영되지 않음</td>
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
                <td className="py-2 align-top">스크립트 하나와 경고 억제. 억제 범위를 좁게 써야 함</td>
              </tr>
              <tr>
                <td className={cell}>4. <code>useEffect</code>로 두 번 렌더</td>
                <td className={cell}>권하지 않는 방법</td>
                <td className={cell}>있음(서버 값 → 브라우저 값)</td>
                <td className={cell}>서버 값만</td>
                <td className="py-2 align-top">추가 렌더 + 깜빡임. 문서도 2·3번을 먼저 권함</td>
              </tr>
            </tbody>
          </table>
        </div>

        <SubSection title="1. 서버에서 한 번 만들고 같은 옵션을 쓴다">
          <p>
            시각은 prop으로 받고, 로케일과 <Term description="Asia/Seoul처럼 지역 이름으로 시간대를 가리키는 IANA 시간대 식별자. 서머타임 규칙까지 포함합니다.">시간대</Term>를
            코드에 명시합니다. 서버와 브라우저가 같은 입력으로 같은 함수를 부르므로 결과가 같습니다. 현재 시각이 필요하면
            서버에서 한 번 읽어 prop으로 넘기고, 난수도 서버에서 한 번 뽑아 넘깁니다(난수 데모의 오른쪽 배너).
          </p>
          <p>
            아래 코드는 로케일과 시간대를 코드에 적은 <code>PostedAtFixed</code>입니다.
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
            React 19.3의 <code>browser()</code>는 서버에서 그 컴포넌트를 멈추고 <code>fallback</code>을 HTML로
            쓰게 합니다. fallback에는 서버가 포맷한 대체 라벨을 두고, 브라우저가 그것을 사용자 값으로 교체합니다.
            불일치가 아니라 의도된 교체라서 오류가 나지 않습니다. 다만 검색 엔진에는 fallback만 색인됩니다.
          </p>
          <p>
            아래 코드는 <code>use(browser())</code>를 호출해 서버 렌더를 멈추는 <code>PostedAtBrowser</code>입니다.
          </p>
          <CodeBlock title="demo/hydration/time-random/_components/posted-at-browser.tsx">{`
export function PostedAtBrowser({ iso }: { iso: string }) {
  // 서버에서는 여기서 멈춰 가장 가까운 Suspense의 fallback이 HTML이 된다
  use(browser("작성 시각은 브라우저의 로케일·시간대로 포맷한다.")); // [!code highlight]

  return <time dateTime={iso}>{new Date(iso).toLocaleString(undefined, DATE_OPTIONS)}</time>;
}
`}</CodeBlock>
        </SubSection>

        <SubSection title="3. 인라인 스크립트로 첫 화면부터 사용자 시간대를 보여 준다">
          <p>
            HTML을 파싱하는 중에 실행되는 스크립트가, 서버가 쓴 글자를 첫 페인트 전에 바꿉니다. 그러면 DOM과 React의
            렌더 결과가 달라집니다. 그래서 이 요소에만 <code>suppressHydrationWarning</code>을 붙여, 차이를 알면서도
            DOM의 글자를 그대로 두라고 React에 알려 줍니다.
          </p>
          <p>
            아래 코드는 <code>time</code> 요소에 억제 속성을 붙이고, 바로 뒤에 글자를 바꾸는 스크립트를 두는{" "}
            <code>PostedAtScript</code>입니다.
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
            아래 데모는 개선 전과 세 가지 방법을 나란히 보여 줍니다. 왼쪽부터 개선 전, 1번(prop + 명시적 옵션), 3번(인라인
            스크립트), 2번(<code>use(browser())</code>)입니다.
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

        <SubSection title="4. useEffect로 두 번 렌더하는 방법은 권하지 않는다">
          <p>
            <code>useEffect</code>에서 state를 바꿔 하이드레이션 뒤에 브라우저 값으로 교체하면 오류는 사라집니다. 하지만
            사용자는 서버 값을 먼저 보고, 컴포넌트는 한 번 더 렌더됩니다. React Compiler 규칙(
            <code>set-state-in-effect</code>)도 이 패턴을 경고합니다. 같은 목적이면 2번이나 3번이 낫습니다.
          </p>
          <Callout title="suppressHydrationWarning은 그 요소의 경고만 끕니다">
            이 속성은 해당 요소의 텍스트·속성 차이 경고만 끄고, 자식 요소의 불일치 경고는 끄지 않습니다. 불일치를
            고치는 것이 아니므로, 위처럼 값을 DOM에 먼저 맞추는 스크립트와 함께 쓸 때만 사용합니다. 또한 스크립트는
            처음 문서 로드에서만 실행됩니다. 그래서 <code>&lt;Link&gt;</code> 이동 뒤에는 클라이언트 렌더 결과가
            쓰입니다(문서의 InlineScript 패턴).
          </Callout>
        </SubSection>
      </Section>

      <Section label="성과" title="오류가 사라지고, 방법에 따라 잘못된 시각이 보이던 시간도 사라진다">
        <p>서버는 UTC, 브라우저는 서울 시간대인 상태에서 느린 네트워크로 작성 시각이 있는 페이지를 열었습니다. 하이드레이션 오류가 났는지, 화면에 어떤 시각이 얼마나 머물렀는지를 확인했습니다.</p>
        <OutcomeTable
          columns={["개선 전", "1. prop + 명시적 옵션", "2. browser() + Suspense", "3. 인라인 스크립트"]}
          rows={[
            {
              action: "페이지를 연다",
              results: [
                "하이드레이션 오류가 나고 서버가 보낸 요소가 버려집니다",
                "오류 없이 서버 HTML이 그대로 쓰입니다",
                "오류 없이 넘어갑니다. 시각 글자가 들어갈 영역만 다시 그려집니다",
                "오류 없이 서버 HTML이 그대로 쓰입니다",
              ],
            },
            {
              action: "작성 시각을 본다",
              results: [
                "서버(UTC) 기준 시각이 약 0.8초 보이다가 브라우저 시간대의 시각으로 바뀝니다",
                "처음 보이는 화면부터 명시한 시간대의 시각입니다. 바뀌는 순간이 없습니다",
                "fallback 글자가 약 0.8초 보이다가 브라우저 시간대의 시각으로 바뀝니다",
                "처음 보이는 화면부터 브라우저 시간대의 시각입니다. 바뀌는 순간이 없습니다",
              ],
            },
          ]}
        />
        <MeasureNote />
        <p>난수 사례는 오류가 아니라 서버 HTML의 내용이 달랐습니다. 클라이언트에서 뽑으면 서버 HTML에는 fallback만 있고, 배너는 브라우저가 처음 그립니다. 서버에서 한 번 뽑아 내려 주면 배너가 서버 HTML에 처음부터 들어 있습니다. 두 경우 모두 하이드레이션 오류는 나지 않았습니다.</p>
        <Callout title="개선되지 않은 것">
          1번은 사용자의 시간대를 반영하지 못합니다. 서울 시간대로 고정한 값이 다른 나라 사용자에게도 같게 보입니다(측정에서 바뀌는 순간이 없었던 것은 측정 브라우저가 서울 시간대였기 때문입니다). 2번은 fallback이 잠깐 보이고, 크롤러는 fallback만 봅니다. 3번은
          서버 값이 HTML에 남는데 그 값은 서버 시간대 기준이고, 스크립트와 억제 속성을 계속 유지해야 합니다. 또 &quot;3분 전&quot; 같은
          상대 시간은 시간이 흐르므로, 처음 값을 맞춰도 이후 갱신은 따로 관리해야 합니다.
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
