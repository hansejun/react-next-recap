import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { FocusOrderDemo } from "./_components/focus-order-demo";

const link = "underline underline-offset-4";

export default function KeyboardFocusPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="웹 접근성 · 12.2"
        title="키보드 탐색과 포커스 표시: 지금 어디에 있는지 보이게"
        summary="키보드 사용자에게 포커스 테두리는 마우스 커서와 같다. 테두리를 지우고 화면 순서만 CSS로 바꾸면, Tab을 눌러도 어디로 갔는지 알 수 없고 포커스가 화면을 뛰어다닌다. :focus-visible, DOM 순서, 건너뛰기 링크로 바로잡는다."
      />

      <Section title="누가 키보드로 쓰나">
        <p>
          손을 떨거나 마우스를 쥐기 어려운 사용자, 스크린 리더 사용자, 스위치나 음성으로 조작하는 사용자는 모두 키보드
          이벤트로 페이지를 쓴다. 보조 기술은 대부분 Tab, 방향키, Enter, Space를 흉내 내기 때문이다. 폼을 빠르게 채우는
          사용자도 Tab을 쓴다.
        </p>
        <p>
          WCAG는 이 사용자를 위해{" "}
          <Term description="WCAG 2.1.1 키보드(A): 모든 기능을 키보드로 쓸 수 있어야 한다. 2.4.3 포커스 순서(A): 포커스가 뜻과 조작이 유지되는 순서로 움직여야 한다. 2.4.7 포커스 표시(AA): 키보드 포커스가 화면에 보여야 한다.">
            세 가지 기준
          </Term>
          을 둔다. 모든 기능을 키보드로 쓸 수 있을 것(
          <Link href="/topics/a11y/semantic" className={link}>
            12.1
          </Link>
          ), 포커스가 뜻이 통하는 순서로 움직일 것, 포커스가 화면에 보일 것. 이 글은 뒤의 둘을 다룬다.
        </p>
      </Section>

      <Section label="문제" title="Tab을 누를 때마다 포커스가 사라지고 뛰어다닌다">
        <SubSection title="상황: 디자인을 다듬다 생긴 헤더">
          <p>
            디자이너가 &quot;버튼을 누르면 파란 테두리가 생긴다&quot;고 해서 전역 CSS에 <code>outline: none</code>을 넣었다.
            모바일에서는 로그인·검색을 앞에 두려고 DOM 순서를 바꾸고, 데스크톱에서는 CSS <code>order</code>로 다시
            원래 자리에 보이게 했다. &quot;홈&quot;을 가장 먼저 가게 하려고 <code>tabIndex={"{1}"}</code>도 넣었다.
          </p>
          <FocusOrderDemo variant="broken" />
        </SubSection>

        <SubSection title="왜 이렇게 되나">
          <ul className="list-disc pl-5">
            <li>
              <strong>테두리 없음</strong>: 포커스는 정상적으로 움직인다. 다만 그것을 보여 주는 유일한 표시를 지웠다.
              키보드 사용자는 Enter를 누르기 전까지 무엇이 눌릴지 모른다.
            </li>
            <li>
              <strong>화면과 다른 순서</strong>: Tab 순서는 화면 위치가 아니라 DOM 순서를 따른다. <code>order</code>,{" "}
              <code>flex-direction: row-reverse</code>, <code>position: absolute</code>는 보이는 위치만 바꾼다.
            </li>
            <li>
              <strong>양수 tabIndex</strong>: <code>tabIndex</code>가 1 이상인 요소는 페이지 전체에서 다른 모든 요소보다
              먼저 포커스를 받는다. 페이지 다른 곳에도 양수가 있으면 순서를 예측할 수 없다.
            </li>
            <li>
              <strong>반복되는 메뉴</strong>: 본문에 닿으려면 페이지를 열 때마다 메뉴를 모두 지나가야 한다.
            </li>
          </ul>
        </SubSection>

        <SubSection title="코드로 보기">
          <CodeBlock title="a11y/keyboard-focus/_components/focus-order-demo.tsx" highlightLines={[12, 13]}>{`
// DOM 순서대로 쓴 메뉴. visual은 화면에서 왼쪽부터 몇 번째에 보일지다
const BROKEN_DOM = [
  { label: "로그인", visual: 5 },
  { label: "홈", visual: 1 },
  { label: "검색", visual: 4 },
  { label: "카테고리", visual: 2 },
  { label: "이벤트", visual: 3 },
];

{BROKEN_DOM.map((item) => (
  <a
    tabIndex={item.label === "홈" ? 1 : undefined}
    style={{ order: item.visual }} // 화면에서만 홈, 카테고리, 이벤트, 검색, 로그인 순으로 보인다
  >
    {item.label}
  </a>
))}
`}</CodeBlock>
        </SubSection>
      </Section>

      <Section label="해결" title="테두리는 키보드일 때만 그리고, 순서는 DOM으로 맞춘다">
        <SubSection title="1. outline을 지우지 말고 :focus-visible로 바꾼다">
          <p>
            <code>:focus-visible</code>은 브라우저가 &quot;포커스를 보여 줄 필요가 있다&quot;고 판단할 때만 맞는 선택자다.
            Tab으로 이동하면 맞고, 마우스로 버튼을 누를 때는 맞지 않는다. 디자이너가 싫어한 &quot;클릭하면 생기는
            테두리&quot;만 사라진다. 테두리는 배경과 3:1 이상 대비가 나게 그린다.
          </p>
          <CodeBlock title="globals.css" lang="css">{`
*:focus { outline: none; } /* [!code --] */
:focus-visible { /* [!code ++] */
  outline: 2px solid currentColor; /* [!code ++] */
  outline-offset: 2px; /* [!code ++] */
} /* [!code ++] */
`}</CodeBlock>
          <p>
            Tailwind에서는 <code>focus-visible:outline-2 focus-visible:outline-offset-2</code>처럼 쓴다. 이 사이트의 데모
            버튼도 같은 방식이다.
          </p>
        </SubSection>

        <SubSection title="2. 보이는 순서대로 DOM을 쓴다">
          <p>
            화면 순서를 바꾸고 싶으면 DOM 순서를 바꾼다. 반응형으로 위치를 크게 바꿔야 한다면 화면 크기마다 다른
            마크업을 쓰는 편이 낫다. <code>tabIndex</code>는 <code>0</code>(순서에 넣기)과 <code>-1</code>(코드로만
            포커스)만 쓰고, 양수는 쓰지 않는다.
          </p>
        </SubSection>

        <SubSection title="3. 본문으로 건너뛰기 링크를 둔다">
          <p>
            페이지 맨 앞에 본문으로 가는 링크를 두고, 평소에는 <code>sr-only</code>로 화면에서 숨겼다가 포커스를 받으면 보이게 한다. <code>display: none</code>으로 숨기면 포커스도 받지 못하므로 쓰지 않는다. 본문
            영역에는 <code>tabIndex={"{-1}"}</code>을 줘서 링크가 포커스를 옮길 수 있게 한다.
          </p>
          <CodeBlock title="a11y/keyboard-focus/_components/focus-order-demo.tsx">{`
<a href="#main" className="sr-only focus:not-sr-only focus:absolute">
  본문으로 건너뛰기
</a>
<nav>{/* ... 메뉴 */}</nav>
{/* Tab 순서에는 넣지 않고, 링크로만 포커스를 받는다 */}
<main id="main" tabIndex={-1}>...</main>
`}</CodeBlock>
        </SubSection>

        <FocusOrderDemo variant="fixed" />
      </Section>

      <Section label="성과" title="포커스가 보이고, 화면 순서대로 움직인다">
        <OutcomeTable
          columns={["outline 제거 · CSS order · tabIndex=1", ":focus-visible · DOM 순서 · 건너뛰기"]}
          rows={[
            {
              action: "Tab을 한 번 누른다",
              results: ["“로그인”(화면 맨 오른쪽)으로 가지만 화면에 아무 표시가 없다", "“본문으로 건너뛰기”가 나타난다"],
            },
            {
              action: "Tab을 다섯 번 누른다",
              results: [
                "화면 5 → 4 → 2 → 3번째 순으로 뛴다. tabIndex=1을 준 “홈”은 페이지 맨 앞 순서로 가 버려 여기서는 나오지 않는다",
                "왼쪽부터 1 → 5번째까지 차례로 테두리가 옮겨 간다",
              ],
            },
            {
              action: "본문으로 가려 한다",
              results: ["메뉴 다섯 개를 모두 지나야 한다", "건너뛰기 링크에서 Enter 한 번이면 된다"],
            },
            {
              action: "마우스로 메뉴를 누른다",
              results: ["테두리가 없다", "테두리가 없다. :focus-visible은 키보드일 때만 맞는다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              고정 헤더가 있는 페이지에서는 포커스가 간 요소가 헤더 밑에 가려질 수 있다(WCAG 2.2의 2.4.11 포커스 가려지지
              않음). <code>scroll-padding-top</code>으로 따로 막아야 한다. LINE도 &quot;키보드 포커스를 스크롤이 따라가지
              않는 문제&quot;를 남은 과제로 적었다.
            </li>
            <li>
              포커스 순서가 맞는지는 자동 검사로 알기 어렵다. axe 같은 도구는 양수 <code>tabIndex</code>는 찾지만, DOM과
              화면 순서가 다른 것은 찾지 못한다. 직접 Tab을 눌러 보는 것이 가장 확실하다(
              <Link href="/topics/a11y/testing" className={link}>
                12.7
              </Link>
              ).
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/a11y/semantic" className={link}>
          ← 12.1 시맨틱 마크업과 접근성 트리
        </Link>
        <Link href="/topics/a11y/modal-dialog" className={link}>
          12.3 모달의 포커스 관리 →
        </Link>
      </PostFooter>
    </article>
  );
}
