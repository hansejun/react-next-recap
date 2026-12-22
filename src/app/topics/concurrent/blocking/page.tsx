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
import { BlockingSearch } from "./_components/blocking-search";

const keys = ["maxLatency", "longTasks", "typingDuration"] as const;

// 기준 페이지이므로 '측정값'과 '목표(좋음 기준)'를 비교한다
const GOAL: Record<(typeof keys)[number], string> = {
  maxLatency: "≤ 200ms",
  longTasks: "0개",
  typingDuration: "≈ 800ms",
};

const metrics: Metric[] = keys.map((key) => ({
  ...METRIC[key],
  before: MEASURED.blocking[key],
  after: GOAL[key],
  change: key === "maxLatency" ? "목표 초과" : undefined,
}));

export default function ConcurrentBlockingPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="동시성 기능 · 01.1"
        title="동시성 기능 미사용: 입력이 느린 검색"
        summary="검색어 상태 하나로 입력창과 무거운 결과 목록을 함께 렌더링하면, 키 입력마다 250ms짜리 렌더링이 메인 스레드를 막습니다. 이 글은 개선 전의 기준 지표를 측정합니다."
      />

      <Section label="문제" title="타이핑한 글자가 늦게, 한꺼번에 나타난다">
        <p>
          아래 검색창에 빠르게 타이핑해 보세요. 글자가 바로 찍히지 않고, 멈췄다가 몇 글자씩 한꺼번에 나타납니다.
          실시간 지표에서 입력 지연이 200ms를 넘는 것도 확인할 수 있습니다.
        </p>
        <BlockingSearch />
      </Section>

      <Section label="해결" title="원인 분석: 상태 하나로 동기 렌더링 한 번">
        <p>
          현재 구현에서는 입력창과 HeavyList가 <code>query</code> 상태 하나를 함께 씁니다. 키를 누르면
          setQuery가 호출되고, React는 입력창과 HeavyList를 <strong>하나의 렌더링</strong>으로 묶어 끝까지
          실행합니다. 아래는 입력창과 목록이 같은 <code>query</code>를 쓰는 코드와, 목록 항목의 렌더링 비용을 만드는 코드입니다.
        </p>
        <CodeBlock title="blocking/_components/blocking-search.tsx">{`
const [query, setQuery] = useState("");

// 입력창과 무거운 목록이 같은 query를 바라본다
<input value={query} onChange={(e) => setQuery(e.target.value)} /> // [!code highlight]
<HeavyList query={query} /> // [!code highlight]
`}</CodeBlock>
        <CodeBlock title="_components/heavy-list.tsx">{`
// 항목 250개 × 항목당 1ms = 렌더링 1회에 약 250ms
function SlowItem({ query, index }) {
  blockMainThread(1); // [!code highlight]
  return <li>검색어 "{query}"에 대한 결과</li>;
}
`}</CodeBlock>
        <ul className="list-disc space-y-1 pl-5">
          <li>React의 일반 업데이트는 동기적으로 실행되며 중간에 멈출 수 없습니다.</li>
          <li>렌더링이 끝나야 화면이 갱신되므로 입력창의 새 글자도 250ms 뒤에야 보입니다.</li>
          <li>그동안 들어온 다음 키 입력은 대기하고, 이미 지나간 중간 검색어까지 모두 렌더링됩니다.</li>
        </ul>
        <Callout title="해결 방향">
          입력창 갱신(긴급)과 목록 갱신(덜 급함)의 우선순위를 나눠야 합니다. 목록 렌더링이 진행 중이어도 새
          입력이 오면 입력부터 처리하고, 이미 지난 검색어의 목록 렌더링은 버리면 됩니다.{" "}
          <Link href="/topics/concurrent/deferred" className="underline underline-offset-4">
            다음 글
          </Link>
          에서 useDeferredValue로 이를 적용합니다.
        </Callout>
      </Section>

      <Section label="성과" title="16번의 키 입력이 모두 250ms짜리 Long Task가 되었다">
        <p>검색창에 16자를 50ms 간격으로 입력하며 입력 지연과 Long Task를 쟀습니다. 이 값이 다음 글의 개선 결과와 비교하는 기준입니다.</p>
        <MetricTable metrics={metrics} beforeLabel="측정값" afterLabel="목표" />
        <MeasureNote />
        <ul className="list-disc space-y-1 pl-5">
          <li>
            키 입력 16회가 모두 Long Task가 되었습니다. 입력 1회마다 목록 렌더링이 1회 일어나고, 그때마다 메인 스레드가 약 250ms 막힙니다.
          </li>
          <li>
            800ms면 끝나야 할 타이핑이 약 4.9초 걸렸습니다. 메인 스레드가 막혀 키 입력 자체가 밀렸기 때문입니다.
          </li>
        </ul>
      </Section>

      <PostFooter>
        <Link href="/topics/concurrent" className="underline underline-offset-4">
          ← 동시성 기능 개요
        </Link>
        <Link href="/topics/concurrent/deferred" className="underline underline-offset-4">
          다음: useDeferredValue 적용 →
        </Link>
      </PostFooter>
    </article>
  );
}
