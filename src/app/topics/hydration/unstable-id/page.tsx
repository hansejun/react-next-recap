import Link from "next/link";
import { Callout, CodeBlock, MeasureNote, OutcomeTable, PostFooter, PostHeader, Section } from "@/components/post";
import { Term } from "@/components/term";
import { DemoFrame } from "../_components/demo-frame";
import { IdCounterDiagram } from "./_components/id-counter-diagram";
import { METRIC } from "./_components/metrics";

const extra = (["inputLookup", "ariaLookup", "gradientLookup", "labelLink"] as const).map((stat) => ({
  stat,
  name: METRIC[stat].name,
  description: METRIC[stat].description,
}));

export default function UnstableIdPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="Hydration · 09.5"
        title="렌더마다 달라지는 ID: 모듈 카운터와 useId"
        summary={`모듈 카운터나 Math.random으로 만든 id는 서버와 브라우저에서 서로 다른 값이 됩니다. 그런데 속성 값만 다르므로 프로덕션 React는 오류를 내지도, DOM을 고치지도 않습니다. 틀린 id가 경고 없이 남아서 발견하기 더 어렵습니다. useId로 바꾸면 id로 찾지 못하던 입력을 모두 찾습니다. 하이드레이션 오류는 두 경우 모두 나지 않아서 오류 로그로는 이 문제를 알 수 없습니다.`}
      />

      <Section label="문제" title="오류도 없는데 id로 요소를 찾을 수 없다">
        <p>
          폼 라벨(<code>htmlFor</code>/<code>id</code>), <code>aria-describedby</code>, 아코디언·탭의{" "}
          <code>aria-controls</code>, SVG의 <code>{'fill="url(#id)"'}</code>는 모두 <strong>id 문자열</strong>로 두
          요소를 연결합니다. 그래서 컴포넌트가 id를 직접 만들어야 하는데, 가장 쉬운 방법은 모듈 전역 카운터입니다. 아래는
          카운터로 id를 만드는 함수와, 그 함수를 쓰는 입력 필드입니다.
        </p>
        <CodeBlock title="demo/hydration/unstable-id/_components/module-id.ts">{`
// 모듈 전역 카운터
let nextValue = 0;

export function nextId(prefix: string) {
  return prefix + "-" + nextValue++; // [!code highlight]
}
`}</CodeBlock>
        <CodeBlock title="demo/hydration/unstable-id/_components/bad-widgets.tsx">{`
export function BadField(props: { label: string; hint: string }) {
  // 렌더 중에 카운터를 쓴다
  const [id] = useState(() => nextId("field")); // [!code highlight]
  return <Field id={id} {...props} />;
}
`}</CodeBlock>
        <p>
          브라우저에서는 페이지를 열 때마다 카운터가 0에서 시작해서 잘 동작합니다. 하지만 서버는 다릅니다. 서버
          프로세스는 요청이 끝나도 살아 있고 모듈 변수도 그대로 남습니다. 그래서 요청이 올 때마다 카운터가 이어서
          증가합니다. 아래 도식은 요청이 쌓일 때 서버와 브라우저의 id 번호가 달라지는 과정입니다.
        </p>
        <IdCounterDiagram />
        <p>
          서버 HTML의 id는 <code>field-5</code>인데 브라우저가 하이드레이션에서 계산한 값은 <code>field-0</code>입니다.
          아래 데모는 이 상태를 그대로 보여 줍니다. &quot;다시 불러오기&quot;를 몇 번 누르면 서버 번호가 계속 커집니다.
        </p>
        <DemoFrame
          task="다시 불러오기를 몇 번 눌러 보세요. 서버가 붙인 id 번호가 브라우저의 번호와 다르고, 누를수록 커지는지 보세요."
          items={[{ path: "unstable-id/bad", label: "개선 전 (모듈 카운터)" }]}
          extra={extra}
          height={520}
        />
        <p>이런 구조는 실제로 네 곳에서 나옵니다.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>오래된 UI 라이브러리의 자동 id.</strong> React 18의 <code>useId</code>가 나오기 전에는 폼 컴포넌트,
            툴팁, 모달이 내부 카운터로 id를 만드는 경우가 많았습니다. SSR을 쓰면 라이브러리 경고가 나오던 이유입니다.
          </li>
          <li>
            <strong>아코디언·탭의 aria-controls.</strong> 버튼과 패널이 서로 id로 가리킵니다. 한쪽이라도 다른 번호를
            받으면 스크린 리더가 둘의 연결을 알 수 없습니다.
          </li>
          <li>
            <strong>SVG gradient·clipPath.</strong> <code>{"<defs>"}</code>의 id는 <strong>문서 전체</strong>에서 공유됩니다.
            같은 id가 둘이면 먼저 나온 정의가 쓰입니다. 아이콘 컴포넌트를 여러 번 쓰면서 id를 고정 문자열로 적은 경우도
            같은 문제입니다.
          </li>
          <li>
            <strong>Math.random / crypto.randomUUID.</strong> 호출할 때마다 값이 달라서 서버와 브라우저가 일치할 수 없습니다.
            Cache Components에서는 클라이언트 컴포넌트가 렌더 중에 쓰려면 위에 <code>{"<Suspense>"}</code>가 있어야
            빌드됩니다. 빌드가 통과해도 불일치는 그대로입니다.
          </li>
        </ul>
        <p>
          왜 아무 오류도 나지 않을까요? <Term description="서버 HTML을 새로 그린 결과와 비교해 이벤트 핸들러만 붙이는 과정. 텍스트나 요소 구조가 다르면 오류를 내고 다시 그리지만, 속성 값 차이는 고치지 않습니다.">하이드레이션</Term>
          은 서버 HTML을 그대로 쓰면서 이벤트를 붙입니다. React 19는 속성 값이 다르다고 오류를 내지도, DOM을 고치지도
          않습니다(개발 모드에서는 경고가 나옵니다). DOM에는 서버가 만든 <code>field-5</code>가 그대로 남고, React가 아는
          값은 <code>field-0</code>이라 둘이 서로 다릅니다. 같은 컴포넌트의 <code>label</code>과 <code>input</code>은
          둘 다 서버 값이라 서로 맞고, 라벨 클릭도 동작합니다. 문제가 생기는 곳은 <strong>React가 가진 id로 DOM을 찾는 코드</strong>입니다.
          또 브라우저에서 새로 그린 요소가 다른 요소와 같은 id를 받아 겹칠 수 있습니다.
        </p>
      </Section>

      <Section label="해결" title="useId는 트리 위치로 id를 만든다">
        <p>
          <code>useId()</code>는 카운터가 아니라 <strong>컴포넌트가 트리의 어디에 있는가</strong>로 id를 만듭니다. 서버와
          브라우저가 같은 트리를 렌더하면 요청 횟수나 페이지 수와 관계없이 같은 값이 나옵니다. 바꾸는 코드는 한 줄입니다.
        </p>
        <CodeBlock title="demo/hydration/unstable-id/_components/good-widgets.tsx">{`
export function GoodField(props: { label: string; hint: string }) {
  // 서버와 브라우저에서 같은 id
  const id = useId(); // [!code ++]
  const [id] = useState(() => nextId("field")); // [!code --]
  return <Field id={id} {...props} />;
}
`}</CodeBlock>
        <DemoFrame
          task="다시 불러오기를 누르고 각 필드 아래 DOM id와 React id가 같은지 두 페이지를 비교해 보세요."
          items={[
            { path: "unstable-id/bad", label: "개선 전 (모듈 카운터)" },
            { path: "unstable-id/good", label: "개선 후 (useId)" },
          ]}
          extra={extra}
          height={520}
        />
        <p>
          각 필드 아래의 &quot;DOM id / React id&quot;가 서로 같은지 다른지 확인하세요. 개선 전은 서버 번호와 브라우저
          번호가 다르고, 개선 후는 같습니다. <code>useId</code>를 쓸 때는 아래 규칙을 지켜야 합니다. 첫 번째 코드는
          하나의 <code>useId</code>에서 여러 id를 만드는 예입니다.
        </p>
        <CodeBlock title="useId 사용 규칙" highlightLines={[3, 4, 5]}>{`
function PasswordField() {
  const id = useId();
  // 하나의 id에서 접두사/접미사로 여러 개를 만든다
  const hintId = id + "-hint";
  const errorId = id + "-error";
  return (
    <>
      <label htmlFor={id}>비밀번호</label>
      <input id={id} aria-describedby={hintId + " " + errorId} />
    </>
  );
}
`}</CodeBlock>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>하나의 useId로 여러 id를 만듭니다.</strong> 필드마다 <code>useId</code>를 여러 번 부르기보다 접미사를
            붙여 파생합니다.
          </li>
          <li>
            <strong>리스트 key로 쓰지 않습니다.</strong> 렌더마다 만드는 값이 아니라 컴포넌트 위치에 묶인 값이라, 데이터 항목을
            구분하는 key가 될 수 없습니다. key는 데이터에서 가져옵니다.
          </li>
          <li>
            <strong>id 형식을 가정하지 않습니다.</strong> 이 버전의 React는 서버 렌더와 하이드레이션 중에 <code>_R_</code>로
            시작하고 <code>_</code>로 끝나는 트리 위치 기반 값을 만듭니다. 브라우저에서 새로 마운트되는 컴포넌트에는{" "}
            <code>_r_0_</code> 같은 카운터 기반 값을 만듭니다. 형식은 React 버전에 따라 바뀌어 왔으므로 id를 해석하거나
            CSS 선택자에 직접 쓰지 마세요. 선택자에 써야 하면 <code>CSS.escape</code>를 거칩니다.
          </li>
          <li>
            <strong>React 루트가 둘 이상이면 접두사를 줍니다.</strong> 한 페이지에 루트를 여러 개 만드는 마이크로 프런트엔드
            같은 환경에서는 두 루트가 같은 id를 만듭니다.
          </li>
        </ul>
        <CodeBlock title="한 페이지에 React 루트가 둘일 때" highlightLines={[3]}>{`
// 루트마다 다른 접두사를 주면 두 루트의 useId가 겹치지 않는다
hydrateRoot(container, <Widget />, {
  identifierPrefix: "checkout-",
});
`}</CodeBlock>
        <p>Next.js App Router는 루트가 하나라서 보통 접두사를 신경 쓸 필요가 없습니다. 아래 표에서 id를 만드는 방법을 비교합니다.</p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700">
              <tr>
                <th className="py-2 pr-4 font-medium">방법</th>
                <th className="py-2 pr-4 font-medium">서버·브라우저 일치</th>
                <th className="py-2 font-medium">비고</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              <tr>
                <td className="py-3 pr-4">모듈 카운터</td>
                <td className="py-3 pr-4">요청이 쌓이면 달라짐</td>
                <td className="py-3">서버 프로세스가 값을 유지함</td>
              </tr>
              <tr>
                <td className="py-3 pr-4">Math.random / randomUUID</td>
                <td className="py-3 pr-4">항상 달라짐</td>
                <td className="py-3">Cache Components에서는 Suspense도 필요함</td>
              </tr>
              <tr>
                <td className="py-3 pr-4">useId</td>
                <td className="py-3 pr-4">항상 일치</td>
                <td className="py-3">접두사로 파생하고, key로는 쓰지 않음</td>
              </tr>
              <tr>
                <td className="py-3 pr-4">부모가 id를 prop으로 전달</td>
                <td className="py-3 pr-4">값이 고정이면 일치</td>
                <td className="py-3">같은 컴포넌트를 여러 번 쓰면 겹치지 않게 관리해야 함</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section label="성과" title="id가 가리키는 요소를 항상 찾는다">
        <p>
          같은 폼(입력 3개, 그라데이션 아이콘 2개)을 열고, 하이드레이션이 끝난 뒤 React가 렌더에 쓴 id로 DOM에서 요소를 찾을 수
          있는지 확인했습니다. 개선 전은 서버 카운터가 0이 아닌 상태(먼저 한 번 요청한 뒤)에서 열었습니다.
        </p>
        <OutcomeTable
          columns={["모듈 카운터 id", "useId"]}
          rows={[
            {
              action: "페이지를 연다",
              results: ["하이드레이션 오류가 나지 않습니다. 서버 HTML도 그대로 쓰입니다", "하이드레이션 오류가 나지 않습니다"],
            },
            {
              action: "React가 가진 id로 입력창을 찾는다",
              results: ["입력창을 모두 찾지 못합니다", "입력창을 모두 찾습니다"],
            },
            {
              action: <>id로 <code>aria-describedby</code> 도움말을 찾는다</>,
              results: ["도움말 요소를 모두 찾지 못합니다", "도움말 요소를 모두 찾습니다"],
            },
            {
              action: <>id로 SVG 그라데이션(<code>url(#id)</code>)을 찾는다</>,
              results: ["그라데이션을 모두 찾지 못합니다", "그라데이션을 모두 찾습니다"],
            },
          ]}
        />
        <MeasureNote />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>하이드레이션 오류와 버려진 서버 요소는 처음부터 0이었습니다.</strong> id 불일치는 React가 오류로
              다루지 않아서 지표에 잡히지 않습니다. 그래서 오류 로그나 모니터링만 보면 이 문제를 발견할 수 없습니다.
            </li>
            <li>
              <strong>라벨 클릭은 개선 전에도 동작했습니다.</strong> 같은 서버 HTML 안의 <code>htmlFor</code>와{" "}
              <code>id</code>는 서로 맞기 때문입니다. 문제는 브라우저 쪽 코드가 id를 쓰는 경우나 id가 겹치는 경우에
              드러납니다.
            </li>
            <li>
              <strong>useId는 고유한 id일 뿐 안정적인 식별자가 아닙니다.</strong> DB 키나 URL 해시로 쓸 수 없습니다. 또한 서버와 브라우저에서
              트리 구조가 다르게 렌더되는 문제(09.3)를 해결해 주지 않습니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/hydration/external-dom" className="underline underline-offset-4">
          ← 이전: 외부 코드의 DOM 변경
        </Link>
        <Link href="/topics/hydration/blast-radius" className="underline underline-offset-4">
          다음: 불일치의 비용과 범위 →
        </Link>
      </PostFooter>
    </article>
  );
}
