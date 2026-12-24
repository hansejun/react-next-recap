import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { DirectReadDemo, SnapshotDemo } from "./_components/cafe-demos";

const link = "underline underline-offset-4";

export default function SnapshotPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="Valtio · 25.1"
        title="useSnapshot: 읽은 속성이 바뀔 때만 렌더하기"
        summary="Valtio의 proxy 객체를 렌더에서 직접 읽으면 값이 바뀌어도 화면이 그대로입니다. useSnapshot으로 읽으면 화면이 업데이트되고, 컴포넌트는 자기가 읽은 속성이 바뀔 때만 렌더됩니다."
      />

      <Section label="문제" title="값은 바뀌는데 화면은 그대로다">
        <p>
          카페 주문 화면에 음료별 카드가 있습니다. 카드는 <code>proxy</code>의 값을 렌더에서 바로 읽습니다.
        </p>
        <DirectReadDemo />
        <p>
          +1을 누르면 proxy의 값은 늘지만 카드는 0잔 그대로입니다. 부모를 다시 렌더하면 그때서야 늘어난 값이 보입니다.
        </p>
        <CodeBlock title="valtio/snapshot/_components/cafe-demos.tsx" highlightLines={[6]}>{`
type Drink = "americano" | "latte";
const directState = proxy({ americano: 0, latte: 0 });

function DirectCard({ drink }: { drink: Drink }) {
  // 구독이 없어서 proxy가 바뀌어도 이 컴포넌트는 알 수 없다
  const count = directState[drink];
  // ... +1 버튼은 ++directState[drink]를 실행한다
}
`}</CodeBlock>
        <p>
          <code>proxy</code>는 변경을 알려 줄 수 있습니다. 하지만 알림을 받겠다고 등록한 곳이 있어야 합니다. 이 카드는
          객체의 속성을 한 번 읽었을 뿐이라 React가 다시 렌더할 이유를 알 수 없습니다.
        </p>
      </Section>

      <Section label="해결" title="렌더에서는 useSnapshot이 돌려준 값을 읽는다">
        <p>
          <code>useSnapshot</code>은 proxy를 구독하고 스냅샷을 돌려줍니다. 아래 카드는 <code>snap</code>에서 자기 음료의
          값 하나만 읽고, 업데이트는 <code>snapState</code>에 합니다.
        </p>
        <CodeBlock title="valtio/snapshot/_components/cafe-demos.tsx" highlightLines={[5, 7]}>{`
const snapState = proxy({ americano: 0, latte: 0 });

function SnapshotCard({ drink }: { drink: Drink }) {
  // 구독하고 스냅샷을 받는다
  const snap = useSnapshot(snapState);
  // 이 카드는 snap[drink] 하나만 읽는다
  const count = snap[drink];
  // ... +1 버튼은 ++snapState[drink]를 실행한다
}
`}</CodeBlock>
        <SnapshotDemo />
        <p>
          라떼를 늘리면 라떼 카드만 렌더됩니다. 영수증은 라떼를 표시하기 전에는 렌더되지 않고, 표시한 뒤에는 라떼
          카드와 함께 렌더됩니다.
        </p>

        <SubSection title="읽은 속성을 기록해 두고 비교한다">
          <p>
            <code>useSnapshot</code>이 돌려주는 값은 스냅샷을 한 번 더 감싼 Proxy입니다. <code>proxy</code>의 Proxy는
            대입을 감지하고, 이 Proxy는 읽기를 감지합니다. 읽기를 감지하는 부분은{" "}
            <code>proxy-compare</code> 라이브러리가 맡습니다.
          </p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>렌더에서 <code>snap.latte</code>를 읽으면 <code>latte</code>를 읽었다고 기록합니다.</li>
            <li>proxy가 바뀌면 새 스냅샷을 만듭니다.</li>
            <li>기록한 속성만 이전 스냅샷과 비교합니다.</li>
            <li>하나라도 다르면 컴포넌트를 다시 렌더하고, 모두 같으면 건너뜁니다.</li>
          </ol>
          <p>
            그래서 조건문에 따라 읽는 속성이 달라지면 렌더 조건도 함께 달라집니다. 영수증은 아래 한 줄이 그 역할을
            합니다.
          </p>
          <CodeBlock title="valtio/snapshot/_components/cafe-demos.tsx" highlightLines={[6]}>{`
// Receipt 컴포넌트 안
const [showLatte, setShowLatte] = useState(false);
const snap = useSnapshot(snapState);
// showLatte가 false면 snap.latte를 읽지 않는다
const text = showLatte
  ? \`아메리카노 \${snap.americano} · 라떼 \${snap.latte}\`
  : \`아메리카노 \${snap.americano}\`;
`}</CodeBlock>
          <p>
            selector를 쓰는 라이브러리라면 같은 조건을 selector 안에도 적어야 합니다. Valtio는 렌더 코드가 읽은 것을
            그대로 조건으로 씁니다.
          </p>
        </SubSection>
      </Section>

      <Section label="비교" title="직접 읽기는 업데이트되지 않고, 스냅샷은 읽은 값만 따라간다">
        <OutcomeTable
          columns={["proxy를 직접 읽기", "useSnapshot"]}
          rows={[
            {
              action: "음료의 +1을 누른다",
              results: ["카드가 렌더되지 않아 이전 잔 수가 남습니다", "그 음료의 카드가 렌더되고 새 잔 수가 보입니다"],
            },
            {
              action: "부모를 다시 렌더한다",
              results: ["그동안 바뀐 값이 한꺼번에 보입니다", "부모가 렌더되지 않아도 이미 최신 값입니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              읽은 기록은 바로 지워지지 않을 수 있습니다. 데모에서 라떼를 숨긴 직후의 첫 +1에는 영수증이 한 번 더
              렌더되고, 그다음부터는 렌더되지 않습니다.
            </li>
            <li>
              읽기와 쓰기의 대상이 다릅니다. 렌더에서는 <code>snap</code>을, 이벤트 핸들러에서는 <code>state</code>를 써야
              합니다. 섞어 써도 타입 검사에서 걸리지 않는 경우가 있습니다.
            </li>
            <li>
              스냅샷 객체를 자식 컴포넌트에 넘기면 렌더 조건을 따져 봐야 합니다.{" "}
              <Link href="/topics/valtio/snapshot-with-memo" className={link}>
                25.2
              </Link>
              에서 다룹니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/valtio" className={link}>
          ← 개요: Valtio
        </Link>
        <Link href="/topics/valtio/snapshot-with-memo" className={link}>
          다음: memo 컴포넌트에 스냅샷 넘기기 →
        </Link>
      </PostFooter>
    </article>
  );
}
