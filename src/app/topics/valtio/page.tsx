import Link from "next/link";
import { BookSource } from "@/components/book-source";
import { Callout, CodeBlock, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { ValtioFlowDiagram } from "./_components/valtio-flow-diagram";

const link = "underline underline-offset-4";

const PAGES = [
  { slug: "snapshot", title: "25.1 useSnapshot: 읽은 속성이 바뀔 때만 렌더하기" },
  { slug: "snapshot-with-memo", title: "25.2 memo 컴포넌트에 스냅샷 넘기기" },
];

export default function ValtioOverviewPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="상태 관리 · Valtio"
        title="Valtio"
        summary="Valtio는 객체를 직접 바꾸는 코드로 React 상태를 업데이트하는 라이브러리입니다. 변경은 Proxy로 감지하고, 렌더에서는 그 시점의 읽기 전용 사본인 스냅샷을 읽습니다. 컴포넌트는 스냅샷에서 읽은 속성이 바뀔 때만 다시 렌더됩니다."
      />

      <Section title="왜 필요한가">
        <p>
          React 상태는 새 객체를 만들어 업데이트합니다. 이 방식을 불변 업데이트라고 합니다.{" "}
          <Link href="/topics/zustand" className={link}>
            Zustand
          </Link>
          도 같습니다. 객체가 깊게 중첩되면 바꾸지 않는 부분까지 단계마다 복사해야 합니다.
        </p>
        <CodeBlock title="같은 변경을 두 방식으로 쓴 코드">{`
// 불변 업데이트: memo까지 가는 길의 객체를 모두 새로 만든다
setState((prev) => ({
  ...prev,
  order: {
    ...prev.order,
    delivery: { ...prev.order.delivery, memo: "문 앞" }, // [!code --]
  },
}));

// Valtio: 바꿀 속성에 바로 대입한다
state.order.delivery.memo = "문 앞"; // [!code ++]
`}</CodeBlock>
        <p>
          React는 객체의 속성이 바뀐 것을 스스로 알 수 없습니다. 그래서 두 번째 코드처럼 쓰려면 대입을 감지하는 장치가
          필요합니다. Valtio는 JavaScript의{" "}
          <Term description="객체를 감싸 속성 읽기, 대입, 삭제 같은 동작을 가로채는 JavaScript 내장 객체. 가로챌 때 실행할 함수를 트랩이라고 합니다.">
            Proxy
          </Term>
          를 씁니다.
        </p>
        <CodeBlock title="Proxy로 대입을 감지하는 최소 코드" highlightLines={[5]}>{`
const order = new Proxy({ count: 0 }, {
  set(target, key, value) {
    console.log(String(key), "을", value, "로 바꿉니다");
    target[key] = value;
    return true; // 대입에 성공했다고 알린다
  },
});

++order.count; // count 을 1 로 바꿉니다
`}</CodeBlock>
        <p>
          <code>set</code> 트랩은 <code>true</code>를 돌려줘야 합니다. 책의 예제에는 이 줄이 없습니다. strict mode에서는
          트랩이 참 값을 돌려주지 않으면 <code>TypeError</code>가 납니다. ES 모듈은 항상 strict mode이므로, ES 모듈 파일에
          그대로 옮기면 대입하는 줄에서 오류가 납니다.
        </p>
      </Section>

      <Section title="핵심 개념">
        <ValtioFlowDiagram />

        <SubSection title="proxy에 쓰고 스냅샷에서 읽는다">
          <p>
            아래 코드는 주문 수량을 올리는 버튼입니다. <code>proxy</code>로 만든 <code>state</code>는 바꾸는 데 쓰고,{" "}
            <code>useSnapshot</code>이 돌려준 <code>snap</code>은 화면에 그리는 데 씁니다. Provider는 필요 없습니다.
          </p>
          <CodeBlock title="기본 사용 예" highlightLines={[6, 10]}>{`
import { proxy, useSnapshot } from "valtio";

const state = proxy({ count: 0 });

function OrderButton() {
  const snap = useSnapshot(state); // 렌더에서는 snap을 읽는다
  return (
    <button
      // 업데이트는 state를 직접 바꾼다
      onClick={() => ++state.count}
    >
      {snap.count}잔
    </button>
  );
}
`}</CodeBlock>
          <p>
            <code>snap</code>은 동결된 객체입니다. <code>snap.count = 1</code>처럼 대입하면 <code>TypeError</code>가
            납니다.
          </p>
        </SubSection>

        <SubSection title="바뀌지 않은 하위 객체는 이전 스냅샷과 같은 객체다">
          <p>
            <code>snapshot</code>은 <code>useSnapshot</code> 없이 스냅샷을 만드는 함수입니다. 아래 코드는 주문 객체에서{" "}
            <code>drink</code>만 바꾸고 앞뒤 스냅샷을 비교합니다.
          </p>
          <CodeBlock title="스냅샷 비교" highlightLines={[10, 11]}>{`
import { proxy, snapshot } from "valtio";

const state = proxy({ drink: { count: 0 }, dessert: { count: 0 } });

const before = snapshot(state);
++state.drink.count;
const after = snapshot(state);

before !== after; // true: 새 스냅샷이다
before.drink !== after.drink; // true: 바뀐 객체만 새로 만든다
before.dessert === after.dessert; // true: 그대로인 객체는 함께 쓴다

++state.dessert.count;
--state.dessert.count;
snapshot(state) !== after; // true: 값을 되돌려도 새 스냅샷이다
`}</CodeBlock>
          <p>
            Valtio는 값을 비교해 스냅샷을 다시 쓰지 않고, 변경이 있었는지를 버전 번호로 확인합니다. 그래서 값을 올렸다가
            내려도 새 스냅샷이 생깁니다. 같은 값을 그대로 대입하면 변경으로 치지 않습니다.
          </p>
        </SubSection>

        <SubSection title="업데이트 알림은 모아서 보낸다">
          <p>
            Valtio는 한 번에 일어난 변경 여러 개를 모아 두었다가, 지금 실행 중인 코드가 끝난 뒤 구독자에게 한 번
            알립니다. 버튼을 눌렀을 때는 이 동작이 렌더 횟수를 줄여 줍니다. 그런데 입력란에서는 문제가 됩니다. React가
            입력 이벤트 안에서 새 값을 받지 못해 DOM의 값을 이전 값으로 되돌립니다. 새 값이 뒤늦게 들어가면서 커서가
            끝으로 이동합니다.
          </p>
          <p>
            <code>hello</code>의 두 번째 글자 뒤에 <code>XY</code>를 입력해 봤습니다. 옵션이 없으면{" "}
            <code>heXlloY</code>가 되고, <code>{"{ sync: true }"}</code>를 주면 <code>heXYllo</code>가 됩니다.
          </p>
          <CodeBlock title="입력란에서 쓰는 sync 옵션" highlightLines={[3]}>{`
function MemoInput() {
  // 변경을 모으지 않고 바로 알린다
  const snap = useSnapshot(state, { sync: true });
  return <input value={snap.memo} onChange={(e) => (state.memo = e.target.value)} />;
}
`}</CodeBlock>
        </SubSection>
      </Section>

      <Section title="책과 달라진 점">
        <p>책의 설명을 설치된 Valtio 2.3.2에서 확인했습니다. 다음 세 가지가 다릅니다.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            책은 <code>memo</code> 컴포넌트에 스냅샷 객체를 통째로 넘기면 읽은 속성이 추적되지 않는다고 설명합니다. v2
            문서는 이 문제를 v1에만 있는 것으로 안내합니다. 남는 문제는{" "}
            <Link href="/topics/valtio/snapshot-with-memo" className={link}>
              25.2
            </Link>
            에서 다룹니다.
          </li>
          <li>
            v2의 <code>proxy(obj)</code>는 넘긴 객체를 복사하지 않고 직접 바꿉니다. 중첩 객체가 있는 초기값을 다시 쓸
            계획이라면 복사해서 넘깁니다.
          </li>
          <li>
            v2는 Promise를 자동으로 풀지 않습니다. 상태에 담은 Promise는 컴포넌트에서 <code>use(snap.data)</code>로
            읽습니다. v2는 React 18 이상이 필요합니다.
          </li>
        </ul>
        <p>
          읽은 속성만 추적하는 동작, 값을 되돌려도 새 스냅샷이 생기는 동작, 바뀌지 않은 하위 객체를 함께 쓰는 동작은
          책의 설명과 같았습니다.
        </p>
      </Section>

      <Section title="주의할 점">
        <Callout title="두 가지 업데이트 방식이 섞입니다">
          <code>useState</code>의 객체는 새로 만들어야 하고 Valtio의 객체는 직접 바꿉니다. 저자는 두 상태를 코드에서 분명히
          나누기 어렵다면 불변 업데이트를 계속 쓰는 편이 나을 수 있다고 말합니다.
        </Callout>
        <Callout title="렌더 조건이 코드에 드러나지 않습니다">
          selector를 쓰지 않는 대신, 어떤 속성 때문에 렌더되는지는 컴포넌트가 무엇을 읽었는지에 달려 있습니다. 저자는
          동작을 예측하고 디버깅하기 어려울 수 있어 selector를 선호하는 사람도 있다고 말합니다.
        </Callout>
        <Callout title="서버에서는 모듈 상태가 요청 사이에 공유됩니다">
          파일 최상위에서 만든 <code>proxy</code>는 서버 프로세스에 하나만 생깁니다. 사용자별 데이터를 서버에서 여기에
          쓰면 다른 요청에도 보입니다. Provider마다 값을 나누는 방법은{" "}
          <Link href="/topics/context-with-subscription" className={link}>
            Context와 구독 함께 쓰기
          </Link>
          를 보세요.
        </Callout>
      </Section>

      <Section title="실습">
        <ol className="space-y-2">
          {PAGES.map((page) => (
            <li key={page.slug}>
              <Link href={`/topics/valtio/${page.slug}`} className={link}>
                {page.title}
              </Link>
            </li>
          ))}
        </ol>
        <p>
          selector, 속성 접근 추적, atom을 나란히 비교한 글은{" "}
          <Link href="/topics/global-state-libraries" className={link}>
            전역 상태 라이브러리를 고르는 기준
          </Link>
          입니다.
        </p>
      </Section>

      <BookSource chapter={9} title="사용 사례 시나리오 3: Valtio" />

      <PostFooter>
        <span />
        <Link href="/topics/valtio/snapshot" className={link}>
          다음: useSnapshot →
        </Link>
      </PostFooter>
    </article>
  );
}
