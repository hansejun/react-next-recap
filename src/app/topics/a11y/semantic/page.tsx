import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { ProductCardDemo } from "./_components/product-card-demo";

const link = "underline underline-offset-4";

export default function SemanticPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="웹 접근성 · 12.1"
        title="시맨틱 마크업과 접근성 트리: 버튼처럼 보이는 div"
        summary="화면에서는 똑같아 보이는 카드라도 div와 onClick으로 만들면 키보드로 누를 수 없고, 스크린 리더는 이 카드가 무엇인지 알 수 없습니다. 접근성 트리를 옆에 띄워 두고 같은 카드를 HTML 요소로 다시 만들어, 무엇이 달라지는지 확인합니다."
      />

      <Section label="문제" title="마우스로는 되는데 키보드와 스크린 리더로는 안 된다">
        <SubSection title="상황: 디자인대로 그린 상품 카드">
          <p>
            상품 사진, 이름, 가격, 찜 버튼, 담기 버튼이 있는 카드입니다. 디자인 시스템 없이 빠르게 만들다 보니 모든 요소를{" "}
            <code>div</code>로 그리고, 누를 수 있는 곳에 <code>onClick</code>을 달았습니다. 마우스로 누르면 잘 동작하고,
            화면에서도 문제가 없어 보입니다.
          </p>
          <p>
            아래 데모의 오른쪽 상자는 이 카드를{" "}
            <Term description="브라우저가 DOM에서 역할(role), 이름(name), 상태(state)만 뽑아 만든 트리. 스크린 리더 같은 보조 기술은 화면이 아니라 이 트리를 읽습니다.">
              접근성 트리
            </Term>
            로 바꿔 보여 줍니다. 스크린 리더가 받는 정보는 이것이 전부입니다.
          </p>
          <ProductCardDemo variant="div" />
        </SubSection>

        <SubSection title="무엇이 빠졌나">
          <ul className="list-disc pl-5">
            <li>
              <strong>Tab이 버튼에 멈추지 않습니다.</strong> <code>div</code>는 포커스를 받지 않는 요소라, Tab 키를 눌러도
              카드를 그대로 지나갑니다. 키보드만 쓰는 사용자는 담기를 누를 방법이 없습니다.
            </li>
            <li>
              <strong>버튼이 버튼으로 읽히지 않습니다.</strong> 트리에는 <code>text: 담기</code>만 있습니다. 스크린 리더는
              &quot;담기&quot;라는 글자를 읽을 뿐, 누를 수 있는 요소라고 알려 주지 않습니다.
            </li>
            <li>
              <strong>찜 버튼이 트리에 없습니다.</strong> 하트 아이콘은 그림이고 글자가 없어서 트리에 아무것도 남지 않습니다.
            </li>
            <li>
              <strong>사진에 이름이 없습니다.</strong> <code>alt</code>가 없는 <code>img</code>는 스크린 리더에 따라 파일
              이름이나 주소를 읽습니다. data URI라면 의미 없는 긴 글자를 읽게 됩니다.
            </li>
            <li>
              <strong>상품명이 제목이 아닙니다.</strong> 스크린 리더 사용자는 제목(<code>h1</code>~<code>h6</code>)만 골라
              들으며 페이지를 훑습니다. 상품명이 <code>div</code>면 이 목록에 나오지 않습니다.
            </li>
          </ul>
        </SubSection>

        <SubSection title="코드로 보기">
          <p>
            아래는 문제가 있는 카드의 마크업입니다. <code>PHOTO</code>는 상품 사진 주소이고, <code>toggleLike</code>와{" "}
            <code>add</code>는 찜 여부와 장바구니 개수를 바꾸는 함수입니다. <code>Heart</code>는 SVG를 그리는 lucide 아이콘
            컴포넌트입니다.
          </p>
          <CodeBlock title="a11y/semantic/_components/product-card-demo.tsx" highlightLines={[8, 10]}>{`
<div className="card">
  {/* alt가 없다 */}
  <img src={PHOTO} />
  {/* 글자를 키웠을 뿐 제목이 아니다 */}
  <div className="text-base font-semibold">무선 키보드</div>
  <div>39,000원</div>
  {/* 포커스를 받지 않고, 키보드 이벤트도 없다 */}
  <div onClick={toggleLike}><Heart /></div>
  {/* 버튼처럼 보이게 꾸민 div */}
  <div onClick={add} className="cursor-pointer rounded-md bg-foreground">
    담기
  </div>
</div>
`}</CodeBlock>
          <p>
            Next.js의 기본 ESLint 설정(<code>eslint-config-next</code>)은 <code>eslint-plugin-jsx-a11y</code> 규칙 중{" "}
            <code>alt-text</code>, <code>aria-props</code> 같은 여섯 개만 켭니다. 그래서 이 코드에서는 <code>alt</code>가
            없는 <code>img</code>만 경고가 나고, <code>div onClick</code>은 경고 없이 통과합니다. 플러그인의 recommended
            설정을 더하면 <code>click-events-have-key-events</code>, <code>no-static-element-interactions</code>도 경고를
            냅니다.
          </p>
        </SubSection>
      </Section>

      <Section label="해결" title="역할이 있는 HTML 요소를 쓰고, 그림에는 이름을 붙인다">
        <p>
          HTML 요소에는 역할과 키보드 동작이 이미 들어 있습니다. <code>button</code>은 Tab으로 포커스를 받고, Enter와
          Space를 누르면 <code>click</code> 이벤트를 보냅니다. 그러니 키보드 처리를 직접 붙이기 전에 요소부터 바꿉니다.
        </p>

        <SubSection title="1. 누르는 것은 button, 이동하는 것은 a">
          <p>
            동작을 실행하면 <code>button</code>, 다른 주소로 이동하면 <code>a href</code>를 씁니다. 모양은 CSS로 얼마든지
            바꿀 수 있으므로 모양을 보고 요소를 고르지 않습니다. <code>div</code>에 <code>role=&quot;button&quot;</code>과{" "}
            <code>tabIndex</code>, <code>onKeyDown</code>을 붙여도 같은 결과를 낼 수 있습니다. 하지만 Space를 뗄 때 누르기,
            폼 안에서의 동작, 비활성 상태까지 직접 맞춰야 합니다.
          </p>
        </SubSection>

        <SubSection title="2. 아이콘만 있는 버튼에는 이름을 준다">
          <p>
            글자가 없는 버튼은 <code>aria-label</code>로 이름을 줍니다. 아이콘이 이름에 섞이지 않도록{" "}
            <code>aria-hidden</code>으로 트리에서 뺍니다. 찜처럼 켜고 끄는 버튼은 <code>aria-pressed</code>로 지금 상태도
            알립니다.
          </p>
        </SubSection>

        <SubSection title="3. 사진에는 alt, 상품명은 제목">
          <p>
            <code>alt</code>에는 사진이 전하는 정보를 씁니다. 장식뿐인 그림이면 <code>alt=&quot;&quot;</code>로 비워 트리에서
            뺍니다. 상품명은 페이지의 제목 구조에 맞는 수준(여기서는 <code>h3</code>)으로 바꾸고, 카드 전체는{" "}
            <code>article</code>로 묶어 상품명을 카드의 이름으로 연결합니다. 아래는 고친 마크업입니다.
          </p>
        </SubSection>

        <CodeBlock title="a11y/semantic/_components/product-card-demo.tsx" highlightLines={[2, 3, 6, 9]}>{`
<article aria-labelledby={titleId}>
  <img src={PHOTO} alt="검은색 무선 키보드 정면 사진" />
  <h3 id={titleId}>무선 키보드</h3>
  <p>39,000원</p>
  {/* 이름은 aria-label, 켜짐 여부는 aria-pressed */}
  <button type="button" aria-label="찜하기" aria-pressed={liked} onClick={toggleLike}>
    <Heart aria-hidden />
  </button>
  <button type="button" onClick={add}>담기</button>
</article>
`}</CodeBlock>

        <ProductCardDemo variant="semantic" />
        <p>
          모양은 그대로인데 트리가 달라졌습니다. <code>button &quot;찜하기&quot; [pressed=…]</code>,{" "}
          <code>button &quot;담기&quot;</code>, <code>heading &quot;무선 키보드&quot; [level=3]</code>가 생겼습니다. Tab을
          누르면 찜 → 담기 순서로 멈추고, 스크린 리더 줄에 &quot;담기, 버튼&quot;처럼 역할이 함께 읽힙니다.
        </p>
        <Callout title="ARIA보다 HTML이 먼저다">
          W3C의{" "}
          <a href="https://www.w3.org/TR/using-aria/#rule1" className={link}>
            ARIA 사용 첫 번째 규칙
          </a>
          은 &quot;원하는 의미와 동작을 가진 HTML 요소가 있으면 ARIA 대신 그 요소를 쓰라&quot;는 것입니다. FEConf 2025 발표
          「중요하지만 긴급하지 않은 일, 그럼에도 계획해야 하는 웹 접근성」(김무훈)도 같은 원칙을 &quot;잘못된 ARIA는 ARIA가
          없는 것보다 나쁘다&quot;는 말로 정리합니다. ARIA는 HTML에 없는 위젯(탭, 콤보 상자)을 만들 때 쓰는 보완 수단입니다(
          <Link href="/topics/a11y/aria-widget" className={link}>
            12.4
          </Link>
          ).
        </Callout>
      </Section>

      <Section label="성과" title="같은 모양으로 키보드와 스크린 리더에서도 동작한다">
        <OutcomeTable
          columns={["div와 onClick", "button·h3·alt"]}
          rows={[
            {
              action: "Tab으로 카드 안을 이동한다",
              results: ["카드를 건너뜁니다. 담기와 찜을 누를 수 없습니다", "찜 → 담기 순서로 멈추고 Enter로 누를 수 있습니다"],
            },
            {
              action: "담기에 포커스를 둔다",
              results: ["포커스가 가지 않습니다. 마우스로 눌러도 스크린 리더는 글자만 읽습니다", "“담기, 버튼”으로 읽힙니다"],
            },
            {
              action: "하트 아이콘",
              results: ["트리에 아무것도 없습니다", "“찜하기, 버튼”과 눌림 여부가 읽힙니다"],
            },
            {
              action: "제목만 골라 듣기",
              results: ["상품명이 목록에 없습니다", "“무선 키보드, 제목, 수준 3”으로 나옵니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              데모의 트리는 Testing Library가 쓰는 <code>dom-accessibility-api</code>로 계산한 값입니다. 실제 낭독은
              스크린 리더(VoiceOver, NVDA, 센스리더)마다 순서와 표현이 조금씩 다르므로 마지막 확인은 실제 스크린 리더로 하세요.
            </li>
            <li>
              <code>alt</code>를 붙였다고 좋은 대체 텍스트가 되지는 않습니다. &quot;이미지&quot;, &quot;상품 사진&quot;처럼
              내용 없는 <code>alt</code>도 검사 도구는 통과시킵니다. 이 판단은{" "}
              <Link href="/topics/a11y/ai-audit" className={link}>
                12.8
              </Link>
              에서 다룹니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/a11y" className={link}>
          ← 개요: 웹 접근성
        </Link>
        <Link href="/topics/a11y/keyboard-focus" className={link}>
          12.2 키보드 탐색과 포커스 →
        </Link>
      </PostFooter>
    </article>
  );
}
