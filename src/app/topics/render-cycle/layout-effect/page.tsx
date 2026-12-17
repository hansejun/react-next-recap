import Link from "next/link";
import { Callout, CodeBlock, MetricTable, PostFooter, PostHeader, Section, type Metric } from "@/components/post";
import { FlowPlayer } from "../_components/flow-player";
import { ENV, MEASURED, METRIC } from "../_components/metric-definitions";
import { PopoverDemo } from "./_components/popover-demo";
import { scenarios } from "./_components/scenarios";

const { opens, effect, layout } = MEASURED.popover;

const metrics: Metric[] = [
  { ...METRIC.wrongPaint, before: `${effect.wrong} / ${opens}회`, after: `${layout.wrong} / ${opens}회`, change: "-100%" },
  { ...METRIC.nextPaint, before: `${effect.nextPaint}ms`, after: `${layout.nextPaint}ms` },
];

const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const CHOICES: { work: string; hook: string; why: string }[] = [
  { work: "크기·위치를 재서 다시 배치 (툴팁, 팝오버)", hook: "useLayoutEffect", why: "고치기 전 모습이 보이면 안 된다." },
  { work: "스크롤 위치 맞추기·복원", hook: "useLayoutEffect", why: "옮기기 전 위치가 보이면 안 된다." },
  { work: "요청, 구독, 로깅, 분석", hook: "useEffect", why: "화면 모양과 상관없다. 페인트를 막을 이유가 없다." },
  { work: "props·state로 계산되는 값", hook: "둘 다 아님", why: "렌더 중에 계산하면 두 번째 렌더가 필요 없다." },
];

export default function LayoutEffectPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="렌더링 사이클 · 11.4"
        title="useLayoutEffect의 흐름"
        summary={`팝오버는 DOM에 들어간 뒤에야 크기를 알 수 있어서 렌더가 두 번 필요하다. 두 번의 렌더 사이에 프레임이 끼어들면 사용자는 잘못된 위치를 본다. 같은 코드를 useEffect에 두면 ${opens}번 중 ${effect.wrong}번, useLayoutEffect에 두면 ${layout.wrong}번 그려졌다.`}
      />

      <Section label="문제" title="팝오버가 아래에 잘려 떴다가 위로 튄다">
        <p>
          &quot;더보기&quot;를 누르면 메뉴가 버튼 아래에 열린다. 아래 공간이 모자라면 크기를 재서 위로 옮긴다. 크기를 재는
          코드를 <code>useEffect</code>에 두었다. 몇 번 열고 닫으며 순간적인 움직임을 보자.
        </p>
        <PopoverDemo variant="effect" />
        <p>한 프레임은 약 16ms라 놓치기 쉽다. 눈에 잘 안 보여도 기록과 횟수에는 남는다.</p>
      </Section>

      <Section label="해결" title="두 번째 렌더를 같은 태스크 안에서 끝낸다">
        <p>
          재고 다시 렌더하는 일 자체는 피할 수 없다. 바꿀 수 있는 것은 <strong>두 렌더 사이에 페인트가 들어올 수 있는지</strong>
          다.
        </p>
        <FlowPlayer scenarios={scenarios} caption="3번까지는 완전히 같다. 4번에서 부른 setState가 어디로 가는지가 갈림길이다." />
        <p>
          클릭에서 시작했으니 <code>useEffect</code>도 페인트 전에 실행된다. 그런데도 튀는 이유는 그 안에서 부른{" "}
          <code>setState</code>가 기본 우선순위를 받아 <strong>다음 태스크로 밀리기</strong> 때문이다.{" "}
          <code>useLayoutEffect</code>의 <code>setState</code>는 동기 우선순위라 커밋이 끝나는 자리에서 바로 이어진다.
        </p>
        <CodeBlock title="layout-effect/_components/popover-demo.tsx">{`
const [placement, setPlacement] = useState<"bottom" | "top">("bottom");

useEffect(() => { // [!code --]
useLayoutEffect(() => { // [!code ++]
  const popover = ref.current.getBoundingClientRect();
  const area = areaRef.current.getBoundingClientRect();
  // useLayoutEffect라면 페인트 전에 다시 렌더된다
  if (popover.bottom > area.bottom) setPlacement("top");
}, [areaRef]);
`}</CodeBlock>
        <PopoverDemo variant="layout" />
        <p>이번에는 렌더 1, 렌더 2, 커밋 2가 모두 첫 프레임보다 앞에 있다.</p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">하려는 일</th>
                <th className="py-2 pr-4 font-medium">쓸 곳</th>
                <th className="py-2 font-medium">이유</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {CHOICES.map((row) => (
                <tr key={row.work}>
                  <td className="py-3 pr-4 align-top">{row.work}</td>
                  <td className="py-3 pr-4 align-top font-mono text-xs font-medium">{row.hook}</td>
                  <td className="py-3 align-top text-neutral-600 dark:text-neutral-400">{row.why}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section label="성과" title={`잘못 그려진 횟수 ${effect.wrong}회 → ${layout.wrong}회`}>
        <MetricTable metrics={metrics} beforeLabel="useEffect" afterLabel="useLayoutEffect" />
        <p className="text-xs text-neutral-500">측정 환경: {ENV} · 실제 마우스 클릭으로 {opens}회 열기</p>
        <Callout title="이 깜빡임은 테스트에서 놓치기 쉽다">
          같은 데모를 스크립트의 <code>element.click()</code>으로 열었을 때는 20회 중 0~2회만 잘못 그려졌다. 실제 클릭
          뒤에는 Chrome이 화면 갱신을 서둘러 프레임이 먼저 오지만, 스크립트로 누르면 React의 다음 태스크가 대개 먼저
          실행되었다. 순서가 보장되지 않는 코드는 환경에 따라 다르게 보인다.
        </Callout>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>렌더는 여전히 두 번이다.</strong> 사라진 것은 중간 페인트지 중간 렌더가 아니다.
            </li>
            <li>
              <strong>페인트를 막는 시간이 생긴다.</strong> <code>useLayoutEffect</code>와 그 안에서 일으킨 렌더가 끝나야
              화면이 나온다. 여기서는 1ms도 안 걸려 차이가 없지만, 무거운 일을 넣으면 11.2처럼 화면이 멈춘다.
            </li>
            <li>
              <strong>서버 렌더에서는 실행되지 않는다.</strong> 처음부터 열려 있는 팝오버라면 하이드레이션 전까지 기본 위치가
              보인다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/render-cycle/transition" className="underline underline-offset-4">
          ← 이전: startTransition의 흐름
        </Link>
        <Link href="/topics/render-cycle/infinite-loop" className="underline underline-offset-4">
          다음: 무한 렌더링의 고리 →
        </Link>
      </PostFooter>
    </article>
  );
}
