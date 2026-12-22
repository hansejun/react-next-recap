import Link from "next/link";
import { Callout, CodeBlock, PostHeader, Section } from "@/components/post";
import { Term } from "@/components/term";
import { PaginationShiftDiagram } from "./_components/pagination-shift-diagram";
import { VirtualWindowDiagram } from "./_components/virtual-window-diagram";

// 구현할 때 챙길 항목과 두 구현의 차이
const CHECKLIST: { topic: string; naive: string; optimized: string }[] = [
  { topic: "언제 불러올지", naive: "scroll 이벤트에서 바닥까지 거리 계산", optimized: "sentinel + IntersectionObserver, 600px 전에 미리 요청" },
  { topic: "요청 제어", naive: "직접 만든 로딩 가드", optimized: "useInfiniteQuery (중복 방지, 취소, 캐시)" },
  { topic: "페이지네이션", naive: "offset", optimized: "cursor" },
  { topic: "렌더링", naive: "불러온 카드를 전부 DOM에 유지", optimized: "가상화 + memo" },
  { topic: "로딩 표시", naive: "\"불러오는 중...\" 한 줄", optimized: "카드와 같은 크기의 스켈레톤" },
  { topic: "뒤로 가기", naive: "첫 페이지, 맨 위로 초기화", optimized: "캐시로 데이터 유지 + 스크롤 위치 복원" },
  { topic: "에러", naive: "콘솔에만 기록", optimized: "자동 요청 중단 + 다시 시도 버튼" },
  { topic: "접근성", naive: "없음", optimized: "role=\"feed\", aria-busy, aria-live, 맨 위로 버튼" },
];

export default function InfiniteScrollOverviewPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="React · 무한 스크롤"
        title="무한 스크롤 (Infinite Scroll)"
        summary="'바닥에 닿으면 다음 페이지를 불러온다'는 한 줄짜리 기능처럼 보이지만, 요청 제어, 데이터 정합성, 렌더링 성능, 스크롤 위치 복원, 접근성까지 챙겨야 합니다. 흔히 작성하는 구현과 이를 모두 고려한 구현을 같은 목록으로 비교합니다."
      />

      <Section title="왜 따로 다루는가">
        <p>
          무한 스크롤의 기본 동작은 30줄이면 만듭니다. 문제는 잘 되는 경우만 확인하고 끝내기 쉽다는 점입니다.
          목록이 수백 개로 길어졌을 때, 스크롤하는 사이 새 글이 올라왔을 때, 요청이 실패했을 때, 상세 화면에
          다녀왔을 때는 문제가 생깁니다. 이 문제들은 직접 재현해 보기 전까지 드러나지 않습니다.
        </p>
        <p>
          그중에서도 구조적인 문제는 <strong>DOM이 계속 쌓인다</strong>는 점입니다. 페이지네이션은 페이지를 넘기면
          이전 항목이 사라지지만, 무한 스크롤은 사용자가 내려간 만큼 항목이 전부 남습니다. 그래서 저사양 기기에서는 스크롤이
          끊기고, 메모리가 부족해 탭이 종료되기도 합니다.
        </p>
      </Section>

      <Section title="한눈에 보기: DOM에 무엇이 남는가">
        <VirtualWindowDiagram />
        <p>
          <Term description="목록 전체의 높이만 확보해 두고, 현재 스크롤 위치 근처의 항목만 실제 DOM으로 렌더링하는 기법. windowing이라고도 부릅니다.">
            가상화
          </Term>
          는 목록 전체 높이만큼의 빈 영역을 만들어 스크롤바는 그대로 두고, 화면에 걸친 항목만 절대 위치로
          배치합니다. 스크롤하면 화면을 벗어난 항목을 제거하고 새로 들어온 항목을 그립니다. 화면 위아래로 몇 개를
          더 그려 두는{" "}
          <Term description="가상화에서 화면 밖 위아래로 미리 렌더링해 두는 여유 항목 수. 빠르게 스크롤할 때 빈 영역이 보이는 것을 줄여 줍니다.">
            overscan
          </Term>
          은 빠르게 스크롤해도 빈 영역이 보이지 않게 하는 여유분입니다.
        </p>
      </Section>

      <Section title="핵심 개념 1: 언제 불러올지">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700">
              <tr>
                <th className="py-2 pr-4 font-medium" />
                <th className="py-2 pr-4 font-medium">scroll 이벤트</th>
                <th className="py-2 font-medium">IntersectionObserver</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              <tr>
                <td className="py-3 pr-4 font-medium">실행 시점</td>
                <td className="py-3 pr-4">스크롤하는 내내</td>
                <td className="py-3">감시 요소의 보임 상태가 바뀔 때만</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">비용</td>
                <td className="py-3 pr-4">매번 scrollTop, scrollHeight 같은 레이아웃 값을 읽음</td>
                <td className="py-3">브라우저가 교차 여부를 비동기로 계산해 알려 줌</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">미리 불러오기</td>
                <td className="py-3 pr-4">임계값을 직접 계산</td>
                <td className="py-3">rootMargin으로 지정</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          목록 끝에 감시용 요소(
          <Term description="목록 맨 끝에 두는 빈 요소. 이 요소가 화면 근처에 들어오면 '끝에 가까워졌다'고 판단해 다음 페이지를 요청합니다.">
            sentinel
          </Term>
          )를 두고 보이는지만 확인하는 방식을 주로 씁니다. <code>rootMargin</code>으로 감지 영역을 아래로
          넓히면 바닥에 닿기 전에 요청을 시작하므로 사용자가 로딩 표시를 볼 일이 줄어듭니다. 아래는 sentinel이 화면 근처에 들어오면 다음 페이지를 불러오는 코드입니다.
        </p>
        <CodeBlock title="sentinel 감시">{`
const observer = new IntersectionObserver(
  ([entry]) => {
    if (entry.isIntersecting) loadMore();
  },
  // 바닥 600px 전에 감지한다
  { rootMargin: "0px 0px 600px 0px" }, // [!code highlight]
);
observer.observe(sentinel);
`}</CodeBlock>
      </Section>

      <Section title="핵심 개념 2: offset보다 cursor">
        <p>
          피드는 사용자가 읽는 동안에도 바뀝니다. offset은 &quot;앞에서 N개를 건너뛴다&quot;는 뜻이라 목록 앞에 글이
          추가되거나 삭제되면 기준 위치가 밀립니다. cursor는 &quot;마지막으로 받은 글 다음부터&quot;라서 영향이 없습니다.
        </p>
        <PaginationShiftDiagram />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700">
              <tr>
                <th className="py-2 pr-4 font-medium" />
                <th className="py-2 pr-4 font-medium">offset (?offset=30&amp;limit=30)</th>
                <th className="py-2 font-medium">cursor (?cursor=abc&amp;limit=30)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              <tr>
                <td className="py-3 pr-4 font-medium">새 글이 추가되면</td>
                <td className="py-3 pr-4">밀려서 같은 글이 또 옴</td>
                <td className="py-3">영향 없음</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">글이 삭제되면</td>
                <td className="py-3 pr-4">당겨져서 글 하나를 건너뜀</td>
                <td className="py-3">영향 없음</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">깊은 페이지</td>
                <td className="py-3 pr-4">DB가 앞부분을 세어야 해 느려짐</td>
                <td className="py-3">인덱스로 바로 찾아 속도가 일정함</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          offset을 쓸 수밖에 없다면 프론트에서 id 기준으로 중복을 제거하는 방어 코드를 두세요. 중복된 id는 React
          key 충돌도 일으킵니다.
        </p>
      </Section>

      <Section title="핵심 개념 3: 요청 제어">
        <p>무한 스크롤에서 버그가 가장 많이 나는 부분입니다. 아래 네 가지를 모두 다뤄야 합니다.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>중복 요청</strong>: 요청 중에 다음 페이지 요청이 다시 실행되면 같은 페이지를 두 번 받습니다.
          </li>
          <li>
            <strong>끝 감지</strong>: 다음 페이지가 없으면 요청을 멈추고 마지막임을 알립니다.
          </li>
          <li>
            <strong>조건 변경</strong>: 검색어나 필터가 바뀌면 목록을 버리고 첫 페이지부터 받습니다. 이전 조건의
            응답이 늦게 도착해 새 목록에 섞이는{" "}
            <Term description="여러 비동기 작업의 완료 순서에 따라 결과가 달라지는 문제(race condition). 먼저 보낸 요청의 응답이 나중에 도착하면 오래된 데이터가 최신 데이터를 덮어씁니다.">
              경쟁 상태
            </Term>
            를 막아야 합니다.
          </li>
          <li>
            <strong>언마운트</strong>: 화면을 떠나면 진행 중인 요청과 옵저버를 정리합니다.
          </li>
        </ul>
        <p>
          TanStack Query의 <code>useInfiniteQuery</code>가 이 중 대부분을 맡습니다. queryKey에 필터를 넣으면 조건별로
          캐시가 나뉘고, 요청 중복을 막아 주며 취소용 <code>signal</code>도 제공합니다. 아래 코드는 이 기능을 쓰는 예입니다.
        </p>
        <CodeBlock title="useInfiniteQuery로 요청 제어">{`
useInfiniteQuery({
  // 필터가 바뀌면 다른 캐시를 쓴다. 이전 조건의 응답이 섞이지 않는다.
  queryKey: ["posts", filter], // [!code highlight]
  // signal: 조건이 바뀌거나 언마운트되면 요청을 취소한다
  queryFn: ({ pageParam, signal }) => fetchPosts({ filter, cursor: pageParam, signal }),
  initialPageParam: null,
  // undefined를 반환하면 hasNextPage가 false가 된다 (끝 감지)
  getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined, // [!code highlight]
});
`}</CodeBlock>
      </Section>

      <Section title="핵심 개념 4: 스크롤 위치 복원">
        <p>
          50번째 카드를 눌러 상세 화면에 갔다가 돌아오면 목록이 맨 위로 돌아가 있습니다. 실무에서 가장 자주 나오는 불만입니다.
          목록이 언마운트되면서 데이터와 스크롤 위치가 함께 사라졌기 때문입니다. 복원하려면 두 가지가 모두
          필요합니다.
        </p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            <strong>데이터 유지</strong>: 돌아왔을 때 이전에 불러온 페이지가 그대로 있어야 합니다. 캐시가 목록
            컴포넌트보다 오래 유지되어야 합니다.
          </li>
          <li>
            <strong>위치 복원</strong>: 떠날 때 스크롤 위치(또는 보던 항목의 인덱스)를 저장했다가 데이터가 그려진
            뒤 그 위치로 이동합니다.
          </li>
        </ol>
        <p>상세 화면을 모달로 띄워 목록을 언마운트하지 않는 방법도 자주 씁니다.</p>
      </Section>

      <Section title="주의할 점">
        <Callout title="무한 스크롤이 항상 맞는 선택은 아니다">
          무한 스크롤에서는 푸터에 닿을 수 없고, &quot;3페이지의 두 번째 상품&quot;처럼 위치를 기억하거나 공유하기 어렵습니다. 키보드
          사용자는 Tab으로 목록을 벗어날 수 없고, 검색 엔진 크롤러는 스크롤하지 않습니다. 상품을 비교해야 하는 검색
          결과나 쇼핑 목록은 일반 페이지네이션이 나을 수 있습니다. 몇 페이지 뒤부터 &quot;더 보기&quot; 버튼으로
          바꾸는 절충안도 있습니다. 검색 노출이 중요하면 ?page=2 같은 페이지별 URL을 함께 제공하세요.
        </Callout>
        <Callout title="첫 페이지가 화면을 채우지 못하면 로딩이 멈춘다">
          큰 모니터에서는 첫 페이지를 받아도 sentinel이 여전히 보일 수 있습니다. IntersectionObserver는 보임
          상태가 <strong>바뀔 때만</strong> 콜백을 부릅니다. 그래서 sentinel이 계속 보이는 동안에는 콜백이 다시 불리지 않고 로딩이
          멈춥니다. 페이지가 추가될 때마다 옵저버를 다시 연결하면, 연결 직후 현재 상태로 콜백이 한 번 불려 해결됩니다.
        </Callout>
        <Callout title="실패한 요청이 무한 반복될 수 있다">
          요청이 실패한 뒤에도 sentinel은 계속 보입니다. 실패하면 다시 요청하는 구조라면 서버가 죽어 있는 동안
          요청을 끝없이 보냅니다. 에러 상태에서는 자동 요청을 멈추고 사용자가 다시 시도 버튼을 누를 때까지 기다리세요.
        </Callout>
        <Callout title="가상화는 비용이 있다">
          스크롤할 때마다 항목을 새로 만들고 지우므로 스크롤 중의 작업량은 오히려 늘어납니다. 항목 높이가
          제각각이면 실제 높이를 측정해야 해서 구현도 복잡해집니다. 목록이 수십 개에서 끝난다면 필요 없습니다.
        </Callout>
      </Section>

      <Section title="두 구현 비교">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700">
              <tr>
                <th className="py-2 pr-4 font-medium">항목</th>
                <th className="py-2 pr-4 font-medium">02.1 일반적인 구현</th>
                <th className="py-2 font-medium">02.2 개선한 구현</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {CHECKLIST.map((row) => (
                <tr key={row.topic}>
                  <td className="py-3 pr-4 font-medium">{row.topic}</td>
                  <td className="py-3 pr-4">{row.naive}</td>
                  <td className="py-3">{row.optimized}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="실습: 게시물 600개 피드로 비교하기">
        <p>
          응답에 200ms가 걸리는 API에서 게시물 600개를 30개씩 받아 오는 피드를 두 가지 방식으로 구현했습니다. 두
          글 모두 스크롤 도중 새 글이 등록되는 상황과 요청이 실패하는 상황을 버튼으로 재현할 수 있습니다.
        </p>
        <ol className="space-y-2">
          <li>
            <Link href="/topics/infinite-scroll/naive" className="underline underline-offset-4">
              02.1 일반적인 구현: scroll 이벤트와 offset
            </Link>
          </li>
          <li>
            <Link href="/topics/infinite-scroll/optimized" className="underline underline-offset-4">
              02.2 가상화와 UX를 고려한 구현
            </Link>
          </li>
        </ol>
      </Section>
    </article>
  );
}
