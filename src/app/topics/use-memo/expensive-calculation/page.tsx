import Link from "next/link";
import { Callout, CodeBlock, MeasureNote, MetricTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { DELAY } from "./_components/metrics";
import { MemoRouteDemo, PlainRouteDemo } from "./_components/route-demos";

const link = "underline underline-offset-4";

export default function ExpensiveCalculationPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="useMemo · 34.1"
        title="비용이 큰 계산 결과 재사용하기"
        summary="배송 경로 화면에서 선 색만 바꿔도 버튼이 늦게 반응합니다. 색과 상관없는 경로 계산이 렌더할 때마다 다시 실행되기 때문입니다. 배송지가 그대로면 이전 경로를 쓰게 바꿔 클릭 반응을 비교합니다."
      />

      <Section label="문제" title="선 색만 바꿔도 화면이 늦게 바뀐다">
        <p>
          차량 3대가 각각 배송지 10곳을 도는 가장 짧은 순서를 찾는 화면입니다. 차량마다 9! = 362,880가지 순서를 모두 비교합니다.
        </p>
        <PlainRouteDemo />
        <p>
          선 색을 바꾸면 경로는 그대로인데도 계산이 다시 실행됩니다. 계산이 끝날 때까지 브라우저는 새 색을 그리지 못합니다.
        </p>
        <CodeBlock title="use-memo/expensive-calculation/_components/route-demos.tsx (개선 전)">{`
// planRoutes(batch): 배송 묶음 번호에 맞는 차량 3대의 가장 짧은 경로를 계산한다
const [batch, setBatch] = useState(0);
const [color, setColor] = useState(0);
const routes = planRoutes(batch); // [!code highlight]
`}</CodeBlock>
      </Section>

      <Section label="해결" title="배송지가 바뀔 때만 계산한다">
        <SubSection title="1. 계산을 useMemo로 감싼다">
          <CodeBlock title="use-memo/expensive-calculation/_components/route-demos.tsx (개선 후)">{`
const routes = planRoutes(batch); // [!code --]
const routes = useMemo(() => planRoutes(batch), [batch]); // [!code ++]
`}</CodeBlock>
          <MemoRouteDemo />
          <p>
            선 색을 바꾸면 <code>batch</code>가 그대로이므로 저장한 경로를 씁니다. 다음 배송 묶음을 누르면 배송지가 달라져 다시
            계산하고, 이때는 개선 전만큼 걸립니다.
          </p>
        </SubSection>
        <SubSection title="2. 의존성에는 비교할 수 있는 값을 적는다">
          <p>
            렌더 중에 만든 배열을 의존성에 적으면 효과가 없습니다. 렌더마다 새 배열이 만들어져 항상 다르다고 비교됩니다. 배열을
            만드는 일까지 <code>useMemo</code> 안에 넣고, 숫자인 <code>batch</code>를 적습니다.
          </p>
          <CodeBlock title="효과가 없는 예">{`
// createStops(batch): 배송지 배열을 만든다. findShortestRoute(stops): 가장 짧은 경로를 계산한다
const stops = createStops(batch); // 렌더마다 새 배열
const route = useMemo(() => findShortestRoute(stops), [stops]); // 매번 다시 계산한다
`}</CodeBlock>
        </SubSection>
      </Section>

      <Section label="성과" title="선 색 클릭의 반응이 178ms에서 16ms로 줄었다">
        <p>선 색 바꾸기를 다섯 번 눌러 클릭마다 걸린 시간의 중앙값을 쟀습니다.</p>
        <MetricTable
          metrics={[{ ...DELAY, before: "178ms", after: "16ms", change: "-91%" }]}
        />
        <MeasureNote />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              배송지가 바뀌는 클릭은 그대로 느립니다. 화면을 막지 않으려면 계산을 Web Worker로 옮깁니다. 나눠서 실행하는 방법은{" "}
              <Link href="/topics/generator/timeslicing" className={link}>
                07.6 시간 분할
              </Link>
              에서 다룹니다.
            </li>
            <li>
              배송지가 하나 늘면 비교할 순서가 10배로 늘어납니다. 이 규모부터는 결과를 저장하는 것보다 근사값을 찾는
              알고리즘으로 바꾸는 편이 낫습니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/use-memo" className={link}>
          ← 개요: useMemo
        </Link>
        <Link href="/topics/use-memo/response-race" className={link}>
          다음: 늦게 도착한 응답 버리기 →
        </Link>
      </PostFooter>
    </article>
  );
}
