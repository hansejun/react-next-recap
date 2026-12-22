import Link from "next/link";
import { Callout, CodeBlock, MeasureNote, OutcomeTable, PostFooter, PostHeader, Section } from "@/components/post";
import { FlowPlayer } from "../_components/flow-player";
import { MEASURED } from "../_components/metric-definitions";
import { PopoverDemo } from "./_components/popover-demo";
import { scenarios } from "./_components/scenarios";

const { opens, effect, layout } = MEASURED.popover;

const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const CHOICES: { work: string; hook: string; why: string }[] = [
  { work: "크기·위치를 재서 다시 배치 (툴팁, 팝오버)", hook: "useLayoutEffect", why: "위치를 고치기 전 모습이 화면에 보이면 안 됨" },
  { work: "스크롤 위치 맞추기·복원", hook: "useLayoutEffect", why: "스크롤하기 전 위치가 화면에 보이면 안 됨" },
  { work: "요청, 구독, 로깅, 분석", hook: "useEffect", why: "화면 모양과 상관없어 페인트를 늦출 이유가 없음" },
  { work: "props·state로 계산되는 값", hook: "둘 다 아님", why: "렌더 중에 계산하면 두 번째 렌더가 필요 없음" },
];

export default function LayoutEffectPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="렌더링 사이클 · 11.4"
        title="useLayoutEffect의 흐름"
        summary={`팝오버는 DOM에 들어간 뒤에야 크기를 알 수 있어서 렌더가 두 번 필요합니다. 두 렌더 사이에 프레임이 그려지면 사용자는 잘못된 위치의 팝오버를 봅니다. 크기를 재는 코드를 useEffect에 두면 ${opens}번 중 ${effect.wrong}번, useLayoutEffect에 두면 ${layout.wrong}번 잘못된 위치가 그려졌습니다.`}
      />

      <Section label="문제" title="팝오버가 아래쪽에 잘린 채 나타났다가 위쪽으로 옮겨진다">
        <p>
          &quot;더보기&quot;를 누르면 메뉴가 버튼 아래에 열립니다. 아래 공간이 부족하면 메뉴 크기를 재서 위쪽으로 옮깁니다. 이 크기를 재는
          코드를 <code>useEffect</code>에 두었습니다. 몇 번 열고 닫으면서 메뉴 위치가 순간적으로 바뀌는지 보세요.
        </p>
        <PopoverDemo variant="effect" />
        <p>한 프레임은 약 16ms라 눈으로는 놓치기 쉽습니다. 눈에 보이지 않아도 기록과 횟수에는 남습니다.</p>
      </Section>

      <Section label="해결" title="두 번째 렌더를 같은 태스크 안에서 끝낸다">
        <p>
          크기를 재고 다시 렌더하는 일 자체는 피할 수 없습니다. 바꿀 수 있는 것은 <strong>두 렌더 사이에 페인트가 실행될 수 있는지</strong>
          입니다.
        </p>
        <FlowPlayer scenarios={scenarios} caption="3번까지는 두 탭이 완전히 같습니다. 4번에서 부른 setState가 어느 태스크에서 렌더되는지가 다릅니다." />
        <p>
          클릭에서 시작했으니 <code>useEffect</code>도 페인트 전에 실행됩니다. 그런데도 위치가 바뀌어 보이는 이유는 그 안에서 부른{" "}
          <code>setState</code>가 기본 우선순위를 받아 <strong>다음 태스크로 밀리기</strong> 때문입니다.{" "}
          <code>useLayoutEffect</code>의 <code>setState</code>는 동기 우선순위라 커밋이 끝난 직후 같은 태스크에서 바로 렌더됩니다. 아래는 훅을 바꾼 코드입니다.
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
        <p>이번에는 렌더 1, 렌더 2, 커밋 2가 모두 첫 프레임보다 앞에 있습니다. 아래 표에서 하려는 일별로 어느 훅을 쓸지 확인하세요.</p>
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

      <Section label="성과" title="팝오버가 잘못된 위치에 그려지지 않는다">
        <p>실제 마우스 클릭으로 팝오버를 20번 열고, 위치를 고치기 전 모습이 화면에 그려졌는지 확인했습니다.</p>
        <OutcomeTable
          columns={["useEffect", "useLayoutEffect"]}
          rows={[
            {
              action: "팝오버를 20번 엶",
              results: [
                "20번 모두 아래쪽에 잘린 모습이 한 프레임 그려진 뒤 위쪽으로 이동합니다",
                "잘린 모습은 한 번도 그려지지 않고, 위쪽으로 옮겨진 모습만 그려집니다",
              ],
            },
          ]}
        />
        <MeasureNote />
        <Callout title="이 현상은 스크립트로 클릭하는 테스트에서 놓치기 쉽다">
          같은 데모를 코드에서 <code>element.click()</code>으로 열었을 때는 20회 중 0~2회만 잘못 그려졌습니다. 실제 클릭
          뒤에는 Chrome이 화면 갱신을 서둘러 프레임이 먼저 그려지지만, 스크립트로 클릭하면 React의 다음 태스크가 대개 먼저
          실행됐습니다. 이처럼 순서가 보장되지 않는 코드는 환경에 따라 결과가 달라집니다.
        </Callout>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>렌더는 여전히 두 번입니다.</strong> 사라진 것은 두 렌더 사이의 페인트이고, 렌더 횟수는 그대로입니다.
            </li>
            <li>
              <strong>페인트가 늦어질 수 있습니다.</strong> <code>useLayoutEffect</code>와 그 안에서 일으킨 렌더가 끝나야
              화면이 그려집니다. 이 데모에서는 1ms도 걸리지 않아 차이가 없지만, 무거운 일을 넣으면 11.2처럼 화면이 멈춥니다.
            </li>
            <li>
              <strong>서버 렌더에서는 실행되지 않습니다.</strong> 처음부터 열려 있는 팝오버라면 하이드레이션 전까지 기본 위치에 보입니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/render-cycle/transition" className="underline underline-offset-4">
          ← 이전: startTransition의 흐름
        </Link>
        <Link href="/topics/render-cycle/infinite-loop" className="underline underline-offset-4">
          다음: 무한 렌더링: setState 위치별 증상과 해결 →
        </Link>
      </PostFooter>
    </article>
  );
}
