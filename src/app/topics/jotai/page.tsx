import Link from "next/link";
import { BookSource } from "@/components/book-source";
import { Callout, CodeBlock, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { ProviderDemo } from "./_components/provider-demo";
import { StoreDiagram } from "./_components/store-diagram";

const link = "underline underline-offset-4";
const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 align-top dark:divide-neutral-800";

const CHANGES = [
  {
    topic: "쓰기만 하는 훅",
    book: <code>useUpdateAtom</code>,
    now: (
      <>
        <code>jotai</code>의 <code>useSetAtom</code>. <code>useUpdateAtom</code>은 없습니다
      </>
    ),
  },
  {
    topic: "라이브러리끼리 Provider 분리",
    book: (
      <>
        <code>Provider</code>와 <code>useAtom</code>의 <code>scope</code>
      </>
    ),
    now: (
      <>
        <code>scope</code>는 v2에서 없어졌습니다. store를 직접 만들어 자체 Context로 내려 주고{" "}
        <code>{"useAtom(atom, { store })"}</code>로 넘깁니다
      </>
    ),
  },
  {
    topic: "store 다루기",
    book: "Provider가 store를 만든다고 설명",
    now: (
      <>
        <code>createStore</code>로 만든 store를 <code>{"<Provider store={store}>"}</code>에 넘길 수 있습니다. 기본 store는{" "}
        <code>getDefaultStore()</code>로 얻습니다
      </>
    ),
  },
  {
    topic: "비동기 atom",
    book: "Suspense 지원은 실험 단계",
    now: (
      <>
        <code>useAtomValue</code>가 React의 <code>use</code>로 Promise를 읽습니다. 파생 atom의 <code>get</code>은
        Promise를 풀어 주지 않아 <code>await</code>가 필요합니다
      </>
    ),
  },
  {
    topic: "Suspense 없이 비동기 값 읽기",
    book: "다루지 않음",
    now: (
      <>
        <code>jotai/utils</code>의 <code>unwrap</code>. v2에 있던 <code>loadable</code>은 v3에서 없어졌습니다
      </>
    ),
  },
  {
    topic: "atomFamily",
    book: "다루지 않음",
    now: (
      <>
        v3에서 <code>jotai/utils</code>를 떠나 <code>jotai-family</code> 패키지로 옮겼습니다
      </>
    ),
  },
  {
    topic: "실행 환경",
    book: "Create React App 예제",
    now: "v3는 React 18 이상, TypeScript 5.5 이상이 필요하고 ESM만 배포합니다",
  },
];

const PAGES = [
  { slug: "derived-atom", title: "24.1 파생 atom으로 필요한 값만 읽기" },
  { slug: "atoms-in-atom", title: "24.2 배열 항목마다 atom 두기" },
];

export default function JotaiOverviewPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="상태 관리 · Jotai"
        title="Jotai"
        summary="Jotai는 상태를 atom이라는 작은 단위로 정의하는 라이브러리입니다. 컴포넌트는 읽는 atom의 값이 바뀔 때만 다시 렌더됩니다. 값은 atom이 아니라 store에 저장되므로, 같은 atom이 Provider마다 다른 값을 가질 수 있습니다."
      />

      <Section title="왜 필요한가">
        <p>
          Context로 상태를 공유하면 상태 종류가 늘 때마다 Context와 Provider를 더 만듭니다. Context 하나에 모으면 값
          하나가 바뀌어도 그 Context를 읽는 컴포넌트가 모두 다시 렌더됩니다.
        </p>
        <p>
          Jotai에서는 상태 하나를 더할 때 atom 선언 한 줄을 씁니다. atom은 상태 한 조각의 정의이고,{" "}
          <code>useAtom</code>은 <code>useState</code>처럼 값과 갱신 함수를 돌려줍니다. 아래 두 컴포넌트는 Provider 없이도
          같은 좌석 수를 봅니다.
        </p>
        <CodeBlock title="atom 선언과 사용" highlightLines={[2]}>{`
import { atom, useAtom, useAtomValue } from "jotai";
const seatAtom = atom(1);

function SeatButton() {
  const [seats, setSeats] = useAtom(seatAtom);
  return <button onClick={() => setSeats((n) => n + 1)}>{seats}석</button>;
}

function Total() {
  const seats = useAtomValue(seatAtom); // 읽기만 하는 훅
  return <p>{seats * 12000}원</p>;
}
`}</CodeBlock>
      </Section>

      <Section title="핵심 개념">
        <SubSection title="atom에는 값이 없고 값은 store가 가진다">
          <p>
            <code>atom(1)</code>이 만드는 것은 초깃값과 읽기·쓰기 방법을 담은 객체입니다. 지금 값은 store가 이 객체를
            key로 삼아 <code>WeakMap</code>에 저장합니다. <code>Provider</code>는 store를 하나 만들어 아래 트리에 내려
            줍니다. Provider가 없으면 모든 컴포넌트가 기본 store 하나를 씁니다.
          </p>
          <StoreDiagram />
          <p>
            아래 데모는 <code>seatAtom</code>과, 여기에 가격을 곱하는 <code>priceAtom</code>을 세 칸에서 읽습니다. 두
            칸은 각각 <code>Provider</code>로 감쌌고 마지막 칸은 감싸지 않았습니다.
          </p>
          <CodeBlock title="jotai/_components/provider-demo.tsx" highlightLines={[6, 9]}>{`
const seatAtom = atom(1);
const priceAtom = atom((get) => get(seatAtom) * 12000);

// SeatPanel 안의 컴포넌트가 seatAtom과 priceAtom을 읽는다
// ... 버튼 처리용 props 생략
<Provider>
  <SeatPanel title="Provider A" />
</Provider>
<Provider>
  <SeatPanel title="Provider B" />
</Provider>
<SeatPanel title="Provider 없음" />
`}</CodeBlock>
          <ProviderDemo />
          <p>
            +1을 누른 칸의 좌석과 합계만 바뀝니다. 기본 store는 컴포넌트가 사라져도 남습니다. 그래서 다른 글에 다녀와도
            &quot;Provider 없음&quot; 칸은 앞에서 누른 값을 보여 줄 수 있습니다.
          </p>
          <p>
            초깃값을 채운 store를 직접 만들어 넘기거나, React 밖에서 값을 읽고 쓸 수도 있습니다.
          </p>
          <CodeBlock title="store를 직접 만드는 경우" highlightLines={[7]}>{`
import { createStore, Provider } from "jotai";

const store = createStore();
store.set(seatAtom, 4); // React 밖에서 값을 쓴다

// App 컴포넌트 안
<Provider store={store}>
  <SeatButton />
</Provider>
`}</CodeBlock>
        </SubSection>

        <SubSection title="read 함수를 넘기면 파생 atom이 된다">
          <p>
            다른 atom에서 값을 계산하는 atom을 파생 atom이라고 합니다. 위의 <code>priceAtom</code>이 그 예입니다.{" "}
            <code>get</code>으로 읽은 atom이 의존성으로 기록되고, 그 값이 바뀌면 다시 계산합니다. 의존성 배열은 적지
            않습니다. 조건문에 따라 읽는 atom이 달라지면 의존성도 함께 달라집니다.
          </p>
        </SubSection>

        <SubSection title="write 함수로 쓰는 방법을 정한다">
          <p>
            <code>atom</code>의 두 번째 인자는 write 함수입니다. 아래 <code>priceInputAtom</code>에 합계 금액을 쓰면 좌석
            수가 바뀝니다. read 자리에 <code>null</code>을 넘기고 write만 둔 atom은 action atom이라고 부릅니다.
          </p>
          <CodeBlock title="write 함수와 action atom" highlightLines={[4, 9]}>{`
// seatAtom은 atom(1)
const priceInputAtom = atom(
  (get) => get(seatAtom) * 12000,
  (get, set, price: number) => set(seatAtom, price / 12000),
);

const addSeatAtom = atom(
  null, // 읽을 값이 없다
  (get, set, count: number) => set(seatAtom, get(seatAtom) + count),
);

function AddTwo() {
  const addSeat = useSetAtom(addSeatAtom); // 값을 구독하지 않는다
  return <button onClick={() => addSeat(2)}>2석 추가</button>;
}
`}</CodeBlock>
          <p>
            <code>useSetAtom</code>은 쓰기 함수만 돌려줍니다. 그래서 <code>AddTwo</code>는 좌석 수가 바뀌어도 이 훅
            때문에 다시 렌더되지 않습니다. <code>useAtom</code>으로 받고 값을 버리면 값을 구독합니다.
          </p>
        </SubSection>

        <SubSection title="onMount는 store에서 처음 구독할 때 실행된다">
          <p>
            <code>onMount</code>는 atom을 외부 데이터와 연결할 때 씁니다. store에서 그 atom을 구독하는 곳이 처음 생기면
            실행되고, 반환한 함수는 구독하는 곳이 모두 없어지면 실행됩니다. <code>useSetAtom</code>만 쓰는 것은 구독이
            아니어서 <code>onMount</code>가 실행되지 않습니다.
          </p>
          <CodeBlock title="브라우저의 연결 상태를 담는 atom" highlightLines={[5]}>{`
const onlineAtom = atom(true);

// setOnline은 onlineAtom에 값을 쓰는 함수다
onlineAtom.onMount = (setOnline) => {
  const update = () => setOnline(navigator.onLine);
  update();
  window.addEventListener("online", update);
  window.addEventListener("offline", update);
  return () => {
    window.removeEventListener("online", update);
    window.removeEventListener("offline", update);
  };
};
`}</CodeBlock>
        </SubSection>

        <SubSection title="read가 Promise를 돌려주면 Suspense로 기다린다">
          <p>
            read 함수를 <code>async</code>로 쓰면 비동기 atom이 됩니다. <code>useAtomValue</code>로 읽는 컴포넌트는 값이
            준비될 때까지 가장 가까운 <code>Suspense</code>의 fallback을 보여 줍니다. 이 atom을 읽는 다른 파생 atom은{" "}
            <code>await get(...)</code>으로 값을 꺼냅니다.
          </p>
          <CodeBlock title="비동기 atom" highlightLines={[7]}>{`
const showAtom = atom(async () => {
  const response = await fetch("/api/show"); // 예시 주소
  return (await response.json()) as { title: string };
});

// get(showAtom)은 값이 아니라 Promise다
const showTitleAtom = atom(async (get) => (await get(showAtom)).title);

function ShowTitle() {
  const title = useAtomValue(showTitleAtom);
  return <h2>{title}</h2>;
}

// App 컴포넌트 안
<Suspense fallback={<p>불러오는 중</p>}>
  <ShowTitle />
</Suspense>
`}</CodeBlock>
        </SubSection>
      </Section>

      <Section title="책의 API에서 달라진 점">
        <p>
          책의 코드는 v2가 나오기 전의 API를 씁니다. 아래 표는 설치된 3.1.1의 타입과 소스, 공식 v2·v3 마이그레이션
          문서로 확인한 차이입니다. <code>atom</code>, <code>useAtom</code>, <code>Provider</code>의 기본 사용법은
          같습니다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">항목</th>
                <th className="py-2 pr-4 font-medium">책</th>
                <th className="py-2 font-medium">3.1.1</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {CHANGES.map((row) => (
                <tr key={row.topic}>
                  <td className="py-3 pr-4 font-medium">{row.topic}</td>
                  <td className="py-3 pr-4">{row.book}</td>
                  <td className="py-3">{row.now}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="주의할 점">
        <Callout title="렌더 중에 atom을 만들면 매번 새 atom이 된다">
          <code>atom()</code>은 부를 때마다 다른 객체를 만듭니다. 컴포넌트 안에서 그냥 부르면 렌더마다 새 atom을 구독해
          무한 렌더에 빠질 수 있습니다. atom은 모듈 최상위에 선언합니다. 컴포넌트 안에서 만들어야 하면{" "}
          <code>useState</code>나 <code>useMemo</code>로 한 번만 만듭니다.
        </Callout>
        <Callout title="서버에서는 기본 store에 사용자 데이터를 쓰지 않는다">
          기본 store는 모듈 수준에 하나입니다. 서버에서 여기에 값을 쓰면 다른 요청의 렌더에도 그 값이 보일 수 있습니다.
          요청마다 값이 달라야 하면 <code>Provider</code>로 감쌉니다.
        </Callout>
        <Callout title="atom을 나누는 일은 직접 해야 한다">
          객체 하나를 atom 하나에 담으면 필드 하나만 바뀌어도 읽는 컴포넌트가 모두 렌더됩니다. 어디까지 나눌지는{" "}
          <Link href="/topics/jotai/derived-atom" className={link}>
            24.1
          </Link>
          에서 비교합니다.
        </Callout>
      </Section>

      <Section title="실습">
        <ol className="space-y-2">
          {PAGES.map((page) => (
            <li key={page.slug}>
              <Link href={`/topics/jotai/${page.slug}`} className={link}>
                {page.title}
              </Link>
            </li>
          ))}
        </ol>
        <p>
          Context로 store를 내려 주고 구독하는 구조를 직접 만드는 방법은{" "}
          <Link href="/topics/context-with-subscription" className={link}>
            Context와 구독 함께 쓰기
          </Link>
          에서 다뤘습니다.
        </p>
      </Section>

      <BookSource chapter={8} title="사용 사례 시나리오 2: Jotai" />

      <PostFooter>
        <span />
        <Link href="/topics/jotai/derived-atom" className={link}>
          다음: 파생 atom으로 필요한 값만 읽기 →
        </Link>
      </PostFooter>
    </article>
  );
}
