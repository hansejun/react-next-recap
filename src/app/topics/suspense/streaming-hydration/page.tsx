import Link from "next/link";
import { Callout, CodeBlock, MetricTable, PostFooter, PostHeader, Section, type Metric } from "@/components/post";
import { Term } from "@/components/term";
import { DemoFrame } from "../_components/demo-frame";
import { MEASURED, METRIC, PAGE_LOAD_ENV } from "../_components/metric-definitions";
import { HydrationWaterfall } from "./_components/hydration-waterfall";

const { blocking, streaming, replyDuring } = MEASURED.hydration;

const CHANGE: Record<keyof typeof blocking, string> = {
  htmlStart: "-46%",
  comments: "+5%",
  interactive: "-39%",
  firstLike: "-39%",
  clickTask: "-86% 이상",
  commentsHydrated: "-25%",
  lostWindow: "-71%",
};

const metrics: Metric[] = (Object.keys(CHANGE) as (keyof typeof blocking)[]).map((key) => ({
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
        summary={`Suspense 경계는 서버에서는 HTML을 나눠 보내는 단위이고, 브라우저에서는 하이드레이션을 나눠 하는 단위다. 무거운 댓글 목록을 경계로 감싸면 JS를 더 일찍 받기 시작해 버튼이 반응하는 시각이 ${blocking.interactive}에서 ${streaming.interactive}로 당겨지고, 눌러도 클릭이 사라지는 구간이 ${blocking.lostWindow}에서 ${streaming.lostWindow}로 줄어든다.`}
      />

      <Section label="문제" title="댓글 200개가 좋아요 버튼까지 붙잡는다">
        <p>
          후기 페이지다. 위쪽에 좋아요 버튼이 있고 아래에 댓글 200개가 있다. 댓글 조회는 800ms 걸리고, 댓글 컴포넌트는
          하나를 그리는 데 1.5ms씩 든다(200개면 300ms). 아래 페이지는 댓글을 기다린 뒤 HTML을 한 번에 보내고, 페이지
          전체를 한 번에 하이드레이션한다.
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
        <p>사용자 입장에서 두 가지 일이 일어난다.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>화면은 보이는데 아무것도 눌리지 않는다.</strong>{" "}
            <Term description="서버가 만든 HTML에 React가 이벤트 핸들러와 state를 연결해, 정적인 화면을 동작하는 앱으로 만드는 과정.">
              하이드레이션
            </Term>
            은 페이지 전체가 한 덩어리다. 댓글 200개까지 모두 끝나야 좋아요 버튼도 동작한다. 도중에 버튼을 누르면 React가
            서둘러 끝내려고 전체를 쉬지 않고 처리해 {blocking.clickTask} 동안 화면이 멈춘다.
          </li>
          <li>
            <strong>그 사이에 누른 클릭은 사라진다.</strong> 댓글이 보이고 {blocking.lostWindow} 동안은 React가 아직 클릭을
            듣지 않는다. 이때 &quot;답글&quot;을 누르면 아무 일도 일어나지 않고, 사용자는 다시 눌러야 한다.
          </li>
        </ul>
      </Section>

      <Section label="해결" title="경계 하나로 스트리밍과 하이드레이션을 함께 나눈다">
        <p>
          댓글 조회를 컴포넌트 안으로 옮기고 <code>{"<Suspense>"}</code>로 감싼다. 바뀐 것은 이것뿐이다.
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
          페이지를 여는 동안 일어난 일을 같은 시간 축에 놓았다. 맨 윗줄은 사용자가 겪는 상태, 그 아래는 원인이 된
          일들이다. <strong>붉은 구간이 어디서 줄었는지</strong> 보고, 아래 행에서 이유를 찾으면 된다.
        </p>
        <HydrationWaterfall />
        <p>이 경계 하나가 서버와 브라우저에서 각각 다른 일을 한다.</p>
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            <strong>서버: 스트리밍.</strong> 경계 바깥(글 머리, 좋아요 버튼)과 fallback을 즉시 보내고, 댓글 HTML은 준비되면
            같은 응답에 이어 보낸다. 셸에 스크립트 태그가 있어 브라우저는 댓글을 기다리는 동안 JS를 내려받는다. HTML이
            조각으로 도착하는 원리는{" "}
            <Link href="/topics/rendering/ssr" className="underline underline-offset-4">
              05.2 SSR 글
            </Link>
            에서 자세히 다룬다.
          </li>
          <li>
            <strong>브라우저: 경계별 하이드레이션.</strong> React는 경계 바깥을 먼저 하이드레이션한다. 좋아요 버튼은
            댓글과 상관없이 동작하기 시작한다. 댓글 경계는 그 뒤에 따로 하이드레이션한다. 그래서 좋아요를 눌러도 서둘러
            끝낼 것은 글 머리뿐이고, 댓글 200개는 끌려오지 않는다.
          </li>
          <li>
            <strong>브라우저: 클릭한 경계를 먼저.</strong> React가 동작하기 시작한 뒤라면, 아직 하이드레이션되지 않은
            댓글을 눌러도 React가 그 클릭을 기록해 두고 그 경계의 하이드레이션을 앞당긴다. 끝나면 기록해 둔 클릭을 다시 실행한다(
            <Term description="하이드레이션되지 않은 영역에서 일어난 이벤트를 React가 기록해 두었다가, 그 영역의 하이드레이션이 끝난 뒤 다시 전달하는 동작.">
              이벤트 재생
            </Term>
            ).
          </li>
        </ol>
        <p>
          두 페이지를 나란히 놓았다. &quot;다시 불러오기&quot;를 누르고 두 페이지의 &quot;상호작용 가능&quot; 시각을 비교해
          보자. 개발자 도구에서 네트워크와 CPU를 느리게 하면 차이가 커진다.
        </p>
        <DemoFrame variants={["hydration-blocking", "hydration-streaming"]} kind="hydration" height={400} />
        <Callout title="하이드레이션을 나누는 것은 경계다">
          React의 첫 하이드레이션은 경계가 없어도 약 5ms씩 나눠 실행된다. 차이는 <strong>순서와 범위</strong>다. 경계가
          있으면 바깥을 먼저 끝낼 수 있고, 사용자가 누른 덩어리만 앞당길 수 있다. 데이터가 이미 있어 스트리밍이 필요 없는
          페이지에서도 무거운 영역을 Suspense로 감쌀 이유가 된다.
        </Callout>
      </Section>

      <Section label="성과" title="상호작용 가능 39% 단축, 클릭이 사라지는 구간 71% 감소">
        <MetricTable metrics={metrics} beforeLabel="Suspense 없음" afterLabel="Suspense 경계" />
        <p className="text-xs text-neutral-500">
          측정 환경: {PAGE_LOAD_ENV} · 댓글 조회 800ms, 댓글 200개(렌더 1.5ms씩) · 첫 클릭 반응과 최장 작업은
          좋아요 버튼이 보이자마자 50ms마다 클릭 · 나머지는 아무것도 누르지 않고 측정
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>
              상호작용 가능 {blocking.interactive} → {streaming.interactive}
            </strong>
            : 줄어든 941ms 중 약 600ms는 JS를 일찍 받기 시작한 덕분이고, 나머지 약 340ms는 버튼이 댓글의 하이드레이션을
            기다리지 않게 된 몫이다.
          </li>
          <li>
            <strong>
              클릭이 사라지는 구간 {blocking.lostWindow} → {streaming.lostWindow}
            </strong>
            : 댓글이 보일 때쯤 JS도 거의 도착해 있어, 보이는 것과 동작하는 것 사이의 틈이 좁다.
          </li>
          <li>
            <strong>
              클릭이 일으킨 최장 작업 {blocking.clickTask} → {streaming.clickTask}
            </strong>
            : 좋아요를 눌러도 댓글 200개를 함께 끝낼 필요가 없다.
          </li>
        </ul>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>
                댓글은 조금 늦게 보인다({blocking.comments} → {streaming.comments}).
              </strong>{" "}
              데이터 조회는 빨라지지 않았고, 조각을 이어 붙이는 비용이 약간 더해졌다.
            </li>
            <li>
              <strong>클릭이 사라지는 구간은 없어지지 않았다.</strong> 댓글이 보이자마자(약 1,195ms) &quot;답글&quot;을 누르면
              두 방식 모두 5번 중 5번 사라졌다. React의 JS가 실행되기 전이기 때문이다. 셸의 JS를 작게 유지하는 것(06.1)이
              함께 필요하다.
            </li>
            <li>
              <strong>댓글 자체를 누르면 여전히 길게 막힌다.</strong> 하이드레이션 도중({replyDuring.clickedAt})에 누른
              &quot;답글&quot;은 사라지지 않았지만, 경계 전체를 쉬지 않고 끝내느라 {replyDuring.task}짜리 작업이 생겼고{" "}
              {replyDuring.handledAt}에야 처리되었다. 경계를 더 잘게(예: 댓글 20개 단위) 나누면 클릭한 부분만 먼저 끝낼 수
              있다.
            </li>
            <li>
              <strong>렌더 비용 자체는 그대로다.</strong> 댓글 200개를 렌더하는 300ms는 나뉘었을 뿐 없어지지 않았다.
              화면 밖 댓글은 가상화하거나 서버 컴포넌트로 두어 하이드레이션 대상에서 빼는 것이 근본적인 해결이다.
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
