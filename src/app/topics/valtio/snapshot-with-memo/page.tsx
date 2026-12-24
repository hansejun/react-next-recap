import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { IdPropDemo, ObjectPropDemo, ValuePropDemo } from "./_components/packing-demos";

const link = "underline underline-offset-4";

export default function SnapshotWithMemoPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="Valtio · 25.2"
        title="memo 컴포넌트에 스냅샷 넘기기"
        summary="useSnapshot으로 받은 객체를 memo 컴포넌트에 그대로 넘기면, 자식이 나중에 처음 읽는 속성은 이전 값으로 보일 수 있습니다. 원시 값을 넘기거나 id만 넘기면 최신 값이 보입니다. 두 방법은 목록이 렌더되는 범위가 다릅니다."
      />

      <Section label="문제" title="수량을 늘린 뒤 열면 늘리기 전 값이 보인다">
        <p>
          짐 목록의 항목은 <code>memo</code> 컴포넌트입니다. 목록은 <code>useSnapshot</code>으로 받은 항목 객체를 통째로
          넘깁니다. 항목은 수량을 펼쳤을 때만 <code>quantity</code>를 읽습니다.
        </p>
        <ObjectPropDemo />
        <p>
          +1을 눌러도 렌더되는 컴포넌트가 없습니다. 이어서 수량을 열면 저장된 값은 2개인데 화면에는 1개가 보입니다.
          수량을 연 채로 +1을 한 번 더 누르면 그때 최신 값으로 바뀝니다.
        </p>
        <CodeBlock title="valtio/snapshot-with-memo/_components/packing-demos.tsx" highlightLines={[5, 13]}>{`
// Item 타입은 { id, name, packed, quantity }, objectStore는 proxy({ items: [...] })
const ObjectItem = memo(function ObjectItem({ item }: { item: Item }) {
  const [open, setOpen] = useState(false);
  // 수량을 펼쳤을 때만 item.quantity를 읽는다
  const quantity = open ? item.quantity : null;
  // ... 이름, 챙김 버튼, 수량 버튼
});

function ObjectList() {
  const snap = useSnapshot(objectStore);
  // ...
  // item 객체를 통째로 넘긴다
  return snap.items.map((item) => <ObjectItem key={item.id} item={item} />);
}
`}</CodeBlock>

        <SubSection title="자식이 읽은 속성도 목록의 기록에 들어간다">
          <p>
            넘겨받은 <code>item</code>은 읽기를 기록하는 Proxy입니다. 자식이 <code>item.packed</code>를 읽으면{" "}
            <code>ObjectList</code>의 <code>useSnapshot</code>에 기록됩니다. 그래서 챙김 표시를 바꾸면 목록이 다시
            렌더되고, 바뀐 항목만 새 객체를 받아 렌더됩니다.
          </p>
          <p>
            문제는 아직 아무도 읽지 않은 속성입니다. <code>quantity</code>는 기록에 없으므로 값이 바뀌어도 목록이
            렌더되지 않습니다. 수량을 열면 항목은 자기 state 때문에 혼자 렌더됩니다. 이때 읽는 <code>item</code>은 수량을
            늘리기 전의 스냅샷입니다.
          </p>
          <p>
            책은 객체를 통째로 넘기면 속성 접근이 추적되지 않는다고 설명합니다. Valtio 2.3.2에서는 처음 렌더부터 읽는
            속성은 정상으로 추적됐습니다. 챙김 표시를 눌러도 화면이 바르게 바뀝니다. 문제가 남는 곳은 자식이 혼자 렌더될
            때 처음 읽는 속성입니다.
          </p>
        </SubSection>
      </Section>

      <Section label="해결" title="원시 값을 넘기거나 항목이 직접 구독한다">
        <SubSection title="1. 원시 값을 props로 넘긴다">
          <p>
            목록이 속성을 직접 읽어 값으로 넘깁니다. 화면에 펼치지 않은 <code>quantity</code>도 목록이 읽으므로 기록에
            들어갑니다.
          </p>
          <CodeBlock title="valtio/snapshot-with-memo/_components/packing-demos.tsx" highlightLines={[11]}>{`
function ValueList() {
  const snap = useSnapshot(valueStore);
  // ... 목록이 모든 속성을 읽어서 넘긴다
  // ValueItem은 memo로 감싼 항목이다
  return snap.items.map((item) => (
    <ValueItem
      key={item.id}
      id={item.id}
      name={item.name}
      packed={item.packed}
      quantity={item.quantity}
    />
  ));
}
`}</CodeBlock>
          <ValuePropDemo />
          <p>
            수량을 열면 저장된 값과 같은 2개가 보입니다. 대신 수량을 열지 않았어도 +1을 누르면 목록과 그 항목이 렌더됩니다.
          </p>
        </SubSection>

        <SubSection title="2. id만 넘기고 항목이 useSnapshot을 부른다">
          <p>
            목록은 id만 읽고, 항목은 <code>id</code>로 찾은 proxy를 구독합니다. 배열 안의 객체도 각각 proxy라서 따로
            구독할 수 있습니다.
          </p>
          <CodeBlock title="valtio/snapshot-with-memo/_components/packing-demos.tsx" highlightLines={[7, 15]}>{`
// Store는 { items: Item[] }, ItemId는 항목 id 타입, idStore는 이 방식에서 쓰는 proxy다
const findItem = (store: Store, id: ItemId) => store.items.find((item) => item.id === id)!;

const IdItem = memo(function IdItem({ id }: { id: ItemId }) {
  const [open, setOpen] = useState(false);
  // 이 항목의 proxy만 구독한다
  const item = useSnapshot(findItem(idStore, id));
  const quantity = open ? item.quantity : null;
  // ...
});

function IdList() {
  const snap = useSnapshot(idStore);
  // 목록은 id만 읽는다
  const ids = snap.items.map((item) => item.id);
  // ...
  return ids.map((id) => <IdItem key={id} id={id} />);
}
`}</CodeBlock>
          <IdPropDemo />
          <p>
            챙김 표시를 바꾸면 그 항목만 렌더되고 목록은 렌더되지 않습니다. 아직 열지 않은 수량을 늘릴 때는 아무것도 렌더되지
            않습니다. 나중에 열면 항목이 렌더되면서 새 스냅샷을 읽습니다.
          </p>
          <p>
            <code>findItem</code>은 항목이 있다고 가정합니다. 삭제 기능이 있다면 찾지 못하는 경우를 처리해야 합니다.
          </p>
        </SubSection>
      </Section>

      <Section label="비교" title="목록이 읽는 속성이 많을수록 목록이 자주 렌더된다">
        <OutcomeTable
          columns={["객체 통째", "원시 값", "id만"]}
          rows={[
            {
              action: "챙김 표시를 바꾼다",
              results: ["목록과 그 항목이 렌더됩니다", "목록과 그 항목이 렌더됩니다", "그 항목만 렌더됩니다"],
            },
            {
              action: "열지 않은 수량을 +1 한다",
              results: ["렌더가 없습니다", "목록과 여권 항목이 렌더됩니다", "렌더가 없습니다"],
            },
            {
              action: "이어서 수량을 연다",
              results: ["늘리기 전 값이 보입니다", "저장된 값이 보입니다", "저장된 값이 보입니다"],
            },
          ]}
        />
        <p>
          항목이 화면에 항상 같은 속성을 보여 준다면 객체를 넘겨도 값이 어긋나지 않았습니다. 항목이 조건에 따라 읽는
          속성을 바꾼다면 원시 값이나 id를 넘깁니다. 원시 값은 항목이 Valtio를 몰라도 됩니다. id 방식은 목록의 렌더가
          부담될 때 고릅니다. Valtio 문서는 id 대신 항목의 proxy를 넘기고 자식에서 <code>useSnapshot</code>을 부르는
          방법도 안내합니다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              id 방식도 항목이 추가되거나 삭제되거나 순서가 바뀌면 목록이 렌더됩니다. 저자는 중간 규모의 앱에서는 두
              방식의 성능 차이가 거의 없다고 말합니다.
            </li>
            <li>id 방식의 항목은 특정 proxy를 알아야 하므로 다른 데이터에 다시 쓰기 어렵습니다.</li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/valtio/snapshot" className={link}>
          ← 이전: useSnapshot
        </Link>
        <Link href="/topics/valtio" className={link}>
          개요: Valtio
        </Link>
      </PostFooter>
    </article>
  );
}
