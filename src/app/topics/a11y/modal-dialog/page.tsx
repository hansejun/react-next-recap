import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { ModalDemo } from "./_components/modal-demo";

const link = "underline underline-offset-4";

export default function ModalDialogPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="웹 접근성 · 12.3"
        title="모달의 포커스 관리: dialog와 showModal()로 포커스 이동과 복귀 맡기기"
        summary="div로 띄운 모달은 화면만 덮습니다. 포커스는 뒤 화면에 남고, Tab은 뒤 화면으로 빠지고, 모달을 닫으면 포커스가 사라집니다. <dialog>를 showModal()로 열면 포커스 이동, 뒤 화면 비활성, Esc 닫기, 포커스 복귀를 브라우저가 처리합니다."
      />

      <Section label="문제" title="모달을 열어도 포커스와 Tab이 뒤 화면에 남아 있다">
        <SubSection title="상황: 주문서의 배송지 변경 모달">
          <p>
            주문서에서 &quot;배송지 변경&quot;을 누르면 주소를 고치는 작은 창이 뜹니다. 상태 하나로 <code>div</code>를 조건부
            렌더하고, 반투명한 배경으로 뒤 화면을 덮었습니다. 마우스로 쓰면 뒤 화면을 누를 수 없으니 모달처럼 동작합니다.
          </p>
          <p>
            아래 데모에서 &quot;배송지 변경&quot;에 포커스를 두고 Enter로 연 다음, Tab과 Esc를 눌러 보세요. 포커스가 간 곳이
            차례로 쌓이고, 모달 안이면 초록색으로 표시됩니다.
          </p>
          <ModalDemo variant="div" />
        </SubSection>

        <SubSection title="무엇이 빠졌나">
          <ul className="list-disc pl-5">
            <li>
              <strong>열어도 포커스가 그대로입니다.</strong> 포커스는 여는 버튼에 남습니다. 스크린 리더는 새 창이 떴다는
              것을 알리지 않으므로, 화면을 보지 않는 사용자는 버튼을 눌러도 아무 일도 일어나지 않은 것으로 느낍니다.
            </li>
            <li>
              <strong>Tab이 뒤 화면으로 빠집니다.</strong> 배경은 화면만 덮을 뿐입니다. Tab을 누르면 덮인 &quot;쿠폰
              적용&quot;, &quot;결제하기&quot;로 포커스가 가고, Enter를 누르면 보이지 않는 버튼이 눌립니다.
            </li>
            <li>
              <strong>Esc로 닫히지 않습니다.</strong> 운영체제의 대화 상자도 Esc로 닫는 것이 오래된 관례입니다.
            </li>
            <li>
              <strong>닫으면 포커스가 사라집니다.</strong> 포커스가 있던 &quot;취소&quot; 버튼이 DOM에서 지워지면 포커스는{" "}
              <code>body</code>로 돌아갑니다. 다음 Tab은 페이지 맨 처음부터 다시 시작합니다.
            </li>
          </ul>
        </SubSection>

        <SubSection title="코드로 보기">
          <p>
            아래는 문제가 있는 모달의 코드입니다. <code>open</code> 상태가 true일 때 <code>div</code>를 렌더하는 것이
            전부입니다.
          </p>
          <CodeBlock title="a11y/modal-dialog/_components/modal-demo.tsx" highlightLines={[5]}>{`
<DemoButton onClick={() => setOpen(true)}>배송지 변경</DemoButton>
<DemoButton>쿠폰 적용</DemoButton>
<DemoButton>결제하기</DemoButton>
{/* 화면은 덮지만 포커스·Tab 순서·스크린 리더에는 아무 영향이 없다 */}
{open && (
  <div className="absolute inset-0 bg-black/40">
    <div className="rounded-lg bg-background p-4">
      <h3>배송지 변경</h3>
      <input defaultValue="서울시 중구 세종대로 110" />
      <DemoButton onClick={() => setOpen(false)}>취소</DemoButton>
      <DemoButton onClick={() => setOpen(false)}>저장</DemoButton>
    </div>
  </div>
)}
`}</CodeBlock>
          <p>
            <code>role=&quot;dialog&quot;</code>와 <code>aria-modal=&quot;true&quot;</code>를 붙여도 위 네 가지는 그대로입니다.
            우아한형제들의{" "}
            <a href="https://techblog.woowahan.com/15541/" className={link}>
              웹 접근성 준수 글
            </a>
            에서 설명하듯 <code>aria-modal</code>은 스크린 리더에 &quot;이 창 밖은 읽지 말라&quot;고 알리는 정보일 뿐입니다.
            포커스를 옮기고 가두는 일은 코드가 해야 합니다. 네이버 널리의{" "}
            <a href="https://nuli.navercorp.com/community/article/1133239" className={link}>
              상태 정보 글
            </a>
            도 팝업을 띄우면 초점을 팝업 안으로 옮기라고 권합니다.
          </p>
        </SubSection>
      </Section>

      <Section label="해결" title="<dialog>를 showModal()로 연다">
        <p>
          직접 만들면 포커스 이동, 포커스 가두기(
          <Term description="모달이 열려 있는 동안 Tab과 Shift+Tab이 모달 안의 요소만 돌게 하는 것. 예전에는 첫·마지막 요소에서 keydown을 가로채 직접 구현했습니다.">
            포커스 트랩
          </Term>
          ), 뒤 화면 숨기기, Esc 처리, 포커스 복귀를 모두 구현해야 합니다. HTML의 <code>dialog</code> 요소를{" "}
          <code>showModal()</code>로 열면 브라우저가 이 일을 맡습니다.
        </p>

        <SubSection title="1. showModal()이 해 주는 일">
          <ul className="list-disc pl-5">
            <li>
              <strong>포커스 이동</strong>: 대화 상자 안에서 포커스를 받을 수 있는 첫 요소로 옮깁니다. 특정 요소로 보내려면
              그 요소에 <code>autoFocus</code>를 줍니다.
            </li>
            <li>
              <strong>뒤 화면 비활성</strong>: 대화 상자 밖의 문서 전체가{" "}
              <Term description="inert 상태의 요소는 클릭·포커스를 받지 않고 접근성 트리에서도 빠집니다. HTML의 inert 속성과 같은 효과입니다.">
                inert
              </Term>
              가 됩니다. Tab이 뒤 화면으로 가지 않고, 스크린 리더도 뒤 화면을 읽지 않습니다.
            </li>
            <li>
              <strong>Esc 닫기</strong>: Esc를 누르면 <code>cancel</code>, <code>close</code> 이벤트가 차례로 오고 닫힙니다.
            </li>
            <li>
              <strong>포커스 복귀</strong>: 닫히면 열기 전에 포커스가 있던 요소(여는 버튼)로 포커스를 돌려줍니다.
            </li>
            <li>
              <strong>최상위 레이어</strong>: <code>z-index</code> 없이 브라우저가 모든 요소 위에 그리고, 배경은{" "}
              <code>::backdrop</code>으로 꾸밉니다.
            </li>
          </ul>
        </SubSection>

        <SubSection title="2. 상태와 dialog를 맞춘다">
          <p>
            <code>dialog</code>는 항상 렌더해 두고 <code>ref</code>로 <code>showModal()</code>과 <code>close()</code>를
            부릅니다. Esc로 닫혀도 <code>close</code> 이벤트가 오므로, React 상태는 <code>onClose</code>에서 맞춥니다.{" "}
            <code>aria-labelledby</code>로 제목을 연결하면 스크린 리더가 열릴 때 &quot;배송지 변경, 대화 상자&quot;라고
            읽습니다.
          </p>
          <CodeBlock title="a11y/modal-dialog/_components/modal-demo.tsx" highlightLines={[6, 16]}>{`
const dialogRef = useRef<HTMLDialogElement>(null);
const titleId = useId();

const show = () => {
  setOpen(true);
  dialogRef.current?.showModal();
  // ... 데모의 포커스 기록은 생략
};

<DemoButton onClick={show}>배송지 변경</DemoButton>
<dialog
  ref={dialogRef}
  // 제목을 대화 상자의 이름으로 쓴다
  aria-labelledby={titleId}
  // 버튼으로 닫든 Esc로 닫든 close 이벤트가 온다
  onClose={() => setOpen(false)}
  className="m-auto rounded-lg p-4 backdrop:bg-black/40"
>
  <h3 id={titleId}>배송지 변경</h3>
  <input defaultValue="서울시 중구 세종대로 110" />
  <DemoButton onClick={() => dialogRef.current?.close()}>취소</DemoButton>
  <DemoButton onClick={() => dialogRef.current?.close()}>저장</DemoButton>
</dialog>
`}</CodeBlock>
        </SubSection>

        <ModalDemo variant="dialog" />
        <p>
          열자마자 포커스가 주소 입력 필드로 옮겨지고, Tab은 입력 필드 → 취소 → 저장 사이만 돕니다. Esc를 누르면 닫히고
          포커스가 &quot;배송지 변경&quot; 버튼으로 돌아옵니다. 데모 코드에는 포커스를 옮기거나 돌려주는 코드가 한 줄도 없습니다.
        </p>
        <Callout title="show()와 showModal()은 다르다">
          <code>show()</code>나 <code>open</code> 속성으로 연 <code>dialog</code>는 모달이 아닙니다. 뒤 화면이 inert가 되지
          않고 Esc로도 닫히지 않습니다. 뒤 화면을 막아야 하는 창이면 반드시 <code>showModal()</code>로 여세요.
        </Callout>
      </Section>

      <Section label="성과" title="포커스가 모달 안으로 이동하고, 닫으면 여는 버튼으로 돌아온다">
        <p>Chromium에서 키보드만으로 모달을 열고 Tab을 네 번 누른 뒤, Esc로 닫으면서 포커스가 간 곳을 확인했습니다.</p>
        <OutcomeTable
          columns={["div 모달", "dialog + showModal()"]}
          rows={[
            {
              action: "Enter로 연다",
              results: ["포커스가 여는 버튼에 남습니다", "포커스가 주소 입력 필드로 옮겨집니다"],
            },
            {
              action: "Tab을 누른다",
              results: ["덮인 “쿠폰 적용”, “결제하기”로 빠집니다", "입력 필드 → 취소 → 저장 사이만 돕니다"],
            },
            {
              action: "Esc를 누른다",
              results: ["아무 일도 일어나지 않습니다", "닫힙니다"],
            },
            {
              action: "닫은 뒤",
              results: ["포커스가 body로 사라집니다", "포커스가 “배송지 변경” 버튼으로 돌아옵니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              Tab이 마지막 버튼에서 첫 요소로 바로 돌아오지 않습니다. 한 번은 브라우저의 주소창 같은 UI로 나갔다가 들어옵니다.
              웹 페이지가 브라우저 UI까지 막지 못하게 한 표준 동작이라 고칠 대상이 아닙니다.
            </li>
            <li>
              포커스 복귀는 여는 버튼이 그대로 있을 때만 됩니다. 목록 항목을 지우는 확인 창처럼 닫은 뒤 여는 버튼이 사라지면,{" "}
              <code>onClose</code>에서 다음 항목이나 목록 제목으로 포커스를 직접 옮겨야 합니다.
            </li>
            <li>
              바텀 시트, 사이드 패널처럼 뒤 화면을 막지 않는 창에는 <code>showModal()</code>이 맞지 않습니다. 이때는 포커스
              이동과 복귀를 직접 처리하고, 열고 닫는 버튼에 <code>aria-expanded</code>로 상태를 알립니다.
            </li>
          </ul>
          <p className="mt-2">
            이 한계와 배경 클릭·스크롤 잠금·닫힘 애니메이션처럼 <code>showModal()</code>이 맡지 않는 일은{" "}
            <Link href="/topics/a11y/dialog-limits" className={link}>
              12.9
            </Link>
            에서 직접 구현합니다.
          </p>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/a11y/keyboard-focus" className={link}>
          ← 12.2 키보드 탐색과 포커스
        </Link>
        <Link href="/topics/a11y/aria-widget" className={link}>
          12.4 ARIA 위젯과 roving tabindex →
        </Link>
      </PostFooter>
    </article>
  );
}
