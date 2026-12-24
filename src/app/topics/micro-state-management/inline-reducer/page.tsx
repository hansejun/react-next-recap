import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { ExplicitDemo } from "./_components/explicit-demo";
import { PointsDemo } from "./_components/points-demo";

const link = "underline underline-offset-4";

export default function InlineReducerPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="마이크로 상태 관리 · 17.2"
        title="useReducer와 useState의 차이"
        summary="한 클릭에서 포인트를 적립하고 등급을 올리면, useState의 업데이트 함수는 올리기 전 보너스를 더합니다. 컴포넌트 안에 선언한 reducer는 올린 뒤의 보너스를 더합니다. 두 훅이 다음 값을 계산하는 시점의 차이를 확인하고, 결과가 여기에 기대지 않게 고칩니다."
      />

      <Section label="문제" title="같은 클릭인데 적립액이 서로 다르다">
        <p>
          부모 컴포넌트가 등급 보너스를 state로 가지고, 자식 <code>Points</code>에 props로 내려 줍니다. 버튼은 100P를 적립한
          다음 등급을 올립니다. 같은 일을 <code>useState</code>와 <code>useReducer</code>로 각각 구현합니다.
        </p>
        <PointsDemo />
        <p>
          처음 누르면 업데이트 함수 쪽은 110P, reducer 쪽은 120P를 더합니다. 적립을 먼저 호출했는데도 reducer 쪽에는 올린 뒤의
          보너스가 들어갑니다.
        </p>
        <CodeBlock title="micro-state-management/inline-reducer/_components/points-demo.tsx" highlightLines={[4]}>{`
function Points({ bonus, onUpgrade }) {
  const [byUpdater, setByUpdater] = useState(0);
  // reducer가 컴포넌트 안에 있어 bonus를 읽는다
  const [byReducer, earnByReducer] = useReducer((points, amount) => points + amount + bonus, 0);

  function handleClick() {
    setByUpdater((points) => points + 100 + bonus);
    earnByReducer(100);
    onUpgrade(); // 부모가 bonus를 10 올린다
  }
  // ... 이번 적립액 기록과 화면 생략
}
`}</CodeBlock>
      </Section>

      <Section label="해결" title="적용할 보너스를 action에 담는다">
        <SubSection title="두 함수가 읽는 bonus가 다른 이유">
          <p>
            업데이트 함수는 <code>handleClick</code> 안에서 만들어집니다. 그래서 클릭한 시점의 <code>bonus</code>를 기억합니다.
            React가 이 함수를 언제 실행해도 값은 바뀌지 않습니다.
          </p>
          <p>
            <code>earnByReducer(100)</code>은 계산하지 않고 action <code>100</code>을 큐에 넣습니다. 큐는 state마다 쌓아 두는
            업데이트 목록입니다. 다음 렌더에서 <code>useReducer</code>가 불릴 때 React는 그 렌더에서 넘겨받은 reducer로 큐를
            계산합니다. 그 렌더의 <code>bonus</code>는 이미 올라간 값입니다.
          </p>
          <p>
            이 동작은 React 소스의 <code>updateReducerImpl</code> 함수에서 확인했습니다. 이 함수는 큐의 action을 하나씩 계산할 때 방금 인자로 받은
            reducer를 호출합니다. 설치된 React 19.3.1에서 개발 모드와 프로덕션 모드, StrictMode를 켠 경우와 끈 경우 모두 같은
            값이 나왔습니다. 호출 순서를 바꿔 등급을 먼저 올려도 결과는 같았습니다.
          </p>
        </SubSection>

        <SubSection title="reducer의 실행 시점에 기대지 않는다">
          <p>
            책의 저자도 reducer가 바깥 값을 읽는 방식은 일반적이지 않으며, 꼭 필요하지 않으면 권하지 않는다고 적습니다. 코드를
            읽는 사람은 <code>earnByReducer(100)</code>만 보고 어느 보너스가 더해질지 알 수 없습니다. 적립 시점의 보너스가
            필요한 요구였다면 이 코드는 버그입니다.
          </p>
          <p>
            고치려면 계산에 쓸 값을 action에 담습니다. reducer는 인자만 읽으므로 컴포넌트 밖에 둘 수 있습니다. 어느 등급을
            적용할지는 핸들러가 정합니다.
          </p>
          <CodeBlock title="micro-state-management/inline-reducer/_components/explicit-demo.tsx" highlightLines={[10, 11]}>{`
// 필요한 값을 모두 action으로 받는다
function pointsReducer(points, { amount, bonus }) {
  return points + amount + bonus;
}

// 아래 두 선언과 함수는 Points 컴포넌트 안에 있다
const [byReducer, dispatch] = useReducer(pointsReducer, 0);

function earn(applied, next) {
  setByUpdater((points) => points + 100 + applied);
  dispatch({ amount: 100, bonus: applied });
  onUpgrade(next); // 부모의 bonus를 next로 바꾼다
}

// "올린 등급으로 적립": earn(bonus + 10, bonus + 10)
// "올리기 전 등급으로 적립": earn(bonus, bonus + 10)
`}</CodeBlock>
          <ExplicitDemo />
          <p>어느 버튼을 눌러도 두 카드의 값은 같습니다. 달라지는 것은 핸들러가 넘긴 보너스뿐입니다.</p>
        </SubSection>

        <SubSection title="그 밖의 차이">
          <ul className="list-disc pl-5">
            <li>
              <code>useReducer</code>는 reducer를 컴포넌트 밖에 두면 React 없이 입력과 출력만으로 테스트할 수 있습니다.
            </li>
            <li>
              <code>useState</code>의 setter는 현재 값과 같은지 바로 확인해 렌더 예약을 생략하기도 합니다.{" "}
              <code>useReducer</code>의 <code>dispatch</code>는 reducer를 다음 렌더에서 실행합니다. 그래서 설치된 버전에서는
              reducer가 state를 그대로 돌려줘도 컴포넌트 함수가 한 번 실행됐고, 자식은 렌더되지 않았습니다.
            </li>
          </ul>
          <p>
            reducer로 상태 변경 규칙을 모으는 설계는{" "}
            <Link href="/topics/patterns/reducer-lifted-state" className={link}>
              Reducer &amp; Lifted State 글
            </Link>
            에서 다룹니다. 같은 값을 넘겼을 때의 bailout은{" "}
            <Link href="/topics/micro-state-management/bailout" className={link}>
              17.1
            </Link>
            에 있습니다.
          </p>
        </SubSection>
      </Section>

      <Section label="성과" title="두 훅이 같은 값을 계산하고, 적용한 보너스가 코드에 보인다">
        <OutcomeTable
          columns={["바깥 bonus를 읽는 코드", "action에 담은 코드"]}
          rows={[
            {
              action: "처음 100P를 적립하고 등급을 올린다",
              results: ["업데이트 함수는 110P, reducer는 120P를 더합니다", "두 훅이 같은 값을 더합니다"],
            },
            {
              action: "어느 보너스가 적용되는지 찾는다",
              results: ["React가 함수를 실행하는 시점을 알아야 합니다", "핸들러가 넘긴 인자를 보면 됩니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          올린 등급을 적용하려면 핸들러가 다음 보너스를 직접 계산해야 합니다. 등급 규칙이 부모에 있다면 자식도 그 규칙을 알게
          됩니다. 적립과 등급이 늘 함께 바뀐다면 두 값을 하나의 reducer state로 합치는 방법이 있습니다.
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/micro-state-management/bailout" className={link}>
          ← 이전: bailout과 업데이트 함수
        </Link>
        <Link href="/topics/micro-state-management" className={link}>
          개요: 마이크로 상태 관리 →
        </Link>
      </PostFooter>
    </article>
  );
}
