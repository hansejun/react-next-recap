import Link from "next/link";
import { BookSource } from "@/components/book-source";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { LiftingDiagram } from "./_components/lifting-diagram";

const link = "underline underline-offset-4";

export default function SharingStatePage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="React · Next.js · state 공유"
        title="컴포넌트 사이의 state 공유"
        summary="목록에서 회의실을 골랐는데 옆의 상세 정보는 그대로입니다. 두 컴포넌트가 선택을 각자 저장하기 때문입니다. state를 가장 가까운 공통 부모로 올리고 props로 내려 주면 두 화면이 같은 값을 봅니다."
      />

      <Section title="왜 필요한가">
        <p>
          <code>useState</code>의 값은 그 컴포넌트만 읽을 수 있습니다. 큰 컴포넌트를 목록과 상세 정보로 나누면, 한쪽에서 고른 값을
          다른 쪽이 알 수 없습니다. 이때 state를 둘의 부모로 옮기고 props로 내려 줍니다. 이 방법을 state 끌어올리기(lifting state
          up)라고 합니다.
        </p>
        <LiftingDiagram />
      </Section>

      <Section title="핵심 개념">
        <SubSection title="값은 props로 내리고 변경은 함수로 올린다">
          <p>
            자식은 부모의 state를 직접 바꾸지 못합니다. 부모가 바꾸는 함수를 함께 넘기고, 자식은 이벤트가 생기면 그 함수를 부릅니다.
          </p>
          <CodeBlock title="사용 예" highlightLines={[2, 5]}>{`
function RoomPage() {
  const [selectedId, setSelectedId] = useState("r1");
  return (
    <>
      <RoomList selectedId={selectedId} onSelect={setSelectedId} />
      <RoomDetails id={selectedId} />
    </>
  );
}
`}</CodeBlock>
          <p>
            <code>RoomList</code>는 고른 방을 표시하고, 누르면 <code>onSelect(id)</code>를 부릅니다. <code>RoomDetails</code>는 받은{" "}
            <code>id</code>의 정보를 보여 줍니다.
          </p>
        </SubSection>

        <SubSection title="무엇을 넘길지 고른다">
          <OutcomeTable
            actionLabel="자식에게 넘기는 것"
            columns={["좋은 점", "고르는 경우"]}
            rows={[
              {
                action: "setter 그대로",
                results: ["참조가 바뀌지 않고 코드가 짧습니다", "값 하나를 그대로 바꿀 때"],
              },
              {
                action: "이름 붙인 함수 (onSelect)",
                results: ["자식이 부모의 state 모양을 몰라도 됩니다", "여러 화면에서 다시 쓰는 자식일 때"],
              },
              {
                action: "dispatch",
                results: ["함수 하나로 여러 변경을 알립니다", "부모가 reducer를 쓰고 자식이 여러 일을 알릴 때"],
              },
            ]}
          />
          <p>
            <code>dispatch</code>를 넘기면 자식이 부모의 action 종류를 알게 됩니다. 다른 화면에서 다시 쓸 자식이라면{" "}
            <code>onSelect</code>처럼 자식의 말로 된 함수를 넘깁니다.
          </p>
        </SubSection>

        <SubSection title="필요한 만큼만 올린다">
          <p>
            state를 가진 컴포넌트가 바뀌면 그 아래가 모두 렌더됩니다. 그래서 값을 쓰는 컴포넌트의 <strong>가장 가까운</strong> 공통
            부모까지만 올립니다. 설명을 펼치는 체크박스처럼 한 자식만 쓰는 값은 그 자식에 둡니다.
          </p>
          <p>
            state를 어디에 둘지는{" "}
            <Link href="/topics/local-and-global-state" className={link}>
              18 지역 상태와 전역 상태
            </Link>
            에서, 올린 뒤 늘어나는 렌더를 줄이는 방법은{" "}
            <Link href="/topics/patterns/memoization" className={link}>
              08.8 메모이제이션
            </Link>
            에서 다룹니다.
          </p>
        </SubSection>

        <SubSection title="값이 아직 없을 때를 처리한다">
          <p>
            부모가 데이터를 기다리는 동안 자식은 <code>undefined</code>를 받을 수 있습니다. 자식은 이때 보여 줄 화면을 정합니다. 아무것도
            보여 주지 않으려면 <code>null</code>을 돌려줍니다.
          </p>
          <CodeBlock title="사용 예">{`
interface Room { name: string; floor: number }

function RoomDetails({ room }: { room?: Room }) {
  if (!room) return <p>회의실을 골라 주세요</p>;
  return <p>{room.floor}층 {room.name}</p>;
}
`}</CodeBlock>
        </SubSection>
      </Section>

      <Section title="주의할 점">
        <Callout title="props를 state로 복사해 두지 않는다">
          자식이 <code>useState(selectedId)</code>로 받으면 처음 값만 복사합니다. 부모의 값이 바뀌어도 따라가지 않습니다.
        </Callout>
        <Callout title="렌더마다 새로 만든 함수를 effect가 의존하면 다시 실행된다">
          부모가 넘긴 함수를 자식의 effect가 쓰면 부모가 렌더될 때마다 effect가 다시 실행될 수 있습니다. setter와{" "}
          <code>dispatch</code>는 참조가 유지되고, 직접 만든 함수는 <code>useCallback</code>이 필요합니다. 33.2에서 확인합니다.
        </Callout>
        <Callout title="여러 단계를 거쳐야 하면 다른 방법을 본다">
          쓰지 않는 컴포넌트를 거쳐 props를 계속 넘겨야 한다면 JSX를 <code>children</code>으로 넘기거나 Context를 씁니다.
        </Callout>
      </Section>

      <Section title="실습">
        <ol className="space-y-2">
          <li>
            <Link href="/topics/sharing-state/lift-selection" className={link}>
              33.1 형제 컴포넌트의 선택 맞추기
            </Link>
          </li>
          <li>
            <Link href="/topics/sharing-state/stable-callback" className={link}>
              33.2 effect가 의존하는 함수를 useCallback으로 유지하기
            </Link>
          </li>
        </ol>
        <BookSource book="hooks-in-action" chapter={6} title="애플리케이션 상태 관리하기" />
      </Section>

      <PostFooter>
        <Link href="/topics/use-ref" className={link}>
          ← 이전 주제: useRef
        </Link>
        <Link href="/topics/sharing-state/lift-selection" className={link}>
          다음: 형제 컴포넌트의 선택 맞추기 →
        </Link>
      </PostFooter>
    </article>
  );
}
