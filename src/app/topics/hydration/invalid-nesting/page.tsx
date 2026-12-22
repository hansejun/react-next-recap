import Link from "next/link";
import { Callout, CodeBlock, MeasureNote, OutcomeTable, PostFooter, PostHeader, Section } from "@/components/post";
import { DemoFrame } from "../_components/demo-frame";
import { METRIC } from "./_components/metrics";
import { ParserDiagram } from "./_components/parser-diagram";

const EXTRA = [{ stat: "reshaped", ...METRIC.reshaped }];

export default function InvalidNestingPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="Hydration · 09.3"
        title="잘못된 HTML 중첩: 브라우저 파서가 바꿔 놓은 DOM"
        summary="JSX는 어떤 중첩이든 허용하지만, 브라우저의 HTML 파서는 규칙에 어긋난 중첩을 경고 없이 고칩니다. 서버가 보낸 HTML이 React의 트리와 다른 DOM이 되면 하이드레이션 오류가 나고 서버 HTML이 버려집니다. 중첩을 올바르게 고치면 둘 다 일어나지 않습니다."
      />

      <Section label="문제" title="p 안의 div, a 안의 a는 파싱 단계에서 구조가 바뀐다">
        <p>
          상품 카드가 있습니다. 카드 전체가 링크라서 <code>{"<a>"}</code>로 감쌌고, 안에 판매자 링크가 하나 더 있습니다.
          설명 <code>{"<p>"}</code> 안에는 &quot;신상&quot; 배지 컴포넌트를 넣었는데, 이 컴포넌트는{" "}
          <code>{"<div>"}</code>를 반환합니다. 각 컴포넌트는 따로 보면 문제가 없고, 조합했을 때만 잘못된 중첩이 됩니다.
          아래는 이 카드의 JSX입니다.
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
          React는 이 JSX를 HTML 문자열로 만들어 보낼 때 아무것도 고치지 않습니다. 구조를 고치는 쪽은{" "}
          <strong>받는 브라우저의 파서</strong>입니다. 파서는 HTML 명세의 규칙대로 태그를 닫고 옮깁니다. 아래 도식은
          그 과정입니다.
        </p>
        <ParserDiagram />
        <p>
          하이드레이션은 React가 만든 트리와 지금 DOM을 비교하는 일입니다(
          <Link href="/topics/hydration" className="underline underline-offset-4">
            개요 글
          </Link>
          ). 이 경우 비교 대상인 DOM이 파서 때문에 이미 다른 모양입니다. 아래가 이 카드를 띄운 데모입니다.
          &quot;구조가 달라진 요소&quot;는 하이드레이션 전에 인라인 스크립트가 센 값입니다.
        </p>
        <DemoFrame
          items={[{ path: "invalid-nesting/bad", label: "개선 전" }]}
          task="다시 불러오기를 누르고 오류 건수와 구조가 달라진 요소의 수를 보세요."
          extra={EXTRA}
          height={230}
        />
        <p>이 중첩은 세 가지 증상을 만듭니다.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>하이드레이션 오류와 서버 HTML 폐기.</strong> 프로덕션 콘솔에는 오류 번호만, 개발 모드에는{" "}
            <code>{"In HTML, <div> cannot be a descendant of <p>"}</code> 경고가 나옵니다. Suspense 경계 밖이면 React가
            페이지 전체를 클라이언트에서 다시 그리고, 불일치와 무관한 정적 글 영역도 버립니다.
          </li>
          <li>
            <strong>스타일이 깨진 화면이 잠깐 보입니다.</strong> 파서가 만든 DOM에는 비어 있는 <code>{"<p>"}</code>가
            생겨 여백이 달라집니다. 하이드레이션 뒤 다시 그리면 레이아웃이 한 번 더 움직입니다.
          </li>
          <li>
            <strong>링크가 의도와 다르게 동작합니다.</strong> 파서가 판매자 링크를 카드 링크 밖으로 꺼냈기 때문에
            하이드레이션 전에는 카드의 클릭 영역과 모양이 의도와 다릅니다. 하이드레이션 뒤에는 React가 다시 중첩된
            링크를 만들지만, 이것도 규칙 위반이라 브라우저마다 동작이 다를 수 있습니다.
          </li>
        </ul>
        <p>실무에서는 마크다운 렌더러, 카드 컴포넌트, UI 라이브러리 조합, 표 직접 작성에서 이런 중첩이 자주 생깁니다.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>마크다운 렌더러.</strong> 사용자 글을 <code>{"<p>"}</code>로 감싸는데, 내용에 이미지나 코드 블록
            컴포넌트(<code>{"<div>"}</code>, <code>{"<figure>"}</code>)가 섞입니다.
          </li>
          <li>
            <strong>카드 컴포넌트.</strong> 전체를 링크로 감싼 카드 안에 작성자·태그 링크나 버튼이 들어갑니다.
          </li>
          <li>
            <strong>UI 라이브러리 조합.</strong> 드롭다운 트리거 안에 닫기 버튼을 넣으면{" "}
            <code>{"<button>"}</code> 안에 <code>{"<button>"}</code>이 들어갑니다. <code>{"<p>"}</code>를 반환하는 텍스트
            컴포넌트 안에 또 텍스트 컴포넌트를 넣는 경우도 있습니다.
          </li>
          <li>
            <strong>표 직접 작성.</strong> <code>{"<table>"}</code> 바로 아래에 <code>{"<tr>"}</code>을 둡니다.
          </li>
        </ul>
      </Section>

      <Section label="해결" title="파서가 구조를 고치는 중첩을 구분하고 의미에 맞는 요소로 바꾼다">
        <p>
          모든 잘못된 중첩이 하이드레이션 오류가 되는 것은 아닙니다. 기준은{" "}
          <strong>파서가 구조를 고치는가</strong>입니다. 파서가 고치면 서버 HTML과 React 트리가 달라져 불일치가 되고,
          고치지 않으면 개발 모드 경고로만 끝납니다.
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
              <td className="py-2 pr-3">p를 먼저 닫음</td>
              <td className="py-2">불일치</td>
            </tr>
            <tr>
              <td className="py-2 pr-3">
                <code>{"<a>"}</code> 안의 <code>{"<a>"}</code>
              </td>
              <td className="py-2 pr-3">바깥 a를 닫음</td>
              <td className="py-2">불일치</td>
            </tr>
            <tr>
              <td className="py-2 pr-3">
                <code>{"<button>"}</code> 안의 <code>{"<button>"}</code>
              </td>
              <td className="py-2 pr-3">바깥 button을 닫음</td>
              <td className="py-2">불일치</td>
            </tr>
            <tr>
              <td className="py-2 pr-3">
                <code>{"<table>"}</code> 아래 <code>{"<tr>"}</code> (tbody 없음)
              </td>
              <td className="py-2 pr-3">tbody를 끼워 넣음</td>
              <td className="py-2">불일치</td>
            </tr>
            <tr>
              <td className="py-2 pr-3">
                <code>{"<ul>"}</code> 안의 <code>{"<div>"}</code>
              </td>
              <td className="py-2 pr-3">그대로 둠</td>
              <td className="py-2">통과 (개발 모드 경고만)</td>
            </tr>
          </tbody>
        </table>
        <p>
          표의 마지막 두 줄을 아래 데모에서 확인할 수 있습니다. 왼쪽은 <code>{"<tbody>"}</code> 없이{" "}
          <code>{"<tr>"}</code>을 둔 표이고, 오른쪽은 <code>{"<ul>"}</code> 안에 <code>{"<div>"}</code>를 둔 목록입니다.
          tbody가 없는 표에서는 오류가 1건 납니다.
        </p>
        <DemoFrame
          task="다시 불러오기를 누르고, 두 페이지의 오류 건수와 구조가 달라진 요소의 수를 비교해 보세요."
          items={[
            { path: "invalid-nesting/table-bad", label: "tbody 생략" },
            { path: "invalid-nesting/list-div", label: "ul 안의 div" },
          ]}
          extra={EXTRA}
          height={160}
        />
        <p>
          해결 방법은 <strong>의미에 맞는 요소로 바꾸는 것</strong>뿐입니다. 방법은 세 가지입니다.
        </p>
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            <code>{"<p>"}</code>가 필요 없으면 <code>{"<div>"}</code>로, 배지처럼 글 속에 들어가는 요소는{" "}
            <code>{"<span>"}</code>으로 만듭니다. 컴포넌트가 어디에 놓일지 모르면 인라인 요소를 반환합니다.
          </li>
          <li>
            중첩 링크는 카드 링크를 <strong>겹쳐 놓는</strong> 방식으로 바꿉니다. 제목의 링크에{" "}
            <code>after:absolute after:inset-0</code>을 주어 카드 전체를 덮고, 판매자 링크는{" "}
            <code>relative z-10</code>으로 그 위에 둡니다. 링크가 서로를 포함하지 않으므로 파서가 고칠 구조가 없습니다.
          </li>
          <li>
            표는 <code>{"<tbody>"}</code>를 명시합니다.
          </li>
        </ol>
        <p>아래 코드는 위 카드를 올바르게 중첩한 JSX입니다. 배지는 span으로, 설명은 div로 바꾸고 링크는 겹쳐 놓았습니다.</p>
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
        <Callout title="개발 모드 경고로 원인 요소를 찾습니다">
          개발 모드에서 React는 렌더 중 부모와 자식 조합을 검사해{" "}
          <code>{"In HTML, <div> cannot be a descendant of <p>"}</code> 같은 경고를 냅니다. 이 경고는 하이드레이션
          오류보다 먼저 나오고 원인 요소 이름을 알려 주므로 가장 좋은 단서입니다. 다만 컴포넌트가 어떤 요소를
          반환하는지는 실행해야 알 수 있어서 린트로 모든 경우를 잡기는 어렵습니다. 개발 모드에서 페이지를 열어 콘솔
          경고가 0건인지 확인하는 방법이 현실적입니다.
        </Callout>
      </Section>

      <Section label="성과" title="올바르게 중첩하면 오류도 버려지는 서버 HTML도 없다">
        <p>상품 카드와 표를 각각 고치기 전과 후로 열어, 하이드레이션 오류가 났는지와 서버 HTML이 버려졌는지를 확인했습니다. <code>ul</code> 안의 <code>div</code>는 파서가 고치지 않아 처음부터 오류가 나지 않았습니다.</p>
        <OutcomeTable
          columns={["잘못된 중첩", "올바른 중첩"]}
          rows={[
            {
              action: "상품 카드를 연다",
              results: [
                "하이드레이션 오류가 나고, 서버가 보낸 요소가 버려진 뒤 클라이언트에서 다시 그려집니다",
                "오류 없이 서버 HTML이 그대로 쓰입니다",
              ],
            },
            {
              action: <>tbody 없는 표를 연다</>,
              results: [
                "하이드레이션 오류가 나고, 서버가 보낸 요소가 버려진 뒤 클라이언트에서 다시 그려집니다",
                <>
                  <code>{"<tbody>"}</code>를 명시하면 오류 없이 서버 HTML이 그대로 쓰입니다
                </>,
              ],
            },
          ]}
        />
        <MeasureNote />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>경고만 나는 중첩은 지표에 드러나지 않습니다.</strong> <code>{"<ul>"}</code> 안의 div는 지표상
              정상이지만 접근성 도구와 스크린 리더는 여전히 목록으로 읽지 못합니다. 이 경우 고쳐야 하는 이유는 하이드레이션이 아니라
              시맨틱(의미에 맞는 HTML 요소 사용)입니다.
            </li>
            <li>
              <strong>stretched link(링크를 카드 전체로 늘리는 기법)는 중첩 링크와 완전히 같지 않습니다.</strong> 카드 안의 텍스트를 드래그해서 선택하기 어렵습니다.
              카드 전체를 하나의 링크로 읽는 스크린 리더 동작과도 다릅니다.
            </li>
            <li>
              <strong>외부 라이브러리가 만든 중첩은 직접 고칠 수 없습니다.</strong> 이때는 래퍼 요소를 바꾸거나{" "}
              <code>asChild</code> 같은 옵션으로 반환 요소를 바꿔야 합니다.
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
