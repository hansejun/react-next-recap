import Link from "next/link";
import { Callout, CodeBlock, MetricTable, PostFooter, PostHeader, Section, type Metric } from "@/components/post";
import { Term } from "@/components/term";
import { DemoFrame } from "../_components/demo-frame";
import { METRIC as SHARED } from "../_components/metric-definitions";
import { MEASURED, METRIC } from "./_components/metrics";
import { ParserDiagram } from "./_components/parser-diagram";

const { card, table, listDiv } = MEASURED;

const cardMetrics: Metric[] = [
  { ...SHARED.hydrationErrors, before: card.before.hydrationErrors, after: card.after.hydrationErrors, change: card.change.hydrationErrors },
  { ...SHARED.discardedNodes, before: card.before.discardedNodes, after: card.after.discardedNodes, change: card.change.discardedNodes },
  { ...METRIC.reshaped, before: card.before.reshaped, after: card.after.reshaped, change: card.change.reshaped },
];

const tableMetrics: Metric[] = [
  { ...SHARED.hydrationErrors, before: table.before.hydrationErrors, after: table.after.hydrationErrors, change: table.change.hydrationErrors },
  { ...SHARED.discardedNodes, before: table.before.discardedNodes, after: table.after.discardedNodes, change: table.change.discardedNodes },
  { ...METRIC.reshaped, before: table.before.reshaped, after: table.after.reshaped, change: table.change.reshaped },
];

const EXTRA = [{ stat: "reshaped", ...METRIC.reshaped }];

