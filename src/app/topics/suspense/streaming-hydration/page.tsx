import Link from "next/link";
import { Callout, CodeBlock, MetricTable, PostFooter, PostHeader, Section, type Metric } from "@/components/post";
import { Term } from "@/components/term";
import { DemoFrame } from "../_components/demo-frame";
import { MEASURED, METRIC, PAGE_LOAD_ENV } from "../_components/metric-definitions";
import { HydrationTimeline } from "./_components/hydration-timeline";

const { blocking, streaming, replyReplayed } = MEASURED.hydration;

const CHANGE: Record<keyof typeof blocking, string> = {
  htmlStart: "-54%",
  comments: "+4%",
  interactive: "-41%",
  firstLike: "-40%",
  longTask: "-82%",
  commentsHydrated: "-26%",
  lostClicks: "-5회",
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
        summary={`Suspense 경계는 서버에서는 HTML을 나눠 보내는 단위이고, 브라우저에서는 하이드레이션을 나눠 하는 단위다. 무거운 댓글 목록을 경계로 감싸면 버튼이 반응하는 시각이 ${blocking.interactive}에서 ${streaming.interactive}로, 메인 스레드를 막는 가장 긴 작업이 ${blocking.longTask}에서 ${streaming.longTask}로 줄고, 하이드레이션 전에 누른 클릭도 사라지지 않는다.`}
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
            은 페이지 전체가 한 덩어리다. 댓글 200개를 다시 렌더하는 {blocking.longTask}짜리 작업이 끝나야 좋아요
            버튼도 동작한다.
          </li>
          <li>
            <strong>그 사이에 누른 클릭은 사라진다.</strong> 댓글이 보이자마자 &quot;답글&quot;을 누르면 5번 중 5번 모두
            아무 일도 일어나지 않았다. 사용자는 다시 눌러야 한다.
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
        <p>이 경계 하나가 서버와 브라우저에서 각각 다른 일을 한다.</p>
        <HydrationTimeline />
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
            댓글과 상관없이 동작하기 시작한다. 댓글 경계는 그 뒤에 따로 하이드레이션하며, 이 작업은{" "}
            <strong>잘게 나눠서</strong> 한다. 중간중간 브라우저에 제어권을 돌려주므로 그사이에 들어온 클릭을 처리할 수
            있다.
          </li>
          <li>
            <strong>브라우저: 클릭한 경계를 먼저.</strong> 아직 하이드레이션되지 않은 댓글 경계 안을 누르면, React는 그
            클릭을 기록해 두고 그 경계의 하이드레이션을 앞당긴다. 끝나면 기록해 둔 클릭을 다시 실행한다(
            <Term description="하이드레이션되지 않은 영역에서 일어난 이벤트를 React가 기록해 두었다가, 그 영역의 하이드레이션이 끝난 뒤 다시 전달하는 동작.">
              이벤트 재생
            </Term>
            ). 그래서 클릭이 사라지지 않는다.
          </li>
        </ol>
        <p>
          두 페이지를 나란히 놓았다. &quot;다시 불러오기&quot;를 누른 뒤 댓글이 보이자마자 &quot;답글&quot;을 눌러
          보자. 왼쪽은 반응이 없고, 오른쪽은 잠시 뒤 &quot;닫기&quot;로 바뀐다.
        </p>
        <DemoFrame variants={["hydration-blocking", "hydration-streaming"]} kind="hydration" height={400} />
        <Callout title="하이드레이션을 나누는 것은 경계다">
          스트리밍이 필요 없는 경우에도 경계는 의미가 있다. 데이터가 이미 있어도 무거운 영역을 Suspense로 감싸면 그
          영역은 따로, 잘게 나눠 하이드레이션된다. 반대로 경계가 없으면 서버 렌더링이 아무리 빨라도 하이드레이션은
          페이지 전체가 한 번의 긴 작업이다.
        </Callout>
      </Section>

      <Section label="성과" title="상호작용 가능 41% 단축, 최장 Long Task 82% 감소, 유실 클릭 0회">
        <MetricTable metrics={metrics} beforeLabel="Suspense 없음" afterLabel="Suspense 경계" />
        <p className="text-xs text-neutral-500">
          측정 환경: {PAGE_LOAD_ENV} · 댓글 조회 800ms, 댓글 200개(렌더 1.5ms씩) · 첫 클릭 반응은 좋아요 버튼이
          보이자마자 50ms마다 클릭 · 답글 클릭은 댓글이 보인 직후 1회
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>
              최장 Long Task {blocking.longTask} → {streaming.longTask}
            </strong>
            : 댓글 하이드레이션 300ms가 여러 조각으로 나뉘었다. 하이드레이션이 진행 중이어도 입력이 오래 막히지 않는다.
          </li>
          <li>
            <strong>
              상호작용 가능 {blocking.interactive} → {streaming.interactive}
            </strong>
            : 좋아요 버튼은 댓글을 기다리지도, 댓글의 하이드레이션을 기다리지도 않는다.
          </li>
          <li>
            <strong>유실된 답글 클릭 5회 → 0회</strong>: 스트리밍 쪽 클릭(약 1,590ms)은 댓글 경계가 하이드레이션된 직후{" "}
            {replyReplayed}에 처리되었다.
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
              <strong>재생된 클릭도 기다린다.</strong> 클릭은 사라지지 않지만, 경계 전체(댓글 200개)를 하이드레이션한
              뒤에야 처리되어 약 350ms가 걸렸다. 경계를 더 잘게(예: 댓글 20개 단위) 나누면 클릭한 부분만 먼저 끝낼 수
              있다.
            </li>
            <li>
              <strong>JS가 실행되기 전의 클릭은 어떤 방식이든 사라진다.</strong> React가 이벤트를 듣기 시작하는 것은
              하이드레이션을 시작할 때다. 셸의 JS를 작게 유지하는 것(06.1)이 함께 필요하다.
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
