import Link from "next/link";
import { Callout, CodeBlock, PostHeader, Section } from "@/components/post";
import { Term } from "@/components/term";
import { ReconcileDiagram } from "./_components/reconcile-diagram";

const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

// key 선택지 비교
const CHOICES: { key: string; stable: string; result: string }[] = [
  { key: "데이터의 고유 id", stable: "항목을 따라감", result: "state와 DOM이 항목과 함께 움직입니다. 바뀐 항목만 갱신합니다." },
  { key: "배열 index", stable: "자리를 따라감", result: "순서가 바뀌면 state가 다른 항목에 붙고, 밀린 항목을 전부 다시 씁니다." },
  { key: "Math.random(), 렌더 중 만든 uuid", stable: "매 렌더마다 바뀜", result: "렌더할 때마다 전부 새로 만듭니다. state·포커스·스크롤이 사라집니다." },
  { key: "key 생략", stable: "자리를 따라감", result: "index를 쓴 것과 같고 콘솔 경고가 추가됩니다." },
];

export default function KeyOverviewPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="React · key"
        title="key: React가 컴포넌트를 알아보는 방법"
        summary="key는 경고를 없애려고 붙이는 값이 아닙니다. 렌더 사이에 이 컴포넌트가 이전 렌더의 그 컴포넌트인지를 React에 알려 주는 식별자입니다. 잘못 정하면 state가 다른 항목에 붙거나 렌더마다 사라지고, 잘 정하면 원하는 시점에 state를 초기화하는 도구가 됩니다."
      />

      <Section title="왜 필요한가">
        <p>
          컴포넌트의 state는 컴포넌트 함수 안에 있지 않습니다. React가 트리의 <strong>위치</strong>마다 따로 보관하고,
          다음 렌더에서 같은 위치에 같은 타입의 컴포넌트가 오면 같은 컴포넌트로 보고 state를 이어
          줍니다. 이 과정을{" "}
          <Term description="이전 렌더 결과와 새 렌더 결과를 비교해 무엇을 유지하고, 고치고, 새로 만들지 결정하는 과정. 재조정이라고도 합니다.">
            reconciliation
          </Term>
          이라고 합니다.
        </p>
        <p>
          목록에서는 위치만으로 부족합니다. 맨 앞에 항목이 하나 끼어들면 모든 항목의 위치가 하나씩 밀립니다. 위치로만
          판단하면 React는 &quot;첫 번째 항목의 내용이 바뀌었고, 두 번째도 바뀌었고, 끝에 하나가 추가됐다&quot;고
          이해합니다. key는 위치 대신 쓰는 식별자입니다. 형제 사이에서 key가 같으면 순서가 바뀌어도 같은 컴포넌트로
          봅니다.
        </p>
      </Section>

      <Section title="한눈에 보기: 맨 앞에 N을 추가하면">
        <p>A에 체크해 둔 목록 [A, B, C]의 맨 앞에 N을 추가했을 때 React가 하는 일입니다.</p>
        <ReconcileDiagram />
        <p>
          index를 key로 쓰면 key가 항목이 아니라 자리를 가리킵니다. state와 DOM은 key를 따라가므로 자리에 남고,
          내용만 한 자리씩 밀려 들어옵니다. 그래서 화면에는 사용자가 체크한 적 없는 N이 체크된 채로 나타납니다.
        </p>
      </Section>

      <Section title="핵심 개념 1: 좋은 key의 조건">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>형제 사이에서 고유합니다.</strong> 같은 배열 안에서만 겹치지 않으면 됩니다. 전역으로 고유할
            필요는 없습니다.
          </li>
          <li>
            <strong>렌더가 반복돼도 변하지 않습니다.</strong> 같은 항목은 언제나 같은 key를 받아야 합니다.
          </li>
          <li>
            <strong>항목 자체에서 나옵니다.</strong> 배열에서의 위치나 렌더 시점이 아니라 데이터가 가진 값이어야
            합니다.
          </li>
        </ul>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">key</th>
                <th className="py-2 pr-4 font-medium">무엇을 따라가나</th>
                <th className="py-2 font-medium">결과</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {CHOICES.map((row) => (
                <tr key={row.key}>
                  <td className="py-3 pr-4 font-medium">{row.key}</td>
                  <td className="py-3 pr-4">{row.stable}</td>
                  <td className="py-3">{row.result}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          서버에서 온 데이터는 DB의 id를 씁니다. 클라이언트에서 만드는 항목(아직 저장하지 않은 폼의 행 등)은{" "}
          <strong>만드는 순간에 한 번</strong> id를 생성해 데이터에 넣어 둡니다. 렌더할 때 만들면 안 됩니다.
        </p>
        <CodeBlock title="id는 항목을 만드는 이벤트 핸들러에서 한 번만 만든다">{`
// 항목을 추가하는 이벤트 핸들러에서 id를 만들어 데이터에 저장한다
const addRow = () => {
  setRows((prev) => [...prev, { id: crypto.randomUUID(), value: "" }]); // [!code ++]
};

rows.map((row) => <Row key={row.id} row={row} />); // [!code ++]

// 렌더할 때마다 새 key가 만들어져 매번 전부 다시 마운트된다
rows.map((row) => <Row key={crypto.randomUUID()} row={row} />); // [!code --]
`}</CodeBlock>
      </Section>

      <Section title="핵심 개념 2: key가 바뀌면 다른 컴포넌트다">
        <p>
          key의 규칙은 목록 밖에서도 똑같이 적용됩니다. 같은 위치의 같은 컴포넌트라도 key가 달라지면 React는 이전
          것을 언마운트하고 새 것을 마운트합니다. 그래서 state는 초깃값으로 돌아가고 effect도 처음부터 다시 실행됩니다.
        </p>
        <CodeBlock title="key로 state 초기화하기">{`
// userId가 바뀌면 ProfileForm을 새로 만든다. 이전 사용자의 입력값이 남지 않는다.
<ProfileForm key={userId} userId={userId} /> // [!code highlight]
`}</CodeBlock>
        <p>
          이 값이 바뀌면 이 화면을 처음부터 다시 시작해야 한다는 요구를 가장 간단하게 표현하는
          방법입니다. props가 바뀔 때 useEffect에서 state를 하나씩 되돌리는 코드를 대체합니다.
        </p>
      </Section>

      <Section title="주의할 점">
        <Callout title="index를 써도 되는 경우는 좁다">
          세 조건을 모두 만족할 때만 안전합니다. 목록이 추가·삭제·정렬·필터로 바뀌지 않아야 합니다. 항목에 고유 id가 없고,
          각 항목이 state나 입력 요소를 갖지 않아야 합니다. 지금은 정적이어도 나중에 정렬 기능이 붙으면 버그가 되므로,
          id가 있다면 id를 씁니다.
        </Callout>
        <Callout title="index를 섞어 만든 key도 index다">
          <code>{"key={`item-${index}`}"}</code>는 문자열일 뿐 여전히 자리를 가리킵니다. 반대로 id가 겹칠 때
          <code>{"key={`${id}-${index}`}"}</code>로 경고만 없애면, 중복 데이터라는 원래 문제는 가려지고 index
          key의 문제는 그대로 생깁니다.
        </Callout>
        <Callout title="key가 겹치면 React는 동작을 보장하지 않는다">
          형제 사이에 같은 key가 있으면 개발 모드에서 경고가 뜨고, 항목이 중복되거나 빠진 채로 남을 수 있습니다. 대개
          데이터 쪽 문제입니다(같은 글을 두 번 받은 경우 등). key를 바꾸지 말고 중복을 제거합니다.
        </Callout>
        <Callout title="key는 props로 전달되지 않는다">
          key는 React가 쓰는 값이라 자식 컴포넌트에서 <code>props.key</code>로 읽을 수 없습니다. 자식에게도 id가
          필요하면 별도의 prop으로 한 번 더 넘깁니다. 그리고 key는 <code>map</code> 안의 가장 바깥 요소에 붙입니다.
          Fragment로 묶을 때는 <code>{"<Fragment key={id}>"}</code>처럼 축약 문법 대신 Fragment를 직접 씁니다.
        </Callout>
        <Callout title="key로 초기화하면 전부 초기화된다">
          key를 바꾸면 그 컴포넌트와 자식 전체가 새로 마운트됩니다. DOM도 새로 만들고 effect도 다시 실행됩니다. 무거운
          트리의 key를 자주 바꾸면 비용이 크고, 유지하고 싶던 state(스크롤 위치, 펼침 상태)까지 함께 사라집니다.
        </Callout>
      </Section>

      <Section title="실습">
        <p>
          체크 여부를 자기 state로 가진 할 일 500개 목록에서 key만 바꿔 가며 비교합니다. 이어서 key를 초기화
          도구로 쓰는 경우를 봅니다.
        </p>
        <ol className="space-y-2">
          <li>
            <Link href="/topics/key/index-key" className="underline underline-offset-4">
              04.1 잘못된 key: index와 Math.random()
            </Link>
          </li>
          <li>
            <Link href="/topics/key/stable-key" className="underline underline-offset-4">
              04.2 고유 id를 key로 쓰기
            </Link>
          </li>
          <li>
            <Link href="/topics/key/reset-state" className="underline underline-offset-4">
              04.3 key로 state 초기화하기
            </Link>
          </li>
        </ol>
      </Section>
    </article>
  );
}
