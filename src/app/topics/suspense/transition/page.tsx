import Link from "next/link";
import { Callout, CodeBlock, MeasureNote, MetricTable, PostFooter, PostHeader, Section, type Metric } from "@/components/post";
import { Term } from "@/components/term";
import { MEASURED, METRIC } from "../_components/metric-definitions";
import { TabDemo } from "./_components/tab-demo";

const { plain, transition } = MEASURED.tab;

const metrics: Metric[] = [
  { ...METRIC.hidden, before: plain.hidden, after: transition.hidden, change: "-100%" },
  { ...METRIC.heightChange, before: plain.heightChange, after: transition.heightChange, change: "-100%" },
];

const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

// 업데이트 종류에 따라 경계가 어떻게 동작하나
const BEHAVIOR: { update: string; firstMount: string; alreadyVisible: string }[] = [
  { update: "일반 업데이트 (setState)", firstMount: "fallback", alreadyVisible: "내용을 숨기고 fallback" },
  { update: "트랜지션 (startTransition)", firstMount: "fallback", alreadyVisible: "이전 내용을 유지하며 기다림" },
  { update: "useDeferredValue", firstMount: "fallback", alreadyVisible: "이전 값으로 그린 내용을 유지" },
];

export default function TransitionPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="Suspense · 06.4"
        title="트랜지션으로 이전 화면 유지하기"
        summary="이미 보이는 내용이 suspend하면, 일반 업데이트에서는 Suspense가 내용을 지우고 fallback을 보여 줍니다. 그래서 탭을 바꿀 때마다 702ms 동안 내용이 사라지고 화면 높이가 248px 변합니다. 상태 변경을 트랜지션으로 감싸면 React가 이전 화면을 유지한 채 새 화면을 준비합니다."
      />

      <Section label="문제" title="탭을 누를 때마다 내용이 사라졌다가 나타난다">
        <p>
          상품 정보 탭입니다. 각 탭의 내용은 <code>use(fetchTab(tab))</code>로 읽고, 처음 여는 탭은 700ms 걸려 받습니다.
          &quot;도구&quot; 탭을 눌러 보세요. 보고 있던 원두 목록이 &quot;불러오는 중...&quot;으로 바뀌고, 탭 영역이 줄었다가
          다시 늘어납니다. 탭 아래에 다른 내용이 있었다면 그 내용도 함께 위아래로 움직였을 것입니다.
        </p>
        <TabDemo variant="plain" />
        <p>
          원인은 Suspense의 기본 동작입니다. 상태가 바뀌어 경계 안의 컴포넌트가 suspend하면, React는 그 경계를
          fallback으로 바꿉니다. 처음 로딩이라면 맞는 동작입니다. 하지만 사용자가 읽고 있던 내용을 로딩 표시로 바꾸는
          것은 대개 원하는 동작이 아닙니다. 사용자에게 필요한 것은 클릭을 처리하는 중이라는 표시뿐입니다.
        </p>
      </Section>

      <Section label="해결" title="상태 변경을 트랜지션으로 감싸면 React가 이전 화면을 유지한다">
        <p>
          <code>startTransition</code>으로 감싼 상태 변경은 급하지 않은 업데이트로 표시됩니다. 이 업데이트가 이미 보이는
          경계를 suspend시키면, React는 fallback으로 바꾸지 않고 새 화면을 메모리에서 준비합니다. 화면에는 이전 탭이
          그대로 남고, 데이터가 도착하면 한 번에 바뀝니다. 기다리는 동안 <code>isPending</code>이 <code>true</code>이므로
          탭 옆에 작은 표시를 하고 내용을 흐리게 합니다. 아래 코드는 탭을 바꾸는 핸들러를 트랜지션으로 감싼 부분입니다.
        </p>
        <CodeBlock title="transition/_components/tab-demo.tsx">{`
const [isPending, startTransition] = useTransition();

const handleSelect = (next: TabId) => {
  setTab(next); // [!code --]
  // 새 탭 데이터가 준비될 때까지 지금 탭 내용을 그대로 둔다
  startTransition(() => setTab(next)); // [!code ++]
};

// ...
<div className={isPending ? "opacity-50" : ""}>
  <Suspense fallback={<PanelFallback />}>
    <TabPanel tab={tab} />
  </Suspense>
</div>
`}</CodeBlock>
        <TabDemo variant="transition" />
        <p>
          Suspense 경계와 fallback은 그대로입니다. fallback은 여전히 <strong>처음 로딩</strong>에 필요합니다. 트랜지션은 이미 보이는 내용에만 적용됩니다. 아래 표는 업데이트 종류별 동작을 정리합니다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">업데이트</th>
                <th className="py-2 pr-4 font-medium">경계가 처음 나타날 때</th>
                <th className="py-2 font-medium">이미 보이는 경계가 suspend할 때</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {BEHAVIOR.map((row) => (
                <tr key={row.update}>
                  <td className="py-3 pr-4 font-medium">{row.update}</td>
                  <td className="py-3 pr-4">{row.firstMount}</td>
                  <td className="py-3">{row.alreadyVisible}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Callout title="Next.js의 페이지 이동은 이미 트랜지션이다">
          <code>{"<Link>"}</code>와 <code>router.push</code>는 내부적으로 트랜지션으로 이동합니다. 그래서 이동할 페이지의
          서버 컴포넌트가 준비되는 동안 현재 페이지가 그대로 남습니다. 다만 이동할 경로에 <code>loading.tsx</code>가
          있으면 그것이 새 경계가 되어 즉시 보입니다. 새로 나타나는 경계에는 트랜지션에서도 fallback이 보이기 때문입니다.
        </Callout>
        <p>
          입력처럼 상태 변경을 직접 감쌀 수 없는 경우에는 <code>useDeferredValue</code>를 씁니다. 검색어는 즉시 반영하고,
          결과 목록은 지연된 값으로 렌더하면 새 결과가 준비될 때까지 이전 결과가 남습니다(
          <Link href="/topics/concurrent" className="underline underline-offset-4">
            동시성 기능 주제
          </Link>
          ).
        </p>
      </Section>

      <Section label="성과" title="탭을 바꿔도 내용이 사라지지 않고 높이가 변하지 않는다">
        <p>
          탭 데이터 응답을 700ms 늦추고, &quot;원두&quot; 탭에서 &quot;도구&quot; 탭으로 한 번 바꾸며 쟀습니다.
        </p>
        <MetricTable metrics={metrics} beforeLabel="setTab으로 전환" afterLabel="startTransition으로 전환" />
        <MeasureNote />
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>내용이 가려진 시간 702ms → 0ms</strong>: 사용자는 기다리는 동안에도 보던 내용을 계속 읽을 수 있습니다.
          </li>
          <li>
            <strong>높이 변화 248px → 0px</strong>
            : 탭 영역이 fallback 높이(80px)로 124px 줄었다가 다시 124px 늘어나던 변화가 사라졌습니다. 페이지에서는{" "}
            <Term description="Cumulative Layout Shift. 사용자가 예상하지 못한 레이아웃 이동의 누적값. Core Web Vitals 지표이며 0.1 이하면 '좋음'입니다.">
              CLS
            </Term>{" "}
            감소로 이어집니다.
          </li>
        </ul>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>새 탭이 보이는 시각은 빨라지지 않았습니다(707ms → 736ms).</strong>{" "}
              데이터를 기다리는 시간은 같고, 트랜지션 렌더가 29ms 더 걸렸습니다. 기다리는 시간을 줄이려면 탭에 마우스를 올릴 때
              미리 받는 방법(06.3의 미리 받기)을 함께 씁니다.
            </li>
            <li>
              <strong>클릭 직후의 반응은 직접 만들어야 합니다.</strong> 이전 화면이 그대로 남아 있으므로 아무 표시가 없으면
              클릭이 무시된 것처럼 보입니다. 그래서 <code>isPending</code>으로 로딩 표시를 달아야 합니다.
            </li>
            <li>
              <strong>오래 걸리면 이전 화면이 계속 남습니다.</strong> 수 초가 걸린다면 이전 내용을 계속 보여 주는 쪽이 오히려
              혼란스럽습니다. 그때는 탭 내용에 <code>key</code>를 주어 새 경계로 만들고 fallback을 보여 주는 편이 낫습니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/suspense/resource-loading" className="underline underline-offset-4">
          ← 이전: 리소스 로딩
        </Link>
        <Link href="/topics/suspense/third-party-init" className="underline underline-offset-4">
          다음: 서드파티 SDK의 비동기 초기화 →
        </Link>
      </PostFooter>
    </article>
  );
}
