import Link from "next/link";
import {
  Callout,
  CodeBlock,
  MeasureNote,
  OutcomeTable,
  PostFooter,
  PostHeader,
  Section,
} from "@/components/post";
import { HookStateDiagram } from "./_components/hook-state-diagram";
import { SearchLab } from "./_components/search-lab";
import { StateIsolationDemo } from "./_components/state-isolation-demo";

const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const TRADEOFFS = [
  { item: "장점", body: "상태가 있는 로직을 한 곳에서 고치면 그 훅을 쓰는 모든 컴포넌트에 반영됩니다. 컴포넌트는 화면만 담당하고, 훅은 컴포넌트 없이 따로 테스트할 수 있습니다." },
  { item: "단점", body: "훅 안의 state가 바뀌면 그 훅을 호출한 컴포넌트가 다시 렌더되지만, 컴포넌트 코드만 봐서는 알기 어렵습니다. 의존성 배열을 직접 관리해야 하고, 쓰는 곳이 두 곳이 되기 전에 훅으로 추출하면 중간 계층만 늘어납니다." },
  { item: "대안", body: "서버 상태는 TanStack Query의 useQuery, 폼 제출과 낙관적 갱신은 React 19의 useActionState·useOptimistic, 데이터 읽기는 use로 대신할 수 있습니다. 로직을 한 컴포넌트에서만 쓰면 컴포넌트 안에 그대로 둡니다." },
];

