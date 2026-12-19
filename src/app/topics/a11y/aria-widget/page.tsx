import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { TabsDemo } from "./_components/tabs-demo";

const link = "underline underline-offset-4";
const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

// 이 글에서 쓰는 ARIA 속성을 역할·상태·속성으로 나눈 표
const ARIA_PARTS: { kind: string; examples: string; meaning: string }[] = [
  {
    kind: "역할 (role)",
    examples: "tablist, tab, tabpanel",
    meaning: "이 요소가 무엇인지. HTML에 없는 위젯을 보조 기술에 알린다. 한 번 정하면 바뀌지 않는다.",
  },
  {
    kind: "상태 (state)",
    examples: "aria-selected, aria-expanded",
    meaning: "사용자가 조작하면 바뀌는 값. 선택됐는지, 펼쳐졌는지.",
  },
  {
    kind: "속성 (property)",
    examples: "aria-controls, aria-labelledby",
    meaning: "잘 바뀌지 않는 특성과 요소 사이의 관계. 이 탭이 어느 패널을 여는지, 패널의 이름은 어느 탭에서 오는지.",
  },
];

export default function AriaWidgetPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="웹 접근성 · 12.4"
        title="ARIA 위젯과 roving tabindex: HTML에 없는 탭 만들기"
        summary="HTML에는 탭 요소가 없다. 버튼을 늘어놓고 선택된 탭을 색으로만 칠하면, 스크린 리더는 그것이 탭인지도 어느 탭이 선택됐는지도 알 수 없다. ARIA의 역할·상태·속성으로 구조를 알리고, roving tabindex로 탭 목록을 Tab 정지점 하나로 묶는다."
      />

      <Section title="ARIA는 역할·상태·속성의 집합이다">
        <p>
          <code>button</code>, <code>a</code>, <code>h2</code>처럼 HTML 요소는 대부분 이미 역할을 가지고 있다(
          <Link href="/topics/a11y/semantic" className={link}>
            12.1
          </Link>
          ). 그런데 탭, 콤보 상자, 트리처럼 HTML에 없는 위젯은 직접 만들어야 하고, 그때 보조 기술에 &quot;이것은 탭이고, 지금
          선택돼 있다&quot;는 힌트를 주는 표준이{" "}
          <Term description="Web Accessibility Initiative - Accessible Rich Internet Applications. W3C의 접근성 조직(WAI)이 만든, HTML 속성을 확장해 보조 기술에 역할·상태·속성을 알리는 명세.">
            WAI-ARIA
          </Term>
          다. FEConf 2025 발표 「중요하지만 긴급하지 않은 일, 그럼에도 계획해야 하는 웹 접근성」(김무훈)은 ARIA를 세 가지로
          나눠 기억하라고 정리한다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">구분</th>
                <th className="py-2 pr-4 font-medium">이 글에서 쓰는 것</th>
                <th className="py-2 font-medium">뜻</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {ARIA_PARTS.map((row) => (
                <tr key={row.kind}>
                  <td className="py-3 pr-4 align-top font-medium whitespace-nowrap text-foreground">{row.kind}</td>
                  <td className="py-3 pr-4 align-top font-mono text-xs">{row.examples}</td>
                  <td className="py-3 align-top text-neutral-600 dark:text-neutral-400">{row.meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          ARIA는 정보만 바꾼다. <code>role=&quot;tab&quot;</code>을 붙여도 방향키 이동 같은 동작은 생기지 않는다. 동작은
          직접 만들어야 한다.
        </p>
      </Section>

      <Section label="문제" title="스크린 리더에는 버튼 세 개로만 들린다">
        <SubSection title="상황: 버튼을 늘어놓은 상품 상세 탭">
          <p>
            상품 상세 화면에 &quot;상품 정보 / 리뷰 / 배송·교환&quot; 탭이 있다. 각 탭은 <code>button</code>이고, 선택된 탭은
            검은 배경으로 칠한다. 12.1의 교훈대로 <code>div</code> 대신 <code>button</code>을 썼으니 키보드로 누를 수는 있다.
          </p>
          <TabsDemo variant="buttons" />
        </SubSection>

        <SubSection title="무엇이 빠졌나">
          <ul className="list-disc pl-5">
            <li>
              <strong>탭이라는 구조가 없다.</strong> 트리에는 <code>button</code> 세 개와 글자만 있다. 이 버튼들이 한 묶음이고,
              아래 내용이 버튼에 따라 바뀐다는 것을 알 수 없다.
            </li>
            <li>
              <strong>선택 여부가 색에만 있다.</strong> 검은 배경은 화면에만 있다. 스크린 리더는 세 버튼을 똑같이 &quot;버튼&quot;으로
              읽는다.
            </li>
            <li>
              <strong>몇 번째인지 모른다.</strong> 탭 목록이라면 &quot;3개 중 2번째&quot;처럼 위치를 알려 주지만, 낱개 버튼에는 그런
              정보가 없다.
            </li>
            <li>
              <strong>탭마다 Tab이 멈춘다.</strong> 본문 링크까지 가려면 탭 수만큼 Tab을 눌러야 한다. 탭이 열 개면 열 번이다.
            </li>
          </ul>
        </SubSection>

        <SubSection title="코드로 보기">
          <CodeBlock title="a11y/aria-widget/_components/tabs-demo.tsx" highlightLines={[6]}>{`
<div className="flex">
  {TABS.map((tab, i) => (
    <button
      onClick={() => setSelected(i)}
      // 선택 여부가 클래스(색)에만 있다
      className={selected === i ? "bg-foreground text-background" : "text-neutral-600"}
    >
      {tab.label}
    </button>
  ))}
</div>
<div>{TABS[selected].body}</div>
`}</CodeBlock>
          <p>
            <code>TABS</code>는 <code>{"{ label, body }"}</code> 세 개를 담은 배열이고, <code>selected</code>는 지금 선택된
            탭의 번호다.
          </p>
        </SubSection>
      </Section>

      <Section label="해결" title="역할과 상태로 구조를 알리고, 탭 목록을 Tab 한 번으로 묶는다">
        <p>
          WAI-ARIA 저작 안내서(APG)의{" "}
          <a href="https://www.w3.org/WAI/ARIA/apg/patterns/tabs/" className={link}>
            Tabs 패턴
          </a>
          이 정한 역할·상태와 키보드 동작을 그대로 따른다.
        </p>

        <SubSection title="1. 역할: tablist, tab, tabpanel">
          <p>
            버튼을 감싼 요소는 <code>role=&quot;tablist&quot;</code>, 각 버튼은 <code>role=&quot;tab&quot;</code>, 내용은{" "}
            <code>role=&quot;tabpanel&quot;</code>이다. 탭 목록에는 <code>aria-label</code>로 이름을 준다. 이제 스크린 리더는
            &quot;상품 상세, 탭 목록&quot; 안에 탭이 몇 개 있는지 센다.
          </p>
        </SubSection>

        <SubSection title="2. 상태와 관계: aria-selected, aria-controls, aria-labelledby">
          <p>
            선택된 탭에는 <code>aria-selected=&quot;true&quot;</code>를 준다. 색 대신 이 상태가 선택을 전한다. 탭은{" "}
            <code>aria-controls</code>로 자기가 여는 패널의 <code>id</code>를 가리키고, 패널은{" "}
            <code>aria-labelledby</code>로 탭의 글자를 자기 이름으로 가져온다. 패널에 들어가면 &quot;리뷰, 탭 패널&quot;로
            읽힌다.
          </p>
        </SubSection>

        <SubSection title="3. roving tabindex: 선택된 탭만 Tab 정지점으로">
          <p>
            탭 목록처럼 여러 항목을 묶은 위젯은 Tab 정지점을 하나만 갖는다. 위젯 안에서는 방향키로, 위젯 사이는 Tab으로
            움직인다. 운영체제의 탭·메뉴·라디오 그룹이 동작하는 방식과 같다. 구현은 간단하다. 선택된 탭만{" "}
            <code>tabIndex={"{0}"}</code>, 나머지는 <code>tabIndex={"{-1}"}</code>로 두고, 방향키를 누르면 다음 탭으로
            포커스를 옮기면서 0을 넘겨준다. 0이 항목 사이를 돌아다닌다(roving)고 해서 붙은 이름이다.
          </p>
        </SubSection>

        <CodeBlock title="a11y/aria-widget/_components/tabs-demo.tsx" highlightLines={[7, 10, 12]}>{`
<div role="tablist" aria-label="상품 상세">
  {TABS.map((tab, i) => (
    <button
      key={tab.label}
      ref={(el) => { tabRefs.current[i] = el; }}
      type="button"
      role="tab"
      id={tabId(i)}
      aria-controls={panelId(i)}
      aria-selected={selected === i}
      // 선택된 탭만 Tab 정지점이다. 나머지는 방향키로만 간다
      tabIndex={selected === i ? 0 : -1}
      onKeyDown={(e) => onTabKeyDown(e, i)}
      onClick={() => setSelected(i)}
    >
      {tab.label}
    </button>
  ))}
</div>
{TABS.map((tab, i) => (
  <div role="tabpanel" id={panelId(i)} aria-labelledby={tabId(i)} hidden={selected !== i}>
    {tab.body}
  </div>
))}
`}</CodeBlock>
        <p>
          <code>tabId(i)</code>와 <code>panelId(i)</code>는 <code>useId()</code>로 만든 접두사에 번호를 붙여 탭과 패널의{" "}
          <code>id</code>를 짝지어 주는 함수다. <code>tabRefs</code>는 방향키로 포커스를 옮길 때 쓰려고 탭 버튼 요소를 모아 둔
          배열이다. 방향키 처리는 다음과 같다.
        </p>
        <CodeBlock title="a11y/aria-widget/_components/tabs-demo.tsx" highlightLines={[8, 10]}>{`
const onTabKeyDown = (e: KeyboardEvent, index: number) => {
  const last = TABS.length - 1;
  // 끝에서 → 를 누르면 처음으로, 처음에서 ← 를 누르면 끝으로 돈다
  const next = { ArrowRight: index === last ? 0 : index + 1, ArrowLeft: index === 0 ? last : index - 1, Home: 0, End: last }[e.key];
  if (next === undefined) return; // Tab 같은 다른 키는 브라우저에 맡긴다
  e.preventDefault();
  // 선택이 포커스를 따라간다 (자동 활성화). 패널이 바로 그려질 때 쓰는 방식이다
  setSelected(next);
  // 다음 렌더에서 이 탭이 tabIndex=0이 된다
  tabRefs.current[next]?.focus();
};
`}</CodeBlock>

        <TabsDemo variant="aria" />
        <p>
          트리가 <code>tablist &quot;상품 상세&quot;</code> 아래 <code>tab &quot;상품 정보&quot; [selected=true]</code>로
          바뀌었다. 선택되지 않은 패널은 <code>hidden</code>이라 트리에서 빠진다. 실제 스크린 리더는 여기에 &quot;3개 중
          1번째&quot;처럼 위치도 함께 읽는다. 탭 목록에서 Tab을 한 번 누르면 바로 패널 안 링크로 간다.
        </p>

        <SubSection title="4. 스타일도 상태 속성에 건다">
          <p>
            선택된 탭의 검은 배경을 <code>selected ? &quot;bg-foreground&quot; : &quot;&quot;</code> 같은 클래스 대신{" "}
            <code>aria-selected</code> 속성에 걸었다. Tailwind의 <code>aria-selected:</code> variant는{" "}
            <code>[aria-selected=&quot;true&quot;]</code> 속성 선택자가 된다. 이렇게 하면 화면의 선택 표시와 스크린 리더가 받는
            상태가 같은 값 하나에서 나오므로, 둘 중 하나만 바뀌는 일이 없다. <code>aria-invalid</code>처럼 Tailwind가 미리
            정의하지 않은 상태는 <code>aria-[invalid=true]:</code>처럼 대괄호로 쓴다(
            <Link href="/topics/a11y/form-feedback" className={link}>
              12.5
            </Link>
            ).
          </p>
          <CodeBlock title="a11y/aria-widget/_components/tabs-demo.tsx" highlightLines={[4]}>{`
<button
  role="tab"
  aria-selected={selected === i}
  className="text-neutral-600 aria-selected:bg-foreground aria-selected:text-background"
>
  {tab.label}
</button>
`}</CodeBlock>
          <p>
            발표는 이 방식을 클래스 이름이 아닌 &quot;의미에 기대는 CSS&quot;라고 부른다. HTML 명세에 따르면 클래스 이름은
            의미를 담지 않으므로, 상태를 클래스로만 표현하면 화면 밖에는 아무것도 전해지지 않는다.
          </p>
        </SubSection>

        <SubSection title="roving tabindex와 aria-activedescendant">
          <p>
            위젯 안의 &quot;현재 항목&quot;을 알리는 방법은 하나 더 있다. 콤보 상자처럼 입력창에 포커스를 둔 채 목록을 훑어야
            하는 위젯은 포커스를 옮길 수 없다. 이때는 입력창에{" "}
            <code>aria-activedescendant=&quot;항목 id&quot;</code>를 주고, 방향키를 누를 때마다 이 값만 바꾼다. 실제 포커스는
            입력창에 있고, 스크린 리더는 가리킨 항목을 현재 항목으로 읽는다. 발표의 신발 브랜드 콤보 상자 데모가 이 방식이다.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="py-2 pr-4 font-medium">방식</th>
                  <th className="py-2 pr-4 font-medium">실제 포커스</th>
                  <th className="py-2 font-medium">어울리는 위젯</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                <tr>
                  <td className="py-3 pr-4 align-top font-mono text-xs">roving tabindex</td>
                  <td className="py-3 pr-4 align-top">항목으로 옮긴다</td>
                  <td className="py-3 align-top">탭, 툴바, 라디오 그룹, 메뉴</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 align-top font-mono text-xs">aria-activedescendant</td>
                  <td className="py-3 pr-4 align-top">컨테이너(입력창)에 머문다</td>
                  <td className="py-3 align-top">콤보 상자, 자동 완성처럼 입력을 계속 받아야 하는 위젯</td>
                </tr>
              </tbody>
            </table>
          </div>
        </SubSection>

        <Callout title="직접 만들기 전에 Headless UI 라이브러리를 본다">
          탭 하나에도 역할, 상태, id 연결, 키보드, 포커스 이동을 모두 맞춰야 한다. 콤보 상자나 메뉴는 훨씬 더 많다. 스타일 없이
          동작과 접근성만 구현해 둔 Headless UI 라이브러리(Radix UI, React Aria, Ariakit, Headless UI)는 APG 패턴을 따르고
          여러 스크린 리더에서 시험한 결과다. 디자인 시스템을 만들 때는 이런 라이브러리 위에 모양만 입히는 것이 보통 더 안전하다.
          이 글에서 직접 만든 것은 원리를 보기 위해서다.
        </Callout>
      </Section>

      <Section label="성과" title="탭이 탭으로 들리고, 탭 목록은 Tab 한 번에 지나간다">
        <OutcomeTable
          columns={["버튼 나열 + 색", "tablist + roving tabindex"]}
          rows={[
            {
              action: "탭에 포커스를 둔다",
              results: ["“리뷰, 버튼”. 선택 여부와 위치를 알 수 없다", "“리뷰, 탭, 선택됨”과 탭 목록 안의 위치가 읽힌다"],
            },
            {
              action: "탭 목록에서 본문 링크까지 간다",
              results: ["탭 수만큼 Tab을 누른다", "Tab 한 번에 패널로 들어간다"],
            },
            {
              action: "다른 탭을 고른다",
              results: ["Tab으로 옮긴 뒤 Enter를 눌러야 바뀐다", "←, →, Home, End로 옮기면 바로 바뀐다"],
            },
            {
              action: "패널에 들어간다",
              results: ["이름 없는 영역이라 어느 탭의 내용인지 모른다", "“리뷰, 탭 패널”로 읽힌다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              마우스만 쓰는 사용자에게는 두 버전이 똑같다. 차이는 키보드와 스크린 리더에서만 드러나므로, 눈으로 하는 리뷰로는
              찾을 수 없다. 테스트로 잡는 방법은{" "}
              <Link href="/topics/a11y/testing" className={link}>
                12.7
              </Link>
              에서 다룬다.
            </li>
            <li>
              방향키 이동을 모르는 사용자도 있다. 스크린 리더는 탭 목록에 들어갈 때 조작법을 안내하지만, 키보드만 쓰는 비장애
              사용자는 Tab만 누르다 다른 탭이 있는 줄 모를 수 있다. 탭이 보이는 모양 자체가 이 안내를 대신한다.
            </li>
            <li>
              ARIA를 잘못 쓰면 오히려 나빠진다. <code>role=&quot;tab&quot;</code>만 붙이고 방향키를 구현하지 않으면 스크린
              리더는 방향키 사용을 안내하는데 아무 일도 일어나지 않는다. WebAIM의 조사에서도 ARIA를 쓴 페이지가 쓰지 않은
              페이지보다 평균 오류가 더 많았다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/a11y/modal-dialog" className={link}>
          ← 12.3 모달의 포커스 관리
        </Link>
        <Link href="/topics/a11y/form-feedback" className={link}>
          12.5 폼 오류와 동적 알림 →
        </Link>
      </PostFooter>
    </article>
  );
}
