import Link from "next/link";
import { Callout, CodeBlock, MetricTable, MeasureNote, PostFooter, PostHeader, Section, SubSection, type Metric } from "@/components/post";
import { Term } from "@/components/term";
import { MEASURED, METRIC } from "../_components/metric-definitions";
import { StackDiagram } from "./_components/stack-diagram";
import { ThreadCounter } from "./_components/thread-counter";

const { recursive, trampoline } = MEASURED.trampoline;

const metrics: Metric[] = [
  { ...METRIC.maxDepth, before: recursive.maxDepth, after: trampoline.maxDepth, change: "336배 이상" },
  { ...METRIC.depthTime, before: recursive.depthTime, after: trampoline.depthTime, change: "+135%" },
];

export default function TrampolinePage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="제너레이터 · 07.5"
        title="트램펄린: 콜 스택 없이 재귀하기"
        summary={`재귀 함수는 깊이만큼 콜 스택을 쌓고, 한도를 넘으면 RangeError로 멈춘다. 재귀 호출 대신 "이걸 계산해 줘"를 yield하고 반복문이 대신 실행하게 하면(트램펄린), 답글 트리를 셀 수 있는 깊이가 약 5,937단계에서 200만 단계 이상으로 늘어난다.`}
      />

      <Section label="문제" title="답글이 6천 단계 이어지면 앱이 멈춘다">
        <p>
          답글에 답글이 달리는 댓글 트리의 전체 개수를 센다. 트리는 재귀로 세는 것이 가장 자연스럽다. 하지만 함수를 호출할
          때마다{" "}
          <Term description="실행 중인 함수의 지역 변수와 돌아갈 위치를 쌓아 두는 메모리 영역. 크기가 정해져 있어서, 함수가 끝나지 않은 채 너무 깊이 호출되면 넘친다(스택 오버플로).">
            콜 스택
          </Term>
          에 한 칸씩 쌓이고, 브라우저의 스택 크기는 정해져 있다. 답글이 한 줄로 길게 이어진 트리(악의적인 입력, 자동 생성된
          데이터, 깊이 중첩된 JSON)를 만나면 <code>RangeError: Maximum call stack size exceeded</code>로 멈춘다.
        </p>
        <CodeBlock title="generator/trampoline/_components/tree.ts">{`
export function countRecursive(node: CommentNode): number {
  let total = 1;
  // 자식마다 함수를 호출한다 → 깊이만큼 콜 스택이 쌓인다
  for (const reply of node.replies) total += countRecursive(reply); // [!code highlight]
  return total;
}
`}</CodeBlock>
        <ThreadCounter variant="recursive" />
      </Section>

      <Section label="해결" title="호출하지 말고 yield한다. 호출은 반복문이 한다">
        <SubSection title="1. 재귀 함수를 제너레이터로 바꾼다">
          <p>
            모양은 거의 같다. 자식을 직접 호출하는 대신 <code>yield reply</code>로 &quot;이걸 계산해 줘&quot;를 내보내고, 결과는 <code>yield</code> 식의
            값으로 받는다.
          </p>
        </SubSection>
        <CodeBlock title="generator/trampoline/_components/tree.ts">{`
export function* countStep(node: CommentNode): Generator<CommentNode, number, number> {
  let total = 1;
  // 직접 호출하지 않고 요청을 내보낸다. 결과는 next(결과)로 돌아온다.
  for (const reply of node.replies) total += yield reply; // [!code highlight]
  return total;
}
`}</CodeBlock>
        <SubSection title="2. 트램펄린이 대신 호출한다">
          <p>
            <Term description="함수가 다음에 할 일을 직접 실행하지 않고 돌려주면, 바깥의 반복문이 그것을 받아 실행하는 방식. 공이 트램펄린에서 튀어 오르듯 매번 반복문으로 돌아와 콜 스택이 쌓이지 않는다.">
              트램펄린
            </Term>
            은 제너레이터들을 콜 스택 대신 <strong>배열</strong>에 쌓는다. 요청이 오면 새 제너레이터를 배열에 넣고, 끝나면 꺼내서
            결과를 아래 제너레이터에 돌려준다. 배열은 힙 메모리에 있어 스택 한도와 상관없이 커질 수 있다.
          </p>
        </SubSection>
        <CodeBlock title="generator/trampoline/_components/tree.ts">{`
export function trampoline<T, R>(input: T, step: (input: T) => Generator<T, R, R>): R {
  const stack = [step(input)];
  let result: R | undefined;
  while (stack.length > 0) {
    const current = stack[stack.length - 1];
    // 직전에 끝난 하위 계산의 결과를 yield 자리로 돌려준다
    const next = current.next(result as R);
    if (next.done) {
      stack.pop();
      result = next.value;
    } else {
      // 하위 계산 요청: 호출하는 대신 배열에 쌓는다
      stack.push(step(next.value)); // [!code highlight]
      result = undefined;
    }
  }
  return result as R;
}
`}</CodeBlock>
        <StackDiagram />
        <ThreadCounter variant="trampoline" />
        <Callout title="고전적인 트램펄린과의 차이">
          원래 트램펄린은 함수가 &quot;다음에 호출할 함수(thunk)&quot;를 돌려주면 반복문이 그것을 계속 호출하는 방식이다. 이
          방식은 꼬리 재귀(마지막에 호출하고 끝나는 재귀)만 바꿀 수 있다. 제너레이터는 실행 중간의 상태(<code>total</code>,
          반복 위치)를 보존한 채 멈출 수 있어서, 자식 결과를 받아 계속 계산하는 일반 재귀도 그대로 옮길 수 있다.
        </Callout>
      </Section>

      <Section label="성과" title="처리할 수 있는 깊이가 크게 늘고, 대신 2.4배 느리다">
        <MetricTable metrics={metrics} beforeLabel="재귀" afterLabel="트램펄린" />
        <p>
          답글이 한 줄로 이어진 댓글 트리의 깊이를 두 배씩 늘리다 오류가 나면 그 사이를 좁혀, 오류 없이 셀 수 있는 가장 깊은
          깊이를 찾았다. 200만 단계에서는 측정을 멈췄다. 두 방식이 모두 처리하는 깊이 5,000 트리는 200번 되풀이한 평균 시간을
          비교했다.
        </p>
        <MeasureNote />
        <ul className="list-disc space-y-1 pl-5">
          <li>재귀는 약 6천 단계에서 멈췄다. 트램펄린은 측정 상한인 200만 단계까지 문제없이 셌다.</li>
          <li>깊이 1,000,000 버튼을 눌러 보자. 재귀는 RangeError, 트램펄린은 댓글 1,000,000개를 센다.</li>
        </ul>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>느려진다.</strong> 같은 깊이 5,000에서 0.077ms → 0.181ms. 단계마다 제너레이터
              객체를 만들고 next()를 호출하기 때문이다. 깊이가 얕다고 확신할 수 있다면 재귀가 낫다.
            </li>
            <li>
              <strong>재귀의 한계는 환경마다 다르다.</strong> 같은 브라우저에서도 함수의 지역 변수 수, JIT 최적화 상태에 따라 약
              6천~8천으로 달라졌다(측정 중 일부 회차는 7,937). &quot;몇 단계까지 안전하다&quot;를 숫자로 믿을 수 없다는 것이
              트램펄린을 쓰는 이유이기도 하다.
            </li>
            <li>
              <strong>메모리 한도는 남아 있다.</strong> 스택 대신 힙에 쌓을 뿐이므로 깊이만큼 제너레이터 객체가 메모리에 있다.
              깊이 자체를 제한하는 검증(입력 단계에서 최대 깊이 확인)이 함께 필요하다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/generator/web-worker" className="underline underline-offset-4">
          ← 이전: 웹 워커 연동
        </Link>
        <Link href="/topics/generator/backpressure" className="underline underline-offset-4">
          다음: 백프레셔 관리 →
        </Link>
      </PostFooter>
    </article>
  );
}
