import Link from "next/link";
import {
  Callout,
  CodeBlock,
  MeasureNote,
  MetricTable,
  PostFooter,
  PostHeader,
  Section,
  type Metric,
} from "@/components/post";
import { MEASURED, METRIC } from "../_components/metric-definitions";
import { DeferredSearch } from "./_components/deferred-search";

const CHANGE = {
  maxLatency: "-88%",
  longTasks: "-16개",
  typingDuration: "-81%",
} as const;

const metrics: Metric[] = (Object.keys(CHANGE) as (keyof typeof CHANGE)[]).map((key) => ({
  ...METRIC[key],
  before: MEASURED.blocking[key],
  after: MEASURED.deferred[key],
  change: CHANGE[key],
}));

export default function ConcurrentDeferredPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="동시성 기능 · 01.2"
        title="useDeferredValue로 검색 결과의 우선순위 낮추기"
        summary="검색 결과 목록에 전달하는 값만 지연시키면, 목록 렌더링이 진행 중이어도 입력창이 즉시 반응합니다. 최대 입력 지연이 88% 줄고 Long Task가 0개가 됩니다."
      />

      <Section label="문제" title="무거운 목록 때문에 입력창까지 느려진다">
        <p>
          <Link href="/topics/concurrent/blocking" className="underline underline-offset-4">
            이전 글
          </Link>
          에서 키 입력마다 약 250ms의 동기 렌더링이 일어나, 최대 입력 지연이 272ms이고 Long Task가 16개 생기는 것을
          확인했습니다. 원인은 입력창과 목록이 같은 우선순위로 함께 렌더링되는 것이었습니다.
        </p>
      </Section>

      <Section label="해결" title="목록에 넘기는 값만 지연시킨다">
        <p>
          <code>useDeferredValue(query)</code>로 지연된 값을 만들어 HeavyList에만 전달합니다. 입력창은 여전히
          원래 <code>query</code>를 씁니다. 아래 코드가 이 구조입니다.
        </p>
        <CodeBlock title="deferred/_components/deferred-search.tsx" highlightLines={[7]}>{`
const [query, setQuery] = useState("");
const deferredQuery = useDeferredValue(query); // [!code highlight]
const isStale = query !== deferredQuery;

<input value={query} onChange={(e) => setQuery(e.target.value)} />
<div style={{ opacity: isStale ? 0.5 : 1 }}>
  <HeavyList query={deferredQuery} />
</div>
`}</CodeBlock>
        <CodeBlock title="_components/heavy-list.tsx">{`
// memo 필수: 긴급 렌더링에서 이전 deferredQuery가 오면 렌더링을 건너뛴다
export const HeavyList = memo(function HeavyList({ query }) { // [!code highlight]
  // ...
});
`}</CodeBlock>
        <p>키를 누르면 React는 렌더링을 두 번에 나눠 실행합니다.</p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            <strong>긴급 렌더링</strong>: <code>query</code>만 새 값이고 <code>deferredQuery</code>는 이전 값입니다.
            HeavyList는 props가 같으므로 memo가 렌더링을 건너뛰고, 입력창만 즉시 갱신됩니다.
          </li>
          <li>
            <strong>백그라운드 렌더링</strong>: <code>deferredQuery</code>의 새 값으로 HeavyList를 렌더링합니다.
            5ms마다 브라우저에 제어권을 넘기고, 도중에 새 입력이 오면 이 렌더링을 버리고 최신 값으로 다시 시작합니다.
          </li>
        </ol>
        <p>
          직접 타이핑해 보세요. 글자는 바로 찍히고, 목록은 흐려진 채 이전 결과를 보여 주다가 입력을 멈추면 최신
          결과로 바뀝니다.
        </p>
        <DeferredSearch />
        <Callout title="isStale로 목록이 갱신 중임을 표시한다">
          <code>query !== deferredQuery</code>이면 아직 목록이 최신이 아니라는 뜻입니다. 목록을 흐리게 표시해
          사용자에게 갱신 중임을 알립니다. 별도의 로딩 state가 필요 없습니다.
        </Callout>
      </Section>

      <Section label="성과" title="입력 지연이 272ms에서 32ms로 줄고 Long Task가 사라졌다">
        <p>검색창에 16자를 50ms 간격으로 입력하며 입력 지연과 Long Task를 쟀습니다.</p>
        <MetricTable metrics={metrics} beforeLabel="미사용" afterLabel="useDeferredValue" />
        <MeasureNote />
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>INP 기준 &apos;좋음&apos; 달성</strong>: 최대 입력 지연이 272ms(&apos;개선 필요&apos;)에서 32ms로
            줄어 200ms 기준을 통과했습니다.
          </li>
          <li>
            <strong>Long Task 0개</strong>: 목록 렌더링이 5ms 조각으로 나뉘어, 50ms 넘게 메인 스레드를
            사용하는 작업이 사라졌습니다.
          </li>
          <li>
            <strong>타이핑 처리 시간 4.9초 → 0.95초</strong>: 이상적인 값(약 0.8초)에 가까워졌습니다. 키 입력이 더
            이상 렌더링이 끝나기를 기다리지 않습니다.
          </li>
        </ul>
        <Callout title="개선되지 않은 것">
          HeavyList를 한 번 렌더링하는 데 드는 약 250ms는 그대로입니다. 동시성 기능은 렌더링을 빠르게 하지 않고, 입력이
          렌더링에 막히지 않게 할 뿐입니다. 목록 자체를 빠르게 하려면 가상 스크롤 같은 별도 최적화가 필요합니다.
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/concurrent/blocking" className="underline underline-offset-4">
          ← 이전: 동시성 기능 미사용
        </Link>
        <Link href="/topics/concurrent" className="underline underline-offset-4">
          동시성 기능 개요 →
        </Link>
      </PostFooter>
    </article>
  );
}
