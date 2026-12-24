import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { LiftedSelectionDemo, SeparateSelectionDemo } from "./_components/room-demos";

const link = "underline underline-offset-4";

export default function LiftSelectionPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="state 공유 · 33.1"
        title="형제 컴포넌트의 선택 맞추기"
        summary="목록에서는 한강을 골랐는데 상세 정보에는 남산이 나옵니다. 목록과 상세 정보가 선택한 회의실을 각자 state로 저장했기 때문입니다. 선택을 부모의 state 하나로 옮기면 두 화면이 항상 같습니다."
      />

      <Section label="문제" title="목록에서 고른 회의실과 상세 정보가 다르다">
        <p>
          회의실 화면 하나를 <code>RoomList</code>와 <code>RoomDetails</code>로 나눴습니다. 나누면서 선택한 회의실의 state를 두
          컴포넌트에 각각 만들었습니다.
        </p>
        <SeparateSelectionDemo />
        <p>
          목록의 표시는 바뀌지만 상세 정보는 남산에 머뭅니다. 목록의 <code>setSelectedId</code>는 목록의 state만 바꿉니다.
        </p>
        <CodeBlock title="개선 전의 구조">{`
function RoomList() {
  const [selectedId, setSelectedId] = useState("r1");
  // ... 회의실 버튼. 누르면 setSelectedId(room.id)
}
function RoomDetails() {
  const [selectedId] = useState("r1"); // 이름은 같지만 다른 state다
  // ... selectedId에 맞는 상세 정보
}
`}</CodeBlock>
      </Section>

      <Section label="해결" title="선택을 부모로 옮기고 두 자식에게 넘긴다">
        <SubSection title="1. 자식의 state를 지우고 props로 받는다">
          <CodeBlock title="sharing-state/lift-selection/_components/room-demos.tsx (개선 후)">{`
// ROOMS: 회의실의 id, name, detail을 담은 배열
function RoomList({ selectedId, onSelect }: { selectedId: string; onSelect: (id: string) => void }) {
  return ROOMS.map((room) => (
    <button key={room.id} aria-pressed={room.id === selectedId} onClick={() => onSelect(room.id)}>
      {room.name}
    </button>
  ));
}

function RoomDetails({ id }: { id: string }) {
  const room = ROOMS.find((each) => each.id === id);
  return room ? <p>{room.name} {room.detail}</p> : null;
}
`}</CodeBlock>
        </SubSection>
        <SubSection title="2. 부모가 선택을 저장한다">
          <CodeBlock title="사용 예" highlightLines={[2, 5, 6]}>{`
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
          <LiftedSelectionDemo />
          <p>한강을 누르면 부모가 다시 렌더되고, 두 자식이 같은 id를 받습니다.</p>
        </SubSection>
      </Section>

      <Section label="성과" title="목록과 상세 정보가 같은 회의실을 보여 준다">
        <OutcomeTable
          columns={["각자 저장", "부모가 저장"]}
          rows={[
            {
              action: "목록에서 한강을 누른다",
              results: ["상세 정보는 남산에 머뭅니다", "상세 정보도 한강으로 바뀝니다"],
            },
            {
              action: "선택을 쓰는 화면을 하나 더 만든다",
              results: ["state를 또 만들고 맞추는 코드를 적어야 합니다", "부모가 같은 id를 넘깁니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>선택이 바뀌면 부모 아래의 컴포넌트가 모두 렌더됩니다. 화면이 무거울 때만 렌더를 줄이는 방법을 씁니다.</li>
            <li>
              새로고침하면 선택이 처음으로 돌아갑니다. 링크로 공유해야 하는 선택이라면{" "}
              <Link href="/topics/third-party-hooks/url-state" className={link}>
                37.1
              </Link>
              처럼 주소에 둡니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/sharing-state" className={link}>
          ← 개요: state 공유
        </Link>
        <Link href="/topics/sharing-state/stable-callback" className={link}>
          다음: useCallback으로 함수 유지하기 →
        </Link>
      </PostFooter>
    </article>
  );
}
