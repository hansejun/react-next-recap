import Link from "next/link";
import { Callout, CodeBlock, PostHeader, Section } from "@/components/post";
import { Term } from "@/components/term";
import { RenderTimeline } from "./_components/render-timeline";

export default function ConcurrentOverviewPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="React · 동시성 기능"
        title="동시성 기능 (Concurrent Features)"
        summary="React 18부터 렌더링은 '한 번 시작하면 끝까지'가 아니라 '중단하고, 미루고, 버릴 수 있는' 작업이 되었다. 무거운 렌더링이 있어도 사용자 입력에 먼저 반응할 수 있게 해주는 기능이다."
      />

      <Section title="왜 필요한가">
        <p>
          브라우저의 메인 스레드는 하나다. JavaScript 실행, React 렌더링, 사용자 입력 처리, 화면 그리기가 모두
          이 한 줄에서 차례로 일어난다. 기존 React는 상태가 바뀌면 렌더링을 <strong>동기적으로, 끝까지</strong>{" "}
          수행했다. 렌더링이 250ms 걸린다면 그동안 키 입력은 처리되지 못하고 줄을 서서 기다린다.
        </p>
        <p>
          검색창이 대표적이다. 입력창의 글자는 즉시 보여야 하지만, 검색 결과 목록은 조금 늦게 바뀌어도 괜찮다.
          그런데 둘이 같은 상태에서 함께 렌더링되면 무거운 목록 때문에 가벼운 입력창까지 같이 느려진다.
        </p>
      </Section>

      <Section title="한눈에 보기: 메인 스레드 타임라인">
        <p>키 a, b, c를 빠르게 연달아 입력했을 때 메인 스레드에서 일어나는 일을 비교하면 다음과 같다.</p>
        <RenderTimeline />
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>동기 렌더링</strong>: 목록 렌더링 하나가 <Term description="메인 스레드를 50ms 넘게 연속으로 점유한 작업. 이 동안 브라우저는 입력·스크롤·애니메이션을 처리하지 못한다.">Long Task</Term>가 되어
            다음 입력을 막는다. 화면에는 사용자가 이미 지나간 중간 상태(a, ab)까지 모두 그려진다.
          </li>
          <li>
            <strong>동시 렌더링</strong>: 목록 렌더링을 약 5ms 조각으로 나누어 조각 사이마다 브라우저에 제어권을
            넘긴다(<Term align="end" description="렌더링 작업을 짧은 시간 단위로 쪼개고, 조각 사이마다 브라우저에 제어권을 돌려주는 기법. React 스케줄러는 약 5ms마다 양보한다.">Time Slicing</Term>). 새 입력이 오면 진행 중이던 렌더링을 버리고 최신 값으로 다시 시작한다.
          </li>
        </ul>
      </Section>

      <Section title="핵심 개념: 업데이트에 우선순위 매기기">
        <p>동시성 기능의 본질은 상태 업데이트를 두 종류로 나누는 것이다.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-md border border-sky-300 p-4 dark:border-sky-800">
            <p className="font-semibold text-sky-700 dark:text-sky-400">긴급 업데이트 (Urgent)</p>
            <p className="mt-1 text-sm">
              타이핑, 클릭, 누르기처럼 즉시 반응하지 않으면 &quot;고장났다&quot;고 느끼는 업데이트. 동기적으로 처리된다.
            </p>
          </div>
          <div className="rounded-md border border-amber-300 p-4 dark:border-amber-800">
            <p className="font-semibold text-amber-700 dark:text-amber-400">전환 업데이트 (Transition)</p>
            <p className="mt-1 text-sm">
              검색 결과, 화면 전환처럼 조금 늦어도 되는 업데이트. 중단·폐기 가능하며 긴급 업데이트에 자리를 양보한다.
            </p>
          </div>
        </div>
        <p>React가 업데이트를 어느 쪽으로 처리할지는 개발자가 아래 API로 알려준다.</p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700">
              <tr>
                <th className="py-2 pr-4 font-medium">API</th>
                <th className="py-2 pr-4 font-medium">무엇을 낮추나</th>
                <th className="py-2 font-medium">언제 쓰나</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              <tr>
                <td className="py-3 pr-4 font-mono">useDeferredValue</td>
                <td className="py-3 pr-4">값</td>
                <td className="py-3">상태 업데이트 코드에 손댈 수 없고, 받은 값으로 무거운 UI를 그릴 때</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-mono">useTransition</td>
                <td className="py-3 pr-4">상태 업데이트</td>
                <td className="py-3">setState를 직접 호출하는 쪽에서 우선순위를 정하고, isPending도 필요할 때</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-mono">startTransition</td>
                <td className="py-3 pr-4">상태 업데이트</td>
                <td className="py-3">컴포넌트 밖(라이브러리, 라우터 등)에서 전환 업데이트를 표시할 때</td>
              </tr>
            </tbody>
          </table>
        </div>
        <CodeBlock title="두 API 비교">{`
// useDeferredValue: 값을 지연시킨다
const deferredQuery = useDeferredValue(query); // [!code highlight]
<HeavyList query={deferredQuery} />

// useTransition: 상태 업데이트를 전환으로 표시한다
const [isPending, startTransition] = useTransition();
setInput(value); // 긴급 (즉시 반영)
// 전환 (우선순위 낮음)
startTransition(() => setQuery(value)); // [!code highlight]
`}</CodeBlock>
      </Section>

      <Section title="주의할 점">
        <Callout title="동시성은 연산을 빠르게 만들지 않는다">
          목록 렌더링에 드는 총 시간은 그대로다. 오히려 폐기되는 렌더링만큼 일을 더 할 수도 있다. 동시성 기능이
          개선하는 것은 <strong>속도가 아니라 반응성</strong>이다. 렌더링 자체가 느리다면 memo, 가상 스크롤,
          연산 최적화가 먼저다.
        </Callout>
        <Callout title="디바운스와의 차이">
          디바운스는 &quot;300ms 동안 입력이 없으면 실행&quot;처럼 고정된 지연을 둔다. useDeferredValue는 고정
          지연이 없다. 빠른 기기에서는 거의 즉시, 느린 기기에서는 여유가 생길 때 렌더링하며, 진행 중인
          렌더링도 중단할 수 있다.
        </Callout>
        <Callout title="memo가 함께 있어야 효과가 있다">
          useDeferredValue를 쓰면 긴급 렌더링에서 이전 값이 그대로 전달된다. 무거운 컴포넌트가 memo로 감싸져
          있지 않으면 이전 값으로도 다시 렌더링되어 이점이 사라진다.
        </Callout>
      </Section>

      <Section title="실습: 검색 기능으로 비교하기">
        <p>렌더링에 약 250ms가 걸리는 검색 결과 목록(HeavyList)으로 두 방식을 직접 비교한다.</p>
        <ol className="space-y-2">
          <li>
            <Link href="/topics/concurrent/blocking" className="underline underline-offset-4">
              01.1 동시성 기능 미사용: 입력이 버벅이는 검색
            </Link>
          </li>
          <li>
            <Link href="/topics/concurrent/deferred" className="underline underline-offset-4">
              01.2 useDeferredValue로 검색 결과의 우선순위 낮추기
            </Link>
          </li>
        </ol>
      </Section>
    </article>
  );
}
