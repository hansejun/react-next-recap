import Link from "next/link";
import { Callout, CodeBlock, MetricTable, PostFooter, PostHeader, Section, SubSection, type Metric } from "@/components/post";
import { Term } from "@/components/term";
import { ENV, MEASURED, METRIC } from "../_components/metric-definitions";
import { PrimePager } from "./_components/prime-pager";

const { naive, memo } = MEASURED.memo;

const metrics: Metric[] = [
  { ...METRIC.divisions, before: naive.divisions, after: memo.divisions, change: "-88%" },
  { ...METRIC.computeTime, before: naive.computeTime, after: memo.computeTime, change: "-79%" },
  { ...METRIC.lastPageTime, before: naive.lastPageTime, after: memo.lastPageTime, change: "-88%" },
];

export default function GeneratorMemoizationPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="제너레이터 · 07.1"
        title="메모이제이션과 캐싱 전략"
        summary={`제너레이터는 멈춘 자리를 기억한다. 수열을 페이지 단위로 보여 줄 때 매번 처음부터 계산하는 대신 하나의 제너레이터를 이어서 진행하고 꺼낸 값을 쌓아 두면, 소수 1만 개를 20페이지에 걸쳐 보여 주는 계산량이 ${naive.divisions}에서 ${memo.divisions}로 줄어든다.`}
      />

      <Section label="문제" title="페이지를 넘길 때마다 1번째 소수부터 다시 센다">
        <p>
          소수를 500개씩 보여 주는 목록이다. 2페이지는 501~1,000번째 소수, 20페이지는 9,501~10,000번째 소수다. 흔한
          구현은 &quot;앞에서부터 N개를 구하는 함수&quot;를 만들고 필요한 부분을 잘라 쓴다. 이 함수는 이전 호출의
          결과를 모른다. 20페이지를 보려면 앞의 9,500개를 또 계산한다.
        </p>
        <CodeBlock title="generator/memoization/_components/prime-pager.tsx">{`
// 페이지를 넘길 때마다 1번째 소수부터 다시 계산한다
const page = (n: number) =>
  firstPrimes(n * PAGE_SIZE).slice((n - 1) * PAGE_SIZE); // [!code highlight]
`}</CodeBlock>
        <PrimePager variant="naive" />
        <p>
          함수 결과를 인자별로 저장하는 일반적인{" "}
          <Term description="같은 입력에 대한 함수 결과를 저장해 두었다가, 다시 같은 입력으로 호출되면 계산 없이 저장된 값을 돌려주는 기법.">
            메모이제이션
          </Term>
          (<code>Map&lt;n, 결과&gt;</code>)으로는 부족하다. <code>firstPrimes(1000)</code>과{" "}
          <code>firstPrimes(1500)</code>은 다른 키라서, 앞의 1,000개가 같다는 사실을 활용하지 못한다.
        </p>
      </Section>

      <Section label="해결" title="멈춘 자리에서 이어 가는 제너레이터 + 꺼낸 값의 캐시">
        <SubSection title="1. 수열을 제너레이터로 만든다">
          <p>
            끝없는 반복문 안에서 소수를 찾을 때마다 yield한다. 다음 값을 요청받으면 멈췄던 <code>n</code>부터 이어서 센다. 지금까지 어디까지 셌는지는 제너레이터의 지역 변수가
            기억한다.
          </p>
        </SubSection>
        <CodeBlock title="generator/memoization/_components/primes.ts">{`
export function* primeSequence() {
  for (let n = 2; ; n++) {
    // 다음 소수 하나를 찾으면 멈춘다. n은 다음 호출까지 보존된다.
    if (isPrime(n)) yield n; // [!code highlight]
  }
}
`}</CodeBlock>
        <SubSection title="2. 꺼낸 값을 배열에 쌓는다">
          <p>
            이미 꺼낸 범위는 배열에서 바로 돌려주고, 모자란 만큼만 제너레이터를
            더 진행한다. 키별로 저장하는 대신 &quot;앞에서부터 어디까지 구했나&quot;를 저장하는{" "}
            <Term description="수열의 앞부분(0번부터 k번까지)을 통째로 저장하는 캐시. 뒤 값을 계산하는 데 앞 값이 필요한 수열에 잘 맞는다.">
              접두사 캐시
            </Term>
            다.
          </p>
        </SubSection>
        <CodeBlock title="generator/memoization/_components/primes.ts">{`
export function memoSequence<T>(iterator: Iterator<T>) {
  const cache: T[] = [];
  return {
    slice(start: number, end: number) {
      // 캐시에 없는 부분만 이어서 계산한다
      while (cache.length < end) {
        const result = iterator.next(); // [!code highlight]
        if (result.done) break;
        cache.push(result.value);
      }
      return cache.slice(start, end);
    },
  };
}

const primes = memoSequence(primeSequence());
const page = (n: number) => primes.slice((n - 1) * PAGE_SIZE, n * PAGE_SIZE);
`}</CodeBlock>
        <PrimePager variant="memo" />
        <Callout title="캐싱 전략 고르기">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>접두사 캐시(이 글):</strong> 앞 값을 알아야 뒤 값을 구할 수 있는 수열(소수, 피보나치, 누적합, 커서
              기반 페이지). 앞에서부터 차례로 읽는 화면에 맞는다.
            </li>
            <li>
              <strong>키 기반 캐시(Map):</strong> 입력끼리 독립적인 계산(가격 포맷, 검색어별 결과). 크기 제한(LRU)을 함께
              둔다.
            </li>
            <li>
              <strong>캐시 무효화:</strong> 수열의 정의가 바뀌면(필터 조건 변경) 캐시와 제너레이터를 함께 새로 만든다.
              데모의 &quot;처음부터&quot;가 그 동작이다.
            </li>
          </ul>
        </Callout>
      </Section>

      <Section label="성과" title="계산량 88% 감소">
        <MetricTable metrics={metrics} beforeLabel="매번 처음부터" afterLabel="제너레이터 + 캐시" />
        <p className="text-xs text-neutral-500">
          측정 환경: {ENV} · 페이지를 열고 &quot;20페이지까지 넘기기&quot; 1회(소수 500개씩 20페이지 = 10,000개)
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            매번 처음부터 계산하면 비용이 페이지 번호에 비례해 커진다. 20페이지 하나에 {naive.lastPageTime}가 들고, 페이지가
            뒤로 갈수록 더 느려진다.
          </li>
          <li>
            제너레이터는 각 소수를 정확히 한 번씩만 계산한다. 마지막 페이지도 새 500개만 계산하므로 {memo.lastPageTime}다.
          </li>
        </ul>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>메모리를 계속 쓴다.</strong> 꺼낸 값은 지우지 않는다. 사용자가 끝없이 넘길 수 있다면 오래된 앞부분을
              버리는 정책이 필요한데, 그러면 뒤로 돌아갈 때 다시 계산해야 한다.
            </li>
            <li>
              <strong>건너뛰기는 빨라지지 않는다.</strong> 처음부터 100페이지로 바로 가면 앞의 99페이지 분량을 어차피 계산해야
              한다. 접두사 캐시는 차례로 읽는 경우에만 이득이다.
            </li>
            <li>
              <strong>제너레이터는 공유 상태다.</strong> 이 캐시를 여러 화면이 함께 쓰면, 한 화면이 많이 꺼낸 결과를 다른 화면이
              그대로 쓴다. 대개 원하는 동작이지만, 입력이 다른 수열을 같은 캐시에 넣지 않도록 주의한다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/generator" className="underline underline-offset-4">
          ← 제너레이터 개요
        </Link>
        <Link href="/topics/generator/infinite-stream" className="underline underline-offset-4">
          다음: 무한 데이터 스트림 →
        </Link>
      </PostFooter>
    </article>
  );
}
