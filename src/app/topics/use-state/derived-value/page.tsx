import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { CopiedDemo, DerivedDemo } from "./_components/rental-demos";

const link = "underline underline-offset-4";

export default function DerivedValuePage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="useState · 29.1"
        title="파생 값: 계산할 수 있는 값은 state로 두지 않기"
        summary="분류를 회의실에서 장비로 바꿨는데 상세 정보에는 회의실이 남아 있습니다. 한 값에서 계산할 수 있는 값을 state로 따로 저장했기 때문입니다. 저장할 값을 줄이고 나머지는 렌더하면서 계산하면 이 문제가 생기지 않습니다."
      />

      <Section label="문제" title="분류를 바꿔도 상세 정보가 이전 분류의 항목이다">
        <p>
          사내 대여 화면에서 분류를 고르면 목록이 바뀌고, 고른 항목의 상세 정보가 옆에 나옵니다. 아래 데모는 분류, 목록, 고른
          항목을 각각 <code>useState</code>로 저장합니다.
        </p>
        <CopiedDemo />
        <p>
          목록에는 빔프로젝터와 웹캠이 나오는데 상세 정보는 회의실 &apos;남산&apos;입니다. 분류를 바꾸는 함수에서 고른 항목을
          바꾸는 코드를 빠뜨렸기 때문입니다.
        </p>
        <CodeBlock title="use-state/derived-value/_components/rental-demos.tsx (개선 전)">{`
// ITEMS: 회의실과 장비가 섞인 전체 목록. 항목마다 id, category, name, place가 있다
const [category, setCategory] = useState("회의실");
const [items, setItems] = useState(() => ITEMS.filter((item) => item.category === "회의실"));
const [selected, setSelected] = useState(ITEMS[0]);

function changeCategory(next: string) {
  setCategory(next);
  setItems(ITEMS.filter((item) => item.category === next));
  // setSelected를 빠뜨렸다
}
`}</CodeBlock>
      </Section>

      <Section label="해결" title="분류와 고른 항목의 id만 저장하고 나머지는 계산한다">
        <SubSection title="1. 저장할 값을 고른다">
          <p>
            목록은 <code>ITEMS</code>와 <code>category</code>만 있으면 언제든 다시 만들 수 있습니다. 이렇게 다른 값에서 계산할 수
            있는 값을 파생 값이라고 합니다. 사용자가 직접 고른 분류와 항목은 계산으로 얻을 수 없으므로 state로 남깁니다.
          </p>
        </SubSection>
        <SubSection title="2. 렌더하면서 계산한다">
          <CodeBlock title="use-state/derived-value/_components/rental-demos.tsx (개선 후)">{`
const [category, setCategory] = useState("회의실");
const [selectedId, setSelectedId] = useState("r1");

const items = ITEMS.filter((item) => item.category === category); // [!code highlight]
// 고른 항목이 지금 분류에 없으면 첫 항목을 보여 준다
const selected = items.find((item) => item.id === selectedId) ?? items[0]; // [!code highlight]
`}</CodeBlock>
          <p>
            분류를 바꾸는 코드는 <code>setCategory</code> 하나로 끝납니다. 목록과 상세 정보는 같은 렌더에서 같은{" "}
            <code>category</code>로 계산되므로 서로 다를 수 없습니다.
          </p>
          <DerivedDemo />
          <p>&apos;장비&apos;를 누르면 상세 정보도 빔프로젝터로 바뀝니다.</p>
        </SubSection>
        <SubSection title="3. 배열의 순번 대신 id를 저장한다">
          <p>
            책의 예제는 고른 항목을 목록에서의 순번으로 저장하고, 분류를 바꿀 때 순번을 0으로 되돌립니다. 순번은 정렬이나 필터가
            바뀌면 다른 항목을 가리킵니다. id로 저장하면 목록의 순서가 바뀌어도 같은 항목이 남습니다.
          </p>
        </SubSection>
      </Section>

      <Section label="성과" title="목록과 상세 정보가 항상 같은 분류를 보여 준다">
        <OutcomeTable
          columns={["state로 복사", "렌더 중에 계산"]}
          rows={[
            {
              action: "분류를 장비로 바꾼다",
              results: ["상세 정보에 회의실 '남산'이 남습니다", "상세 정보가 빔프로젝터로 바뀝니다"],
            },
            {
              action: "회의실 '한강'을 고르고 장비에 다녀온다",
              results: ["장비 화면에서도 '한강'이 보입니다", "돌아왔을 때 '한강'이 다시 선택되어 있습니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              계산은 렌더할 때마다 다시 합니다. 항목이 수천 개이고 계산이 오래 걸린다면{" "}
              <Link href="/topics/use-memo/expensive-calculation" className={link}>
                34.1
              </Link>
              의 방법으로 결과를 다시 씁니다.
            </li>
            <li>
              분류를 바꿨다 돌아왔을 때 첫 항목부터 보여 줘야 한다면 <code>selectedId</code>도 함께 바꿔야 합니다. 이런 값이
              여럿이면{" "}
              <Link href="/topics/use-reducer/related-state" className={link}>
                30.1
              </Link>
              처럼 reducer에 모읍니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/use-state" className={link}>
          ← 개요: useState
        </Link>
        <Link href="/topics/use-state/object-state" className={link}>
          다음: 객체 state →
        </Link>
      </PostFooter>
    </article>
  );
}
