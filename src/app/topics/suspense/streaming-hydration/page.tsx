import Link from "next/link";
import { Callout, CodeBlock, MeasureNote, MetricTable, PostFooter, PostHeader, Section, type Metric } from "@/components/post";
import { Term } from "@/components/term";
import { DemoFrame } from "../_components/demo-frame";
import { MEASURED, METRIC } from "../_components/metric-definitions";
import { HydrationWaterfall } from "./_components/hydration-waterfall";

const { blocking, streaming } = MEASURED.hydration;

const CHANGE: Record<"interactive" | "clickTask" | "lostWindow", string> = {
  interactive: "-39%",
  clickTask: "-86% 이상",
  lostWindow: "-71%",
};

const metrics: Metric[] = (Object.keys(CHANGE) as (keyof typeof CHANGE)[]).map((key) => ({
  ...METRIC[key],
  before: blocking[key],
  after: streaming[key],
  change: CHANGE[key],
}));

export default function StreamingHydrationPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="Suspense · 06.2"
        title="스트리밍 SSR과 선택적 하이드레이션"
        summary="Suspense 경계는 서버에서는 HTML을 나눠 보내는 단위이고, 브라우저에서는 하이드레이션을 나눠 하는 단위입니다. 무거운 댓글 목록을 Suspense 경계로 감싸면 JS를 더 일찍 받기 시작합니다. 그래서 버튼이 반응하는 시각이 2,407ms에서 1,466ms로 앞당겨지고, 클릭이 무시되는 구간이 922ms에서 269ms로 줄어듭니다."
      />

      <Section label="문제" title="댓글 200개가 끝나야 좋아요 버튼이 동작한다">
        <p>
          후기 페이지입니다. 위쪽에 좋아요 버튼이 있고 아래에 댓글 200개가 있습니다. 댓글 조회는 800ms 걸리고, 댓글 컴포넌트는
          하나를 렌더하는 데 1.5ms씩 듭니다(200개면 300ms). 아래 코드의 페이지는 댓글 조회가 끝난 뒤에 HTML을 한 번에 보내고, 페이지
          전체를 한 번에 하이드레이션합니다.
        </p>
        <CodeBlock title="demo/suspense/hydration-blocking/page.tsx">{`
export default async function HydrationBlockingPage() {
  await connection();
  // 댓글을 다 받아야 아래 JSX로 넘어간다
  const comments = await getComments(); // [!code highlight]

  return (
    <div>
      <PostHeader />
      <CommentList comments={comments} />
    </div>
  );
}
`}</CodeBlock>
        <DemoFrame variants={["hydration-blocking"]} kind="hydration" height={400} />
        <p>사용자는 이 페이지에서 두 가지 현상을 겪습니다.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>화면은 보이는데 버튼이 동작하지 않습니다.</strong>{" "}
            <Term description="서버가 만든 HTML에 React가 이벤트 핸들러와 state를 연결해, 정적인 화면을 동작하는 앱으로 만드는 과정.">
              하이드레이션
            </Term>
            은 페이지 전체를 한 번에 합니다. 댓글 200개까지 모두 끝나야 좋아요 버튼도 동작합니다. 하이드레이션 도중에 버튼을 누르면 React가
            전체를 쉬지 않고 하이드레이션해 서둘러 끝내려 하므로, 361ms 동안 화면이 멈춥니다.
          </li>
          <li>
            <strong>그 사이에 누른 클릭은 무시됩니다.</strong> 댓글이 보이고 나서 922ms 동안은 React가 아직 클릭 이벤트를
            받지 않습니다. 이때 &quot;답글&quot;을 누르면 아무 일도 일어나지 않아서, 사용자는 다시 눌러야 합니다.
          </li>
        </ul>
      </Section>

      <Section label="해결" title="Suspense 경계 하나로 스트리밍과 하이드레이션을 나눈다">
        <p>
          댓글 조회를 컴포넌트 안으로 옮기고 <code>{"<Suspense>"}</code>로 감쌉니다. 바뀐 것은 이것뿐입니다.
        </p>
        <CodeBlock title="demo/suspense/hydration-streaming/page.tsx" highlightLines={[10, 11, 12]}>{`
async function Comments() {
  await connection();
  return <CommentList comments={await getComments()} />;
}

export default function HydrationStreamingPage() {
  return (
    <div>
      <PostHeader />
      <Suspense fallback={<CommentsSkeleton />}>
        <Comments />
      </Suspense>
    </div>
  );
}
`}</CodeBlock>
        <p>
          아래 도식은 두 페이지를 여는 동안 일어난 일을 같은 시간 축에 그립니다. 맨 윗줄은 사용자가 겪는 상태이고, 그 아래는 원인이 된
          일들입니다. <strong>붉은 구간이 어디서 줄었는지</strong> 보고, 아래 행에서 이유를 찾으세요.
        </p>
        <HydrationWaterfall />
        <p>이 경계 하나가 서버와 브라우저에서 각각 다른 일을 합니다.</p>
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            <strong>서버: 스트리밍.</strong> 서버는 경계 바깥(글 머리, 좋아요 버튼)과 fallback을 즉시 보내고, 댓글 HTML은 준비되면
            같은 응답에 이어서 보냅니다. 먼저 보낸 HTML에 스크립트 태그가 있으므로 브라우저는 댓글을 기다리는 동안 JS를 내려받습니다. HTML이
            조각으로 도착하는 원리는{" "}
            <Link href="/topics/rendering/ssr" className="underline underline-offset-4">
              05.2 SSR 글
            </Link>
            에서 설명합니다.
          </li>
          <li>
            <strong>브라우저: 경계별 하이드레이션.</strong> React는 경계 바깥을 먼저 하이드레이션합니다. 그래서 좋아요 버튼은
            댓글과 상관없이 동작하기 시작합니다. 댓글 경계는 그 뒤에 따로 하이드레이션합니다. 좋아요를 눌러도 서둘러
            끝낼 것은 글 머리뿐이고, 댓글 200개는 함께 하이드레이션하지 않습니다.
          </li>
          <li>
            <strong>브라우저: 클릭한 경계를 먼저.</strong> React가 동작하기 시작한 뒤라면, 아직 하이드레이션되지 않은
            댓글을 눌러도 React가 그 클릭을 기록해 두고 그 경계의 하이드레이션을 앞당깁니다. 하이드레이션이 끝나면 기록해 둔 클릭을 다시 실행합니다(
            <Term description="하이드레이션되지 않은 영역에서 일어난 이벤트를 React가 기록해 두었다가, 그 영역의 하이드레이션이 끝난 뒤 다시 전달하는 동작.">
              이벤트 재생
            </Term>
            ).
          </li>
        </ol>
        <p>
          왼쪽은 Suspense가 없는 페이지이고, 오른쪽은 Suspense 경계가 있는 페이지입니다. &quot;다시 불러오기&quot;를 누르고 두 페이지의 &quot;상호작용 가능&quot; 시각을 비교하세요. 개발자 도구에서 네트워크와 CPU를 느리게 하면 차이가 커집니다.
        </p>
        <DemoFrame variants={["hydration-blocking", "hydration-streaming"]} kind="hydration" height={400} />
        <Callout title="경계가 없어도 하이드레이션은 나뉘지만, 순서와 범위가 다르다">
          React의 첫 하이드레이션은 경계가 없어도 약 5ms씩 나눠 실행됩니다. 차이는 <strong>순서와 범위</strong>입니다. 경계가
          있으면 바깥을 먼저 끝낼 수 있고, 사용자가 누른 경계만 앞당길 수 있습니다. 그래서 데이터가 이미 있어 스트리밍이 필요 없는
          페이지에서도 무거운 영역은 Suspense로 감싸는 편이 좋습니다.
        </Callout>
      </Section>

      <Section label="성과" title="버튼이 일찍 반응하고, 클릭이 무시되는 구간이 짧아졌다">
        <p>
          댓글 조회를 800ms 늦추고 댓글 200개(렌더 1.5ms씩)를 둔 페이지를, 느린 4G 수준 네트워크에 CPU를 4배 늦춘 환경에서 열었습니다. 클릭이 일으킨 최장 작업은 좋아요 버튼이 보이자마자 50ms마다 눌러서 쟀습니다.
        </p>
        <MetricTable metrics={metrics} beforeLabel="Suspense 없음" afterLabel="Suspense 경계" />
        <MeasureNote />
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>상호작용 가능 2,407ms → 1,466ms</strong>
            : 줄어든 941ms 중 약 600ms는 JS를 일찍 받기 시작한 효과입니다. 나머지 약 340ms는 버튼이 댓글의 하이드레이션을
            기다리지 않게 된 효과입니다.
          </li>
          <li>
            <strong>클릭이 무시되는 구간 922ms → 269ms</strong>
            : 댓글이 보일 때쯤 JS도 거의 도착해 있어서, 화면에 보이고 나서 동작하기까지의 시간이 짧아집니다.
          </li>
          <li>
            <strong>클릭이 일으킨 최장 작업 361ms → 50ms 미만</strong>
            : 좋아요를 눌러도 댓글 200개를 함께 하이드레이션할 필요가 없습니다.
          </li>
        </ul>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>댓글이 52ms 늦게 보입니다(1,117ms → 1,169ms).</strong>{" "}
              데이터 조회는 빨라지지 않았고, HTML 조각을 이어 붙이는 비용이 더해졌습니다.
            </li>
            <li>
              <strong>클릭이 무시되는 구간은 없어지지 않았습니다.</strong> 댓글이 보이자마자(약 1,195ms) &quot;답글&quot;을 누르면
              두 방식 모두 5번 중 5번 무시되었습니다. React의 JS가 실행되기 전이기 때문입니다. 초기 JS를 작게 유지하는 방법(06.1)을
              함께 써야 합니다.
            </li>
            <li>
              <strong>댓글을 누르면 여전히 오래 멈춥니다.</strong> 하이드레이션 도중(1,490ms)에 누른
              &quot;답글&quot;은 무시되지 않았지만, 경계 전체를 쉬지 않고 하이드레이션하느라 343ms짜리 작업이 생겼습니다. 그래서{" "}
              1,837ms에야 클릭이 반영되었습니다. 경계를 더 잘게(예: 댓글 20개 단위) 나누면 클릭한 부분만 먼저 끝낼 수
              있습니다.
            </li>
            <li>
              <strong>렌더 비용 자체는 그대로입니다.</strong> 댓글 200개를 렌더하는 300ms는 나뉘었을 뿐 줄지 않았습니다.
              화면 밖 댓글은 가상화하거나 서버 컴포넌트로 두어 하이드레이션 대상에서 빼야 비용이 줄어듭니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/suspense/code-splitting" className="underline underline-offset-4">
          ← 이전: 코드 스플리팅
        </Link>
        <Link href="/topics/suspense/resource-loading" className="underline underline-offset-4">
          다음: 리소스 로딩 →
        </Link>
      </PostFooter>
    </article>
  );
}
