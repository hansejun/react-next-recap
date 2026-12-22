import Link from "next/link";
import { Callout, CodeBlock, MetricTable, MeasureNote, PostFooter, PostHeader, Section, type Metric } from "@/components/post";
import { Term } from "@/components/term";
import { MEASURED, METRIC } from "../_components/metric-definitions";
import { LogPipeline } from "./_components/log-pipeline";
import { PipelineDiagram } from "./_components/pipeline-diagram";

const { array, generator } = MEASURED.pipeline;

const metrics: Metric[] = [
  { ...METRIC.parseCalls, before: array.parseCalls, after: generator.parseCalls, change: "-99.5%" },
  { ...METRIC.pipelineTime, before: array.pipelineTime, after: generator.pipelineTime, change: "-99%" },
];

export default function PipelinePage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="제너레이터 · 07.3"
        title="함수 합성과 파이프라인"
        summary={`배열 메서드 체이닝은 단계마다 전체를 처리한 새 배열을 만듭니다. 제너레이터로 만든 단계를 이어 붙이면 값이 한 개씩 끝까지 흘러가고, 필요한 개수가 모이면 멈춥니다. 로그 10만 줄에서 첫 에러 10개를 찾을 때 parse 호출이 100,000회에서 488회로 줄어듭니다.`}
      />

      <Section label="문제" title="10개가 필요한데 10만 줄을 모두 파싱한다">
        <p>
          서버 로그 10만 줄에서 ERROR 로그의 첫 10개를 정리해 보여 줍니다. 배열 메서드로 쓰면 읽기 쉽습니다. 하지만 각 메서드는
          앞 단계를 끝까지 처리한 새 배열을 만듭니다. <code>slice(0, 10)</code>은 맨 마지막에야 실행되므로, 그 전까지 10만 줄을
          모두 파싱하고 에러 2,000개를 모두 정리합니다.
        </p>
        <CodeBlock title="generator/pipeline/_components/logs.ts">{`
export function firstErrorsArray(logs: string[]) {
  return logs
    .map(parse)        // 100,000개짜리 배열
    .filter(isError)   // 2,000개짜리 배열
    .map(normalize)    // 2,000개짜리 배열
    // 여기서야 10개만 필요하다는 것을 안다
    .slice(0, 10); // [!code highlight]
}
`}</CodeBlock>
        <LogPipeline variant="array" />
      </Section>

      <Section label="해결" title="단계를 제너레이터로 만들어 이어 붙인다">
        <p>
          <code>map</code>, <code>filter</code>, <code>take</code>를 이터러블을 받아 이터러블을 돌려주는 제너레이터로 만듭니다.
          각 단계는 앞 단계에서 값을 <strong>하나</strong> 꺼내 처리하고 다음 단계로 넘깁니다. 마지막 <code>take(10)</code>이
          10개를 받으면 더 꺼내지 않으므로 앞 단계들도 거기서 멈춥니다.
        </p>
        <PipelineDiagram />
        <CodeBlock title="generator/_components/lazy.ts">{`
export function* map<T, U>(source: Iterable<T>, fn: (value: T) => U) {
  for (const value of source) yield fn(value);
}

// 데이터를 나중에 받는 단계로 바꾼다: Step = (source) => source'
export const mapStep = (fn) => (source) => map(source, fn);

// 단계들을 왼쪽부터 이어 붙인다. 연결만 하고 아무것도 실행하지 않는다.
export function pipe(source, ...steps) {
  return steps.reduce((acc, step) => step(acc), source); // [!code highlight]
}
`}</CodeBlock>
        <CodeBlock title="generator/pipeline/_components/logs.ts">{`
export function firstErrorsPipeline(logs: string[]) {
  const messages = pipe(
    logs,
    mapStep(parse),
    filterStep(isError),
    mapStep(normalize),
    takeStep(10),
  );
  // 이 시점까지 아무것도 실행되지 않았다. 꺼내기 시작할 때 실행된다.
  return [...messages]; // [!code highlight]
}
`}</CodeBlock>
        <LogPipeline variant="generator" />
        <p>
          단계는 데이터와 분리된 작은 함수라서 조합해 재사용할 수 있습니다(
          <Term description="작은 함수를 이어 붙여 새 함수를 만드는 것. f(g(x))를 pipe(g, f)처럼 왼쪽에서 오른쪽으로 읽히게 쓰는 방식이 흔합니다.">
            함수 합성
          </Term>
          ). 예를 들어 <code>[mapStep(parse), filterStep(isError)]</code>를 &quot;에러 로그만&quot;이라는 이름의 단계 묶음으로
          만들어 다른 화면에서도 쓸 수 있습니다.
        </p>
        <Callout title="표준 API와 라이브러리">
          Iterator Helpers로는 <code>logs.values().map(parse).filter(isError).map(normalize).take(10).toArray()</code>가 같은
          일을 합니다. RxJS, IxJS, Effect 같은 라이브러리도 같은 지연 파이프라인 모델 위에 연산자를 제공합니다.
        </Callout>
      </Section>

      <Section label="성과" title="첫 에러 10개를 찾는 데 16ms가 0.1ms로 줄었다">
        <p>로그 10만 줄(50줄에 한 줄꼴로 ERROR)에서 첫 ERROR 10개를 찾았습니다. <code>parse</code>가 몇 번 불렸는지는 한 번 실행해서 셌고, 처리 시간은 20번 되풀이한 값의 중앙값을 적었습니다. 첫 에러 10개가 488번째 줄 안에 있으므로 그 뒤 99,512줄은 읽지도 않았습니다.</p>
        <MetricTable metrics={metrics} beforeLabel="배열 체이닝" afterLabel="제너레이터 파이프라인" />
        <MeasureNote />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>전부 필요하면 느립니다.</strong> 결과가 &quot;모든 에러&quot;라면 어차피 10만 줄을 다 읽습니다. 그때는 단계마다
              next() 호출 비용이 더해져 배열 메서드보다 느려집니다. 이득은 일찍 멈출 수 있을 때 생깁니다.
            </li>
            <li>
              <strong>정렬처럼 전체를 봐야 하는 단계는 지연시킬 수 없습니다.</strong> <code>sort</code>, <code>groupBy</code>,
              뒤에서부터 N개는 모든 값을 받아야 첫 결과를 낼 수 있습니다.
            </li>
            <li>
              <strong>디버깅이 어렵습니다.</strong> 실행 순서가 단계별이 아니라 값별로 뒤섞여, 중간 결과를 배열처럼 콘솔에서 바로
              볼 수 없습니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/generator/infinite-stream" className="underline underline-offset-4">
          ← 이전: 무한 데이터 스트림
        </Link>
        <Link href="/topics/generator/web-worker" className="underline underline-offset-4">
          다음: 웹 워커 연동 →
        </Link>
      </PostFooter>
    </article>
  );
}
