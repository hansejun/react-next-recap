import Link from "next/link";
import { Callout, CodeBlock, MeasureNote, OutcomeTable, PostFooter, PostHeader, Section } from "@/components/post";
import { ClassSchedule } from "./_components/class-schedule";

export default function InfiniteStreamPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="제너레이터 · 07.2"
        title="무한 데이터 스트림 처리"
        summary={`끝을 모르는 데이터는 배열로 만들 수 없습니다. 넉넉하게 상한을 정해 미리 만들면 짧은 요청에도 전부 만들고, 긴 요청에는 결과가 잘립니다. 끝없는 제너레이터에서 필요한 만큼만 꺼내면 150회를 요청해도 결과가 잘리지 않습니다.`}
      />

      <Section label="문제" title="1년치를 미리 만들었는데 150회는 못 찾는다">
        <p>
          매주 화·목에 수업하고 공휴일은 쉬는 강좌의 다음 수업 날짜를 찾습니다. 며칠치 날짜를 봐야 N번의 수업이 나오는지는
          미리 알 수 없습니다. 그래서 흔히 &quot;1년이면 충분하겠지&quot; 하고 상한을 정해 365일을 배열로 만든 뒤 거릅니다.
        </p>
        <CodeBlock title="generator/infinite-stream/_components/schedule.ts">{`
const DAYS_AHEAD = 365;

export function nextClassesArray(count: number) {
  const days: Date[] = [];
  // 몇 일치가 필요한지 모르므로 상한을 정해 두고 미리 다 만든다
  for (let i = 0; i < DAYS_AHEAD; i++) days.push(addDays(START, i)); // [!code highlight]
  return days.filter(isClassDay).slice(0, count);
}
`}</CodeBlock>
        <ClassSchedule variant="array" />
        <p>
          10회만 필요해도 365일을 모두 만들고, 150회가 필요하면 1년 안에 수업이 98번뿐이라 결과가 잘립니다. 상한을 늘리면
          짧은 요청의 낭비가 커지고, 줄이면 긴 요청이 실패합니다. 데이터를 만드는 쪽이 쓰는 쪽의 사정을 추측하기
          때문입니다.
        </p>
      </Section>

      <Section label="해결" title="끝없이 만들고, 멈추는 시점은 쓰는 쪽이 정한다">
        <p>
          날짜 스트림을 끝이 없는 제너레이터로 만듭니다. 무한 반복문이지만 yield에서 멈추므로 요청받은 만큼만 실행됩니다. 거르기와
          개수 제한도 제너레이터로 만들어 이어 붙입니다.
        </p>
        <CodeBlock title="generator/infinite-stream/_components/schedule.ts">{`
// START부터 하루씩 끝없이. 꺼낼 때마다 하루만 만든다.
export function* days() {
  for (let date = START; ; date = addDays(date, 1)) yield date; // [!code highlight]
}

export function nextClassesStream(count: number) {
  // 무한 스트림 → 거르기 → count개에서 멈춤
  return [...take(filter(days(), isClassDay), count)];
}
`}</CodeBlock>
        <CodeBlock title="generator/_components/lazy.ts">{`
export function* filter<T>(source: Iterable<T>, predicate: (value: T) => boolean) {
  for (const value of source) if (predicate(value)) yield value;
}

export function* take<T>(source: Iterable<T>, count: number) {
  let taken = 0;
  for (const value of source) {
    yield value;
    // count개를 내보내면 더 꺼내지 않는다 → 위쪽 무한 루프도 거기서 멈춘다
    if (++taken >= count) return; // [!code highlight]
  }
}
`}</CodeBlock>
        <ClassSchedule variant="stream" />
        <p>
          <code>take</code>가 return하면 <code>for...of</code>는 앞 단계 제너레이터의 <code>return()</code>을 호출합니다.
          그래서 <code>days()</code>의 무한 루프는 실행 중인 채로 남지 않고 정상적으로 닫힙니다.
        </p>
        <Callout title="표준 API로 쓰면">
          Iterator Helpers(ES2025)를 쓰면 직접 만든 연산자 없이 같은 일을 합니다.
          <CodeBlock title="Iterator Helpers (예시)">{`
const classes = days().filter(isClassDay).take(count).toArray();
`}</CodeBlock>
        </Callout>
        <Callout title="비동기 무한 스트림">
          서버 API의 페이지를 끝까지 넘기는 일도 같은 모양입니다. <code>async function*</code>로 다음 페이지를 요청하며
          항목을 하나씩 yield하면, 쓰는 쪽은 <code>for await</code>로 받다가 원하는 만큼 모이면 <code>break</code>합니다. 그
          순간부터 더 이상 요청하지 않습니다(07.6 백프레셔).
        </Callout>
      </Section>

      <Section label="성과" title="150회를 요청해도 결과가 잘리지 않는다">
        <p>
          시작일을 2026-12-16으로 두고 화·목 수업(2027년 공휴일 제외)의 다음 수업을 150회 요청해, 두 방식이 몇 번째 수업까지
          찾는지 보았습니다.
        </p>
        <OutcomeTable
          actionLabel="해 본 일"
          columns={["1년치 배열", "무한 스트림"]}
          rows={[
            {
              action: "다음 수업 150회를 요청한다",
              results: [
                "1년치 날짜(365개)에서 98회까지만 찾고 나머지는 잘립니다",
                "150회를 모두 찾습니다. 상한을 정할 필요가 없습니다",
              ],
            },
          ]}
        />
        <MeasureNote />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>끝나지 않을 수 있습니다.</strong> 조건을 만족하는 값이 영영 없으면(예: 모든 요일을 휴일로 지정)
              <code>take</code>는 끝없이 기다립니다. 사용자 입력으로 조건이 정해진다면 최대 탐색 범위를 함께 둡니다.
            </li>
            <li>
              <strong>시간 차이는 체감되지 않습니다.</strong> 날짜 365개는 1ms도 걸리지 않습니다. 이 예제의 이득은 속도보다
              상한을 추측하지 않아도 되는 정확성입니다. 항목 하나가 비싸거나(요청, 무거운 계산) 수가 매우 클 때
              속도 차이가 됩니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/generator/memoization" className="underline underline-offset-4">
          ← 이전: 메모이제이션과 캐싱 전략
        </Link>
        <Link href="/topics/generator/pipeline" className="underline underline-offset-4">
          다음: 함수 합성과 파이프라인 →
        </Link>
      </PostFooter>
    </article>
  );
}
