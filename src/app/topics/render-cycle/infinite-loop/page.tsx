import Link from "next/link";
import { Callout, CodeBlock, MetricTable, PostFooter, PostHeader, Section, type Metric } from "@/components/post";
import { FlowPlayer } from "../_components/flow-player";
import { change, ENV, fmt, MEASURED, METRIC } from "../_components/metric-definitions";
import { LoopDemo } from "./_components/loop-demo";
import { ProductsDemo } from "./_components/products-demo";
import { fetchScenario, loopScenarios } from "./_components/scenarios";

const { loops, products } = MEASURED;

const metrics: Metric[] = [
  {
    ...METRIC.requests,
    before: `${products.object.requests}회`,
    after: `${products.primitive.requests}회`,
    change: change(products.object.requests, products.primitive.requests),
  },
  {
    ...METRIC.renders,
    before: `${products.object.renders}회`,
    after: `${products.primitive.renders}회`,
    change: change(products.object.renders, products.primitive.renders),
  },
];

const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const LOOPS: { where: string; renders: number; frames: number; stop: string; symptom: string }[] = [
  { where: "렌더 중", ...loops.render, stop: "25회에 에러", symptom: "Too many re-renders" },
  { where: "useLayoutEffect", ...loops.layout, stop: "50회를 넘으면 에러", symptom: "Maximum update depth exceeded" },
  { where: "useEffect", ...loops.effect, stop: "멈추지 않음", symptom: "에러 없이 CPU·요청만 늘어난다" },
];

