import Link from "next/link";
import { Callout, CodeBlock, MetricTable, MeasureNote, PostFooter, PostHeader, Section, SubSection, type Metric } from "@/components/post";
import { Term } from "@/components/term";
import { MEASURED, METRIC } from "../_components/metric-definitions";
import { PrimePager } from "./_components/prime-pager";

const { naive, memo } = MEASURED.memo;

const metrics: Metric[] = [
  { ...METRIC.lastPageTime, before: naive.lastPageTime, after: memo.lastPageTime, change: "-88%" },
];

export default function GeneratorMemoizationPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="제너레이터 · 07.1"
        title="메모이제이션과 캐싱 전략"
        summary={`제너레이터는 멈춘 자리를 기억합니다. 수열을 페이지 단위로 보여 줄 때 매번 처음부터 계산하지 않습니다. 하나의 제너레이터에서 값을 이어서 꺼내고, 꺼낸 값은 쌓아 둡니다. 그러면 소수 1만 개를 20페이지에 나눠 보여 줄 때 20페이지의 계산 시간이 4.3ms에서 0.5ms로 줄어듭니다.`}
      />

      <Section label="문제" title="페이지를 넘길 때마다 1번째 소수부터 다시 센다">
        <p>
          소수를 500개씩 보여 주는 목록입니다. 2페이지는 501~1,000번째 소수, 20페이지는 9,501~10,000번째 소수입니다. 흔한
          구현은 앞에서부터 N개를 구하는 함수를 만들고 필요한 부분을 잘라 씁니다. 이 함수는 이전 호출의
          결과를 모릅니다. 그래서 20페이지를 보려면 앞의 9,500개를 또 계산합니다.
        </p>
        <CodeBlock title="generator/memoization/_components/prime-pager.tsx">{`
// 페이지를 넘길 때마다 1번째 소수부터 다시 계산한다
const page = (n: number) =>
  firstPrimes(n * PAGE_SIZE).slice((n - 1) * PAGE_SIZE); // [!code highlight]
`}</CodeBlock>
        <PrimePager variant="naive" />
        <p>
          함수 결과를 인자별로 저장하는 일반적인{" "}
          <Term description="같은 입력으로 호출된 함수의 결과를 저장해 두었다가, 다시 같은 입력으로 호출되면 계산 없이 저장된 값을 돌려주는 기법입니다.">
            메모이제이션
          </Term>
          (<code>Map&lt;n, 결과&gt;</code>)으로는 부족합니다. <code>firstPrimes(1000)</code>과{" "}
          <code>firstPrimes(1500)</code>은 키가 달라서, 앞의 1,000개가 같다는 사실을 활용하지 못합니다.
        </p>
      </Section>

      <Section label="해결" title="제너레이터로 이어서 계산하고, 꺼낸 값을 캐시에 쌓는다">
        <SubSection title="1. 수열을 제너레이터로 만든다">
          <p>
            끝없는 반복문 안에서 소수를 찾을 때마다 yield합니다. 다음 값을 요청받으면 멈췄던 <code>n</code>부터 이어서 셉니다. 지금까지 어디까지 셌는지는 제너레이터의 지역 변수가
            기억합니다.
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
            이미 꺼낸 범위는 배열에서 바로 돌려주고, 모자란 만큼만 제너레이터에서
            값을 더 꺼냅니다. 키별로 저장하는 대신 앞에서부터 어디까지 구했는지를 저장하는{" "}
            <Term description="수열의 앞부분(0번부터 k번까지)을 통째로 저장하는 캐시. 뒤 값을 계산하는 데 앞 값이 필요한 수열에 잘 맞습니다.">
              접두사 캐시
            </Term>
            입니다.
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
              기반 페이지)에 씁니다. 앞에서부터 차례로 읽는 화면에 맞습니다.
            </li>
            <li>
              <strong>키 기반 캐시(Map):</strong> 입력끼리 독립적인 계산(가격 포맷, 검색어별 결과)에 씁니다. 크기 제한(LRU)을 함께
              둡니다.
            </li>
            <li>
              <strong>캐시 무효화:</strong> 수열의 정의가 바뀌면(필터 조건 변경) 캐시와 제너레이터를 함께 새로 만듭니다.
              데모의 &quot;처음부터&quot;가 그 동작입니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <Section label="성과" title="마지막 페이지의 계산이 4.3ms에서 0.5ms로 줄었다">
        <p>페이지를 열고 &quot;20페이지까지 넘기기&quot;를 눌러 소수 500개씩 20페이지(10,000개)를 차례로 넘겼습니다. 마지막 페이지 하나를 보여 주는 데 걸린 계산 시간을 쟀습니다.</p>
        <MetricTable metrics={metrics} beforeLabel="매번 처음부터" afterLabel="제너레이터 + 캐시" />
        <MeasureNote />
        <ul className="list-disc space-y-1 pl-5">
          <li>매번 처음부터 계산하면 비용이 페이지 번호에 비례해 커집니다. 20페이지 하나에 4.3ms가 들고, 페이지가 뒤로 갈수록 더 느려집니다.</li>
          <li>제너레이터는 각 소수를 정확히 한 번씩만 계산합니다. 마지막 페이지도 새 500개만 계산하므로 0.5ms입니다.</li>
        </ul>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>메모리를 계속 씁니다.</strong> 꺼낸 값은 지우지 않습니다. 사용자가 끝없이 넘길 수 있다면 오래된 앞부분을
              버리는 정책이 필요합니다. 그러면 뒤로 돌아갈 때 다시 계산해야 합니다.
            </li>
            <li>
              <strong>건너뛰기는 빨라지지 않습니다.</strong> 처음부터 100페이지로 바로 가면 앞의 99페이지 분량을 어차피 계산해야
              합니다. 접두사 캐시는 차례로 읽는 경우에만 이득입니다.
            </li>
            <li>
              <strong>제너레이터는 공유 상태입니다.</strong> 이 캐시를 여러 화면이 함께 쓰면, 한 화면이 많이 꺼낸 결과를 다른 화면이
              그대로 씁니다. 대개 원하는 동작이지만, 입력이 다른 수열을 같은 캐시에 넣지 않도록 주의합니다.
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
