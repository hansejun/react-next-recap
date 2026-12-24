import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { RefTimerDemo, VariableTimerDemo } from "./_components/slideshow-demos";

const link = "underline underline-offset-4";

export default function IntervalIdPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="useRef · 32.1"
        title="타이머 ID 보관하기"
        summary="슬라이드쇼의 정지 버튼을 눌러도 장면이 계속 넘어갑니다. 타이머 ID를 지역 변수에 담아 다음 렌더에서 사라졌기 때문입니다. ref에 담으면 어느 렌더의 버튼에서도 같은 ID로 멈춥니다."
      />

      <Section label="문제" title="정지를 눌러도 장면이 계속 넘어간다">
        <p>
          로비 화면에 공간을 하나씩 소개하는 슬라이드쇼입니다. 재생을 누르면 <code>setInterval</code>이 0.9초마다 장면을 바꿉니다.
        </p>
        <VariableTimerDemo />
        <p>정지를 누르면 버튼의 상태는 바뀌지만 장면은 계속 넘어갑니다.</p>
        <CodeBlock title="use-ref/interval-id/_components/slideshow-demos.tsx (개선 전)">{`
// SLIDES: 소개할 공간 이름 배열
const [index, setIndex] = useState(0);
let timerId: number | undefined;

function start() {
  timerId = window.setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 900);
}
function stop() {
  window.clearInterval(timerId); // 다시 렌더된 뒤에는 undefined다
}
`}</CodeBlock>
        <p>
          장면이 바뀌면 컴포넌트 함수가 다시 실행되고 <code>timerId</code>도 새로 만들어집니다. 화면에 있는 정지 버튼은 새 렌더의{" "}
          <code>stop</code>을 부릅니다. 이 함수가 보는 <code>timerId</code>에는 아무 값도 없습니다.
        </p>
      </Section>

      <Section label="해결" title="타이머 ID를 ref에 담는다">
        <SubSection title="1. 시작할 때 저장하고 멈출 때 읽는다">
          <CodeBlock title="use-ref/interval-id/_components/slideshow-demos.tsx (개선 후)">{`
const timerRef = useRef<number | undefined>(undefined);

function start() {
  window.clearInterval(timerRef.current); // 두 번 눌러도 타이머는 하나만 남긴다
  timerRef.current = window.setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 900); // [!code highlight]
}
function stop() {
  window.clearInterval(timerRef.current); // [!code highlight]
}
`}</CodeBlock>
          <p>
            React는 렌더할 때마다 같은 ref 객체를 돌려줍니다. 첫 렌더의 <code>start</code>가 저장한 ID를 열 번째 렌더의{" "}
            <code>stop</code>도 읽습니다.
          </p>
          <RefTimerDemo />
          <p>정지를 누른 장면에서 멈춥니다.</p>
        </SubSection>
        <SubSection title="2. 화면에서 사라질 때도 멈춘다">
          <p>
            재생 중에 다른 페이지로 옮기면 정지 버튼을 누를 수 없습니다. 컴포넌트가 사라져도 브라우저의 타이머는 계속 돕니다. effect의
            cleanup에서 멈춥니다.
          </p>
          <CodeBlock title="use-ref/interval-id/_components/slideshow-demos.tsx">{`
useEffect(() => () => window.clearInterval(timerRef.current), []);
`}</CodeBlock>
        </SubSection>
        <SubSection title="3. state에 담지 않는 이유">
          <p>
            <code>useState</code>에 담아도 정지는 됩니다. 하지만 ID는 화면에 나오지 않는데 저장할 때마다 렌더가 한 번 더 일어납니다.
            재생 중인지는 버튼 모양을 바꾸므로 state에 두고, ID만 ref에 둡니다.
          </p>
        </SubSection>
      </Section>

      <Section label="성과" title="정지를 누른 장면에서 멈춘다">
        <OutcomeTable
          columns={["지역 변수", "ref"]}
          rows={[
            {
              action: "재생하고 장면이 바뀐 뒤 정지한다",
              results: ["장면이 계속 넘어갑니다", "그 장면에서 멈춥니다"],
            },
            {
              action: "정지했다가 다시 재생한다",
              results: ["타이머가 하나 더 생겨 장면이 더 자주 바뀝니다", "타이머 하나로 다시 넘어갑니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              브라우저는 보이지 않는 탭의 타이머를 늦춥니다. 정확한 간격이 필요하면 지난 시각을 저장해 차이로 계산합니다.
            </li>
            <li>
              재생 여부가 props로 정해진다면 ref 없이 effect 안에서 타이머를 만들고 cleanup에서 멈추는 편이 짧습니다. effect와
              cleanup을 짝으로 쓰는 방법은{" "}
              <Link href="/topics/use-effect/dependencies" className={link}>
                31.1
              </Link>
              에 있습니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/use-ref" className={link}>
          ← 개요: useRef
        </Link>
        <Link href="/topics/use-ref/dom-focus" className={link}>
          다음: 포커스 옮기기 →
        </Link>
      </PostFooter>
    </article>
  );
}