export default function InfiniteLoopPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="렌더링 사이클 · 11.5"
        title="무한 렌더링의 고리"
        summary={`무한 렌더링은 '렌더 → setState → 렌더'가 닫힌 고리가 된 상태다. 고리가 흐름의 어디에서 닫히는지에 따라 증상이 정반대다. 어떤 것은 화면이 그려지기도 전에 에러로 끝나고, 어떤 것은 멀쩡한 화면 뒤에서 1초에 ${fmt(loops.effect.renders)}번 렌더한다.`}
      />

      <Section label="문제" title="목록 하나 열었는데 요청이 끝나지 않는다">
        <p>
          카테고리의 상품 목록을 불러오는 컴포넌트다. 화면은 멀쩡한데 네트워크 탭에는 같은 요청이 계속 쌓인다. 데모는
          안전을 위해 1초 뒤에 멈춘다.
        </p>
        <CodeBlock title="infinite-loop/_components/products-demo.tsx (개선 전)">{`
function Products({ category }) {
  const [products, setProducts] = useState([]);
  // 렌더할 때마다 새 객체가 된다
  const options = { category }; // [!code highlight]

  useEffect(() => {
    fetchProducts(options).then(setProducts);
  }, [options]); // [!code highlight]
  // ...
}
`}</CodeBlock>
        <ProductsDemo variant="object" />
        <FlowPlayer
          scenarios={[fetchScenario]}
          caption="재생하면 5번에서 1번으로 계속 되돌아간다. 고리 안에 네트워크 응답을 기다리는 시간이 있어 속도만 느릴 뿐 끝은 없다."
        />
      </Section>

      <Section title="고리가 닫히는 세 곳">
        <p>
          같은 무한 렌더링이라도 setState를 부른 곳에 따라 도는 구간이 다르다. 구간 안에 <strong>브라우저의 차례</strong>가
          들어 있는지가 증상을 가른다.
        </p>
        <FlowPlayer
          scenarios={loopScenarios}
          caption="고리 1과 2는 한 태스크 안에서 돌기 때문에 React가 끊지 않으면 탭이 완전히 멈춘다. 고리 3은 매번 이벤트 루프로 돌아간다."
        />
        <LoopDemo />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">setState 위치</th>
                <th className="py-2 pr-4 text-right font-medium">렌더</th>
                <th className="py-2 pr-4 text-right font-medium">프레임</th>
                <th className="py-2 pr-4 font-medium">React의 한도</th>
                <th className="py-2 font-medium">증상</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {LOOPS.map((row) => (
                <tr key={row.where}>
                  <td className="py-3 pr-4 align-top font-medium">{row.where}</td>
                  <td className="py-3 pr-4 text-right align-top font-mono tabular-nums">{fmt(row.renders)}</td>
                  <td className="py-3 pr-4 text-right align-top font-mono tabular-nums">{row.frames}</td>
                  <td className="py-3 pr-4 align-top">{row.stop}</td>
                  <td className="py-3 align-top text-neutral-600 dark:text-neutral-400">{row.symptom}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-neutral-500">
          측정 환경: {ENV} · 실행 후 1초 또는 에러까지. 렌더 중 고리의 렌더가 25회보다 많은 것은 React가 에러를 던지기 전에
          처음부터 한 번 더 시도하기 때문이다.
        </p>
        <Callout title="가장 위험한 것은 에러가 나지 않는 고리다">
          고리 1과 2는 개발 중에 바로 드러난다. 고리 3은 개발 모드에서만 콘솔에 경고가 나오고, 프로덕션에서는 아무 말도 없다.
          데모처럼 가벼운 컴포넌트라면 프레임도 정상으로 그려진다. 사용자는 뜨거워진 기기로, 서버는 늘어난 요청으로 알게
          된다.
        </Callout>
      </Section>

      <Section label="해결" title="고리의 한 칸을 끊는다">
        <p>
          앞의 요청 고리는 <strong>의존성 비교</strong>에서 끊는 것이 맞다. 객체를 이펙트 안에서 만들고, 의존성에는 실제로
          바뀌는 원시값만 둔다.
        </p>
        <CodeBlock title="infinite-loop/_components/products-demo.tsx (개선 후)">{`
const options = { category }; // [!code --]

useEffect(() => {
  let ignore = false;
  const options = { category }; // [!code ++]
  fetchProducts(options).then((next) => {
    if (!ignore) setProducts(next);
  });
  return () => {
    ignore = true;
  };
}, [options]); // [!code --]
// 문자열은 값으로 비교되므로 카테고리가 바뀔 때만 실행된다
}, [category]); // [!code ++]
`}</CodeBlock>
        <ProductsDemo variant="primitive" />
        <p>나머지 두 고리도 끊는 자리가 다를 뿐 방법은 같다.</p>
        <CodeBlock title="고리 1: 렌더 중에 부르지 말고 함수를 넘긴다">{`
<button onClick={setOpen(true)}>열기</button> // [!code --]
<button onClick={() => setOpen(true)}>열기</button> // [!code ++]
`}</CodeBlock>
        <CodeBlock title="고리 2: 잰 값이 다시 입력이 되지 않게 한다">{`
useLayoutEffect(() => {
  // 바깥 상자의 높이는 안쪽 높이를 바꾸고, 다시 바깥 높이를 바꾼다
  setHeight(outerRef.current.offsetHeight + 2); // [!code --]
}); // [!code --]
  // 내용의 높이는 height의 영향을 받지 않으므로 같은 값에서 멈춘다
  setHeight(contentRef.current.offsetHeight + 2); // [!code ++]
}, [content]); // [!code ++]
`}</CodeBlock>
        <Callout title="값으로 계산할 수 있으면 state를 없앤다">
          <code>useEffect</code>에서 다른 state를 계산해 넣는 코드는 고리의 재료가 된다. 합계나 필터 결과처럼 props와 state로
          구할 수 있는 값은 렌더 중에 계산한다. setState가 없으면 고리도 생길 수 없다.
        </Callout>
        <Callout title="ESLint가 먼저 찾아 준다">
          이 글의 나쁜 예는 모두 <code>eslint-plugin-react-hooks</code>에 걸려서 규칙을 꺼야만 커밋할 수 있었다. 렌더 중
          setState는 <code>set-state-in-render</code>, 의존성 배열 누락과 매번 새로 만드는 객체는{" "}
          <code>exhaustive-deps</code>가 알려 준다. 이 경고를 무시하고 넘어간 자리가 첫 번째 용의자다.
        </Callout>
      </Section>

      <Section label="성과" title={`1초에 ${products.object.requests}번 보내던 요청이 ${products.primitive.requests}번으로`}>
        <MetricTable metrics={metrics} />
        <p className="text-xs text-neutral-500">측정 환경: {ENV} · 응답 지연 20ms, &quot;상품 목록 열기&quot; 후 1초</p>
        <p>
          남은 렌더 {products.primitive.renders}번은 처음 화면에 올릴 때와 응답을 받았을 때다. 둘 다 화면이 실제로 바뀌는
          렌더다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>컴포넌트를 다시 열면 또 요청한다.</strong> 고리를 끊었을 뿐 캐시는 없다. 실제 서비스에서는 데이터
              라이브러리나 서버 컴포넌트에 맡기는 편이 낫다.
            </li>
            <li>
              <strong>속도는 환경에 따라 다르다.</strong> 요청 횟수는 응답 속도에, useEffect 고리의 렌더 횟수는 CPU에 비례한다.
              숫자보다 끝나지 않는다는 사실이 중요하다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/render-cycle/layout-effect" className="underline underline-offset-4">
          ← 이전: useLayoutEffect의 흐름
        </Link>
        <Link href="/topics/render-cycle" className="underline underline-offset-4">
          렌더링 사이클 개요 →
        </Link>
      </PostFooter>
    </article>
  );
}
