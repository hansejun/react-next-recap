import Link from "next/link";
import {
  Callout,
  CodeBlock,
  MetricTable,
  PostFooter,
  PostHeader,
  Section, SubSection,
  type Metric,
} from "@/components/post";
import { Term } from "@/components/term";
import { MEASURED, MEASUREMENT_ENV, METRIC } from "../_components/metric-definitions";
import { NaiveFeedDemo } from "./_components/naive-feed";

// 기준 페이지이므로 '측정값'과 '목표'를 비교한다
const GOAL = {
  domNodes: "불러온 수와 무관하게 일정",
  cardRenders: "600회 (카드당 1회)",
  triggerCalls: "요청 수에 비례",
  stalls: "0회",
  duplicates: "0개",
  restoreGap: "0px",
  restoreRequests: "0회",
} as const;

const metrics: Metric[] = (Object.keys(GOAL) as (keyof typeof GOAL)[]).map((key) => ({
  ...METRIC[key],
  before: MEASURED.naive[key],
  after: GOAL[key],
}));

export default function InfiniteScrollNaivePage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="무한 스크롤 · 02.1"
        title="일반적인 구현: scroll 이벤트와 offset"
        summary="scroll 이벤트로 바닥을 감지하고 offset으로 다음 페이지를 받아 전부 그리는, 가장 흔한 무한 스크롤이다. 처음 몇 페이지는 잘 동작하지만 목록이 길어지고 상황이 바뀌면 문제가 드러난다. 개선의 기준이 될 지표를 측정한다."
      />

      <Section label="문제" title="잘 되는 것처럼 보이지만">
        <p>아래 피드는 게시물 600개를 30개씩 불러온다. 다음 네 가지를 직접 해 보자.</p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            <strong>계속 스크롤한다.</strong> DOM 노드 수와 카드 렌더 횟수가 불러온 게시물 수보다 훨씬 빠르게
            늘어난다. 바닥에 닿을 때마다 &quot;불러오는 중...&quot;에서 잠깐씩 멈춘다.
          </li>
          <li>
            <strong>&quot;새 글 3개 등록&quot;을 누르고 더 스크롤한다.</strong> 이미 본 글 3개가 다음 페이지에 다시
            나타난다(붉게 표시).
          </li>
          <li>
            <strong>&quot;요청 실패 재현&quot;을 켜고 스크롤한다.</strong> 아무 안내 없이 목록이 멈춘다. 사용자는
            끝인지 오류인지 알 수 없다.
          </li>
          <li>
            <strong>몇 페이지 내려간 뒤 카드 제목을 눌렀다가 뒤로 간다.</strong> 목록이 맨 위에서 첫 페이지부터
            다시 시작한다.
          </li>
        </ol>
        <NaiveFeedDemo />
      </Section>

      <Section label="해결" title="원인 분석: 네 가지 문제의 출처">
        <SubSection title="1. 트리거: 스크롤하는 내내 계산한다">
          <p>
            scroll 이벤트는 스크롤이 일어날 때마다 발생한다. 핸들러는 매번 <code>scrollTop</code>, <code>clientHeight</code>,{" "}
            <code>scrollHeight</code>를 읽어 바닥까지 거리를 계산한다. 임계값 200px은 응답 시간 200ms 동안 스크롤되는 거리보다 짧아서, 사용자는 데이터보다 먼저 바닥에
            닿는다.
          </p>
        </SubSection>
        <CodeBlock title="naive/_components/naive-feed.tsx">{`
useEffect(() => {
  const el = containerRef.current;

  const onScroll = () => {
    // 스크롤할 때마다 레이아웃 값을 읽어 바닥 근처인지 계산한다
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 200) loadMore(); // [!code highlight]
  };

  loadMore(); // 첫 페이지
  el.addEventListener("scroll", onScroll);
  return () => el.removeEventListener("scroll", onScroll);
}, [loadMore]);
`}</CodeBlock>

        <SubSection title="2. 데이터: offset은 목록이 밀리면 틀린다">
          <p>
            지금까지 받은 개수를 offset으로 보낸다. 그사이 목록 앞에 새 글 3개가 끼어들면 서버 기준으로는 모든 글이 3칸씩 밀려 있으므로, 이미 받은 마지막 3개가 다음 페이지 앞머리에 다시
            온다. 요청 실패는 <code>catch</code>에서 콘솔에만 남기고 끝난다.
          </p>
        </SubSection>
        <CodeBlock title="naive/_components/naive-feed.tsx">{`
const loadMore = useCallback(async () => {
  if (request.current.loading || request.current.done) return; // 중복 요청 가드
  request.current.loading = true;
  setLoading(true);
  try {
    // 지금까지 받은 개수만큼 건너뛴다
    const page = await fetchPostsByOffset(request.current.offset); // [!code highlight]
    request.current.offset += page.items.length;
    request.current.done = !page.hasMore;
    setPosts((prev) => [...prev, ...page.items]);
    setHasMore(page.hasMore);
  } catch (error) {
    // 실패하면 기록만 남긴다. 사용자는 실패한 줄 모른다.
    console.error(error); // [!code highlight]
  } finally {
    request.current.loading = false;
    setLoading(false);
  }
}, []);
`}</CodeBlock>

        <SubSection title="3. 렌더링: 전부 그리고, 매번 전부 다시 그린다">
          <p>
            불러온 게시물을 모두 DOM에 둔다. 그리고 요청 한 번에 상태가 두 번 바뀌는데(<code>loading</code> 시작, 데이터 도착), 그때마다 이미 그려진 카드까지 전부 다시
            렌더된다. 카드가 <code>memo</code>로 감싸져 있지 않기 때문이다. 20번째 페이지를 받을 때는 카드 570개가 두 번씩 다시 렌더된다. 누적 렌더 횟수는 불러온 수의 제곱에
            비례한다.
          </p>
        </SubSection>
        <CodeBlock title="naive/_components/naive-feed.tsx" highlightLines={[4]}>{`
// posts나 loading이 바뀌면 모든 카드가 다시 렌더된다
<div ref={containerRef}>
  {posts.map((post, index) => (
    <PostCard key={post.id} post={post} index={index} onOpen={onOpen} />
  ))}
  {loading && <p>불러오는 중...</p>}
</div>
`}</CodeBlock>

        <SubSection title="4. 상태: 목록과 함께 사라진다">
          <p>
            게시물 배열과 스크롤 위치가 모두 목록 컴포넌트 안에 있다. 상세 화면으로 바뀌면서 목록이 언마운트되면 둘 다 사라지고, 돌아오면 빈 상태에서 다시 시작한다.
          </p>
        </SubSection>
        <CodeBlock title="naive/_components/naive-feed.tsx" highlightLines={[7]}>{`
const [openPost, setOpenPost] = useState(null);

// 상세 화면을 여는 순간 NaiveFeed가 언마운트되어 posts와 스크롤 위치가 사라진다
{openPost ? (
  <PostDetail post={openPost} onBack={() => setOpenPost(null)} />
) : (
  <NaiveFeed onOpen={setOpenPost} />
)}
`}</CodeBlock>

        <Callout title="해결 방향">
          트리거는 IntersectionObserver로, 페이지네이션은 cursor로, 요청과 캐시는 useInfiniteQuery로, 렌더링은
          가상화로 바꾼다. 스크롤 위치는 목록 바깥에 저장한다.{" "}
          <Link href="/topics/infinite-scroll/optimized" className="underline underline-offset-4">
            다음 글
          </Link>
          에서 하나씩 적용한다.
        </Callout>
      </Section>

      <Section label="성과" title="기준 지표 (Baseline)">
        <p>
          같은 시나리오를 Playwright로 재현해 측정한 값이다. 다음 글의 개선 결과와 비교하는 기준이 된다.
        </p>
        <MetricTable metrics={metrics} beforeLabel="측정값" afterLabel="목표" />
        <p className="text-xs text-neutral-500">측정 환경: {MEASUREMENT_ENV}</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            게시물 606개에 DOM 노드 {MEASURED.naive.domNodes}. 카드 하나가 요소 8개이므로 불러온 수에 정확히
            비례한다. 실제 서비스의 카드는 이보다 훨씬 무겁다.
          </li>
          <li>
            카드 렌더 {MEASURED.naive.cardRenders}는 필요한 횟수(606회)의 약 22배다. 대부분이 이미 그려진 카드를
            같은 내용으로 다시 렌더한 것이다.
          </li>
          <li>
            요청은 21번이면 충분한데 트리거 콜백은 {MEASURED.naive.triggerCalls} 실행됐다. 그리고도 바닥에{" "}
            {MEASURED.naive.stalls} 막혔다. 임계값이 짧아 요청이 늦게 시작되기 때문이다.
          </li>
          <li>
            스크롤 도중 새 글 6개가 등록되자 중복 6개가 그대로 화면에 나왔다. 뒤로 가기 후에는 떠나기 전
            위치({MEASURED.naive.restoreGap} 지점)를 잃고 맨 위로 돌아갔다.
          </li>
        </ul>
        <Callout title="이 데모에서 드러나지 않는 것">
          카드가 가벼워서 600개 정도로는{" "}
          <Term description="메인 스레드를 50ms 넘게 연속으로 점유한 작업. 이 동안 브라우저는 입력·스크롤·애니메이션을 처리하지 못한다.">
            Long Task
          </Term>
          나 눈에 띄는 프레임 저하가 생기지 않는다. 이미지가 들어간 무거운 카드, 수천 개의 항목, 저사양
          모바일에서는 같은 구조가 스크롤 버벅임과 메모리 부족으로 이어진다.
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/infinite-scroll" className="underline underline-offset-4">
          ← 무한 스크롤 개요
        </Link>
        <Link href="/topics/infinite-scroll/optimized" className="underline underline-offset-4">
          다음: 가상화와 UX를 고려한 구현 →
        </Link>
      </PostFooter>
    </article>
  );
}
