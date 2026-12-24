import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { PlainSelectorDemo, TrackedSelectorDemo } from "./_components/product-demos";

const FILE = "react-tracked/tracked-selector/_components/product-demos.tsx";
const link = "underline underline-offset-4";

export default function TrackedSelectorPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="React Tracked · 26.2"
        title="조건에 따라 읽는 값이 달라질 때"
        summary="화면에 값을 보일지가 조건에 달려 있으면, selector에도 같은 조건을 적어야 불필요한 렌더가 없어집니다. createTrackedSelector를 쓰면 렌더에서 실제로 읽은 속성만 구독합니다."
      />

      <Section label="문제" title="숨긴 수량이 바뀌어도 카드가 렌더된다">
        <p>
          상품 카드는 이름을 보여 주고, <code>showQuantity</code>가 켜져 있을 때만 수량을 보여 줍니다. 처음에는 꺼져
          있습니다. 상태는{" "}
          <Link href="/topics/zustand/selector" className={link}>
            Zustand 스토어
          </Link>
          에 있고, 카드는 값마다 <code>selector</code>를 하나씩 씁니다.
        </p>
        <CodeBlock title={FILE} highlightLines={[15]}>{`
import { create } from "zustand";

type Product = { name: string; quantity: number; showQuantity: boolean };

const createProductStore = () =>
  create<Product>()(() => ({ name: "머그컵", quantity: 1, showQuantity: false }));
const usePlainStore = createProductStore();
// 수량 자리가 null이면 "수량 숨김"을 보여 준다
const describe = (name: string, quantity: number | null) =>
  quantity === null ? \`\${name} · 수량 숨김\` : \`\${name} · \${quantity}개\`;

function PlainCard() {
  const name = usePlainStore((s) => s.name);
  const showQuantity = usePlainStore((s) => s.showQuantity);
  const quantity = usePlainStore((s) => s.quantity); // 숨겨져 있어도 구독한다
  const text = describe(name, showQuantity ? quantity : null);
  // ...
}
`}</CodeBlock>
        <PlainSelectorDemo />
        <p>
          수량 +1을 누르면 카드의 글자는 그대로인데 렌더됩니다. 훅은 조건문 안에서 부를 수 없으므로 세 번째{" "}
          <code>selector</code>는 항상 실행되고, 수량이 바뀌면 결과가 달라집니다.
        </p>
      </Section>

      <Section label="해결" title="렌더에서 읽은 속성만 구독하게 한다">
        <SubSection title="1. 조건을 selector 안에 적는다">
          <p>
            추가 라이브러리 없이도 고칠 수 있습니다. 수량을 숨길 때는 <code>selector</code>가 <code>null</code>을
            돌려주게 합니다.
          </p>
          <CodeBlock title={FILE} highlightLines={[6]}>{`
const useProductStore = createProductStore();

function ConditionCard() {
  const name = useProductStore((s) => s.name);
  // 숨긴 동안에는 결과가 계속 null이라 수량이 바뀌어도 렌더되지 않는다
  const quantity = useProductStore((s) => (s.showQuantity ? s.quantity : null));
  const text = describe(name, quantity);
  // ...
}
`}</CodeBlock>
          <p>
            이 방법은 화면의 조건을 <code>selector</code>에 한 번 더 적습니다. 조건이 늘거나 바뀌면 두 곳을 함께 고쳐야
            합니다.
          </p>
        </SubSection>

        <SubSection title="2. createTrackedSelector로 읽는다">
          <p>
            Zustand의 훅은 <code>selector</code>를 받는 모양이라 <code>createTrackedSelector</code>에 그대로 넘길 수
            있습니다. 카드에는 화면의 조건만 남습니다.
          </p>
          <CodeBlock title={FILE} highlightLines={[1, 6]}>{`
const useTrackedProduct = createTrackedSelector<Product>(useProductStore);

function TrackedCard() {
  const product = useTrackedProduct();
  // showQuantity가 false면 quantity를 읽지 않으므로 구독하지 않는다
  const text = describe(product.name, product.showQuantity ? product.quantity : null);
  // ...
}
`}</CodeBlock>
          <TrackedSelectorDemo />
          <p>
            수량이 숨겨진 동안에는 +1을 눌러도 두 카드 모두 렌더되지 않습니다. 표시를 켠 뒤에는 두 카드가 함께
            렌더됩니다.
          </p>
          <p>
            책은 같은 방법을 React Redux의 <code>useSelector</code>에 적용합니다. 이 글은 설치되어 있는 Zustand 5.1.1에
            적용했고, React 19.3.1에서 무한 렌더 오류 없이 동작했습니다. <code>createTrackedSelector</code>의{" "}
            <code>selector</code>는 읽은 속성이 그대로면 직전 상태 객체를 다시 돌려줍니다. 그래서{" "}
            <Link href="/topics/zustand/selector" className={link}>
              새 객체를 반환할 때 생기는 v5의 오류
            </Link>
            가 나지 않습니다.
          </p>
        </SubSection>
      </Section>

      <Section label="비교" title="조건이 단순하면 selector, 읽는 속성이 자주 달라지면 추적">
        <OutcomeTable
          columns={["값마다 selector", "조건을 넣은 selector", "createTrackedSelector"]}
          rows={[
            {
              action: "수량을 숨기고 +1을 누른다",
              results: ["값은 그대로인데 렌더됩니다", "렌더되지 않습니다", "렌더되지 않습니다"],
            },
            {
              action: "수량을 보이고 +1을 누른다",
              results: ["새 수량으로 렌더됩니다", "새 수량으로 렌더됩니다", "새 수량으로 렌더됩니다"],
            },
            {
              action: "표시 조건을 바꾼다",
              results: ["화면 코드를 고칩니다", "화면 코드와 selector를 함께 고칩니다", "화면 코드를 고칩니다"],
            },
          ]}
        />
        <p>
          값 몇 개를 읽는 컴포넌트라면 <code>selector</code>로 충분합니다. 어떤 속성을 읽을지가 props나 상태에 따라 자주
          갈리면 <code>createTrackedSelector</code>가 코드를 줄여 줍니다.
        </p>
        <Callout title="개선되지 않은 것">
          <p>
            조건이 스토어 밖에 있으면 이전 값이 한 번 커밋될 수 있습니다. 예를 들어 표시 여부를{" "}
            <code>useState</code>로 두고, 숨긴 동안 수량이 바뀐 뒤에 표시를 켜는 경우입니다. 첫 렌더는 직전 상태 객체의
            수량을 읽고, 바로 이어지는 effect가 차이를 발견해 다시 렌더합니다.
          </p>
          <p>
            StrictMode 없이 만든 root에서 직접 확인한 결과입니다. StrictMode를 켠 개발 모드에서는 React가 렌더 함수를 두
            번 호출해 이 커밋이 보이지 않았습니다. <code>createContainer</code>의 <code>useTracked</code>에서도 같았습니다.
            이 글의 데모는 <code>showQuantity</code>를 스토어에 두었습니다.
          </p>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/react-tracked/create-container" className={link}>
          ← 이전: Context를 나누지 않고 렌더 줄이기
        </Link>
        <Link href="/topics/react-tracked" className={link}>
          개요: React Tracked
        </Link>
      </PostFooter>
    </article>
  );
}
