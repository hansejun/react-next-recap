import Link from "next/link";
import {
  Callout,
  CodeBlock,
  PostFooter,
  PostHeader,
  Section,
} from "@/components/post";
import { FsdDiagram } from "./_components/fsd-diagram";
import { FsdViewer } from "./_components/fsd-viewer";

const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const TRADEOFFS = [
  {
    label: "장점",
    items:
      "기능 단위로 코드가 모여 있어 수정·삭제 범위가 좁습니다. 의존 방향이 고정되어 순환 import가 생기기 어렵습니다. 공개 API가 있어 슬라이스 내부를 안전하게 리팩터링할 수 있습니다. 린터로 규칙을 강제할 수 있습니다.",
  },
  {
    label: "단점",
    items:
      "익히는 데 시간이 걸리고, 작은 앱에는 과합니다. features와 entities를 나누는 기준을 잡기 어렵습니다. 슬라이스끼리 서로 알아야 할 때(cross-import)는 @x 표기 같은 예외 규칙이 필요합니다.",
  },
  {
    label: "대안",
    items:
      "features/ 아래에 기능별 폴더만 두는 단순한 기능 폴더 구조가 있습니다. 아토믹 디자인과 함께 쓸 수도 있습니다. shared/ui에 atoms·molecules를 두고 나머지는 FSD로 나눕니다(08.1 참고).",
  },
];

