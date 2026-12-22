import Link from "next/link";
import { Callout, CodeBlock, MeasureNote, OutcomeTable, PostFooter, PostHeader, Section } from "@/components/post";
import { FlowPlayer } from "../_components/flow-player";
import { ENV, fmt, MEASURED } from "../_components/metric-definitions";
import { LoopDemo } from "./_components/loop-demo";
import { ProductsDemo } from "./_components/products-demo";
import { fetchScenario, loopScenarios } from "./_components/scenarios";

const { loops } = MEASURED;

const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const LOOPS: { where: string; renders: number; frames: number; stop: string; symptom: string }[] = [
  { where: "렌더 중", ...loops.render, stop: "25회에 에러", symptom: "Too many re-renders" },
  { where: "useLayoutEffect", ...loops.layout, stop: "50회를 넘으면 에러", symptom: "Maximum update depth exceeded" },
  { where: "useEffect", ...loops.effect, stop: "멈추지 않음", symptom: "에러 없이 CPU 사용량과 요청만 늘어남" },
];

export default function InfiniteLoopPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="렌더링 사이클 · 11.5"
        title="무한 렌더링: setState 위치별 증상과 해결"
        summary={`무한 렌더링은 '렌더 → setState → 렌더'가 끝없이 반복되는 상태입니다. setState를 어디서 부르느냐에 따라 증상이 정반대입니다. 어떤 경우는 화면이 그려지기도 전에 에러로 끝나고, 어떤 경우는 화면이 정상으로 보이는 뒤에서 1초에 ${fmt(loops.effect.renders)}번 렌더합니다.`}
      />

      <Section label="문제" title="목록 하나 열었는데 요청이 끝나지 않는다">
        <p>
          아래는 카테고리의 상품 목록을 불러오는 컴포넌트입니다. 화면은 정상으로 보이는데 네트워크 탭에는 같은 요청이 계속 쌓입니다. 데모는
          1초 뒤에 반복을 멈추도록 만들었습니다.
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
          caption="재생하면 5번에서 1번으로 계속 되돌아갑니다. 반복 구간에 네트워크 응답을 기다리는 시간이 있어 속도만 느릴 뿐 끝나지 않습니다."
        />
      </Section>

      <Section title="무한 루프가 생기는 세 위치">
        <p>
          같은 무한 렌더링이라도 setState를 부른 위치에 따라 반복되는 구간이 다릅니다. 이 구간 안에 <strong>브라우저가 프레임을 그릴 기회</strong>가
          있는지에 따라 증상이 달라집니다.
        </p>
        <FlowPlayer
          scenarios={loopScenarios}
          caption="무한 루프 1과 2는 한 태스크 안에서 반복되므로 React가 끊지 않으면 탭이 완전히 멈춥니다. 무한 루프 3은 반복할 때마다 이벤트 루프로 돌아갑니다."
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
          측정 환경: {ENV} · 실행 후 1초 또는 에러까지. 렌더 중 setState의 렌더가 25회보다 많은 것은 React가 에러를 던지기 전에
          처음부터 한 번 더 시도하기 때문입니다.
        </p>
        <Callout title="가장 위험한 것은 에러가 나지 않는 무한 루프다">
          무한 루프 1과 2는 개발 중에 바로 에러로 드러납니다. 무한 루프 3은 개발 모드에서만 콘솔에 경고가 나오고, 프로덕션에서는 아무 메시지도 없습니다.
          데모처럼 가벼운 컴포넌트라면 프레임도 정상으로 그려집니다. 그래서 기기 발열이나 서버 요청 수 증가로 뒤늦게 발견합니다.
        </Callout>
      </Section>

      <Section label="해결" title="반복이 일어나는 지점을 끊는다">
        <p>
          앞의 요청 반복은 <strong>의존성 비교</strong>에서 끊어야 합니다. 객체를 이펙트 안에서 만들고, 의존성에는 실제로
          바뀌는 원시값만 둡니다.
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
        <p>나머지 두 무한 루프도 끊는 위치가 다를 뿐 방법은 같습니다. 아래 두 코드가 각각의 수정입니다.</p>
        <CodeBlock title="무한 루프 1: 렌더 중에 호출하지 말고 함수를 넘긴다">{`
<button onClick={setOpen(true)}>열기</button> // [!code --]
<button onClick={() => setOpen(true)}>열기</button> // [!code ++]
`}</CodeBlock>
        <CodeBlock title="무한 루프 2: 잰 값이 다시 입력이 되지 않게 한다">{`
useLayoutEffect(() => {
  // 바깥 상자의 높이는 안쪽 높이를 바꾸고, 다시 바깥 높이를 바꾼다
  setHeight(outerRef.current.offsetHeight + 2); // [!code --]
}); // [!code --]
  // 내용의 높이는 height의 영향을 받지 않으므로 같은 값에서 멈춘다
  setHeight(contentRef.current.offsetHeight + 2); // [!code ++]
}, [content]); // [!code ++]
`}</CodeBlock>
        <Callout title="값으로 계산할 수 있으면 state를 없앤다">
          <code>useEffect</code>에서 다른 state를 계산해 넣는 코드는 무한 루프의 원인이 됩니다. 합계나 필터 결과처럼 props와 state로
          구할 수 있는 값은 렌더 중에 계산하세요. setState를 부르지 않으면 무한 루프도 생기지 않습니다.
        </Callout>
        <Callout title="ESLint가 먼저 경고한다">
          이 글의 나쁜 예는 모두 <code>eslint-plugin-react-hooks</code>가 경고해서 규칙을 꺼야만 커밋할 수 있었습니다. 렌더 중
          setState는 <code>set-state-in-render</code>가, 의존성 배열 누락과 매번 새로 만드는 객체는{" "}
          <code>exhaustive-deps</code>가 경고합니다. 무한 렌더링을 만나면 이 경고를 무시한 코드부터 확인하세요.
        </Callout>
      </Section>

      <Section label="성과" title="요청이 1초에 46번에서 한 번으로 줄었다">
        <p>응답이 20ms 뒤에 오도록 정하고, 상품 목록을 연 뒤 1초 동안 요청이 몇 번 나갔는지 셌습니다.</p>
        <OutcomeTable
          columns={["객체를 의존성에 둔 코드", "원시값을 의존성에 둔 코드"]}
          rows={[
            {
              action: <>상품 목록을 열고 1초를 기다림</>,
              results: [
                <>같은 목록을 1초에 46번 요청합니다. 화면은 정상으로 보입니다</>,
                <>요청은 처음 한 번뿐입니다</>,
              ],
            },
          ]}
        />
        <MeasureNote />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>컴포넌트를 다시 열면 또 요청합니다.</strong> 반복을 끊었을 뿐 캐시는 없습니다. 실제 서비스에서는 데이터 조회를
              React Query 같은 라이브러리나 서버 컴포넌트에 맡기는 편이 낫습니다.
            </li>
            <li>
              <strong>횟수는 환경에 따라 다릅니다.</strong> 요청 횟수는 응답 속도에, useEffect 무한 루프의 렌더 횟수는 CPU 속도에 비례합니다.
              횟수보다 반복이 끝나지 않는다는 사실이 핵심입니다.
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
