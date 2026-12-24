import Link from "next/link";
import { BookSource } from "@/components/book-source";
import { Callout, CodeBlock, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { MemoCheckDiagram } from "./_components/memo-check-diagram";

const link = "underline underline-offset-4";

export default function UseMemoPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="React · Next.js · useMemo"
        title="useMemo"
        summary="컴포넌트가 다시 렌더되면 안에 있는 계산도 모두 다시 실행됩니다. 계산이 오래 걸리면 상관없는 버튼을 눌러도 화면이 늦게 바뀝니다. useMemo는 입력이 같을 때 이전 결과를 돌려줍니다. 효과가 있는 조건과 없는 조건을 정리합니다."
      />

      <Section title="왜 필요한가">
        <p>
          React는 화면을 새로 계산하려고 컴포넌트 함수를 처음부터 다시 실행합니다. 대부분의 계산은 1ms도 걸리지 않아 문제가 되지
          않습니다. 하지만 배송지 10곳을 도는 순서를 모두 비교하는 계산처럼 오래 걸리는 코드가 있으면 렌더할 때마다 기다려야
          합니다.
        </p>
        <p>
          <code>useMemo</code>는 계산 함수와 의존성 배열을 받습니다. 의존성이 이전 렌더와 같으면 계산하지 않고 저장해 둔 결과를
          돌려줍니다. 이렇게 결과를 저장해 다시 쓰는 방법을 메모이제이션이라고 합니다.
        </p>
        <MemoCheckDiagram />
      </Section>

      <Section title="핵심 개념">
        <SubSection title="계산 함수와 의존성을 넘긴다">
          <CodeBlock title="사용 예">{`
// findShortestRoute(stops): 배송지를 도는 모든 순서를 비교해 가장 짧은 경로를 돌려준다
const route = useMemo(() => findShortestRoute(stops), [stops]); // [!code highlight]
`}</CodeBlock>
          <p>
            계산 함수가 읽는 값은 모두 의존성에 적습니다. 빠뜨리면 값이 바뀌어도 이전 결과가 나옵니다. 비교 방식은{" "}
            <code>useEffect</code>와 같은 <code>Object.is</code>입니다.
          </p>
        </SubSection>

        <SubSection title="쓰는 이유는 두 가지다">
          <ul className="list-disc space-y-1 pl-5">
            <li>계산이 오래 걸릴 때, 입력이 같으면 계산을 건너뜁니다.</li>
            <li>
              배열이나 객체의 참조를 유지할 때 씁니다. <code>memo</code>로 감싼 자식에게 넘기거나 effect의 의존성으로 쓰면, 렌더마다
              새로 만든 배열은 항상 다른 값으로 비교됩니다.
            </li>
          </ul>
          <p>
            참조를 유지해 자식의 렌더를 줄이는 방법은{" "}
            <Link href="/topics/patterns/memoization" className={link}>
              08.8 메모이제이션
            </Link>
            에서 다룹니다. 이 주제의 글은 계산을 건너뛰는 쪽을 다룹니다.
          </p>
        </SubSection>

        <SubSection title="먼저 시간을 잰다">
          <p>
            의존성을 저장하고 비교하는 코드도 비용이 듭니다. 배열 수십 개를 거르거나 정렬하는 계산에는 필요하지 않습니다. 개발자
            도구의 Performance 탭이나 <code>console.time</code>으로 재고, 오래 걸리는 계산에만 씁니다.
          </p>
          <CodeBlock title="계산 시간 재기">{`
console.time("경로 계산");
const route = findShortestRoute(stops);
console.timeEnd("경로 계산"); // 콘솔에 걸린 시간이 나온다
`}</CodeBlock>
        </SubSection>

        <SubSection title="useMemo와 useCallback">
          <p>
            <code>useCallback(fn, deps)</code>는 <code>{"useMemo(() => fn, deps)"}</code>와 같습니다. 하나는 함수 자체를, 하나는
            함수를 실행한 결과를 저장합니다. 함수를 유지해야 하는 경우는{" "}
            <Link href="/topics/sharing-state/stable-callback" className={link}>
              33.2
            </Link>
            에서 다뤘습니다.
          </p>
        </SubSection>
      </Section>

      <Section title="주의할 점">
        <Callout title="결과가 항상 남아 있다고 가정하지 않는다">
          React는 저장한 결과를 버리고 다시 계산할 수 있습니다. 컴포넌트가 처음 화면에 나오기 전에 멈추면 결과도 사라집니다.
          계산을 다시 해도 화면이 같아야 합니다. 꼭 한 번만 실행해야 하는 일은 <code>useMemo</code>에 넣지 않습니다.
        </Callout>
        <Callout title="첫 렌더는 빨라지지 않는다">
          처음에는 저장된 결과가 없으므로 계산합니다. 의존성이 바뀐 렌더도 마찬가지입니다. 이 렌더까지 줄이려면 계산을 서버로
          옮기거나, 알고리즘을 바꾸거나, Web Worker에서 실행합니다.
        </Callout>
        <Callout title="React Compiler는 자동으로 적용한다">
          React Compiler를 켜면 빌드할 때 컴포넌트의 계산을 자동으로 메모이제이션합니다. 책에는 나오지 않는 도구입니다. 이 프로젝트는
          켜지 않았으므로 데모는 직접 쓴 <code>useMemo</code>의 결과입니다.
        </Callout>
      </Section>

      <Section title="실습">
        <ol className="space-y-2">
          <li>
            <Link href="/topics/use-memo/expensive-calculation" className={link}>
              34.1 비용이 큰 계산 결과 재사용하기
            </Link>
          </li>
          <li>
            <Link href="/topics/use-memo/response-race" className={link}>
              34.2 늦게 도착한 응답 버리기
            </Link>
          </li>
        </ol>
        <BookSource book="hooks-in-action" chapter={7} title="useMemo로 상태 관리하기">
          34.2의 응답 경합은 <code>useMemo</code>와 다른 주제이지만, 책이 같은 장의 예약 표에서 함께 다루어 여기에 두었습니다.
        </BookSource>
      </Section>

      <PostFooter>
        <Link href="/topics/sharing-state" className={link}>
          ← 이전 주제: state 공유
        </Link>
        <Link href="/topics/use-memo/expensive-calculation" className={link}>
          다음: 비용이 큰 계산 →
        </Link>
      </PostFooter>
    </article>
  );
}