export default function FsdPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="디자인 패턴 · 08.3"
        title="Feature-Sliced Design: 기능 단위로 나누고 의존 방향을 고정하기"
        summary="FSD는 코드를 종류(components, hooks, utils)가 아니라 기능 단위의 슬라이스로 나누는 구조입니다. 레이어 간 import는 위에서 아래로만 허용하고, 슬라이스는 공개 API(index.ts)로만 접근합니다. 그래서 기능 하나를 고치거나 지울 때 건드리는 범위가 한 폴더로 줄어듭니다."
      />

      <Section title="한눈에 보기: 구조">
        <p>
          FSD(Feature-Sliced Design)는 코드를 세 단위로 나눕니다. <strong>레이어</strong>는 책임의 수준(app, pages, widgets, features, entities, shared)이고, 레이어 안의 <strong>슬라이스</strong>는 업무
          영역이며, 슬라이스 안의 <strong>세그먼트</strong>는 ui, model, api, lib 같은 코드 종류입니다. 규칙은 두 가지입니다.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>레이어 규칙:</strong> 위 레이어만 아래 레이어를 import합니다. 같은 레이어의 다른 슬라이스끼리도
            import하지 않습니다.
          </li>
          <li>
            <strong>공개 API 규칙:</strong> 슬라이스는 <code>index.ts</code>로 내보낸 것만 바깥에서 쓸 수 있습니다.
          </li>
        </ul>
        <FsdDiagram />
      </Section>

      <Section title="언제 쓰는가">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>중대형 앱.</strong> 파일이 수백 개가 되면 종류별 폴더에서는 기능 하나의 파일을 찾기 어렵습니다.
          </li>
          <li>
            <strong>여러 팀이 기능 단위로 작업할 때.</strong> 슬라이스가 곧 팀의 담당 범위가 됩니다.
          </li>
          <li>
            <strong>기능 추가·삭제가 잦을 때.</strong> 폴더 하나를 지우면 기능이 통째로 사라지는 구조가 유리합니다.
          </li>
        </ul>
        <Callout title="지금도 쓰는 패턴인가">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>지금도 활발히 쓰이는 방법론입니다.</strong> 공식 문서는 v2.1을 기준으로 하고, 구조 검사 도구{" "}
              <code>steiger</code>와 ESLint 플러그인 <code>eslint-plugin-boundaries</code>로 규칙을 강제합니다.
            </li>
            <li>
              <strong>Next.js App Router와는 폴더 이름이 겹칩니다.</strong> FSD의 <code>app</code>·<code>pages</code>{" "}
              레이어가 Next.js의 라우팅 폴더와 이름이 같습니다. 특히 <code>src/pages</code>는 Pages Router로 인식될 수 있습니다.
              공식 가이드는 이렇게 안내합니다. 라우팅 폴더(<code>app/</code>)에는 FSD의 <code>pages</code>{" "}
              레이어 화면을 re-export하는 코드만 두고, FSD 레이어는 <code>src/</code>에 따로 둡니다. Next.js가 <code>pages/</code>를
              라우터로 읽지 않도록 루트에 빈 <code>pages/</code> 폴더를 두는 방법도 안내합니다. 정확한 설정은 버전에
              따라 다르므로 공식 가이드를 확인하세요.
            </li>
            <li>
              <strong>레이어 이름을 바꿔서 피하는 방법도 있습니다.</strong> FSD의 <code>pages</code> 레이어를 <code>views</code>로
              바꿔 쓰는 팀이 많습니다. 이 경우 레이어 규칙은 그대로 두고 린터 설정의 이름만 맞춥니다.
            </li>
          </ul>
        </Callout>
        <CodeBlock title="patterns/fsd/nextjs-layout (예시)">{`
app/                     // Next.js 라우팅. 얇게 둔다
  products/
    page.tsx             // FSD pages 레이어 화면을 re-export할 뿐이다
src/
  app/                   // FSD app 레이어 (프로바이더, 전역 스타일)
  views/                 // FSD pages 레이어 (이름을 바꿔 충돌을 피한다)
  widgets/
  features/
  entities/
  shared/
`}</CodeBlock>
      </Section>

      <Section label="문제" title="기능 하나를 고치는데 여러 폴더를 오간다">
        <p>
          <code>components/</code>, <code>hooks/</code>, <code>api/</code>, <code>utils/</code>,{" "}
          <code>store/</code>로 나눈 쇼핑몰입니다. &quot;장바구니 담기에 수량 상한을 추가&quot;하려면 버튼, 훅, API,
          상한 계산 파일을 각 폴더에서 찾아야 합니다. 더 큰 문제는 의존 방향에 규칙이 없다는 점입니다.
          entities에 해당하는 store가 기능의 API를 호출하고, 공용 유틸이 장바구니 store를 읽습니다.
        </p>
        <CodeBlock title="patterns/fsd/store/cartStore.ts (bad)">{`
// 장바구니 store(entity)가 '담기' 기능의 API(feature)를 직접 부른다
import { addItem } from "../api/cart"; // [!code --]

export const useCartStore = create((set) => ({
  // ...
}));
`}</CodeBlock>
        <p>
          아래 뷰어에서 &quot;장바구니 담기 수정&quot;을 누르면 고쳐야 하는 파일이 노란색으로 표시됩니다. &quot;import
          화살표 보기&quot;를 켜면 규칙을 위반한 import가 분홍색으로 표시됩니다.
        </p>
        <FsdViewer structures={["bad"]} />
      </Section>

      <Section label="해결" title="같은 앱을 기능 단위 슬라이스로 나눈다">
        <p>
          원인은 폴더 기준이 &quot;파일의 종류&quot;라서 한 기능의 파일이 종류별 폴더에 흩어지는 것입니다. FSD로 같은 앱을
          나누면 add-to-cart의 UI·상태·API가 <code>features/add-to-cart</code> 하나에 모입니다. 슬라이스는{" "}
          <code>index.ts</code>로만 바깥에 공개합니다.
        </p>
        <CodeBlock title="patterns/fsd/features/add-to-cart/index.ts">{`
// 바깥에 보여 줄 것만 내보낸다. model, api는 내부 구현이다
export { AddToCartButton } from "./ui/add-to-cart-button"; // [!code highlight]
`}</CodeBlock>
        <CodeBlock title="patterns/fsd/widgets/product-card/ui/product-card.tsx">{`
// 공개 API로만 가져온다
import { AddToCartButton } from "@/features/add-to-cart"; // [!code ++]
// 내부 파일을 직접 가져오면 규칙 위반이다
import { useAddToCart } from "@/features/add-to-cart/model/use-add-to-cart"; // [!code --]
`}</CodeBlock>
        <p>
          규칙은 문서가 아니라 린터로 강제합니다. 아래는 <code>eslint-plugin-boundaries</code> 설정의 개념을 보여 주는
          예시입니다(플러그인 버전에 따라 규칙 이름과 옵션이 다릅니다).
        </p>
        <CodeBlock title="patterns/fsd/eslint.config.mjs (예시)">{`
export default [
  {
    settings: {
      "boundaries/elements": [
        { type: "widgets", pattern: "src/widgets/*", capture: ["slice"] },
        { type: "features", pattern: "src/features/*", capture: ["slice"] },
        { type: "entities", pattern: "src/entities/*", capture: ["slice"] },
        { type: "shared", pattern: "src/shared" },
      ],
    },
    rules: {
      // 레이어 규칙: 아래 레이어만 import할 수 있다
      "boundaries/element-types": ["error", { // [!code highlight]
        default: "disallow",
        rules: [
          { from: "widgets", allow: ["features", "entities", "shared"] },
          { from: "features", allow: ["entities", "shared"] },
          { from: "entities", allow: ["shared"] },
        ],
      }],
      // 공개 API 규칙: 슬라이스는 index.ts로만 들어간다
      "boundaries/entry-point": ["error", { // [!code highlight]
        default: "disallow",
        rules: [{ target: ["widgets", "features", "entities"], allow: "index.ts" }],
      }],
    },
  },
];
`}</CodeBlock>
        <p>같은 앱을 두 구조로 나란히 놓았습니다. 두 뷰어에서 같은 버튼을 눌러 비교하세요.</p>
        <FsdViewer structures={["bad", "good"]} />
        <Callout title="features와 entities를 나누는 기준">
          entities는 &quot;무엇인가&quot;(상품, 장바구니)이고, features는 &quot;사용자가 무엇을 하는가&quot;(담기, 검색)입니다.
          판단이 어려우면 처음에는 pages나 widgets 안에 두고, 두 곳 이상에서 재사용할 때 아래 레이어로 내리는 편이
          안전합니다. 두 entity가 서로를 알아야 할 때는 <code>@x</code> 표기(<code>entities/product/@x/cart.ts</code>)로
          상대 슬라이스 전용 공개 API를 따로 여는 것이 공식 가이드의 예외 규칙입니다.
        </Callout>
      </Section>

      <Section label="비교" title="기능을 고치거나 지울 때 한 폴더만 보면 된다">
        <p>
          &quot;장바구니 담기&quot; 기능의 파일 위치를 두 구조로 나란히 놓았습니다. 종류별 폴더 구조에서는 기능의 파일이
          종류별 폴더에 흩어지고, FSD에서는 한 슬라이스에 모입니다. 위 뷰어에서 &quot;장바구니 담기 수정&quot;과
          &quot;지우기&quot;를 눌렀을 때 고쳐야 할 파일이 달라진 것이 이 차이입니다.
        </p>
        <CodeBlock title="장바구니 담기 기능의 위치 비교 (예시)">{`
// 타입 기준: 기능의 파일이 종류별 폴더에 흩어진다
components/AddToCartButton.tsx // [!code --]
hooks/useAddToCart.ts // [!code --]
api/cart.ts // [!code --]
utils/cartLimit.ts // [!code --]

// FSD: 기능의 UI · 상태 · API가 한 슬라이스에 모이고, 바깥에는 index.ts만 열린다
features/add-to-cart/ui/add-to-cart-button.tsx // [!code ++]
features/add-to-cart/model/use-add-to-cart.ts // [!code ++]
features/add-to-cart/api/add-item.ts // [!code ++]
features/add-to-cart/index.ts // [!code ++]
`}</CodeBlock>
        <p>
          <strong>얻은 것.</strong> 기능을 고치거나 지울 때 한 폴더에서 끝납니다. 레이어 규칙과 공개 API 덕분에 아래
          레이어가 위 레이어를 import하거나 슬라이스 내부 파일을 직접 import하는 코드가 생기지 않습니다.
        </p>
        <p>
          <strong>치른 대가.</strong> 슬라이스마다 <code>index.ts</code>가 필요해 파일과 폴더 깊이가 늘고, 규칙을
          강제하려면 린터가 필요합니다. 자세한 내용은 아래 &quot;개선되지 않은 것&quot;에 적었습니다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>파일 수는 오히려 늘었습니다.</strong> 슬라이스마다 <code>index.ts</code>가 필요하고 폴더 깊이도
              깊어집니다.
            </li>
            <li>
              <strong>이 이득은 기능이 한 슬라이스 안에서 끝날 때만 얻습니다.</strong> 기능이 entities의 데이터 구조까지 바꾸면 그
              슬라이스도 함께 고쳐야 합니다.
            </li>
            <li>
              <strong>규칙을 강제하려면 도구가 필요합니다.</strong> 린터 설정과 유지 비용이 따라옵니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <Section title="트레이드오프">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="w-20 py-2 pr-4 font-medium">구분</th>
                <th className="py-2 font-medium">내용</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {TRADEOFFS.map((row) => (
                <tr key={row.label}>
                  <td className="py-3 pr-4 font-medium">{row.label}</td>
                  <td className="py-3">{row.items}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          크기 기준으로 나누는{" "}
          <Link href="/topics/patterns/atomic-design" className="underline underline-offset-4">
            08.1 아토믹 디자인
          </Link>
          과 함께 쓰면, 공용 컴포넌트(atoms·molecules)는 <code>shared/ui</code>에 두고 나머지는 기능 기준으로 나눌 수
          있습니다.
        </p>
        <Callout title="이럴 땐 쓰지 않는다">
          <ul className="list-disc space-y-1 pl-5">
            <li>페이지가 몇 개 안 되는 작은 앱이나 프로토타입. 구조를 유지하는 비용이 이득보다 큽니다.</li>
            <li>혼자 개발하고 기능 경계가 아직 정해지지 않았을 때. 단순한 기능 폴더로 시작해도 늦지 않습니다.</li>
            <li>팀이 레이어 규칙을 린터로 강제하지 않을 때. 규칙이 없는 FSD는 폴더 이름만 바꾼 것과 같습니다.</li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/patterns/presentational-container" className="underline underline-offset-4">
          ← 이전: Presentational & Container
        </Link>
        <Link href="/topics/patterns/custom-hooks" className="underline underline-offset-4">
          다음: Custom Hooks →
        </Link>
      </PostFooter>
    </article>
  );
}
