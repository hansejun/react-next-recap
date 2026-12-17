import Link from "next/link";
import { Callout, CodeBlock, MetricTable, PostFooter, PostHeader, Section, type Metric, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { DemoFrame } from "../_components/demo-frame";
import { METRIC as SHARED } from "../_components/metric-definitions";
import { MEASURED, METRIC } from "./_components/metrics";

const { bad, boundary, fixed, change } = MEASURED;

const boundaryMetrics: Metric[] = [
  { ...SHARED.hydrationErrors, before: bad.hydrationErrors, after: boundary.hydrationErrors },
  { ...SHARED.discardedNodes, before: bad.discardedNodes, after: boundary.discardedNodes, change: change.discardedNodes },
  { ...METRIC.lostChars, before: bad.lostChars, after: boundary.lostChars, change: change.lostChars },
  { ...METRIC.longTask, before: bad.longTask, after: boundary.longTask, change: change.longTask },
];

const fixedMetrics: Metric[] = [
  { ...SHARED.hydrationErrors, before: bad.hydrationErrors, after: fixed.hydrationErrors },
  { ...SHARED.discardedNodes, before: bad.discardedNodes, after: fixed.discardedNodes },
  { ...METRIC.lostChars, before: bad.lostChars, after: fixed.lostChars },
  { ...METRIC.longTask, before: bad.longTask, after: fixed.longTask },
];

export default function BlastRadiusPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="Hydration · 09.6"
        title="불일치의 비용: 작은 차이가 페이지 전체를 다시 그린다"
        summary={`헤더 구석의 글자 하나만 달라도 React는 그 글자만 고치지 않고 가장 가까운 Suspense 경계(없으면 페이지 전체)의 서버 HTML을 버리고 처음부터 다시 그린다. 불일치를 Suspense로 격리하면 버려진 서버 요소가 ${bad.discardedNodes}에서 ${boundary.discardedNodes}로, 사라진 입력 글자가 ${bad.lostChars}에서 ${boundary.lostChars}로 줄고, 불일치를 없애면 오류 자체가 사라진다. 다만 가장 긴 작업은 줄지 않는다.`}
      />

      <Section label="문제" title="글자 하나가 입력창과 긴 목록까지 지운다">
        <p>
          상품 검색 페이지다. 헤더 구석에 서버 HTML과 브라우저 첫 렌더가 다른 작은 글자가 하나 있고(원인은{" "}
          <Link href="/topics/hydration/browser-only" className="underline underline-offset-4">
            09.2 브라우저에만 있는 값
          </Link>
          에서 다룬다), 그 아래에 입력창과 600행짜리 목록이 있다. 이 글자는 입력창과 아무 관계가 없다. 그런데 느린
          기기에서 페이지가 보이자마자 입력창에 글자를 치면 하이드레이션이 끝난 뒤 입력창이 비어 있다(측정에서는 친 12글자가 모두 사라졌다).
        </p>
        <CodeBlock title="demo/hydration/blast-radius/_components/badges.tsx">{`
export function MismatchBadge() {
  return (
    <span data-probe="badge">
      {/* 서버에서는 "서버", 브라우저 첫 렌더에서는 "브라우저" */}
      {typeof window === "undefined" ? "서버" : "브라우저"}
    </span>
  );
}
`}</CodeBlock>
        <CodeBlock title="demo/hydration/blast-radius/bad/page.tsx">{`
// Suspense 경계가 없다
export default function BadPage() {
  return <BlastPage badge={<MismatchBadge />} />; // [!code highlight]
}
`}</CodeBlock>
        <p>
          아래 왼쪽 페이지에서 &quot;다시 불러오기&quot;를 누르고 곧바로 입력창에 글자를 쳐 보자. 글자가 보이다가
          하이드레이션이 끝나는 순간 입력창이 비고 포커스도 사라진다. 패널의{" "}
          <Term description={METRIC.lostChars.description}>{METRIC.lostChars.name}</Term>이 이를 센다. 친 글자는 인라인 스크립트가
          keydown으로 세어 두고, 하이드레이션 뒤 입력창에 남은 글자 수와 비교한다(친 글자 중 남지 않은 글자).
        </p>
        <DemoFrame
          task="다시 불러오기를 누르고 곧바로 아래 페이지의 입력창에 글자를 쳐 보세요. 하이드레이션이 끝나는 순간 입력창이 비는지 보세요."
          items={[{ path: "blast-radius/bad", label: "경계 없음" }]}
          extra={[
            { stat: "typed", name: "친 글자", description: "인라인 스크립트가 keydown으로 센, 지금까지 친 글자 수." },
            { stat: "lost", name: METRIC.lostChars.name, description: METRIC.lostChars.description },
            { stat: "longTask", name: METRIC.longTask.name, description: METRIC.longTask.description },
          ]}
          height={380}
        />
        <p>
          입력창만 문제가 아니다. 서버 HTML의 DOM 요소를 새 요소로 교체하므로, 요소가 들고 있던 상태가 모두 초기화된다.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>입력값·체크박스·라디오 선택.</strong> 하이드레이션 전에 사용자가 바꾼 값은 DOM에만 있고 React 코드는
            모른다. 새 요소는 서버가 보낸 초기값으로 시작한다.
          </li>
          <li>
            <strong>포커스·스크롤 위치·선택 영역.</strong> 긴 목록을 내려 보던 사용자의 스크롤이 맨 위로 돌아가고,
            입력 중이던 커서도 사라진다.
          </li>
          <li>
            <strong>
              <code>{"<details>"}</code> 열림, 재생 중인 <code>{"<video>"}</code>.
            </strong>{" "}
            열어 둔 아코디언이 닫히고 영상이 처음부터 다시 로드된다.
          </li>
          <li>
            <strong>인라인 스크립트로 고쳐 둔 다른 요소.</strong> 테마 클래스나 날짜 문자열처럼 React보다 먼저 실행되는
            스크립트로 맞춰 둔 값은, 그 요소가 버려진 영역 안에 있으면 사라진다. 스크립트는 다시 실행되지 않는다(
            <Link href="/topics/hydration/external-dom" className="underline underline-offset-4">
              09.4
            </Link>
            ).
          </li>
        </ul>
        <p>
          다시 그리는 비용도 있다. 서버 HTML을 쓰지 못하니 하이드레이션 시도, 불일치 발견, 클라이언트 렌더링을 처음부터
          한 번 더 하는 순서가 된다. 600행 목록은 이 작업을 모두 한 덩어리로 겪고, 한 작업이 길어질수록 그동안의 입력을
          처리하지 못한다.
        </p>
      </Section>

      <Section label="해결" title="근본은 불일치 제거, 방어는 경계로 범위 줄이기">
        <p>
          React의 복구 규칙은 단순하다. 하이드레이션 중 불일치를 만나면 오류를 보고하고, <strong>그 불일치를 감싼 가장
          가까운 Suspense 경계</strong>(없으면 루트)의 서버 HTML을 버린 뒤 그 경계 안을 클라이언트에서 다시 렌더링한다.
          요소 하나만 고치는 기능은 없다. 하이드레이션이 무엇이고 불일치 때 React가 무엇을 하는지는{" "}
          <Link href="/topics/hydration" className="underline underline-offset-4">
            개요 글
          </Link>
          에, 경계 단위로 하이드레이션하는 원리는{" "}
          <Link href="/topics/suspense/streaming-hydration" className="underline underline-offset-4">
            06.2 스트리밍 SSR과 선택적 하이드레이션
          </Link>
          에 있다. 그래서 대응은 세 단계다.
        </p>
        <SubSection title="1. 근본 해결: 불일치를 없앤다">
          <p>
            서버와 첫 렌더가 같은 값을 내게 하고, 브라우저에서만 알 수 있는 값은 하이드레이션이 끝난 뒤에 반영한다. 오류가
            없으면 버려지는 것도 없다. 원인별 방법은 앞선 글(
            <Link href="/topics/hydration/time-random" className="underline underline-offset-4">
              09.1
            </Link>
            ,{" "}
            <Link href="/topics/hydration/browser-only" className="underline underline-offset-4">
              09.2
            </Link>
            ,{" "}
            <Link href="/topics/hydration/invalid-nesting" className="underline underline-offset-4">
              09.3
            </Link>
            )에서 다뤘다. 이 데모는 <code>useSyncExternalStore</code>의 서버 스냅샷으로 해결했다.
          </p>
          <CodeBlock title="demo/hydration/blast-radius/_components/badges.tsx">{`
export function FixedBadge() {
  const label = useSyncExternalStore(
    subscribe,
    () => "브라우저",
    // 서버와 하이드레이션 중에는 서버 스냅샷을 쓴다
    () => "서버", // [!code highlight]
  );
  return <span data-probe="badge">{label}</span>;
}
`}</CodeBlock>
        </SubSection>
        <SubSection title="2. 방어: 불일치 가능성이 있는 곳을 경계로 격리한다">
          <p>
            외부 데이터나 서드파티 코드처럼 불일치를 완전히 막기 어려운 부분은{" "}
            <code>{"<Suspense>"}</code>로 감싼다. 불일치가 나도 그 경계 안만 다시 그려지고 입력창과 목록은 서버 HTML을
            유지한다.
          </p>
          <CodeBlock title="demo/hydration/blast-radius/boundary/page.tsx" highlightLines={[4, 6]}>{`
export default function BoundaryPage() {
  return (
    <BlastPage
      badge={
        <Suspense fallback={null}>
          <MismatchBadge />
        </Suspense>
      }
    />
  );
}
`}</CodeBlock>
          <p>
            경계는 오류를 없애지 않는다. 오류는 여전히 1건 보고되고, 그 경계 안은 다시 그려진다. 줄어드는 것은 피해
            범위뿐이다.
          </p>
          <DemoFrame
            task="다시 불러오기를 누른 뒤, 두 페이지에서 서버 HTML이 버려진 영역(다시 그린 영역)이 어떻게 다른지 비교해 보세요."
            items={[
              { path: "blast-radius/bad", label: "경계 없음" },
              { path: "blast-radius/boundary", label: "불일치만 Suspense로 격리" },
            ]}
            extra={[
              { stat: "lost", name: METRIC.lostChars.name, description: METRIC.lostChars.description },
              { stat: "longTask", name: METRIC.longTask.name, description: METRIC.longTask.description },
            ]}
            height={380}
          />
          <p>
            왼쪽은 &quot;다시 그린 영역&quot;에 <code>search</code>, <code>list</code>, <code>badge</code>가 모두 나온다. 오른쪽은{" "}
            <code>badge</code> 하나뿐이다. 경계 안의 배지 <code>{"<span>"}</code> 하나만 버려지고 클라이언트에서 다시
            그려졌다. 입력창은 그대로고 목록의 스크롤도 유지된다.</p>
        </SubSection>

        <SubSection title="3. suppressHydrationWarning은 숨길 뿐 고치지 않는다">
          <p>
            <code>suppressHydrationWarning</code>을 붙이면 그 요소 <strong>한 단계의 텍스트와 속성</strong> 불일치를 React가
            무시한다. 오류도 없고 다시 그리지도 않는다. 대신 React는 클라이언트 값을 DOM에 반영하지 않으므로{" "}
            <strong>서버가 그린 값이 그대로 남는다</strong>(DOM이 이긴다). 자식 요소의 불일치까지 가려 주지는 않는다.
            아래 데모의 글자는 브라우저 첫 렌더가 &quot;브라우저&quot;인데도 &quot;서버&quot;로 남는다.
          </p>
          <CodeBlock title="demo/hydration/blast-radius/_components/badges.tsx">{`
export function SuppressedBadge() {
  return (
    <span
      data-probe="badge"
      suppressHydrationWarning // [!code highlight]
    >
      {typeof window === "undefined" ? "서버" : "브라우저"}
    </span>
  );
}
`}</CodeBlock>
          <DemoFrame
            task="다시 불러오기를 누르고 두 페이지의 오류 건수와 화면의 글자를 비교해 보세요. 경고만 가렸는지, 불일치를 없앴는지가 다릅니다."
            items={[
              { path: "blast-radius/suppress", label: "suppressHydrationWarning" },
              { path: "blast-radius/fixed", label: "불일치 제거" },
            ]}
            extra={[{ stat: "badge", name: "화면의 글자", description: "헤더 구석 요소가 지금 화면에 보여 주는 글자." }]}
            height={380}
          />
          <Callout title="suppressHydrationWarning을 쓸 때">
            의도된 불일치가 있고 값이 &quot;서버 값이 남아도 된다&quot;거나, 인라인 스크립트가 이미 올바른 값을 DOM에
            넣어 둔 경우(테마, 날짜 표시)에만 쓴다. 이때도 한 단계만 가려 주므로 가능한 한 작은 요소에 붙인다. 틀린 값을
            가리기 위해 쓰면 사용자에게 틀린 값이 그대로 보인다.
          </Callout>

          <Callout title="운영 팁: 프로덕션에서 하이드레이션 오류 수집하기">
            프로덕션에서는 오류가 &quot;Minified React error #418&quot; 같은 번호로만 나오고, 사용자는 화면이 잠깐 깜빡이는
            것 말고는 눈치채지 못한다. 그래서 수집이 필요하다. React 19는 이런 복구 가능한 오류를 브라우저의{" "}
            <code>window</code> <code>error</code> 이벤트로 보고하므로, Next의{" "}
            <code>instrumentation-client.ts</code>(하이드레이션 전에 실행되는 파일)에서 이 이벤트를 들으면 수집할 수
            있다. 이 글의 측정 장치도 같은 원리다. 메시지에 <code>hydrat</code>나 <code>#418</code>이 있는 것만 골라 보내면
            된다.
            <CodeBlock title="instrumentation-client.ts">{`
window.addEventListener("error", (event) => {
  const message = String(event.error?.message ?? event.message);
  // 하이드레이션 관련 오류만 수집한다
  if (/hydrat|#418|#423|#425/i.test(message)) { // [!code highlight]
    navigator.sendBeacon("/api/hydration-error", JSON.stringify({ message, url: location.href }));
  }
});
`}</CodeBlock>
            <span className="mt-2 block text-xs text-neutral-500">
              Next 문서(<code>instrumentation-client</code>)는 이 파일에서 <code>window</code>의 <code>error</code> 이벤트를
              듣는 방식을 예시로 든다. React의 <code>hydrateRoot</code> 옵션(<code>onRecoverableError</code>)도 있지만, 루트
              하이드레이션을 Next가 맡고 있어 이 프로젝트에서는 쓰지 않았다.
            </span>
          </Callout>
        </SubSection>
      </Section>

      <Section label="성과" title="피해 범위를 줄이고, 불일치를 없애면 비용이 사라진다">
        <p>같은 페이지에서 불일치를 Suspense로 격리했을 때와 불일치를 없앴을 때를 경계 없는 기준과 비교했다.</p>
        <SubSection title="경계 없음 → 불일치만 Suspense로 격리">
          <MetricTable metrics={boundaryMetrics} beforeLabel="경계 없음" afterLabel="Suspense 격리" />
        </SubSection>
        <SubSection title="경계 없음 → 불일치 제거">
          <MetricTable metrics={fixedMetrics} beforeLabel="경계 없음" afterLabel="불일치 제거" />
          <p className="text-xs text-neutral-500">
            측정 환경: 프로덕션 빌드, Chromium(Playwright), CPU 4배 감속 · 지연 150ms/1.6Mbps 네트워크 · 600행 목록(행당
            계산 포함) · 페이지가 보이자마자(domcontentloaded) 입력창에 12글자를 60ms 간격으로 입력 · 각 variant 5회 중앙값
          </p>
          <Callout title="개선되지 않은 것">
            <ul className="list-disc space-y-1 pl-5">
              <li>최장 Long Task는 거의 줄지 않았다({change.longTask}). 이 목록은 하이드레이션 자체가 1.1초 가까이 걸려서, 서버 HTML을 버리고 다시 그리는 비용이 최장 값에 드러나지 않았다. 불일치를 없애도(불일치 제거) 같은 값이다. 이 글의 개선은 &quot;작업이 짧아졌다&quot;가 아니라 &quot;입력과 상태를 잃지 않는다&quot;이고, 목록 하이드레이션이 무거운 문제는 06.2의 경계 분할이 따로 해결한다.</li>
              <li>경계로 격리해도 하이드레이션 오류는 1건 그대로 보고된다. 줄어든 것은 피해 범위뿐이고, 격리한 부분은 여전히
                서버 HTML 없이 다시 그려져 깜빡일 수 있다.</li>
              <li>경계 안에 입력창이 들어 있으면 그 입력창은 똑같이 비워진다. 경계는 &quot;불일치와 가까운 최소 단위&quot;로 좁게 잡아야 한다.</li>
              <li>하이드레이션이 오래 걸려서 생기는 입력 유실은 불일치와 별개로 남는다. 입력창이 하이드레이션되기 전에
                친 글자는 React가 모르는 값이라, 불일치가 없어도 상태와 어긋날 수 있다.</li>
            </ul>
          </Callout>
        </SubSection>
      </Section>

      <PostFooter>
        <Link href="/topics/hydration/unstable-id" className="underline underline-offset-4">
          ← 이전: 렌더마다 달라지는 ID
        </Link>
        <Link href="/topics/hydration" className="underline underline-offset-4">
          다음: Hydration 개요 →
        </Link>
      </PostFooter>
    </article>
  );
}
