import Link from "next/link";
import { Callout, CodeBlock, MeasureNote, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { DemoFrame } from "../_components/demo-frame";
import { METRIC } from "./_components/metrics";

export default function BlastRadiusPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="Hydration · 09.6"
        title="불일치의 비용: 작은 차이가 페이지 전체를 다시 그린다"
        summary={`헤더 구석의 글자 하나만 달라도 React는 그 글자만 고치지 않고, 가장 가까운 Suspense 경계(없으면 페이지 전체)의 서버 HTML을 버리고 처음부터 다시 그립니다. 불일치를 Suspense로 격리하면 버려지는 서버 HTML이 페이지 전체에서 그 요소 하나로 줄고, 사라지던 입력 글자도 0이 됩니다. 불일치를 없애면 오류 자체가 사라집니다. 다만 가장 긴 작업은 줄지 않습니다.`}
      />

      <Section label="문제" title="글자 하나가 입력창과 긴 목록까지 지운다">
        <p>
          상품 검색 페이지가 있습니다. 헤더 구석에 서버 HTML과 브라우저 첫 렌더가 다른 작은 글자가 하나 있고(원인은{" "}
          <Link href="/topics/hydration/browser-only" className="underline underline-offset-4">
            09.2 브라우저에만 있는 값
          </Link>
          에서 다뤘습니다), 그 아래에 입력창과 600행짜리 목록이 있습니다. 이 글자는 입력창과 아무 관계가 없습니다. 그런데
          느린 기기에서 페이지가 보이자마자 입력창에 글자를 치면, 하이드레이션이 끝난 뒤 입력창이 비어 있습니다(측정에서는
          친 글자가 모두 사라졌습니다). 아래 코드는 서버와 브라우저에서 다른 글자를 그리는 <code>MismatchBadge</code>와, 이
          배지를 Suspense 경계 없이 쓰는 페이지입니다.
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
          아래 페이지에서 &quot;다시 불러오기&quot;를 누르고 곧바로 입력창에 글자를 쳐 보세요. 글자가 보이다가
          하이드레이션이 끝나는 순간 입력창이 비고 포커스도 사라집니다. 패널의{" "}
          <Term description={METRIC.lostChars.description}>{METRIC.lostChars.name}</Term>이 이를 셉니다. 인라인 스크립트가
          keydown으로 친 글자 수를 세고, 하이드레이션 뒤 입력창에 남은 글자 수와 비교해 남지 않은 글자를 계산합니다.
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
          입력창만 문제가 아닙니다. 서버 HTML의 DOM 요소를 새 요소로 교체하므로, 요소가 가지고 있던 상태가 모두 초기화됩니다.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>입력값·체크박스·라디오 선택.</strong> 하이드레이션 전에 사용자가 바꾼 값은 DOM에만 있고 React 코드는
            모릅니다. 새 요소는 서버가 보낸 초기값으로 시작합니다.
          </li>
          <li>
            <strong>포커스·스크롤 위치·선택 영역.</strong> 긴 목록을 내려 보던 사용자의 스크롤이 맨 위로 돌아가고,
            입력 중이던 커서도 사라집니다.
          </li>
          <li>
            <strong>
              <code>{"<details>"}</code> 열림, 재생 중인 <code>{"<video>"}</code>.
            </strong>{" "}
            열어 둔 아코디언이 닫히고 영상이 처음부터 다시 로드됩니다.
          </li>
          <li>
            <strong>인라인 스크립트로 고쳐 둔 다른 요소.</strong> 테마 클래스나 날짜 문자열처럼 React보다 먼저 실행되는
            스크립트로 맞춰 둔 값은, 그 요소가 버려진 영역 안에 있으면 사라집니다. 스크립트는 다시 실행되지 않습니다(
            <Link href="/topics/hydration/external-dom" className="underline underline-offset-4">
              09.4
            </Link>
            ).
          </li>
        </ul>
        <p>
          다시 그리는 비용도 있습니다. 서버 HTML을 쓰지 못하므로 하이드레이션 시도, 불일치 발견, 클라이언트 렌더링을
          처음부터 한 번 더 해야 합니다. 600행 목록은 이 작업을 한 덩어리로 실행합니다. 한 작업이 길어질수록 그동안의
          입력을 처리하지 못합니다.
        </p>
      </Section>

      <Section label="해결" title="불일치를 없애고, 남는 불일치는 Suspense 경계로 범위를 좁힌다">
        <p>
          React의 복구 규칙은 단순합니다. 하이드레이션 중 불일치를 만나면 오류를 보고합니다. 그리고{" "}
          <strong>그 불일치를 감싼 가장 가까운 Suspense 경계</strong>(없으면 루트)의 서버 HTML을 버리고, 그 경계 안을
          클라이언트에서 다시 렌더링합니다. 요소 하나만 고치는 기능은 없습니다. 하이드레이션과 불일치 처리는{" "}
          <Link href="/topics/hydration" className="underline underline-offset-4">
            개요 글
          </Link>
          에서, 경계 단위로 하이드레이션하는 원리는{" "}
          <Link href="/topics/suspense/streaming-hydration" className="underline underline-offset-4">
            06.2 스트리밍 SSR과 선택적 하이드레이션
          </Link>
          에 있습니다. 그래서 대응은 세 단계입니다.
        </p>
        <SubSection title="1. 불일치를 없앤다">
          <p>
            서버와 첫 렌더가 같은 값을 내게 하고, 브라우저에서만 알 수 있는 값은 하이드레이션이 끝난 뒤에 반영합니다. 오류가
            없으면 버려지는 것도 없습니다. 원인별 방법은 앞선 글(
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
            )에서 다뤘습니다. 이 데모는 <code>useSyncExternalStore</code>의 서버 스냅샷으로 해결했습니다.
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
        <SubSection title="2. 불일치가 날 수 있는 곳을 Suspense 경계로 격리한다">
          <p>
            외부 데이터나 서드파티 코드처럼 불일치를 완전히 막기 어려운 부분은{" "}
            <code>{"<Suspense>"}</code>로 감쌉니다. 불일치가 나도 React는 그 경계 안만 다시 그리고, 입력창과 목록은 서버 HTML을
            유지합니다.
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
            경계는 오류를 없애지 않습니다. 오류는 여전히 1건 보고되고, 그 경계 안은 다시 그려집니다. 줄어드는 것은 영향
            범위뿐입니다.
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
            왼쪽은 &quot;다시 그린 영역&quot;에 <code>search</code>, <code>list</code>, <code>badge</code>가 모두 나옵니다. 오른쪽은{" "}
            <code>badge</code> 하나뿐입니다. 경계 안의 배지 <code>{"<span>"}</code> 하나만 버려지고 클라이언트에서 다시
            그려졌습니다. 입력창은 그대로고 목록의 스크롤도 유지됩니다.
          </p>
        </SubSection>

        <SubSection title="3. suppressHydrationWarning은 경고만 끈다">
          <p>
            <code>suppressHydrationWarning</code>을 붙이면 그 요소 <strong>한 단계의 텍스트와 속성</strong> 불일치를 React가
            무시합니다. 오류도 없고 다시 그리지도 않습니다. 대신 React는 클라이언트 값을 DOM에 반영하지 않으므로{" "}
            <strong>서버가 그린 값이 그대로 남습니다</strong>. 자식 요소의 불일치는 무시하지 않습니다. 아래 코드는 이
            속성을 붙인 <code>SuppressedBadge</code>입니다. 데모의 글자는 브라우저 첫 렌더가 &quot;브라우저&quot;인데도
            &quot;서버&quot;로 남습니다.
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
            task="다시 불러오기를 누르고, 경고만 끈 페이지와 불일치를 없앤 페이지의 오류 건수와 화면의 글자를 비교해 보세요."
            items={[
              { path: "blast-radius/suppress", label: "suppressHydrationWarning" },
              { path: "blast-radius/fixed", label: "불일치 제거" },
            ]}
            extra={[{ stat: "badge", name: "화면의 글자", description: "헤더 구석 요소가 지금 화면에 보여 주는 글자." }]}
            height={380}
          />
          <Callout title="suppressHydrationWarning은 언제 쓰나요">
            의도된 불일치가 있을 때만 씁니다. 서버 값이 남아도 괜찮은 경우이거나, 인라인 스크립트가 이미 올바른 값을 DOM에
            넣어 둔 경우(테마, 날짜 표시)입니다. 이 속성은 한 단계의 경고만 끄므로 가능한 한 작은 요소에 붙이세요. 틀린
            값의 경고를 끄는 데 쓰면 사용자에게 틀린 값이 그대로 보입니다.
          </Callout>

          <Callout title="프로덕션에서 하이드레이션 오류를 수집하는 방법">
            프로덕션에서는 오류가 &quot;Minified React error #418&quot; 같은 번호로만 나오고, 사용자는 화면이 잠깐 깜빡이는
            것 말고는 알아채지 못합니다. 그래서 오류를 따로 수집해야 합니다. React 19는 이런 복구 가능한 오류를 브라우저의{" "}
            <code>window</code> <code>error</code> 이벤트로 보고합니다. 그러므로 Next의{" "}
            <code>instrumentation-client.ts</code>(하이드레이션 전에 실행되는 파일)에서 이 이벤트를 받으면 수집할 수
            있습니다. 이 글의 측정 장치도 같은 원리입니다. 메시지에 <code>hydrat</code>나 <code>#418</code>이 있는 것만 골라
            보내면 됩니다.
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
              받는 방식을 예시로 듭니다. React의 <code>hydrateRoot</code> 옵션(<code>onRecoverableError</code>)도 있지만, 루트
              하이드레이션을 Next가 맡고 있어 이 프로젝트에서는 쓰지 않았습니다.
            </span>
          </Callout>
        </SubSection>
      </Section>

      <Section label="성과" title="영향 범위를 줄이고, 불일치를 없애면 비용이 사라진다">
        <p>같은 페이지(600행 목록)를 느린 네트워크와 CPU 4배 감속에서 열었습니다. 페이지가 보이자마자 입력창에 12글자를 치고, 하이드레이션이 끝난 뒤 몇 글자가 남았는지 확인했습니다.</p>
        <OutcomeTable
          actionLabel="상황"
          columns={["경계 없음", "Suspense 격리", "불일치 제거"]}
          rows={[
            {
              action: "하이드레이션 전에 입력창에 글자를 친다",
              results: ["친 글자가 모두 사라지고 입력창이 비어 있습니다", "친 글자가 모두 남습니다", "친 글자가 모두 남습니다"],
            },
            {
              action: "버려진 서버 HTML의 범위",
              results: ["입력창과 목록을 포함한 페이지 전체가 버려지고 다시 그려집니다", "불일치한 요소 하나만 다시 그려집니다", "버려지는 것이 없습니다"],
            },
            {
              action: "하이드레이션 오류",
              results: ["1건 보고됩니다", "1건 그대로 보고됩니다", "나지 않습니다"],
            },
          ]}
        />
        <MeasureNote />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>최장 Long Task는 거의 줄지 않았습니다(세 경우 모두 1.1초 안팎). 이 목록은 하이드레이션 자체가 1.1초 가까이 걸려서, 서버 HTML을 버리고 다시 그리는 비용이 최장 값에 드러나지 않았습니다. 불일치를 없애도(불일치 제거) 같은 값입니다. 이 글에서 개선된 것은 작업 시간이 아니라 입력과 상태를 잃지 않는다는 점입니다. 목록 하이드레이션이 무거운 문제는 06.2의 경계 분할로 따로 풀어야 합니다.</li>
            <li>경계로 격리해도 하이드레이션 오류는 1건 그대로 보고됩니다. 줄어든 것은 영향 범위뿐입니다. 격리한 부분은 여전히
              서버 HTML 없이 다시 그려져 깜빡일 수 있습니다.</li>
            <li>경계 안에 입력창이 들어 있으면 그 입력창은 똑같이 비워집니다. 경계는 불일치가 나는 요소와 가까운 최소 단위로 좁게 잡아야 합니다.</li>
            <li>하이드레이션이 오래 걸려서 생기는 입력 유실은 불일치와 별개로 남습니다. 입력창이 하이드레이션되기 전에
              친 글자는 React가 모르는 값이라, 불일치가 없어도 state와 다를 수 있습니다.</li>
          </ul>
        </Callout>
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