export default function InvalidNestingPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="Hydration · 09.3"
        title="잘못된 HTML 중첩: 브라우저 파서가 바꿔 놓은 DOM"
        summary={`JSX는 어떤 중첩이든 받아 주지만 브라우저의 HTML 파서는 규칙에 어긋난 중첩을 조용히 고친다. 서버가 보낸 문자열이 React의 트리와 다른 DOM이 되면 하이드레이션 오류 ${card.before.hydrationErrors}과 서버 요소 ${card.before.discardedNodes} 폐기가 일어나고, 중첩을 올바르게 고치면 둘 다 ${card.after.hydrationErrors}, ${card.after.discardedNodes}가 된다.`}
      />

      <Section label="문제" title="p 안의 div, a 안의 a: 서버 HTML이 파싱되면서 달라진다">
        <p>
          상품 카드다. 카드 전체가 링크라서 <code>{"<a>"}</code>로 감쌌고, 안에 판매자 링크가 하나 더 있다. 설명{" "}
          <code>{"<p>"}</code> 안에는 &quot;신상&quot; 배지 컴포넌트를 넣었는데, 이 컴포넌트는{" "}
          <code>{"<div>"}</code>를 반환한다. 각 컴포넌트는 따로 보면 문제없고, 조합했을 때만 잘못된 중첩이 된다.
        </p>
        <CodeBlock title="demo/hydration/invalid-nesting/bad/page.tsx" highlightLines={[4, 8]}>{`
<a id="card-link" href="#product">
  <h2>캔버스 토트백</h2>
  <p id="card-desc">
    <BlockBadge /> {/* div를 반환 */}
    가볍고 튼튼한 데일리 가방
  </p>
  {/* a 안의 a */}
  <a href="#seller">판매자: 모노샵</a>
</a>
`}</CodeBlock>
        <p>
          React는 이 JSX를 문자열 HTML로 만들어 보낼 때 아무것도 고치지 않는다. 고치는 쪽은{" "}
          <strong>받는 브라우저의 파서</strong>다. 파서는 HTML 명세의 규칙대로 태그를 닫고 옮긴다.
        </p>
        <ParserDiagram />
        <p>
          하이드레이션은 React가 만든 트리와 지금 DOM을 대조하는 일이다(
          <Link href="/topics/hydration" className="underline underline-offset-4">
            개요 글
          </Link>
          ). 이 경우 대조 대상 DOM이 파서 때문에 이미 다른 모양이다. 아래가 이 카드다. &quot;구조가 달라진
          요소&quot;는 하이드레이션 전에 인라인 스크립트가 센 값이다.
        </p>
        <DemoFrame
          items={[{ path: "invalid-nesting/bad", label: "개선 전" }]}
          task="다시 불러오기를 누르고 오류 건수와 구조가 달라진 요소의 수를 보세요."
          extra={EXTRA}
          height={230}
        />
        <p>사용자와 개발자가 겪는 증상은 다음과 같다.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>하이드레이션 오류와 서버 HTML 폐기.</strong> 프로덕션 콘솔에는 오류 번호만, 개발 모드에는{" "}
            <code>{"In HTML, <div> cannot be a descendant of <p>"}</code> 경고가 나온다. 경계 밖이면 페이지 전체가
            클라이언트에서 다시 그려지고, 불일치와 무관한 정적 글 영역까지 버려진다.
          </li>
          <li>
            <strong>스타일이 깨진 화면이 잠깐 보인다.</strong> 파서가 만든 DOM에는 비어 있는 <code>{"<p>"}</code>가
            생겨 여백이 달라지고, 하이드레이션 뒤 다시 그리면 레이아웃이 한 번 더 움직인다.
          </li>
          <li>
            <strong>링크가 의도와 다르게 동작한다.</strong> 파서가 판매자 링크를 카드 링크 밖으로 꺼냈기 때문에
            하이드레이션 전에는 카드의 클릭 영역과 모양이 의도와 달라진다. 하이드레이션 뒤에는 React가 다시 중첩된
            링크를 만들지만 이것도 규칙 위반이라 브라우저 간 동작이 일정하지 않다.
          </li>
        </ul>
        <p>실무에서 이런 중첩이 생기는 곳은 대개 다음과 같다.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>마크다운 렌더러.</strong> 사용자 글을 <code>{"<p>"}</code>로 감싸는데, 내용에 이미지나 코드 블록
            컴포넌트(<code>{"<div>"}</code>, <code>{"<figure>"}</code>)가 섞인다.
          </li>
          <li>
            <strong>카드 컴포넌트.</strong> 전체를 링크로 감싼 카드 안에 작성자·태그 링크나 버튼이 들어간다.
          </li>
          <li>
            <strong>UI 라이브러리 조합.</strong> <code>{"<button>"}</code> 안에 <code>{"<button>"}</code>(드롭다운
            트리거 안의 닫기 버튼), 텍스트 컴포넌트가 <code>{"<p>"}</code>를 반환하는데 그 안에 또 텍스트 컴포넌트.
          </li>
          <li>
            <strong>표 직접 작성.</strong> <code>{"<table>"}</code> 바로 아래에 <code>{"<tr>"}</code>을 둔다.
          </li>
        </ul>
      </Section>

      <Section label="해결" title="파서가 고치는 중첩과 경고만 되는 중첩을 구분하고 의미에 맞게 바꾼다">
        <p>
          모든 잘못된 중첩이 하이드레이션 오류가 되는 것은 아니다. 핵심은{" "}
          <strong>파서가 구조를 고치는가</strong>다. 고치면 서버 HTML과 React 트리가 달라져 불일치가 되고, 안 고치면
          개발 모드 경고로만 끝난다.
        </p>
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700">
            <tr>
              <th className="py-2 pr-3 font-medium">중첩</th>
              <th className="py-2 pr-3 font-medium">파서</th>
              <th className="py-2 font-medium">하이드레이션</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 align-top dark:divide-neutral-800">
            <tr>
              <td className="py-2 pr-3">
                <code>{"<p>"}</code> 안의 <code>{"<div>"}</code>, <code>{"<p>"}</code>
              </td>
              <td className="py-2 pr-3">p를 먼저 닫는다</td>
              <td className="py-2">불일치</td>
            </tr>
            <tr>
              <td className="py-2 pr-3">
                <code>{"<a>"}</code> 안의 <code>{"<a>"}</code>
              </td>
              <td className="py-2 pr-3">바깥 a를 닫는다</td>
              <td className="py-2">불일치</td>
            </tr>
            <tr>
              <td className="py-2 pr-3">
                <code>{"<button>"}</code> 안의 <code>{"<button>"}</code>
              </td>
              <td className="py-2 pr-3">바깥 button을 닫는다</td>
              <td className="py-2">불일치</td>
            </tr>
            <tr>
              <td className="py-2 pr-3">
                <code>{"<table>"}</code> 아래 <code>{"<tr>"}</code> (tbody 없음)
              </td>
              <td className="py-2 pr-3">tbody를 끼워 넣는다</td>
              <td className="py-2">불일치</td>
            </tr>
            <tr>
              <td className="py-2 pr-3">
                <code>{"<ul>"}</code> 안의 <code>{"<div>"}</code>
              </td>
              <td className="py-2 pr-3">그대로 둔다</td>
              <td className="py-2">통과 (개발 모드 경고만)</td>
            </tr>
          </tbody>
        </table>
        <p>
          표의 마지막 두 줄을 직접 확인해 보자(tbody가 없으면 오류 1건이 난다). 왼쪽은 <code>{"<tbody>"}</code> 없이{" "}
          <code>{"<tr>"}</code>을 둔 표, 오른쪽은 <code>{"<ul>"}</code> 안에 <code>{"<div>"}</code>를 둔 목록이다.
        </p>
        <DemoFrame
          task="다시 불러오기를 누르고 두 페이지의 오류 건수와 구조가 달라진 요소의 수를 보세요."
          items={[
            { path: "invalid-nesting/table-bad", label: "tbody 생략" },
            { path: "invalid-nesting/list-div", label: "ul 안의 div" },
          ]}
          extra={EXTRA}
          height={160}
        />
        <p>
          해결은 <strong>의미에 맞는 요소로 바꾸는 것</strong>이다. 억지로 숨기는 방법은 없다.
        </p>
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            <code>{"<p>"}</code>가 필요 없으면 <code>{"<div>"}</code>로, 배지처럼 글 속에 들어가는 요소는{" "}
            <code>{"<span>"}</code>으로 만든다. 컴포넌트가 어디에 놓일지 모르면 인라인 요소를 반환한다.
          </li>
          <li>
            중첩 링크는 카드 링크를 <strong>겹쳐 놓는</strong> 방식으로 바꾼다. 제목의 링크에{" "}
            <code>after:absolute after:inset-0</code>을 주어 카드 전체를 덮고, 판매자 링크는{" "}
            <code>relative z-10</code>으로 그 위에 둔다. 링크가 서로를 품지 않으므로 파서가 건드릴 게 없다.
          </li>
          <li>
            표는 <code>{"<tbody>"}</code>를 명시한다.
          </li>
        </ol>
        <CodeBlock title="demo/hydration/invalid-nesting/good/page.tsx" highlightLines={[3, 8, 9, 13]}>{`
<section className="relative">
  <h2>
    <a href="#product" className="after:absolute after:inset-0">
      캔버스 토트백
    </a>
  </h2>
  {/* p 대신 div, 배지는 span */}
  <div id="card-desc">
    <InlineBadge />
    가볍고 튼튼한 데일리 가방
  </div>
  {/* 링크 위로 올려 따로 클릭된다 */}
  <a href="#seller" className="relative z-10">
    판매자: 모노샵
  </a>
</section>
`}</CodeBlock>
        <DemoFrame
          task="다시 불러오기를 누르고 개선 전과 후의 오류 건수, 구조가 달라진 요소의 수를 비교해 보세요."
          items={[
            { path: "invalid-nesting/bad", label: "개선 전" },
            { path: "invalid-nesting/good", label: "개선 후" },
          ]}
          extra={EXTRA}
          height={230}
        />
        <Callout title="개발 모드 경고와 정적 검사">
          개발 모드에서 React는 렌더 중 부모와 자식 조합을 검사해{" "}
          <code>{"In HTML, <div> cannot be a descendant of <p>"}</code> 같은 경고를 낸다. 하이드레이션 오류보다 먼저,
          원인 요소 이름을 알려 주므로 가장 좋은 단서다. 단, 컴포넌트가 어떤 요소를 반환하는지는 실행해야 알 수
          있어서 린트로 모든 경우를 잡기는 어렵다. 개발 모드에서 페이지를 열어 콘솔 경고를 0건으로 유지하는 것이
          현실적인 방어선이다.
        </Callout>
      </Section>

      <Section label="성과" title="하이드레이션 오류와 폐기된 서버 요소를 0으로, 파서가 바꾼 요소를 0으로">
        <MetricTable metrics={cardMetrics} beforeLabel="잘못된 중첩" afterLabel="올바른 중첩" />
        <p className="text-xs text-neutral-500">
          측정 환경: 프로덕션 빌드(서버 TZ=UTC), Playwright Chromium, 데모 페이지를 5번 열어 networkidle 후 1초 대기한
          중앙값. 구조가 달라진 요소는 하이드레이션 전에 인라인 스크립트로 센다. bad 카드의 2는 배지 div와 판매자 a다(
          <Term description={METRIC.reshaped.description}>{METRIC.reshaped.name}</Term>).
        </p>
        <p>같은 측정을 tbody 없는 표와 있는 표, ul 안의 div에 했다.</p>
        <MetricTable metrics={tableMetrics} beforeLabel="tbody 생략" afterLabel="tbody 명시" />
        <p className="text-xs text-neutral-500">
          ul 안의 div는 하이드레이션 오류 {listDiv.hydrationErrors}, 버려진 서버 요소 {listDiv.discardedNodes}, 구조가
          달라진 요소 {listDiv.reshaped}였다. 파서가 고치지 않으면 하이드레이션은 통과한다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>경고만 되는 중첩은 수치로 드러나지 않는다.</strong> <code>{"<ul>"}</code> 안의 div는 지표상
              정상이지만 접근성 도구와 스크린 리더는 여전히 목록으로 읽지 못한다. 고쳐야 할 이유는 하이드레이션이 아니라
              시맨틱이다.
            </li>
            <li>
              <strong>stretched link는 완벽한 대체가 아니다.</strong> 카드 안의 텍스트를 드래그해서 선택하기가 어려워지고,
              카드 전체를 하나의 링크로 읽어 주는 스크린 리더 동작과는 다르다.
            </li>
            <li>
              <strong>외부 라이브러리가 만든 중첩은 우리가 고칠 수 없다.</strong> 이때는 래퍼 요소를 바꾸거나{" "}
              <code>asChild</code> 같은 옵션으로 반환 요소를 바꿔야 한다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/hydration/browser-only" className="underline underline-offset-4">
          ← 이전: 브라우저에만 있는 값
        </Link>
        <Link href="/topics/hydration/external-dom" className="underline underline-offset-4">
          다음: 하이드레이션 전에 DOM을 바꾸는 외부 코드 →
        </Link>
      </PostFooter>
    </article>
  );
}
