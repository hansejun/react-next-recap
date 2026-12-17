import Link from "next/link";
import { Callout, CodeBlock, MetricTable, PostFooter, PostHeader, Section, SubSection, type Metric } from "@/components/post";
import { Term } from "@/components/term";
import { ENV_SLOW_CPU, MEASURED, METRIC, TIMESLICING_CHANGE } from "../_components/metric-definitions";
import { IndexBuilder } from "./_components/index-builder";

const { sync, sliced } = MEASURED.timeslicing;

const metrics: Metric[] = [
  { ...METRIC.inputDelay, before: sync.inputDelay, after: sliced.inputDelay, change: TIMESLICING_CHANGE.inputDelay },
  { ...METRIC.longTask, before: sync.longTask, after: sliced.longTask, change: TIMESLICING_CHANGE.longTask },
  { ...METRIC.indexTime, before: sync.indexTime, after: sliced.indexTime, change: TIMESLICING_CHANGE.indexTime },
];

export default function TimeslicingPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="제너레이터 · 07.7"
        title="시간 분할 (Time Slicing)"
        summary={`긴 작업을 한 번에 실행하면 그동안 입력이 처리되지 않는다. 작업을 제너레이터로 만들어 한 단위마다 yield하게 하면, 실행하는 쪽이 5ms씩 나눠 진행하고 사이사이 브라우저에 양보할 수 있다. 상품 5만 개의 검색 색인을 만드는 동안 입력 반응 지연이 ${sync.inputDelay}에서 ${sliced.inputDelay}로 줄어든다.`}
      />

      <Section label="문제" title="색인을 만드는 동안 입력창이 얼어붙는다">
        <p>
          상품 5만 개의 이름을 두 글자·세 글자 조각으로 잘라 검색 색인을 만든다. 메인 스레드에서 한 번에 끝까지 실행하면 그동안
          브라우저는 키 입력을 처리하지도, 화면을 다시 그리지도 못한다. 버튼을 누르고 바로 입력창에 글자를 쳐 보자. 글자는 색인이
          다 만들어진 뒤에 한꺼번에 나타난다.
        </p>
        <CodeBlock title="generator/timeslicing/_components/search-index.ts">{`
export function runToEnd<T>(task: Generator<void, T>): T {
  // 끝날 때까지 쉬지 않고 진행한다 → 하나의 긴 작업(Long Task)
  for (;;) {
    const result = task.next(); // [!code highlight]
    if (result.done) return result.value;
  }
}
`}</CodeBlock>
        <IndexBuilder variant="sync" />
        <p>
          사용자 입력에 대한 반응 속도는{" "}
          <Term description="Interaction to Next Paint. 사용자의 클릭·키 입력부터 그 결과가 화면에 그려질 때까지 걸린 시간. Core Web Vitals 지표이며 200ms 이하면 '좋음'이다.">
            INP
          </Term>
          로 잰다. 메인 스레드를 50ms 넘게 붙잡는 작업(
          <Term description="메인 스레드를 50ms 넘게 붙잡은 작업. 이 시간 동안 입력 처리와 화면 그리기가 미뤄진다.">
            Long Task
          </Term>
          )이 있으면 그 시간만큼 반응이 늦어진다.
        </p>
      </Section>

      <Section label="해결" title="작업은 yield로 쪼개고, 실행하는 쪽이 시간을 나눈다">
        <SubSection title="1. 작업 단위마다 yield한다">
          <p>
            상품 하나를 색인에 넣을 때마다 멈춘다. 작업 코드는 &quot;어디서 멈춰도 되는지&quot;만 표시하고, 언제 이어서 할지는 모른다. 지역 변수(<code>index</code>, 반복
            위치)는 멈춘 동안 보존된다.
          </p>
        </SubSection>
        <CodeBlock title="generator/timeslicing/_components/search-index.ts">{`
export function* buildIndex(products: Product[]): Generator<void, SearchIndex> {
  const index: SearchIndex = new Map();
  for (const product of products) {
    addToIndex(index, product);
    // 여기서 멈춰도 된다는 표시
    yield; // [!code highlight]
  }
  return index;
}
`}</CodeBlock>
        <SubSection title="2. 실행하는 쪽이 시간 예산만큼만 진행한다">
          <p>
            5ms 동안 <code>next()</code>를 부르고, 예산을 다 쓰면 브라우저에 제어권을 돌려준다. 그 사이에 쌓인 키 입력이 처리되고 화면이 그려진다. 양보에는{" "}
            <code>scheduler.yield()</code>(Chrome 129+)를 쓰고, 없으면 <code>setTimeout(0)</code>으로 대신한다.
          </p>
        </SubSection>
        <CodeBlock title="generator/timeslicing/_components/search-index.ts">{`
export async function runSliced<T>(task: Generator<void, T>, budgetMs = 5): Promise<T> {
  for (;;) {
    const deadline = performance.now() + budgetMs;
    // 시간 예산 안에서만 진행한다
    while (performance.now() < deadline) {
      const result = task.next();
      if (result.done) return result.value;
    }
    // 브라우저에 양보: 그사이 입력 처리와 화면 그리기가 일어난다
    await yieldToMain(); // [!code highlight]
  }
}
`}</CodeBlock>
        <IndexBuilder variant="sliced" />
        <p>
          같은 <code>buildIndex</code>를 두 방식으로 실행했다는 점이 핵심이다. 제너레이터는 작업을 &quot;무엇을 하는가&quot;와
          &quot;언제 하는가&quot;로 나눈다. 실행기만 바꾸면 우선순위, 취소(<code>task.return()</code>), 진행률 표시를 작업 코드
          수정 없이 붙일 수 있다.
        </p>
        <Callout title="React의 시간 분할과의 관계">
          React의 동시성 렌더링도 같은 원리다. 렌더 작업을 컴포넌트 단위로 쪼개 약 5ms마다 브라우저에 양보한다(
          <Link href="/topics/concurrent" className="underline underline-offset-4">
            동시성 기능 주제
          </Link>
          ). React는 제너레이터 대신 Fiber라는 자료 구조로 &quot;멈춘 위치&quot;를 기억한다. 렌더링이 아닌 일반 계산은 React가
          나눠 주지 않으므로 이 글처럼 직접 나눈다.
        </Callout>
      </Section>

      <Section label="성과" title="입력은 바로 반응하고, 색인은 조금 늦게 끝난다">
        <MetricTable metrics={metrics} beforeLabel="한 번에 끝까지" afterLabel="5ms씩 나눠서" />
        <p className="text-xs text-neutral-500">
          측정 환경: {ENV_SLOW_CPU} · 상품 50,000개 · 입력창에 초점을 둔 뒤 색인 만들기를 시작하고, 곧바로 &quot;kenya berry&quot;를
          글자 간 40ms 간격으로 입력
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>전체 시간은 늘어난다({sync.indexTime} → {sliced.indexTime}).</strong> 양보할 때마다 다른 작업(입력 처리, 화면
              그리기)이 끼어들고, 다시 돌아오는 비용이 든다. 사용자가 기다리는 결과가 이 작업 하나뿐이라면 차라리 로딩 표시와 함께
              한 번에 끝내는 편이 나을 수도 있다.
            </li>
            <li>
              <strong>yield 사이의 한 단위는 쪼개지지 않는다.</strong> 상품 하나를 처리하는 데 50ms가 걸린다면 시간 예산이 무의미하다.
              작업 단위가 작아야 한다.
            </li>
            <li>
              <strong>계산량은 그대로 메인 스레드에 있다.</strong> 배터리와 CPU를 똑같이 쓴다. 계산이 크다면 웹 워커(07.4)로 옮기는
              것이 근본적인 해결이다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/generator/backpressure" className="underline underline-offset-4">
          ← 이전: 백프레셔 관리
        </Link>
        <Link href="/topics/generator" className="underline underline-offset-4">
          제너레이터 개요 →
        </Link>
      </PostFooter>
    </article>
  );
}
