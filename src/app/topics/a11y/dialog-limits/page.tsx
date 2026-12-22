import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { DeleteConfirmDemo } from "./_components/delete-confirm-demo";
import { DialogGapsDemo } from "./_components/dialog-gaps-demo";

const link = "underline underline-offset-4";

export default function DialogLimitsPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="웹 접근성 · 12.9"
        title="네이티브 요소의 한계: 브라우저가 맡지 않는 일"
        summary="네이티브 요소는 키보드 조작과 스크린 리더 정보를 브라우저가 맡지만, 그 밖의 일은 코드가 해야 합니다. 12.3의 <dialog>와 showModal()에 배경 클릭으로 닫기, 스크롤 잠금, 닫힘 애니메이션, 모달 위 알림을 구현하고, 사라진 버튼 대신 포커스를 받을 요소를 지정합니다. select, details, input type=date의 한계도 살펴본 뒤, 부족한 부분만 구현할 때와 직접 만들 때의 기준을 정리합니다."
      />

      <Section label="문제" title="showModal()로 열어도 직접 구현해야 할 부분이 남는다">
        <SubSection title="상황: 12.3의 배송지 변경 모달에 기능을 더한다">
          <p>
            <Link href="/topics/a11y/modal-dialog" className={link}>
              12.3
            </Link>
            에서 고친 배송지 변경 모달에 &quot;주소 검색&quot; 버튼을 달고, 결과를 화면 아래 알림으로 띄웠습니다. 디자이너는
            어두운 배경을 누르면 닫히고 부드럽게 사라지기를 원합니다. 아래 데모는 <code>showModal()</code>만 부른 상태입니다.
            모달을 연 채로 주소 검색을 누르고, 마우스 휠을 굴리고, 배경을 눌러 보세요.
          </p>
          <DialogGapsDemo variant="plain" />
        </SubSection>

        <SubSection title="dialog가 해 주지 않는 것">
          <ul className="list-disc pl-5">
            <li>
              <strong>배경을 눌러도 닫히지 않습니다.</strong> <code>showModal()</code>이 닫기로 처리하는 것은 Esc뿐입니다.
              배경을 눌러 닫으려면 클릭이 배경에서 일어났는지 코드가 판별해야 합니다.
            </li>
            <li>
              <strong>뒤 페이지가 스크롤된다.</strong> 뒤 화면은{" "}
              <Term description="inert 상태의 요소는 클릭·포커스를 받지 않고 접근성 트리에서도 빠집니다. 하지만 스크롤은 막지 않습니다.">
                inert
              </Term>
              가 되어 누를 수 없지만, 문서의 스크롤까지 막지는 않습니다. 닫고 나면 보던 위치가 바뀌어 있습니다.
            </li>
            <li>
              <strong>알림이 배경 아래에 깔린다.</strong> 모달은{" "}
              <Term description="브라우저가 문서의 모든 요소 위에 따로 그리는 층(top layer). showModal()로 연 dialog, popover, 전체 화면 요소가 들어갑니다. z-index로는 이 층 위로 올라갈 수 없습니다.">
                최상위 레이어
              </Term>
              에 그려집니다. 문서 안의 요소는 <code>z-index: 9999</code>를 줘도 그 위로 올라가지 못합니다. 게다가 dialog 밖의
              알림은 inert가 되어 스크린 리더도 읽지 않습니다.
            </li>
            <li>
              <strong>닫힐 때 애니메이션이 보이지 않습니다.</strong> 닫히는 순간 <code>display: none</code>이 되고 최상위
              레이어에서 빠지므로, 사라지는 전환을 걸어도 바로 없어집니다.
            </li>
          </ul>
        </SubSection>

        <SubSection title="여는 버튼이 사라지면 포커스도 사라진다">
          <p>
            dialog는 닫힐 때 열기 전에 포커스가 있던 요소로 포커스를 돌려줍니다. 그런데 목록 항목을 지우는 확인 창은 그
            요소, 곧 항목의 &quot;삭제&quot; 버튼을 함께 지웁니다. 돌려받을 곳이 없어진 포커스는 <code>body</code>로 갑니다.
          </p>
          <DeleteConfirmDemo variant="plain" />
        </SubSection>

        <SubSection title="모든 창이 모달은 아니다">
          <p>
            바텀 시트나 사이드 패널처럼 열어 둔 채로 뒤 화면을 계속 쓰는 창도 있습니다. <code>showModal()</code>은 뒤 화면
            전체를 inert로 만들기 때문에 이런 창에는 쓸 수 없습니다. 그렇다고 <code>show()</code>나 <code>open</code> 속성으로
            열면 모달이 아닌 일반 요소가 되어 포커스 이동, Esc 닫기, 뒤 화면 비활성이 모두 빠집니다. 이때 필요한 일은 다시
            코드가 해야 합니다.
          </p>
        </SubSection>
      </Section>

      <Section label="해결" title="빠진 부분은 구현하고, 맞지 않는 창은 직접 만든다">
        <p>
          모달인 창은 <code>showModal()</code>을 그대로 쓰고 빠진 부분만 구현합니다. 포커스 가두기와 뒤 화면 비활성처럼
          어려운 일을 브라우저가 계속 맡게 하기 위해서입니다.
        </p>

        <SubSection title="1. 배경 클릭은 좌표로 가린다">
          <p>
            배경(<code>::backdrop</code>)은 별도 요소가 아니라서, 배경을 눌러도 이벤트의 <code>target</code>은 dialog
            자신입니다. dialog의 안쪽 여백을 눌러도 똑같이 dialog가 <code>target</code>이므로, 누른 좌표가 dialog 상자
            바깥인지로 구분합니다. 입력 필드를 끌어 글자를 고르다 배경에서 손을 떼도 <code>click</code>이 dialog에서
            일어나기 때문에, 누르기 시작한 곳도 배경이었는지 함께 봅니다. 아래는 이를 구현한 코드입니다.
          </p>
          <CodeBlock title="a11y/dialog-limits/_components/dialog-gaps-demo.tsx" highlightLines={[5]}>{`
// 클릭한 지점이 dialog 상자 바깥(= ::backdrop)인지
function isOnBackdrop(dialog: HTMLDialogElement, e: { target: EventTarget; clientX: number; clientY: number }) {
  if (e.target !== dialog) return false;
  const rect = dialog.getBoundingClientRect();
  return e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom;
}

// 누르기 시작한 곳도 배경이었는지
const pressedOnBackdrop = useRef(false);

const onPointerDown = (e: PointerEvent<HTMLDialogElement>) => {
  pressedOnBackdrop.current = isOnBackdrop(e.currentTarget, e);
};

const onClick = (e: MouseEvent<HTMLDialogElement>) => {
  // 배경에서 누르고 배경에서 뗐을 때만 닫는다
  if (!pressedOnBackdrop.current || !isOnBackdrop(e.currentTarget, e)) return;
  dialogRef.current?.close();
};
`}</CodeBlock>
          <p>
            HTML에는 이 일을 맡는 <code>closedby=&quot;any&quot;</code> 속성이 새로 생겼습니다. 붙이면 배경 클릭과 Esc로
            닫힙니다. 작성 시점(2026년 12월)에 Chrome·Edge(134부터)와 Firefox(141부터)는 지원하지만 Safari는 아직 지원하지
            않습니다. 그래서 지원하지 않는 브라우저를 위해 위 코드를 함께 둡니다.
          </p>
        </SubSection>

        <SubSection title="2. 열려 있는 동안 스크롤을 막는다">
          <p>
            열 때 <code>html</code>의 스크롤을 막고, 닫힐 때 풉니다. Esc나 배경 클릭으로 닫혀도 <code>close</code> 이벤트가
            발생하므로 푸는 코드는 <code>onClose</code>에 둡니다.
          </p>
          <CodeBlock title="a11y/dialog-limits/_components/dialog-gaps-demo.tsx" highlightLines={[4, 10]}>{`
const show = () => {
  dialogRef.current?.showModal();
  // 열려 있는 동안 뒤 페이지가 스크롤되지 않게 한다
  document.documentElement.style.overflow = "hidden";
  // ... 데모의 결과 표시는 생략
};

// Esc, 버튼, 배경 클릭 어느 쪽으로 닫혀도 close 이벤트가 온다
const onClose = () => {
  document.documentElement.style.overflow = "";
  // ... 데모의 상태 정리는 생략
};
`}</CodeBlock>
          <p>
            스크롤바가 사라지는 만큼 페이지 폭이 넓어져 내용이 옆으로 밀릴 수 있습니다. <code>html</code>에{" "}
            <code>scrollbar-gutter: stable</code>을 주면 스크롤바 자리를 비워 두므로 내용이 밀리지 않습니다.
          </p>
        </SubSection>

        <SubSection title="3. 닫히는 순간을 애니메이션이 끝날 때까지 미룬다">
          <p>
            <code>display</code>와 <code>overlay</code>(최상위 레이어에 있는지)를 <code>allow-discrete</code>로 전환하면,
            값이 바로 바뀌지 않고 전환 시간이 끝날 때 바뀝니다. 그동안 불투명도가 줄어드는 모습이 보입니다. 여는 쪽은 열리기
            전 값이 없어 전환이 일어나지 않으므로 <code>@starting-style</code>로 첫 프레임의 시작값을 줍니다.
          </p>
          <CodeBlock title="a11y/dialog-limits/_components/dialog-motion.css" lang="css" highlightLines={[7]}>{`
.smooth-dialog {
  opacity: 0;
  transition:
    opacity 0.2s ease-out,
    /* 중간값이 없는 display·overlay도 전환 시간이 끝날 때 바꾼다 */
    overlay 0.2s allow-discrete,
    display 0.2s allow-discrete;
}
.smooth-dialog[open] {
  opacity: 1;
}
/* 열린 첫 프레임의 시작값 */
@starting-style {
  .smooth-dialog[open] {
    opacity: 0;
  }
}
/* ... scale 전환, ::backdrop의 같은 전환, prefers-reduced-motion에서 끄기는 생략 */
`}</CodeBlock>
          <p>
            <code>allow-discrete</code>는 <code>transition-behavior</code> 속성으로 따로 적을 수도 있습니다. 하지만 이
            프로젝트에서는 빌드 중 CSS를 줄이는 과정에서 그 선언이 축약형에 합쳐지며 빠져서, 닫힘 애니메이션이 보이지
            않았습니다. 그래서 축약형 안에 직접 적었습니다.
          </p>
          <p>
            비교적 최근 CSS입니다. 작성 시점에 Chrome·Edge와 Safari에서는 닫힘 애니메이션이 보이지만, Firefox는{" "}
            <code>display</code> 전환을 지원하지 않아 닫힐 때 바로 사라집니다. 지원하지 않아도 열고 닫는 기능은 그대로라
            안전하게 쓸 수 있습니다.
          </p>
        </SubSection>

        <SubSection title="4. 모달 위에 띄울 알림은 popover로 dialog 안에 둔다">
          <p>
            모달 위에 알림을 그리려면 알림도 최상위 레이어에 올려야 합니다. 알림을 <code>popover</code>로 만들어{" "}
            <code>showPopover()</code>로 띄우면 나중에 올라간 쪽을 브라우저가 위에 그리므로 모달 위에 보입니다. 이때 알림을 dialog
            안에 둡니다. dialog 밖에 두면 화면에는 보여도 inert가 되어 스크린 리더가 <code>role=&quot;status&quot;</code>를
            읽지 않습니다. 아래는 그 구현입니다.
          </p>
          <CodeBlock title="a11y/dialog-limits/_components/dialog-gaps-demo.tsx" highlightLines={[2, 10]}>{`
const search = () => {
  toastRef.current?.showPopover();
  // ... 3초 뒤 hidePopover()로 닫기는 생략
};

<dialog ref={dialogRef} aria-labelledby={titleId} onClose={onClose} className="smooth-dialog">
  {/* ... 제목, 주소 입력 필드, 주소 검색·취소·저장 버튼 */}
  <div
    ref={toastRef}
    popover="manual"
    role="status"
    // popover의 기본 위치(화면 가운데)를 풀고 화면 아래에 둔다
    className="fixed inset-auto bottom-6 left-1/2 m-0 -translate-x-1/2"
  >
    검색 결과 3건을 찾았습니다
  </div>
</dialog>
`}</CodeBlock>
          <p>
            <code>popover=&quot;manual&quot;</code>은 다른 곳을 눌러도 저절로 닫히지 않는 popover입니다. 알림처럼 코드가
            닫을 때를 정하는 요소에 씁니다.
          </p>
        </SubSection>

        <DialogGapsDemo variant="patched" />
        <p>
          주소 검색 알림이 배경 위에 또렷하게 뜹니다. 휠을 굴려도 뒤 페이지가 움직이지 않습니다. 배경을 누르면 서서히 사라지며
          닫힙니다. 포커스 이동·가두기·복귀는 여전히 브라우저가 처리합니다.
        </p>

        <SubSection title="5. 여는 버튼이 사라지면 포커스를 직접 옮긴다">
          <p>
            지우기 전에 포커스를 보낼 곳을 정해 두고, <code>onClose</code>에서 옮깁니다. 보통 다음 항목, 없으면 이전 항목,
            그것도 없으면 목록 제목으로 보냅니다. 제목은 원래 포커스를 받지 않으므로 <code>tabIndex={"{-1}"}</code>을
            줍니다. <code>close</code> 이벤트는 <code>close()</code>를 부른 다음 작업으로 발생하기 때문에, 그때는 지운
            항목이 이미 DOM에서 빠져 있습니다. 아래는 삭제 확인 코드입니다.
          </p>
          <CodeBlock title="a11y/dialog-limits/_components/delete-confirm-demo.tsx" highlightLines={[18]}>{`
const confirmDelete = () => {
  const index = items.findIndex((item) => item.id === pendingId);
  // 다음 항목, 없으면 이전 항목, 그것도 없으면 목록 제목
  const neighbor = items[index + 1] ?? items[index - 1];
  nextFocusId.current = neighbor ? neighbor.id : "heading";
  setItems((prev) => prev.filter((item) => item.id !== pendingId));
  dialogRef.current?.close();
};

const onClose = () => {
  const target = nextFocusId.current;
  nextFocusId.current = null;
  if (target) {
    const next =
      target === "heading"
        ? headingRef.current
        : listRef.current?.querySelector<HTMLElement>(\`[data-id="\${target}"]\`);
    next?.focus();
  }
  // ... 데모의 결과 표시는 생략
};
`}</CodeBlock>
          <p>
            <code>items</code>는 배송지 목록 상태이고, <code>pendingId</code>는 확인 창을 연 항목의 id입니다.{" "}
            <code>nextFocusId</code>는 포커스를 보낼 항목의 id를 담는 <code>ref</code>이고, <code>listRef</code>와{" "}
            <code>headingRef</code>는 목록 상자와 목록 제목을 가리킵니다. 각 &quot;삭제&quot; 버튼에는 <code>data-id</code>로
            항목 id를 달아 두었습니다.
          </p>
          <DeleteConfirmDemo variant="patched" />
        </SubSection>

        <SubSection title="6. 뒤 화면을 막지 않는 창은 포커스를 직접 다룬다">
          <p>
            바텀 시트나 사이드 패널은 <code>showModal()</code> 없이 만들고, 모달이 대신 해 주던 일 가운데 필요한 것만 코드로
            구현합니다.
          </p>
          <ul className="list-disc pl-5">
            <li>
              열면 패널 안의 첫 요소나 제목으로 포커스를 옮기고, 닫으면 여는 버튼으로 돌려줍니다.
            </li>
            <li>
              여는 버튼에 <code>aria-expanded</code>와 <code>aria-controls</code>를 달아 패널이 열렸는지 알립니다.
            </li>
            <li>Esc로 닫으려면 패널에서 <code>keydown</code>을 직접 받습니다.</li>
            <li>뒤 화면은 쓸 수 있어야 하므로 포커스를 가두지 않습니다.</li>
          </ul>
        </SubSection>
      </Section>

      <Section title="다른 네이티브 요소의 한계">
        <p>
          dialog에만 해당하는 이야기가 아닙니다. 네이티브 요소는 별도 구현 없이 키보드 조작과 스크린 리더 정보를 제공하지만,
          모양이나 기능을 바꿀 수 있는 범위가 좁습니다. 그 범위를 넘으면 선택해야 합니다. 네이티브 요소에 부족한
          부분만 구현할지, 처음부터 직접 만들지 정해야 합니다.
        </p>

        <SubSection title="select: 목록의 모양을 바꿀 수 없다">
          <p>
            <code>select</code>는 방향키 이동, 첫 글자로 찾기, 모바일의 시스템 선택 화면까지 모두 브라우저가 처리합니다. 대신
            펼쳐지는 목록은 운영체제의 모양이라 <code>option</code>에 이미지나 설명을 넣을 수 없고 색과 여백도 거의 바꿀 수
            없습니다. 그래서 많은 팀이 <code>button</code>과 <code>ul</code>로 다시 만듭니다. 이때는{" "}
            <a href="https://www.w3.org/WAI/ARIA/apg/patterns/combobox/" className={link}>
              APG의 Combobox 패턴
            </a>
            대로 <code>role=&quot;combobox&quot;</code>·<code>listbox</code>·<code>option</code>, <code>aria-expanded</code>,{" "}
            <code>aria-activedescendant</code>를 적어야 합니다. 방향키·Esc·첫 글자 찾기도 모두 코드로 구현해야 합니다.
          </p>
          <p>
            CSS에 <code>appearance: base-select</code>를 주면 <code>select</code>를 그대로 둔 채 목록을 꾸밀 수 있습니다.
            작성 시점에 Chrome·Edge는 135부터 지원하고 다른 브라우저는 지원이 고르지 않습니다. 지원하지 않는
            브라우저에서는 기본 <code>select</code>로 보이므로, 모양이 달라도 되는 화면이라면 직접 만들기보다 이쪽이
            안전합니다.
          </p>
        </SubSection>

        <SubSection title="details: 펼치고 접는 일까지만 맡는다">
          <p>
            <code>details</code>와 <code>summary</code>는 Enter·Space로 펼치고 접으며, 스크린 리더는 대개 펼침 상태와
            함께 읽습니다. 같은 <code>name</code>을 주면 <code>details</code>끼리 하나만 열리게 할 수 있습니다. 하지만
            펼쳐지는 영역의 높이 애니메이션은 <code>::details-content</code>와 <code>interpolate-size</code> 같은 최근 CSS가
            있어야 하고, 브라우저마다 지원이 다릅니다.
          </p>
          <p>
            더 큰 한계는 역할입니다. <code>details</code>는 펼침 영역일 뿐이라 탭이나 메뉴로 쓰면 스크린 리더가 &quot;버튼,
            펼쳐짐&quot;으로 읽어, 사용자가 기대하는 조작(탭의 방향키 이동, 메뉴의 항목 선택)과 어긋납니다. 탭은{" "}
            <Link href="/topics/a11y/aria-widget" className={link}>
              12.4
            </Link>
            처럼 ARIA로 직접 만듭니다.
          </p>
        </SubSection>

        <SubSection title="input type=date: 달력은 브라우저의 것이다">
          <p>
            <code>input type=&quot;date&quot;</code>는 날짜 형식 검사, 키보드 입력, 모바일 날짜 선택 화면을 별도 구현 없이
            제공합니다. 하지만 달력의 모양과 표시 형식은 브라우저와 언어 설정을 따르고, 막을 수 있는 날짜도 <code>min</code>·
            <code>max</code> 범위뿐입니다. 주말이나 예약이 찬 날을 막으려면 직접 만들어야 합니다. 이때는{" "}
            <a href="https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/" className={link}>
              APG의 날짜 선택 대화 상자 예제
            </a>
            처럼 달력을 표(<code>grid</code>)로 만듭니다. 방향키로 날짜를 옮기고, 고를 수 없는 날을{" "}
            <code>aria-disabled</code>로 알리는 일도 모두 코드가 해야 합니다. 글자로 날짜를 바로 입력하는 필드도 함께 두어야
            달력을 쓰기 어려운 사용자가 막히지 않습니다.
          </p>
        </SubSection>
      </Section>

      <Section label="비교" title="네이티브로 충분할 때와 직접 만들 때">
        <SubSection title="구현한 뒤 달라진 점">
          <p>Chromium에서 두 데모를 같은 순서로 조작해 결과를 비교했습니다.</p>
          <OutcomeTable
            columns={["showModal()만", "빠진 부분을 구현한 dialog"]}
            rows={[
              {
                action: "주소 검색을 누른다",
                results: ["알림이 어두운 배경 아래에 깔립니다", "알림이 모달 위에 보입니다"],
              },
              {
                action: "휠을 굴린다",
                results: ["뒤 페이지가 스크롤됩니다", "뒤 페이지가 움직이지 않습니다"],
              },
              {
                action: "배경을 누른다",
                results: ["아무 일도 일어나지 않습니다", "서서히 사라지며 닫힙니다"],
              },
              {
                action: "배송지를 삭제한다",
                results: ["포커스가 body로 사라집니다", "포커스가 다음 항목의 삭제 버튼으로 갑니다"],
              },
            ]}
          />
        </SubSection>

        <SubSection title="만들 UI별로 고르기">
          <OutcomeTable
            actionLabel="만들 UI"
            columns={["알맞은 방법", "코드로 구현할 것"]}
            rows={[
              {
                action: "확인·입력 모달",
                results: [<code key="m">dialog + showModal()</code>, "배경 클릭으로 닫기, 스크롤 잠금, 닫힘 애니메이션"],
              },
              {
                action: "삭제 확인 창",
                results: [<code key="m">dialog + showModal()</code>, "닫힌 뒤 포커스 받을 곳"],
              },
              {
                action: "모달 위의 알림",
                results: [<code key="m">popover</code>, "dialog 안에 둬서 inert에서 빼기"],
              },
              {
                action: "바텀 시트, 사이드 패널",
                results: ["showModal() 없이 직접", "포커스 이동·복귀, aria-expanded, Esc"],
              },
              {
                action: "이미지가 들어간 선택 목록",
                results: [<code key="m">select + appearance: base-select</code>, "지원하지 않는 브라우저의 기본 모양 받아들이기"],
              },
              {
                action: "FAQ 같은 펼침 영역",
                results: [<code key="m">details + summary</code>, "펼침 애니메이션. 탭·메뉴로는 쓰지 않기"],
              },
              {
                action: "특정 날짜를 막는 달력",
                results: ["직접 구현 (APG 날짜 선택 대화 상자)", "grid, 방향키 이동, 고를 수 없는 날 알리기, 글자 입력 필드"],
              },
            ]}
          />
        </SubSection>

        <SubSection title="라이브러리가 div를 고르는 이유">
          <p>
            Radix UI의 Dialog 같은 라이브러리는 <code>dialog</code> 대신 <code>div</code>에{" "}
            <code>role=&quot;dialog&quot;</code>를 달고 나머지를 JS로 처리합니다. 포커스를 가둡니다. 바깥 요소는{" "}
            <code>aria-hidden</code>으로 숨깁니다. 스크롤을 잠그고, 바깥을 누르는 것도 감지합니다. 위에서 하나씩 구현한 일을
            모두 직접 하는 셈입니다.
          </p>
          <ul className="list-disc pl-5">
            <li>
              <strong>얻는 것</strong>: 열림·닫힘 상태를 <code>data-state</code> 같은 속성으로 드러내 애니메이션을 마음대로
              걸 수 있습니다. Tab이 브라우저 UI로 나가지 않고 창 안에서 돕니다. 브라우저마다 다른 지원 상황에 덜 흔들립니다.
            </li>
            <li>
              <strong>잃는 것</strong>: 브라우저가 보장하던 것을 JS가 맡으므로, 코드가 빠뜨리거나 늦게 실행되면 그 부분이
              그대로 접근성 문제가 됩니다. 라이브러리만큼의 코드도 내려받습니다.
            </li>
          </ul>
          <p>
            디자인 시스템처럼 여러 화면에서 같은 동작을 정확히 맞춰야 하면 라이브러리가 낫습니다. 모달 몇 개를 가볍게
            만든다면 <code>dialog</code>에 부족한 부분만 구현하는 쪽이 낫습니다.
          </p>
        </SubSection>

        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              Tab은 여전히 마지막 버튼에서 브라우저의 주소창 같은 UI로 한 번 나갔다가 들어옵니다. 표준 동작이라 그대로 둡니다.
            </li>
            <li>
              <code>closedby</code>와 닫힘 애니메이션은 브라우저마다 지원이 다릅니다. 배경 클릭은 위 코드로 구현했지만,
              Firefox의 닫힘 애니메이션은 해결하지 못했습니다.
            </li>
            <li>
              스크롤 잠금은 데스크톱 브라우저에서만 확인했습니다. 모바일 브라우저는 스크롤 방식이 달라 실제 기기에서 따로
              확인해야 합니다.
            </li>
            <li>
              알림을 dialog 안에 두는 방법은 그 모달 안에서 띄우는 알림에만 적용됩니다. 앱 전체가 쓰는 알림 영역은 모달이 열려
              있는 동안 inert가 되므로, 모달마다 알림 위치를 두거나 라이브러리처럼 따로 관리해야 합니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/a11y/ai-audit" className={link}>
          ← 12.8 AI로 접근성 검증하기
        </Link>
        <Link href="/topics/a11y" className={link}>
          개요: 웹 접근성 →
        </Link>
      </PostFooter>
    </article>
  );
}
