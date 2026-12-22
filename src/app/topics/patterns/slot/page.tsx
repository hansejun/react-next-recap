import Link from "next/link";
import {
  Callout,
  CodeBlock,
  PostFooter,
  PostHeader,
  Section, SubSection,
} from "@/components/post";
import { Term } from "@/components/term";
import { AsChildDemo } from "./_components/as-child-demo";
import { CardVariantsDemo } from "./_components/card-variants-demo";
import { SlotDiagram } from "./_components/slot-diagram";
import { TypeCheckDemo } from "./_components/type-check-demo";

const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

export default function SlotPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="디자인 패턴 · 08.11"
        title="Slot: 정해진 자리에 내용 넣기"
        summary="Slot은 틀은 컴포넌트가 정하고 내용은 사용하는 쪽이 정하는 구조입니다. boolean props나 자식 타입 검사 대신 이름 있는 슬롯 props와 children으로 만듭니다. 자리가 늘어도 prop이 계속 늘어나지 않고, 내용을 다른 컴포넌트로 감싸도 자리가 유지됩니다."
      />

      <Section title="한눈에 보기: 구조">
        <p>
          React에는 Vue의 <code>{"<slot>"}</code> 같은 문법이 없어서 슬롯을 <strong>props와 children</strong>으로
          만듭니다. 형태는 네 가지입니다.
        </p>
        <SlotDiagram />
        <p>
          Compound Components와 Slot은 여러 컴포넌트가 함께 동작하는 구조라는 점이 같습니다. 차이는 초점입니다.{" "}
          <Link href="/topics/patterns/compound-components" className="underline underline-offset-4">
            Compound Components(08.5)
          </Link>
          는 <strong>여러 컴포넌트가 상태를 공유</strong>하는 데 초점이 있습니다. 이 글의 Slot은{" "}
          <strong>정해진 틀의 자리에 내용을 넣는</strong> 데 초점이 있습니다. 3번 형태가 둘이 만나는 지점입니다.
        </p>
      </Section>

      <Section title="언제 쓰는가">
        <ul className="list-disc space-y-1 pl-5">
          <li>틀은 고정이고 내용은 사용하는 쪽이 정하는 컴포넌트: 카드, 다이얼로그, 페이지 레이아웃, 리스트 아이템, 폼 필드</li>
          <li>
            같은 아이디어가 Next.js의 <Term description="레이아웃 안의 이름 붙은 자리(@modal, @sidebar 등)에 각각 다른 라우트를 독립적으로 렌더하는 App Router 기능. layout이 slot을 props로 받습니다.">Parallel Routes</Term>
            에도 있습니다. <code>@modal</code> 폴더는 레이아웃이 props로 받는 이름 있는 슬롯이고, 그 자리에 라우트가 렌더됩니다.
          </li>
          <li>
            <code>asChild</code>: 버튼, 링크, 트리거처럼 동작과 스타일은 컴포넌트가 주고 어떤 태그로 그릴지는
            사용하는 쪽이 고르는 경우. Radix UI의 <code>Slot</code>, <code>asChild</code>가 대표 사례입니다.
          </li>
        </ul>
        <Callout title="지금도 쓰는 패턴인가">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>지금도 널리 씁니다.</strong> React에는 슬롯 문법이 없으므로 props, children, Context로 만드는 것이 기본입니다.
              React Server Components 환경에서도 서버 컴포넌트를 슬롯 prop으로 넘겨 클라이언트 레이아웃 안에 렌더할 수 있습니다.
            </li>
            <li>
              <strong>권장하지 않는 방식:</strong> <code>React.Children</code>으로 자식의 타입을 검사해 자리를 정하는 방식입니다. 아래
              &quot;문제&quot;에서 보듯 <code>memo</code>나 래퍼 하나로 깨집니다. 이름 있는 슬롯 props나 Context로
              바꾸세요.
            </li>
          </ul>
        </Callout>
      </Section>

      <Section label="문제" title="props가 계속 늘어나고, 자식 타입 검사는 쉽게 깨진다">
        <SubSection title="1. 설정 props가 계속 늘어나는 카드">
          <p>
            카드의 모든 변형을 boolean과 문자열 props로 표현하면 요구사항이 생길 때마다 prop이 늘어납니다. 헤더에 아이콘 대신 아바타를 넣거나 푸터에 링크를 두 개 놓는 요구에도 새
            prop이 필요합니다.
          </p>
        </SubSection>
        <CodeBlock title="patterns/slot/_components/card-bad.tsx">{`
interface BadCardProps {
  children: ReactNode;
  showHeader?: boolean;
  headerTitle?: string;
  headerIcon?: ReactNode;
  headerAction?: ReactNode;
  showFooter?: boolean;
  footerAlign?: "left" | "right";
  footerText?: string;
  footerAction?: ReactNode;
  // ... 요구가 늘 때마다 계속 추가된다
}
`}</CodeBlock>
        <SubSection title="2. 자식 타입을 검사해서 슬롯에 배치">
          <p>
            prop이 늘어나는 것을 피하려고 자식의 <code>type</code>을 검사해 <code>CardHeader</code>는 위에, <code>CardFooter</code>는 아래에 놓는 방식입니다.
          </p>
        </SubSection>
        <CodeBlock title="patterns/slot/_components/card-bad.tsx">{`
function BadTypeCheckCard({ children }) {
  const kids = Children.toArray(children);
  // type이 CardHeader와 "정확히 같을 때만" 헤더로 인정한다
  const header = kids.find((child) => isValidElement(child) && child.type === CardHeader); // [!code highlight]
  const body = kids.filter((child) => child !== header && child !== footer);
  // ... header가 있을 때만 data-slot="header" 영역을 그린다
}
`}</CodeBlock>
        <p>
          아래에서 <strong>헤더를 memo로 감싸기</strong>를 켜세요. 성능을 위해 헤더를 <code>memo</code>로 감싸기만 했는데도 요소의 <code>type</code>이 <code>CardHeader</code>가 아니라 memo 객체가 됩니다. 그래서 헤더 자리가 사라지고,
          헤더가 본문 영역에 섞여 나옵니다.
        </p>
        <TypeCheckDemo variants={["bad"]} />
      </Section>

      <Section label="해결" title="이름 있는 슬롯, Context 조합, asChild로 바꾼다">
        <p>
          <strong>원인:</strong> 자식 요소를 직접 순회하며 자리를 정하는 방식은 <strong>요소의 type</strong>
          에 의존합니다. 감싸기, memo, HOC처럼 type이 바뀌는 일반적인 조작에서 깨집니다. 반대로 자리 이름을 props로
          받으면 <strong>어떤 요소를 넘기든</strong> 자리가 그대로입니다.
        </p>

        <SubSection title="1. 이름 있는 슬롯 props + children">
          <CodeBlock title="patterns/slot/_components/card-good.tsx">{`
function SlotCard({ children, header, actions, footer }: SlotCardProps) {
  return (
    <div>
      {header && (
        <div data-slot="header">
          <div>{header}</div>
          {actions}
        </div>
      )}
      <div>{children}</div>
      {footer && <div data-slot="footer">{footer}</div>}
    </div>
  );
}
`}</CodeBlock>
          <p>
            자리는 prop 이름이 정하므로 <code>{"header={<MemoHeader/>}"}</code>처럼 어떻게 감싼 요소든 그 자리에
            렌더됩니다. 위 데모를 다시 보면서 같은 조작을 해 보세요.
          </p>
          <TypeCheckDemo variants={["bad", "good"]} />
        </SubSection>

        <SubSection title="2. Context와 조합한 슬롯">
          <p>
            컴포넌트끼리 공유할 값이 있으면 Context를 씁니다. <code>Card</code>가 id를 만들어 제공하고{" "}
            <code>Card.Title</code>이 그 id를 받아 제목 요소에 붙이면, 카드 전체에 <code>aria-labelledby</code>가
            자동으로 연결됩니다. Dialog의 Title이 접근성 이름을 연결하는 방식과 같습니다. 이 단계부터는{" "}
            <Link href="/topics/patterns/compound-components" className="underline underline-offset-4">
              Compound Components(08.5)
            </Link>
            의 영역입니다.
          </p>
          <CodeBlock title="patterns/slot/_components/card-good.tsx" highlightLines={[7]}>{`
const CardContext = createContext<{ titleId: string } | null>(null);

function CardRoot({ children }) {
  const titleId = useId();
  return (
    <CardContext value={{ titleId }}>
      <section aria-labelledby={titleId}>{children}</section>
    </CardContext>
  );
}

function CardTitle({ children }) {
  // 어디에 놓여도 Card가 준 id를 받아 연결된다
  const { titleId } = useCardContext();
  return <strong id={titleId}>{children}</strong>;
}
`}</CodeBlock>
        </SubSection>

        <SubSection title="3. asChild: 자식 요소에 props를 합쳐서 렌더">
          <p>
            링크를 버튼처럼 보이게 하려고 <code>{"<button><a/></button>"}</code>로 중첩하면 클릭할 수 있는 요소가 이중이 되고
            HTML 규격에도 맞지 않습니다. <code>asChild</code>를 쓰면 <code>Button</code>이 자기 <code>button</code> 요소를
            그리지 않고, 자식 요소에 className과 핸들러를 합쳐서 그 자식을 렌더합니다.
          </p>
          <CodeBlock title="patterns/slot/_components/slot.tsx">{`
function mergeProps(slotProps, childProps) {
  const merged = { ...slotProps, ...childProps };
  for (const key of Object.keys(slotProps)) {
    // 핸들러는 덮어쓰지 않고 둘 다 호출한다
    if (/^on[A-Z]/.test(key) && typeof slotProps[key] === "function" && typeof childProps[key] === "function") {
      merged[key] = (...args) => {
        childProps[key](...args); // [!code highlight]
        slotProps[key](...args); // [!code highlight]
      };
    }
  }
  // className은 합친다
  merged.className = [slotProps.className, childProps.className].filter(Boolean).join(" ");
  return merged;
}

function Slot({ children, ...slotProps }) {
  return cloneElement(children, mergeProps(slotProps, children.props)); // [!code highlight]
}
`}</CodeBlock>
          <CodeBlock title="patterns/slot/_components/button.tsx" highlightLines={[2]}>{`
function Button({ asChild, ...props }) {
  if (asChild) return <Slot className={classes} {...props} />;
  return <button className={classes} {...props} />;
}

// 사용: a 하나만 DOM에 그려지고, 버튼의 스타일과 onClick이 합쳐진다
<Button asChild onClick={track}>
  <a href="/docs">문서로 이동</a>
</Button>
`}</CodeBlock>
          <AsChildDemo />
          <p>
            같은 카드 레이아웃을 세 가지 방식으로 그려 비교하세요. 화면에 보이는 결과는 같지만 API가 다릅니다.
          </p>
          <CardVariantsDemo />
          <Callout title="Slot의 cloneElement는 문제가 없는가">
            <code>asChild</code>의 <code>cloneElement</code>는 08.5에서 문제로 지적한 사용법과 다릅니다. 여러 자식을 순회해 index로
            나누는 것이 아니라 <strong>정확히 하나의 자식</strong>에게 props를 합치므로, 다른 컴포넌트로 감싸도 깨지지 않습니다. 다만
            자식이 받은 props를 DOM 요소까지 전달해야 하므로, 자식이 직접 만든 컴포넌트라면 받은 props를 DOM 요소에 넘기고{" "}
            <code>ref</code>도 받아야 합니다.
          </Callout>
        </SubSection>
      </Section>

      <Section label="비교" title="자리 이름으로 받으면 어떻게 감싸도 자리가 유지된다">
        <p>
          같은 카드를 설정 props로 쓸 때와 슬롯으로 쓸 때, 사용하는 쪽 코드를 나란히 놓았습니다. 아이콘이나 푸터 링크가
          필요해질 때마다 설정 props 방식은 prop이 늘고, 슬롯 방식은 넘기는 내용만 달라집니다.
        </p>
        <CodeBlock title="patterns/slot 사용 코드 비교 (예시)">{`
// 설정 props: 요구가 늘 때마다 prop이 하나씩 늘어난다
<BadSettingsCard // [!code --]
  showHeader // [!code --]
  headerTitle="팀 소개" // [!code --]
  headerIcon={<Icon />} // [!code --]
  showFooter // [!code --]
  footerAlign="right" // [!code --]
  footerAction={<a href="/team">더 보기</a>} /> // [!code --]

// 슬롯: 자리는 이름이 정하고, 내용은 무엇이든 넘길 수 있다
<SlotCard // [!code ++]
  header={<MemoHeader />} // [!code ++]
  footer={<a href="/team">더 보기</a>} /> // [!code ++]
`}</CodeBlock>
        <p>
          <strong>얻은 것.</strong> 헤더를 <code>memo</code>로 감싸도 헤더 자리에 그대로 그려집니다. 자식의{" "}
          <code>type</code>을 검사하던 방식은 같은 조작에서 헤더가 본문으로 섞여 나왔습니다. 링크를 버튼처럼 보이게 할
          때도 <code>asChild</code>를 쓰면 <code>button</code> 안에 <code>a</code>를 넣은 이중 요소 대신 <code>a</code>{" "}
          하나만 그려집니다. 두 결과는 위 데모에서 직접 확인할 수 있습니다.
        </p>
        <p>
          <strong>치른 대가.</strong> 슬롯 내용의 타입을 좁히기 어렵고, 슬롯끼리 상태를 나누려면 Context가 필요하며,{" "}
          <code>asChild</code>는 props 병합 규칙을 직접 정해야 합니다. 자세한 내용은 아래 &quot;개선되지 않은 것&quot;과
          트레이드오프에 적었습니다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>슬롯 내용의 타입을 제한하기 어렵습니다.</strong> <code>header</code>는 ReactNode라서 헤더 자리에
              푸터용 컴포넌트를 넣어도 막지 못합니다. 설정 props 방식이 오히려 타입을 더 좁게 제한합니다.
            </li>
            <li>
              <strong>슬롯끼리 상태를 공유해야 하면 Context가 필요합니다.</strong> 이름 있는 슬롯만으로는 헤더의 접기 버튼이
              본문을 제어할 수 없습니다. 이때는 08.5의 compound를 씁니다.
            </li>
            <li>
              <strong>asChild의 props 병합 규칙이 복잡합니다.</strong> 핸들러 호출 순서, className 충돌, style 병합,
              ref 합성 규칙을 직접 정해야 합니다. 실서비스에서는 이 간단한 구현 대신 검증된{" "}
              <Term description="Radix UI가 제공하는 Slot. ref 합성, 핸들러 병합, Fragment·lazy 처리 등 예외 상황을 다룹니다.">Radix Slot</Term>
              을 씁니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <Section title="트레이드오프">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">구분</th>
                <th className="py-2 font-medium">내용</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              <tr className="align-top">
                <td className="py-3 pr-4 font-medium">장점</td>
                <td className="py-3">
                  틀과 내용을 분리할 수 있습니다. 자리가 늘어도 공개 API는 자리 수만큼만 늘어납니다. 어떤 요소로 감싸도 자리가 유지됩니다. asChild로 불필요한 래퍼를 없애고 시맨틱 태그를 고를 수 있습니다.
                </td>
              </tr>
              <tr className="align-top">
                <td className="py-3 pr-4 font-medium">단점</td>
                <td className="py-3">
                  슬롯 내용의 타입을 제한하기 어렵고, 슬롯 간 상태 공유에는 Context가 필요하며, asChild는 props 병합 규칙이
                  복잡합니다. 자리가 하나뿐이면 오히려 과합니다.
                </td>
              </tr>
              <tr className="align-top">
                <td className="py-3 pr-4 font-medium">대안</td>
                <td className="py-3">
                  컴포넌트끼리 상태를 공유하면{" "}
                  <Link href="/topics/patterns/compound-components" className="underline underline-offset-4">
                    Compound Components(08.5)
                  </Link>
                  을 쓰고, 자식이 부모의 데이터로 그려져야 하면{" "}
                  <Link href="/topics/patterns/render-props" className="underline underline-offset-4">
                    Render Props(08.6)
                  </Link>
                  을 씁니다.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <strong>이럴 땐 쓰지 않습니다.</strong> 내용이 거의 고정이라 사용하는 쪽이 바꿀 일이 없는 컴포넌트는 슬롯이 필요 없습니다. 슬롯 내용이
          부모의 상태에 따라 달라지면 render props를 씁니다. 변형이 두세 개뿐이면 variant prop이면 충분합니다.
        </p>
      </Section>

      <PostFooter>
        <Link href="/topics/patterns/prop-getters" className="underline underline-offset-4">
          ← 이전: Props Collections &amp; Getters
        </Link>
        <Link href="/topics/patterns/reducer-lifted-state" className="underline underline-offset-4">
          다음: Reducer &amp; Lifted State →
        </Link>
      </PostFooter>
    </article>
  );
}
