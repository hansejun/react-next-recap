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
        summary="React 18부터 렌더링을 중단하고, 미루고, 버릴 수 있습니다. 이전에는 한 번 시작한 렌더링을 끝까지 실행해야 했습니다. 동시성 기능을 쓰면 무거운 렌더링이 진행 중이어도 사용자 입력에 먼저 반응합니다."
      />

      <Section title="왜 필요한가">
        <p>
          브라우저의 메인 스레드는 하나입니다. JavaScript 실행, React 렌더링, 사용자 입력 처리, 화면 그리기가 모두
          이 스레드에서 차례로 일어납니다. 기존 React는 상태가 바뀌면 렌더링을 <strong>동기적으로, 끝까지</strong>{" "}
          실행했습니다. 렌더링이 250ms 걸리면 그동안 키 입력은 처리되지 못하고 대기합니다.
        </p>
        <p>
          검색창이 대표적인 예입니다. 입력창의 글자는 즉시 보여야 하지만, 검색 결과 목록은 늦게 바뀌어도 괜찮습니다.
          그런데 둘이 같은 상태로 함께 렌더링되면, 무거운 목록 때문에 가벼운 입력창까지 느려집니다.
        </p>
      </Section>

      <Section title="한눈에 보기: 메인 스레드 타임라인">
        <p>아래 도식은 키 a, b, c를 빠르게 연달아 입력했을 때 메인 스레드에서 일어나는 일을 두 방식으로 비교합니다.</p>
        <RenderTimeline />
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>동기 렌더링</strong>: 목록 렌더링 하나가 <Term description="메인 스레드를 50ms 넘게 연속으로 사용한 작업. 이 동안 브라우저는 입력·스크롤·애니메이션을 처리하지 못합니다.">Long Task</Term>가 되어
            다음 입력을 막습니다. 화면에는 사용자가 이미 지나간 중간 상태(a, ab)까지 모두 그려집니다.
          </li>
          <li>
            <strong>동시 렌더링</strong>: 목록 렌더링을 약 5ms 조각으로 나누고, 조각 사이마다 브라우저에 제어권을
            넘깁니다(<Term align="end" description="렌더링 작업을 짧은 시간 단위로 쪼개고, 조각 사이마다 브라우저에 제어권을 돌려주는 기법. React 스케줄러는 약 5ms마다 제어권을 넘깁니다.">Time Slicing</Term>). 새 입력이 오면 진행 중이던 렌더링을 버리고 최신 값으로 다시 시작합니다.
          </li>
        </ul>
      </Section>

      <Section title="핵심 개념: 업데이트의 우선순위를 나눈다">
        <p>동시성 기능은 상태 업데이트를 두 종류로 나눕니다.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-md border border-sky-300 p-4 dark:border-sky-800">
            <p className="font-semibold text-sky-700 dark:text-sky-400">긴급 업데이트 (Urgent)</p>
            <p className="mt-1 text-sm">
              타이핑, 클릭처럼 즉시 반응하지 않으면 사용자가 앱이 멈췄다고 느끼는 업데이트입니다. 동기적으로 실행됩니다.
            </p>
          </div>
          <div className="rounded-md border border-amber-300 p-4 dark:border-amber-800">
            <p className="font-semibold text-amber-700 dark:text-amber-400">전환 업데이트 (Transition)</p>
            <p className="mt-1 text-sm">
              검색 결과, 화면 전환처럼 늦게 반영되어도 되는 업데이트입니다. 중단하거나 버릴 수 있고, 긴급 업데이트가 오면 긴급 업데이트를 먼저 렌더링합니다.
            </p>
          </div>
        </div>
        <p>어떤 업데이트를 전환 업데이트로 처리할지는 개발자가 아래 API로 React에 알려 줍니다.</p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700">
              <tr>
                <th className="py-2 pr-4 font-medium">API</th>
                <th className="py-2 pr-4 font-medium">우선순위를 낮추는 대상</th>
                <th className="py-2 font-medium">쓰는 때</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              <tr>
                <td className="py-3 pr-4 font-mono">useDeferredValue</td>
                <td className="py-3 pr-4">값</td>
                <td className="py-3">상태 업데이트 코드를 고칠 수 없고, 받은 값으로 무거운 UI를 그릴 때</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-mono">useTransition</td>
                <td className="py-3 pr-4">상태 업데이트</td>
                <td className="py-3">setState를 직접 호출하는 쪽에서 우선순위를 정하고, isPending도 필요할 때</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-mono">startTransition</td>
                <td className="py-3 pr-4">상태 업데이트</td>
                <td className="py-3">컴포넌트 밖(라이브러리, 라우터 등)에서 전환 업데이트로 표시할 때</td>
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
        <Callout title="동시성 기능은 렌더링을 빠르게 만들지 않는다">
          목록 렌더링에 드는 총 시간은 그대로입니다. 버려지는 렌더링이 있으면 오히려 일을 더 합니다. 동시성 기능이
          개선하는 것은 렌더링 속도가 아니라 <strong>입력에 반응하는 시간</strong>입니다. 렌더링 자체가 느리다면 memo, 가상 스크롤,
          연산 최적화부터 적용하세요.
        </Callout>
        <Callout title="디바운스와의 차이">
          디바운스는 300ms 동안 입력이 없으면 실행하는 식으로 고정된 지연을 둡니다. useDeferredValue에는 고정
          지연이 없습니다. 빠른 기기에서는 거의 즉시 렌더링하고, 느린 기기에서는 메인 스레드에 여유가 생길 때 렌더링합니다. 진행 중인
          렌더링도 중단할 수 있습니다.
        </Callout>
        <Callout title="memo와 함께 써야 효과가 있다">
          useDeferredValue를 쓰면 긴급 렌더링에서 이전 값이 그대로 전달됩니다. 무거운 컴포넌트를 memo로 감싸지
          않으면 이전 값으로도 다시 렌더링되어 이점이 사라집니다.
        </Callout>
      </Section>

      <Section title="실습: 검색 기능으로 비교하기">
        <p>렌더링에 약 250ms가 걸리는 검색 결과 목록(HeavyList)으로 두 방식을 직접 비교합니다.</p>
        <ol className="space-y-2">
          <li>
            <Link href="/topics/concurrent/blocking" className="underline underline-offset-4">
              01.1 동시성 기능 미사용: 입력이 느린 검색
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
