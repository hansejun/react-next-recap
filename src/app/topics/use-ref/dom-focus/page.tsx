import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { InputDemo, LostFocusDemo, ReturnFocusDemo } from "./_components/focus-demos";

const link = "underline underline-offset-4";

export default function DomFocusPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="useRef · 32.2"
        title="포커스 옮기기와 비제어 입력"
        summary="날짜 목록에서 하나를 고르면 목록이 닫히면서 키보드 포커스도 사라집니다. 포커스는 state로 옮길 수 없으므로 DOM 요소를 ref로 받아 옮깁니다. 입력값을 DOM에서 읽는 비제어 입력도 같은 방법을 씁니다."
      />

      <Section label="문제" title="날짜를 고르면 키보드 포커스가 사라진다">
        <p>
          버튼을 누르면 날짜 목록이 열리고, 고르면 닫힙니다. 고른 날짜 버튼에 있던 포커스는 버튼이 화면에서 사라지면서 함께
          없어집니다.
        </p>
        <LostFocusDemo />
        <p>
          마우스로 쓸 때는 알아채기 어렵습니다. 키보드로 쓰면 Enter를 눌러도 아무 일이 없고, 스크린 리더는 지금 위치를 읽지
          못합니다.
        </p>
      </Section>

      <Section label="해결" title="남아 있는 버튼을 ref로 받아 포커스를 옮긴다">
        <SubSection title="1. 버튼에 ref를 단다">
          <CodeBlock title="use-ref/dom-focus/_components/focus-demos.tsx" highlightLines={[6]}>{`
const [open, setOpen] = useState(false); // 목록이 열렸는지
const [date, setDate] = useState<string | null>(null); // 고른 날짜
const triggerRef = useRef<HTMLButtonElement>(null);

<button
  ref={triggerRef}
  aria-expanded={open}
  onClick={() => setOpen(!open)}
>
  {date ? \`날짜: \${date}\` : "날짜 고르기"}
</button>
`}</CodeBlock>
        </SubSection>
        <SubSection title="2. 고르는 핸들러에서 옮긴다">
          <CodeBlock title="use-ref/dom-focus/_components/focus-demos.tsx">{`
function select(next: string) {
  setDate(next);
  setOpen(false);
  triggerRef.current?.focus(); // [!code ++]
}
`}</CodeBlock>
          <p>
            <code>triggerRef.current</code>는 화면에 있는 버튼 요소입니다. 목록이 닫힌 뒤에도 남는 요소라서 핸들러에서 바로 옮길 수
            있습니다. 새로 나타날 요소로 옮겨야 한다면 DOM이 만들어진 뒤인 effect에서 부릅니다.
          </p>
          <ReturnFocusDemo />
          <p>날짜를 고르면 포커스가 버튼으로 돌아옵니다. Tab을 누르면 그다음 요소로 이어집니다.</p>
        </SubSection>
        <SubSection title="3. 입력값도 ref로 읽을 수 있다">
          <p>
            비제어 입력은 값을 React가 아니라 DOM이 가지고 있습니다. 처음 값은 <code>defaultValue</code>로 주고, 필요할 때{" "}
            <code>inputRef.current.value</code>로 읽습니다.
          </p>
          <InputDemo />
          <p>제어 입력은 글자마다 state가 바뀝니다. 비제어 입력은 &quot;값 읽기&quot;를 누를 때만 읽습니다.</p>
        </SubSection>
      </Section>

      <Section label="비교" title="입력 중에 값을 쓰면 제어, 제출할 때만 쓰면 비제어 입력을 고른다">
        <OutcomeTable
          actionLabel="비교"
          columns={["제어 입력", "비제어 입력"]}
          rows={[
            { action: "값을 가진 곳", results: ["React의 state", "DOM의 input 요소"] },
            {
              action: "글자를 입력한다",
              results: ["컴포넌트가 다시 렌더됩니다", "렌더되지 않습니다"],
            },
            {
              action: "어울리는 경우",
              results: [
                "입력하면서 검사하거나 다른 곳에 보여 줄 때",
                <>제출할 때 한 번 읽을 때. 폼이라면 <code>FormData</code>로도 읽습니다</>,
              ],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              이 날짜 목록은 Esc로 닫거나 방향키로 움직일 수 없습니다. 열고 닫는 UI의 포커스 규칙은{" "}
              <Link href="/topics/a11y/modal-dialog" className={link}>
                12.3 모달의 포커스 관리
              </Link>
              와{" "}
              <Link href="/topics/a11y/aria-widget" className={link}>
                12.4 ARIA 위젯
              </Link>
              에서 다룹니다.
            </li>
            <li>파일 입력은 항상 비제어입니다. 보안 때문에 브라우저가 코드로 값을 넣지 못하게 막습니다.</li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/use-ref/interval-id" className={link}>
          ← 이전: 타이머 ID 보관하기
        </Link>
        <Link href="/topics/sharing-state" className={link}>
          다음 주제: 컴포넌트 사이의 state 공유 →
        </Link>
      </PostFooter>
    </article>
  );
}
