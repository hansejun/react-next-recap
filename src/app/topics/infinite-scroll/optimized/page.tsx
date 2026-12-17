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
import { CHANGE, MEASURED, MEASUREMENT_ENV, METRIC } from "../_components/metric-definitions";
import { OptimizedFeedDemo } from "./_components/optimized-feed";

type Key = keyof typeof CHANGE;

const toMetrics = (keys: Key[]): Metric[] =>
  keys.map((key) => ({
    ...METRIC[key],
    before: MEASURED.naive[key],
    after: MEASURED.optimized[key],
    change: CHANGE[key],
  }));

const improved = toMetrics([
  "domNodes",
  "cardRenders",
  "triggerCalls",
  "stalls",
  "scrollDuration",
  "duplicates",
  "restoreGap",
  "restoreRequests",
  "heap",
]);
const worsened = toMetrics(["scriptDuration", "layoutDuration"]);

export default function InfiniteScrollOptimizedPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="무한 스크롤 · 02.2"
        title="가상화와 UX를 고려한 구현"
        summary={`같은 피드를 IntersectionObserver, cursor, useInfiniteQuery, 가상화로 다시 구현한다. 600개를 불러온 뒤 DOM 노드는 ${MEASURED.naive.domNodes}에서 ${MEASURED.optimized.domNodes}로, 카드 렌더는 ${MEASURED.naive.cardRenders}에서 ${MEASURED.optimized.cardRenders}로 줄었고, 중복 게시물과 뒤로 가기 후 위치 소실이 사라졌다.`}
      />

      <Section label="문제" title="길어질수록, 상황이 바뀔수록 무너진다">
        <p>
          <Link href="/topics/infinite-scroll/naive" className="underline underline-offset-4">
            이전 글
          </Link>
          의 구현은 네 가지 문제가 있었다. 불러온 카드가 전부 DOM에 남고 매 요청마다 전부 다시 렌더됐으며(카드
          렌더 {MEASURED.naive.cardRenders}), 바닥에 닿은 뒤에야 요청해 스크롤이 {MEASURED.naive.stalls} 막혔다.
          스크롤 도중 새 글이 등록되면 중복이 생겼고, 상세 화면에 다녀오면 맨 위로 돌아갔다. 요청이 실패해도
          사용자는 알 수 없었다.
        </p>
      </Section>

      <Section label="해결" title="다섯 가지를 바꾼다">
        <SubSection title="1. 트리거: sentinel을 IntersectionObserver로 감시한다">
          <p>
            목록 끝에 높이 1px짜리 요소를 두고, 스크롤 영역 아래 600px 안에 들어오면 다음 페이지를 요청한다. 이 데모는 페이지 전체가 아니라 박스 안에서 스크롤되므로{" "}
            <code>root</code>에 그 박스를 지정해야 한다.
          </p>
        </SubSection>
        <CodeBlock title="optimized/_components/use-load-more.ts">{`
export function useLoadMore(onLoadMore, { enabled, pageCount, rootRef }) {
  const sentinelRef = useRef(null);
  const handleIntersect = useEffectEvent((isIntersecting) => {
    if (isIntersecting) onLoadMore();
  });

  useEffect(() => {
    const sentinel = sentinelRef.current;
    // 요청 중·에러·마지막 페이지에서는 감시하지 않는다
    if (!enabled || !sentinel) return; // [!code highlight]

    const observer = new IntersectionObserver(([entry]) => handleIntersect(entry.isIntersecting), {
      root: rootRef.current,
      // 바닥 600px 전에 미리 요청한다
      rootMargin: "0px 0px 600px 0px", // [!code highlight]
    });
    observer.observe(sentinel);
    return () => observer.disconnect();
    // 페이지가 늘 때마다 다시 연결한다. 화면이 덜 찼으면 연결 직후 콜백이 불려 또 불러온다.
  }, [enabled, pageCount, rootRef]); // [!code highlight]

  return sentinelRef;
}
`}</CodeBlock>
        <p>
          <code>enabled</code>가 false가 되면 옵저버를 해제하고, 요청이 끝나 다시 true가 되면 새로 연결하면서
          현재 상태를 확인한다. 중복 요청 방지, 에러 시 자동 요청 중단, &quot;첫 페이지가 화면을 못 채운 경우&quot;가
          이 한 줄의 조건으로 함께 처리된다. 개발 모드의 StrictMode에서는 effect가 두 번 실행되므로 cleanup의{" "}
          <code>disconnect</code>가 빠지면 옵저버가 중복된다.
        </p>

        <SubSection title="2. 데이터: cursor와 useInfiniteQuery">
          <p>
            마지막으로 받은 글의 id를 cursor로 보낸다. 목록 앞에 새 글이 끼어들어도 &quot;그 글 다음&quot;은 변하지 않는다. 요청 상태, 끝 감지, 취소, 캐시는
            useInfiniteQuery에 맡긴다.
          </p>
        </SubSection>
        <CodeBlock title="optimized/_components/optimized-feed.tsx">{`
function usePostFeed() {
  return useInfiniteQuery({
    queryKey: ["posts"],
    // signal: 언마운트되거나 queryKey가 바뀌면 진행 중인 요청을 취소한다
    queryFn: ({ pageParam, signal }) => fetchPostsByCursor(pageParam, signal), // [!code highlight]
    initialPageParam: null,
    // undefined를 반환하면 hasNextPage가 false가 된다
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });
}

const sentinelRef = useLoadMore(() => void fetchNextPage(), {
  // 요청 중·에러·마지막 페이지에서는 자동 요청을 멈춘다
  enabled: hasNextPage && !isFetching && !isError, // [!code highlight]
  pageCount,
  rootRef: scrollRef,
});
`}</CodeBlock>

        <SubSection title="3. 렌더링: 화면 근처만 그린다">
          <p>
            TanStack Virtual의 <code>useVirtualizer</code>가 스크롤 위치로부터 지금 그려야 할 항목의 인덱스와 위치를 계산해 준다. 전체 높이만큼의 빈 영역을 만들고
            그 안에 항목을 절대 위치로 배치한다. 카드는 <code>memo</code>로 감싸 스크롤 중에 이미 그려진 카드가 다시 렌더되지 않게 한다. <code>onOpen</code>을{" "}
            <code>useCallback</code>으로 고정하지 않으면 memo가 매번 깨진다.
          </p>
        </SubSection>
        <CodeBlock title="optimized/_components/optimized-feed.tsx" highlightLines={[13, 15]}>{`
const MemoPostCard = memo(PostCard);

const virtualizer = useVirtualizer({
  count: posts.length,
  getScrollElement: () => scrollRef.current,
  estimateSize: () => CARD_HEIGHT, // 카드 높이 96px
  overscan: 5, // 화면 위아래로 5개씩 더 그린다
  initialOffset, // 복원할 스크롤 위치
});

<div ref={scrollRef} className="h-full overflow-y-auto">
  <div role="feed" aria-busy={isFetchingNextPage} style={{ height: virtualizer.getTotalSize() }}>
    {virtualizer.getVirtualItems().map((item) => (
      <div key={posts[item.index].id} style={{ transform: \`translateY(\${item.start}px)\` }}>
        <MemoPostCard post={posts[item.index]} index={item.index} onOpen={handleOpen} />
      </div>
    ))}
  </div>
  {isFetchingNextPage && <CardSkeletons count={3} />}
  <div ref={sentinelRef} aria-hidden="true" />
</div>
`}</CodeBlock>
        <p>
          로딩 중에는 카드와 같은 높이(96px)의 스켈레톤을 보여 준다. 크기가 같아야 데이터가 들어올 때 레이아웃이
          튀지 않는다. sentinel은 스켈레톤보다 아래에 둔다.
        </p>

        <SubSection title="4. 뒤로 가기: 데이터는 캐시에, 위치는 목록 밖에">
          <p>
            QueryClient를 목록보다 위에 두면 목록이 언마운트돼도 불러온 페이지가 캐시에 남는다. 카드를 누를 때 스크롤 위치를 부모 상태에 함께 저장하고, 돌아올 때{" "}
            <code>initialOffset</code>으로 넘긴다. 캐시 덕분에 첫 렌더부터 600개 분량의 높이가 확보되어 있으므로 곧바로 그 위치에서 시작한다.
          </p>
        </SubSection>
        <CodeBlock title="optimized/_components/optimized-feed.tsx" highlightLines={[10]}>{`
const [view, setView] = useState({ post: null, scrollOffset: 0 });

// 떠날 때 스크롤 위치를 함께 저장한다
const handleOpen = useCallback((post, scrollOffset) => setView({ post, scrollOffset }), []); // [!code highlight]

<QueryClientProvider client={queryClient}>
  {view.post ? (
    <PostDetail post={view.post} onBack={() => setView((prev) => ({ ...prev, post: null }))} />
  ) : (
    <OptimizedFeed initialOffset={view.scrollOffset} onOpen={handleOpen} />
  )}
</QueryClientProvider>
`}</CodeBlock>
        <p>
          <code>staleTime</code>을 5분으로 두어 그 안에 돌아오면 재요청 없이 캐시를 그대로 쓴다. 0(기본값)이면
          돌아올 때 불러온 페이지 전체를 순서대로 다시 요청한다.
        </p>

        <SubSection title="5. 에러와 접근성">
          <p>
            요청이 실패하면 불러온 목록은 그대로 두고 하단에 &quot;다시
            시도&quot; 버튼을 보여 준다. <code>enabled</code>에 <code>!isError</code>가 있어 실패한 요청을 자동으로
            반복하지 않는다. 목록에는 <code>role=&quot;feed&quot;</code>와 <code>aria-busy</code>를, 각 카드에는{" "}
            <code>aria-posinset</code>을 주고, 새 페이지가 붙으면{" "}
            <Term description="내용이 바뀌면 스크린 리더가 읽어 주는 영역. polite는 사용자가 하던 일을 마친 뒤에 읽는다.">
              aria-live
            </Term>{" "}
            영역으로 &quot;게시물 30개를 더 불러와 총 N개입니다&quot;를 알린다. 조금 내려가면 &quot;맨 위로&quot; 버튼이
            나타난다.
          </p>
        </SubSection>

        <p>이전 글과 같은 네 가지를 해 보자. 스크롤, 새 글 등록, 요청 실패 재현, 카드를 열었다가 뒤로 가기.</p>
        <OptimizedFeedDemo />

        <Callout title="카드 높이가 제각각이라면">
          이 데모는 카드 높이가 고정이라 <code>estimateSize</code>만으로 위치를 계산할 수 있다. 높이가 내용에 따라
          달라지면 각 항목에 <code>ref={"{virtualizer.measureElement}"}</code>를 달아 실제 높이를 측정해야 한다.
          이때는 추정값과 실제값의 차이로 픽셀 위치가 흔들리므로, 스크롤 위치도 픽셀 대신 보던 항목의 인덱스로
          저장해 <code>scrollToIndex</code>로 복원하는 편이 안정적이다.
        </Callout>
      </Section>

      <Section label="성과" title="DOM 98% 감소, 중복과 위치 소실 제거">
        <MetricTable metrics={improved} beforeLabel="일반 구현" afterLabel="개선 구현" />
        <p className="text-xs text-neutral-500">측정 환경: {MEASUREMENT_ENV}</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>DOM 노드 {MEASURED.naive.domNodes} → {MEASURED.optimized.domNodes}</strong>: 600개를 모두
            불러온 뒤에도 DOM에는 화면에 걸친 카드 5~6개와 overscan(위아래 5개씩)만 있다. 게시물이 6,000개가
            되어도 이 수는 같다.
          </li>
          <li>
            <strong>카드 렌더 {MEASURED.naive.cardRenders} → {MEASURED.optimized.cardRenders}</strong>: 카드마다
            화면 근처에 들어올 때 정확히 한 번 렌더됐다. 새 페이지가 붙거나 스크롤해도 이미 그려진 카드는 memo로
            건너뛴다.
          </li>
          <li>
            <strong>스크롤 막힘 {MEASURED.naive.stalls} → {MEASURED.optimized.stalls}</strong>: 600px 전에 요청을
            시작해 사용자가 바닥에 닿기 전에 다음 페이지가 붙는다. 트리거 콜백은 {MEASURED.naive.triggerCalls}에서{" "}
            {MEASURED.optimized.triggerCalls}로 줄었다. 요청 한 번에 옵저버 재연결과 감지로 두 번 정도 불린다.
          </li>
          <li>
            <strong>중복 6개 → 0개</strong>: 같은 시점에 새 글 6개를 등록했지만 cursor는 영향을 받지 않았다.
          </li>
          <li>
            <strong>뒤로 가기 후 위치 오차 0px, 재요청 0회</strong>: 캐시된 20페이지를 그대로 쓰고 떠난 자리에서
            다시 시작했다.
          </li>
        </ul>

        <p>반대로 나빠진 지표도 있다.</p>
        <MetricTable metrics={worsened} beforeLabel="일반 구현" afterLabel="개선 구현" />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>스크롤 중 작업량은 늘었다.</strong> 일반 구현은 한 번 그린 카드를 브라우저가 그대로 스크롤만
              하면 되지만, 가상화는 스크롤할 때마다 React가 카드를 새로 만들고 지운다. 약 33초 동안의 합이
              1.7초가량이라 프레임을 놓칠 수준은 아니지만, 카드가 가볍고 600개뿐인 이 조건에서는 가상화가 CPU
              시간을 아껴 주지 않았다. 가상화의 이득은 DOM 크기와 메모리이며, 목록이 길고 카드가 무거울수록
              커진다.
            </li>
            <li>
              <strong>JS 힙은 25%만 줄었다.</strong> 가상화는 DOM과 그에 딸린 객체만 줄인다. 불러온 600개의
              데이터는 캐시에 계속 남는다. 데이터까지 줄이려면 useInfiniteQuery의 <code>maxPages</code>로 유지할 페이지 수를
              제한하고, 위로 스크롤할 때 이전 페이지를 다시 불러오는 처리를 더해야 한다.
            </li>
            <li>
              <strong>새 글은 보이지 않는다.</strong> cursor는 중복을 막을 뿐, 그사이 등록된 글을 목록에 넣어
              주지 않는다. &quot;새 글 N개 보기&quot; 같은 별도 갱신 UI가 필요하다.
            </li>
            <li>
              <strong>위치 저장은 이 화면 안에서만 유효하다.</strong> 데모는 스크롤 위치를 부모 컴포넌트 상태에
              둔다. 실제 페이지 이동에서는 sessionStorage나 history state에 저장해야 새로고침·뒤로 가기에서도
              복원된다.
            </li>
            <li>
              <strong>무한 스크롤 자체의 한계는 남는다.</strong> 푸터에 닿을 수 없고 Tab으로 목록을 벗어나기
              어렵다. 가상화하면 브라우저의 페이지 내 검색(Ctrl+F)도 DOM에 없는 항목을 찾지 못한다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/infinite-scroll/naive" className="underline underline-offset-4">
          ← 이전: 일반적인 구현
        </Link>
        <Link href="/topics/infinite-scroll" className="underline underline-offset-4">
          무한 스크롤 개요 →
        </Link>
      </PostFooter>
    </article>
  );
}
