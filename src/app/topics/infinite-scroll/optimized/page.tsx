import Link from "next/link";
import {
  Callout,
  CodeBlock,
  MeasureNote,
  MetricTable,
  PostFooter,
  PostHeader,
  Section, SubSection,
  type Metric,
} from "@/components/post";
import { Term } from "@/components/term";
import { CHANGE, MEASURED, METRIC } from "../_components/metric-definitions";
import { OptimizedFeedDemo } from "./_components/optimized-feed";

const KEYS = ["domNodes", "stalls", "duplicates", "restoreGap"] as const;

const metrics: Metric[] = KEYS.map((key) => ({
  ...METRIC[key],
  before: MEASURED.naive[key],
  after: MEASURED.optimized[key],
  change: CHANGE[key],
}));

export default function InfiniteScrollOptimizedPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="무한 스크롤 · 02.2"
        title="가상화와 UX를 고려한 구현"
        summary="같은 피드를 IntersectionObserver, cursor, useInfiniteQuery, 가상화로 다시 구현했습니다. 600개를 불러온 뒤 DOM 노드는 4,855개에서 93개로, 카드 렌더는 13,206회에서 600회로 줄었습니다. 중복 게시물과 뒤로 가기 후 스크롤 위치가 초기화되는 문제도 사라졌습니다."
      />

      <Section label="문제" title="목록이 길어지면 느려지고 새 글이 등록되면 중복이 생긴다">
        <p>
          <Link href="/topics/infinite-scroll/naive" className="underline underline-offset-4">
            이전 글
          </Link>
          의 구현에는 문제가 네 가지 있었습니다. 불러온 카드가 전부 DOM에 남고 매 요청마다 전부 다시 렌더됐습니다(카드
          렌더 13,206회). 바닥에 닿은 뒤에야 요청해서 로딩을 28번 기다렸습니다.
          스크롤 도중 새 글이 등록되면 중복이 생겼고, 상세 화면에 다녀오면 맨 위로 돌아갔습니다. 요청이 실패해도
          사용자는 알 수 없었습니다.
        </p>
      </Section>

      <Section label="해결" title="다섯 가지를 바꾼다">
        <SubSection title="1. 다음 페이지를 불러오는 시점: sentinel을 IntersectionObserver로 감시한다">
          <p>
            목록 끝에 높이 1px짜리 요소(sentinel)를 두고, 이 요소가 스크롤 영역 아래 600px 안에 들어오면 다음 페이지를 요청합니다. 이 데모는 페이지 전체가 아니라 박스 안에서 스크롤되므로{" "}
            <code>root</code>에 그 박스를 지정해야 합니다. 아래는 sentinel을 감시하는 <code>useLoadMore</code> 훅의 구현입니다.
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
          <code>enabled</code>가 false가 되면 옵저버를 해제하고, 요청이 끝나 다시 true가 되면 옵저버를 새로 연결해 현재 상태를 확인합니다.
          이 조건 한 줄로 중복 요청 방지, 에러 시 자동 요청 중단, &quot;첫 페이지가 화면을 못 채운 경우&quot;를
          모두 다룹니다. 개발 모드의 StrictMode에서는 effect가 두 번 실행되므로 cleanup의{" "}
          <code>disconnect</code>를 빠뜨리면 옵저버가 중복됩니다.
        </p>

        <SubSection title="2. 데이터: cursor와 useInfiniteQuery">
          <p>
            마지막으로 받은 글의 id를 cursor로 보냅니다. 목록 앞에 새 글이 추가되어도 &quot;그 글 다음&quot; 위치는 변하지 않습니다. 요청 상태, 끝 감지, 취소, 캐시는
            useInfiniteQuery가 처리합니다. 아래는 cursor로 요청하는 <code>usePostFeed</code>와, 그 결과로 sentinel 감시를 켜고 끄는 코드입니다.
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
            TanStack Virtual의 <code>useVirtualizer</code>는 스크롤 위치를 보고 지금 그려야 할 항목의 인덱스와 위치를 계산합니다. 전체 높이만큼의 빈 영역을 만들고
            그 안에 항목을 절대 위치로 배치합니다. 카드는 <code>memo</code>로 감싸서 스크롤 중에 이미 그려진 카드가 다시 렌더되지 않게 합니다. <code>onOpen</code>을{" "}
            <code>useCallback</code>으로 고정하지 않으면 매번 새 함수가 만들어져 memo가 효과를 잃습니다.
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
          로딩 중에는 카드와 같은 높이(96px)의 스켈레톤을 보여 줍니다. 크기가 같아야 데이터가 들어올 때 레이아웃이
          흔들리지 않습니다. sentinel은 스켈레톤보다 아래에 둡니다.
        </p>

        <SubSection title="4. 뒤로 가기: 데이터는 캐시에, 스크롤 위치는 목록 밖에 저장한다">
          <p>
            QueryClient를 목록보다 위에 두면 목록이 언마운트돼도 불러온 페이지가 캐시에 남습니다. 카드를 누를 때 스크롤 위치를 부모 상태에 함께 저장하고, 돌아올 때{" "}
            <code>initialOffset</code>으로 넘깁니다. 캐시 덕분에 첫 렌더부터 600개 분량의 높이가 확보되어 있으므로 곧바로 그 위치에서 시작합니다.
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
          <code>staleTime</code>을 5분으로 두면 그 안에 돌아왔을 때 재요청 없이 캐시를 그대로 씁니다. 0(기본값)이면
          돌아올 때 불러온 페이지 전체를 순서대로 다시 요청합니다.
        </p>

        <SubSection title="5. 에러와 접근성">
          <p>
            요청이 실패하면 불러온 목록은 그대로 두고 하단에 &quot;다시
            시도&quot; 버튼을 보여 줍니다. <code>enabled</code>에 <code>!isError</code>가 있어 실패한 요청을 자동으로
            반복하지 않습니다. 목록에는 <code>role=&quot;feed&quot;</code>와 <code>aria-busy</code>를, 각 카드에는{" "}
            <code>aria-posinset</code>을 주고, 새 페이지가 붙으면{" "}
            <Term description="내용이 바뀌면 스크린 리더가 읽어 주는 영역. polite는 사용자가 하던 일을 마친 뒤에 읽습니다.">
              aria-live
            </Term>{" "}
            영역으로 &quot;게시물 30개를 더 불러와 총 N개입니다&quot;를 알립니다. 스크롤을 내리면 &quot;맨 위로&quot; 버튼이
            나타납니다.
          </p>
        </SubSection>

        <p>이전 글과 같은 네 가지를 해 보세요. 스크롤, 새 글 등록, 요청 실패 재현, 카드를 열었다가 뒤로 가기입니다.</p>
        <OptimizedFeedDemo />

        <Callout title="카드 높이가 제각각이라면">
          이 데모는 카드 높이가 고정이라 <code>estimateSize</code>만으로 위치를 계산할 수 있습니다. 높이가 내용에 따라
          달라지면 각 항목에 <code>ref={"{virtualizer.measureElement}"}</code>를 달아 실제 높이를 측정해야 합니다.
          이때는 추정값과 실제값이 달라 픽셀 위치가 어긋나므로, 스크롤 위치를 픽셀 대신 보던 항목의 인덱스로
          저장해 <code>scrollToIndex</code>로 복원하는 편이 안정적입니다.
        </Callout>
      </Section>

      <Section label="성과" title="DOM 노드는 98% 줄고, 중복과 스크롤 위치 초기화는 사라졌다">
        <p>
          게시물 600개를 50ms마다 100px씩 끝까지 스크롤하며 측정했습니다. 150개와 300개를 불러온 시점에 새 글 3개를 등록했고, 150번째 카드 근처에서 카드를 열었다가 뒤로 가서 위치를 쟀습니다.
        </p>
        <MetricTable metrics={metrics} beforeLabel="일반 구현" afterLabel="개선 구현" />
        <MeasureNote />
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>DOM 노드 4,855개 → 93개</strong>: 600개를 모두 불러온 뒤에도 DOM에는 화면에 걸친 카드
            5~6개와 overscan(위아래 5개씩)만 있습니다. 게시물이 6,000개가 되어도 이 수는 같습니다.
          </li>
          <li>
            <strong>카드 렌더 13,206회 → 600회</strong>: 카드마다 화면 근처에 들어올 때 정확히 한 번 렌더됐습니다.
            새 페이지가 붙거나 스크롤해도 이미 그려진 카드는 memo로 렌더를 건너뜁니다.
          </li>
          <li>
            <strong>바닥에서 로딩 대기 28번 → 0번</strong>: 600px 전에 요청을 시작해 사용자가 바닥에 닿기 전에 다음
            페이지가 붙습니다.
          </li>
          <li>
            <strong>중복 6개 → 0개</strong>: 같은 시점에 새 글 6개를 등록했지만 cursor는 영향을 받지 않았습니다.
          </li>
          <li>
            <strong>뒤로 가기 후 위치 오차 0px</strong>: 캐시된 20페이지를 그대로 쓰고 떠난 위치에서 다시
            시작했습니다. 재요청도 없었습니다.
          </li>
        </ul>

        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>스크롤 중 작업량은 늘었습니다.</strong> 일반 구현은 한 번 그린 카드를 브라우저가 스크롤만
              하면 됩니다. 가상화는 스크롤할 때마다 React가 카드를 새로 만들고 지웁니다. 스크립트와 레이아웃에 쓴 시간의 합이 일반 구현은 약 0.6초, 가상화는 약 1.7초입니다. 프레임을 놓칠 정도는 아니지만, 카드가 가볍고 600개뿐인 이 조건에서는 가상화가 CPU
              시간을 줄이지 못했습니다. 가상화의 이득은 DOM 크기와 메모리이며, 목록이 길고 카드가 무거울수록
              커집니다.
            </li>
            <li>
              <strong>JS 힙은 25%만 줄었습니다.</strong> 가상화는 DOM과 그에 딸린 객체만 줄입니다. 불러온 600개의
              데이터는 캐시에 계속 남습니다. 데이터까지 줄이려면 useInfiniteQuery의 <code>maxPages</code>로 유지할 페이지 수를
              제한하고, 위로 스크롤할 때 이전 페이지를 다시 불러오는 코드를 더해야 합니다.
            </li>
            <li>
              <strong>새 글은 보이지 않습니다.</strong> cursor는 중복을 막을 뿐, 그사이 등록된 글을 목록에 넣어
              주지 않습니다. &quot;새 글 N개 보기&quot; 같은 별도 갱신 UI가 필요합니다.
            </li>
            <li>
              <strong>위치 저장은 이 화면 안에서만 유효합니다.</strong> 데모는 스크롤 위치를 부모 컴포넌트 상태에
              둡니다. 실제 페이지 이동에서는 sessionStorage나 history state에 저장해야 새로고침·뒤로 가기에서도
              복원됩니다.
            </li>
            <li>
              <strong>무한 스크롤 자체의 한계는 남습니다.</strong> 푸터에 닿을 수 없고 Tab으로 목록을 벗어나기
              어렵습니다. 가상화하면 브라우저의 페이지 내 검색(Ctrl+F)도 DOM에 없는 항목을 찾지 못합니다.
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
