import Link from "next/link";
import {
  Callout,
  CodeBlock,
  MetricTable,
  PostFooter,
  PostHeader,
  Section,
  type Metric,
} from "@/components/post";
import { MEASURED, MEASUREMENT_ENV, METRIC } from "../_components/metric-definitions";
import { DeferredSearch } from "./_components/deferred-search";

const CHANGE = {
  maxLatency: "-88%",
  avgLatency: "-91%",
  longTasks: "-16개",
  totalBlockingTime: "-100%",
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
        summary="검색 결과 목록에 전달하는 값만 지연시켜, 목록 렌더링이 진행 중이어도 입력창은 즉시 반응하게 만든다. 입력 지연 88% 감소, Long Task 0개를 달성했다."
      />

      <Section label="문제" title="무거운 목록이 가벼운 입력창까지 막는다">
        <p>
          <Link href="/topics/concurrent/blocking" className="underline underline-offset-4">
            이전 글
          </Link>
          에서 키 입력마다 약 250ms의 동기 렌더링이 발생해 최대 입력 지연이 272ms, Total Blocking Time이 3초를
          넘는 것을 확인했다. 입력창과 목록이 같은 우선순위로 함께 렌더링되는 것이 원인이었다.
        </p>
      </Section>

      <Section label="해결" title="목록에 넘기는 값만 지연시킨다">
        <p>
          <code>useDeferredValue(query)</code>로 지연된 값을 만들어 HeavyList에만 전달한다. 입력창은 여전히
          원래 <code>query</code>를 쓴다.
        </p>
        <CodeBlock title="deferred/_components/deferred-search.tsx">{`
const [query, setQuery] = useState("");
const deferredQuery = useDeferredValue(query); // [!code highlight]
const isStale = query !== deferredQuery;

<input value={query} onChange={(e) => setQuery(e.target.value)} />
<div style={{ opacity: isStale ? 0.5 : 1 }}>
  <HeavyList query={deferredQuery} /> {/* [!code highlight] */}
</div>
`}</CodeBlock>
        <CodeBlock title="_components/heavy-list.tsx">{`
// memo 필수: 긴급 렌더링에서 이전 deferredQuery가 오면 렌더링을 건너뛴다
export const HeavyList = memo(function HeavyList({ query }) { // [!code highlight]
  // ...
});
`}</CodeBlock>
        <p>키를 누르면 React는 렌더링을 두 번에 나눠 수행한다.</p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            <strong>긴급 렌더링</strong>: <code>query</code>만 새 값, <code>deferredQuery</code>는 이전 값.
            HeavyList는 props가 같으므로 memo 덕분에 건너뛰고, 입력창만 즉시 갱신된다.
          </li>
          <li>
            <strong>백그라운드 렌더링</strong>: <code>deferredQuery</code>를 새 값으로 HeavyList를 렌더링한다.
            5ms마다 브라우저에 양보하며, 도중에 새 입력이 오면 이 렌더링을 버리고 최신 값으로 다시 시작한다.
          </li>
        </ol>
        <p>
          직접 타이핑해 보자. 글자는 바로 찍히고, 목록은 흐려진 채 이전 결과를 보여주다가 입력을 멈추면 최신
          결과로 바뀐다.
        </p>
        <DeferredSearch />
        <Callout title="isStale로 진행 상태 알리기">
          <code>query !== deferredQuery</code>이면 아직 목록이 최신이 아니라는 뜻이다. 목록을 흐리게 표시해
          사용자에게 갱신 중임을 알린다. 별도의 로딩 상태 관리가 필요 없다.
        </Callout>
      </Section>

      <Section label="성과" title="입력 지연 88% 감소, 메인 스레드 차단 제거">
        <MetricTable metrics={metrics} beforeLabel="미사용" afterLabel="useDeferredValue" />
        <p className="text-xs text-neutral-500">측정 환경: {MEASUREMENT_ENV}</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>INP 기준 &apos;좋음&apos; 달성</strong>: 최대 입력 지연이 272ms(&apos;개선 필요&apos;)에서 32ms로
            줄어 200ms 기준을 여유 있게 통과했다.
          </li>
          <li>
            <strong>Long Task 0개, TBT 0ms</strong>: 목록 렌더링이 5ms 조각으로 나뉘어 50ms 넘게 메인 스레드를
            점유하는 작업이 사라졌다.
          </li>
          <li>
            <strong>타이핑 처리 시간 4.9초 → 0.95초</strong>: 이상적인 값(약 0.8초)에 근접했다. 키 입력이 더
            이상 렌더링 뒤에 줄 서지 않는다.
          </li>
        </ul>
        <Callout title="개선되지 않은 것">
          HeavyList 한 번을 그리는 데 드는 약 250ms는 그대로다. 동시성 기능은 렌더링을 빠르게 하지 않고, 입력이
          렌더링에 막히지 않게 할 뿐이다. 목록 자체를 빠르게 하려면 가상 스크롤 같은 별도 최적화가 필요하다.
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