export default function CustomHooksPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="디자인 패턴 · 08.4"
        title="Custom Hooks: 상태가 있는 로직을 재사용하기"
        summary="커스텀 훅은 state 자체가 아니라 state를 다루는 로직을 재사용하는 방법입니다. 복사해서 붙인 검색 로직을 useSearch 하나로 모으면 디바운스와 요청 취소를 한 번만 구현하면 되고, 입력과 다른 검색어의 결과가 화면에 나타나는 문제도 사라집니다."
      />

      <Section title="한눈에 보기: 구조">
        <p>
          같은 훅을 여러 컴포넌트가 호출하면 <strong>호출마다 독립된 state</strong>가 생깁니다. 값까지 함께 쓰려면 훅 바깥에 저장소가 있어야 합니다.
        </p>
        <HookStateDiagram />
        <StateIsolationDemo />
      </Section>

      <Section title="언제 쓰는가">
        <ul className="list-disc space-y-1 pl-5">
          <li>여러 컴포넌트가 같은 상태 로직(구독, 디바운스, 비동기 요청, 폼 입력)을 쓸 때</li>
          <li>이벤트 리스너 등록과 해제처럼 짝이 맞아야 하는 부수 효과를 한 곳에 묶고 싶을 때</li>
          <li>컴포넌트가 길어져 화면 코드와 로직이 섞였을 때</li>
        </ul>
        <Callout title="지금도 쓰는 패턴인가">
          지금도 React에서 로직을 재사용하는 기본 단위입니다. 예전에 render props와 HOC로 하던 일의 대부분을 훅이
          대신합니다. 다만 React 내장 훅이 직접 만들던 커스텀 훅을 대체하기도 합니다. <code>use</code>로 Promise를 읽고,{" "}
          <code>useActionState</code>로 폼 제출 상태를 다루고, <code>useOptimistic</code>으로 낙관적 갱신을 하면
          같은 일을 하는 훅을 직접 만들 필요가 없습니다. React Compiler를 써도 훅 규칙(최상위에서만, 컴포넌트와 훅 안에서만 호출)은
          그대로입니다. 컴파일러는 메모이제이션만 자동으로 해 줄 뿐 규칙을 없애지 않습니다.
        </Callout>
      </Section>

      <Section label="문제" title="로직을 복사해 붙였더니 이전 검색어의 결과가 나중에 덮어쓴다">
        <p>
          상품 검색 자동완성이 헤더와 사이드바에 있습니다. 두 컴포넌트에 같은 로직이 복사돼 있고, 입력할 때마다 요청을
          보냅니다. 이 데모의 가짜 API는 검색어가 짧을수록 응답이 느립니다. 그래서 <code>c</code>의 응답이{" "}
          <code>coffee</code>의 응답보다 나중에 도착해 화면을 덮어씁니다.
        </p>
        <CodeBlock title="custom-hooks/_components/bad-search.tsx">{`
export function HeaderSearchBad() {
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState<Shown | null>(null);

  const onChange = (next: string) => {
    setQuery(next);
    if (next === "") return setShown(null);
    // 입력마다 요청하고, 응답이 오는 순서대로 덮어쓴다
    searchProducts(next).then((items) => setShown({ query: next, items })); // [!code highlight]
  };
  // ...
}

// SidebarSearchBad도 위 로직이 그대로 복사돼 있다
`}</CodeBlock>
        <p>이 코드에는 문제가 세 가지 있습니다.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>입력마다 요청이 나갑니다. 검색어가 14글자면 요청이 14번 나갑니다.</li>
          <li>
            <strong>Race condition</strong>: 요청한 순서와 응답이 도착한 순서가 다르면 먼저 보낸 요청의 응답이 나중에 보낸 요청의 응답을 덮어씁니다.
          </li>
          <li>
            요청 중에 컴포넌트가 사라져도 응답이 도착하면 setState를 호출합니다. React 18부터 경고는 나오지 않지만, 이미 사라진
            화면을 위한 불필요한 작업이고 요청을 취소할 방법이 없다는 점은 같습니다.
          </li>
        </ul>
        <p>
          아래 데모의 헤더 검색창에 <code>coffee grinder</code>를 빠르게 입력하세요. 입력을 끝내고 잠시 뒤 결과 문구의 검색어가
          입력창과 다르고, 데모 아래 결과 영역에 빨간 표시가 뜹니다.
        </p>
        <SearchLab variant="bad" />
      </Section>

      <Section label="해결" title="useSearch 하나로 디바운스와 요청 취소를 모은다">
        <p>
          원인은 로직이 컴포넌트마다 복사돼 있고, &quot;가장 최근 입력의 결과만 반영한다&quot;는 보장이 없다는 점입니다. <code>useSearch</code> 훅은 두 가지 일을 합니다. 입력이 300ms 멈췄을 때만 요청하고(디바운스),
          검색어가 바뀌면 진행 중인 요청을 <code>AbortController</code>로 취소합니다. 요청 id를 비교해 오래된 응답을 무시하는
          방식도 같은 효과를 냅니다.
        </p>
        <CodeBlock title="custom-hooks/_components/use-search.ts" highlightLines={[11]}>{`
export function useSearch(query: string, search = searchProducts) {
  // 입력이 300ms 멈췄을 때만 값이 따라 바뀐다
  const debounced = useDebouncedValue(query, 300);
  const [result, setResult] = useState<{ query: string; items: string[] } | null>(null);

  useEffect(() => {
    if (debounced === "") return;
    const controller = new AbortController();
    search(debounced, controller.signal).then((items) => setResult({ query: debounced, items }));
    // 검색어가 바뀌면 진행 중인 요청을 취소한다
    return () => controller.abort();
  }, [debounced, search]);
  // ...
  return { items, resultQuery, isPending };
}
`}</CodeBlock>
        <p>두 컴포넌트는 <code>useSearch</code>를 한 줄 호출해서 같은 로직을 씁니다.</p>
        <CodeBlock title="custom-hooks/_components/good-search.tsx" highlightLines={[3]}>{`
export function HeaderSearchGood() {
  const [query, setQuery] = useState("");
  const { items, resultQuery } = useSearch(query);
  // ...
}

export function SidebarSearchGood() {
  const [query, setQuery] = useState("");
  const { items, resultQuery } = useSearch(query);
  // ...
}
`}</CodeBlock>
        <SearchLab variant="good" />

        <p>
          <strong>훅이 state를 공유한다는 오해.</strong> 위의 두 컴포넌트는 같은 훅을 쓰지만 검색어와 결과는 각자
          따로입니다. 호출할 때마다 훅 안의 <code>useState</code>가 새로 만들어지기 때문입니다. 값 자체를 공유해야 하는
          경우(온라인 상태, 로그인 사용자, 테마)에는 외부 저장소를 구독하는 훅을 만듭니다. 위 &quot;구조&quot; 데모의{" "}
          <code>useOnlineStatus</code>가 그 예입니다.
        </p>
        <CodeBlock title="custom-hooks/_components/state-isolation-demo.tsx" highlightLines={[3]}>{`
function useOnlineStatus() {
  // 저장소(브라우저)를 구독하므로 호출한 모든 컴포넌트가 같은 값을 본다
  return useSyncExternalStore(
    subscribe, // online/offline 이벤트 구독
    () => navigator.onLine, // 클라이언트 스냅샷
    () => true, // 서버 스냅샷
  );
}
`}</CodeBlock>
        <p>다음은 피해야 할 훅 두 가지입니다.</p>
        <CodeBlock title="나쁜 훅의 예">{`
// 의미 없는 래퍼: useState를 이름만 바꿨다
const useCounterState = () => useState(0); // [!code --]

// god hook: 무엇이든 반환해서 쓰는 쪽이 필요한 것만 고를 수 없고,
// 하나가 바뀌면 호출한 컴포넌트 전체가 리렌더된다
function usePage() {
  // 조회, 필터, 선택, 모달, 폼...
  return { data, filter, selected, modalOpen, form /* ... */ }; // [!code --]
}
`}</CodeBlock>
        <p>
          훅은 재사용하는 상태 로직에 이름을 붙이는 도구입니다. 모든 state를 훅으로 감쌀 필요는 없습니다.
        </p>
      </Section>

      <Section label="성과" title="입력과 다른 결과가 사라지고 요청이 한 번으로 줄었다">
        <p>헤더 검색창에 <code>coffee grinder</code>를 글자 사이 50ms 간격으로 입력하고 2초 기다리는 동안 요청 수와 화면에 나타난 결과를 셌습니다.</p>
        <OutcomeTable
          columns={["로직 복붙", "useSearch"]}
          rows={[
            {
              action: (
                <>
                  헤더 검색창에 <code>coffee grinder</code>를 빠르게 입력한다
                </>
              ),
              results: [
                "글자마다 요청이 나가 14번 요청합니다",
                "입력이 멈춘 뒤 한 번만 요청합니다",
              ],
            },
            {
              action: "입력하는 동안 화면을 본다",
              results: [
                "입력창과 다른 검색어의 결과가 13번 나타났다 사라집니다",
                "입력과 다른 검색어의 결과가 나타나지 않습니다",
              ],
            },
            {
              action: "입력을 끝내고 2초 기다린다",
              results: [
                "늦게 도착한 이전 검색어의 응답이 덮어써서 최종 검색어와 다른 결과가 남습니다",
                "최종 검색어의 결과가 남습니다",
              ],
            },
          ]}
        />
        <MeasureNote />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>결과가 나타나는 시점은 늦어집니다.</strong> 디바운스 300ms를 기다린 뒤 요청하므로, 입력을 멈춘 뒤 300ms가 지나야 결과가 나타납니다.
            </li>
            <li>
              <strong>캐시와 재시도는 없습니다.</strong> 같은 검색어를 다시 입력하면 다시 요청합니다. 로딩·에러 상태,
              캐시, 중복 요청 병합까지 필요하면 직접 만들지 말고 TanStack Query의 <code>useQuery</code>를 쓰세요.
            </li>
            <li>
              <strong>요청을 취소해도 서버는 계속 처리합니다.</strong> AbortController는 브라우저가 응답을 버리게 할 뿐 서버의 처리까지
              막지는 않습니다.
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
              {TRADEOFFS.map((row) => (
                <tr key={row.item}>
                  <td className="py-3 pr-4 font-medium">{row.item}</td>
                  <td className="py-3">{row.body}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Callout title="이럴 땐 쓰지 않는다">
          한 컴포넌트에서만 쓰는 로직은 미리 훅으로 빼지 않습니다. 같은 코드가 두 번째로 필요해졌을 때 추출해도
          늦지 않습니다. 또 <code>useState</code>의 이름만 바꾼 래퍼나 모든 값을 반환하는 훅은 만들지 않습니다. 서버
          데이터를 가져오는 훅을 직접 만들기 전에 <code>useQuery</code>를 먼저 검토합니다.
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/patterns/fsd" className="underline underline-offset-4">
          ← 이전: Feature-Sliced Design
        </Link>
        <Link href="/topics/patterns/compound-components" className="underline underline-offset-4">
          다음: Compound Components →
        </Link>
      </PostFooter>
    </article>
  );
}
