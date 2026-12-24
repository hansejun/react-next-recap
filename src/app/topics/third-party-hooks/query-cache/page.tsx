import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { CachedDemo, SeparateDemo } from "./_components/room-demos";

const link = "underline underline-offset-4";

export default function QueryCachePage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="서드파티 훅 · 37.2"
        title="TanStack Query로 서버 데이터 함께 쓰기"
        summary="회의실을 추가하면 목록은 3개가 되는데 머리글의 개수는 2개로 남습니다. 두 화면이 같은 데이터를 따로 요청해 따로 저장했기 때문입니다. TanStack Query는 쿼리 키가 같은 화면에 캐시 하나를 나눠 줍니다."
      />

      <Section label="문제" title="회의실을 추가해도 머리글의 개수가 그대로다">
        <p>머리글과 목록이 각자 <code>useEffect</code>로 회의실 목록을 요청하고 <code>useState</code>에 저장합니다.</p>
        <SeparateDemo />
        <p>
          추가한 회의실은 목록의 state에만 들어갑니다. 머리글은 새로고침해야 바뀝니다. 같은 목록을 두 번 요청한 것도 낭비입니다.
          개발 모드에서는 effect가 두 번 실행되어 요청 수가 더 많게 나옵니다.
        </p>
      </Section>

      <Section label="해결" title="쿼리 키로 캐시를 나눠 쓴다">
        <SubSection title="1. 앱을 Provider로 감싼다">
          <p>
            <code>QueryClient</code>는 받은 데이터를 저장하는 객체입니다. 컴포넌트 안에서 만들 때는 <code>useState</code>로 한 번만
            만듭니다. 렌더마다 만들면 캐시도 매번 비워집니다.
          </p>
          <CodeBlock title="third-party-hooks/query-cache/_components/room-demos.tsx">{`
function Provider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
`}</CodeBlock>
        </SubSection>
        <SubSection title="2. 두 화면이 같은 키로 읽는다">
          <CodeBlock title="third-party-hooks/query-cache/_components/room-demos.tsx">{`
// server.fetchRooms(): 회의실 이름 배열을 요청한다
const roomsQuery = {
  queryKey: ["rooms"], // [!code highlight]
  queryFn: () => server.fetchRooms(),
  staleTime: 60_000, // 1분 동안은 새 데이터로 보고 다시 요청하지 않는다
};

const badge = useQuery(roomsQuery); // 머리글
const list = useQuery(roomsQuery); // 목록
`}</CodeBlock>
          <p>
            같은 키의 요청이 진행 중이면 새로 보내지 않고 결과를 함께 기다립니다. <code>staleTime</code>의 기본값은 0입니다. 그대로
            두면 화면이 새로 마운트될 때마다 캐시를 먼저 보여 주고 뒤에서 다시 요청합니다.
          </p>
        </SubSection>
        <SubSection title="3. 추가한 뒤 캐시를 바꾼다">
          <CodeBlock title="third-party-hooks/query-cache/_components/room-demos.tsx">{`
const queryClient = useQueryClient();
const add = useMutation({
  mutationFn: (room: string) => server.addRoom(room), // 서버에 추가하고 이름을 돌려받는다
  onSuccess: (added) => {
    queryClient.setQueryData<string[]>(["rooms"], (prev) => [...(prev ?? []), added]); // [!code highlight]
  },
});

// 버튼의 onClick
add.mutate("북악");
`}</CodeBlock>
          <p>
            캐시가 바뀌면 그 키를 읽는 컴포넌트가 모두 다시 렌더됩니다. 서버가 정렬이나 권한에 따라 다른 목록을 돌려줄
            수도 있습니다. 그때는 <code>{'queryClient.invalidateQueries({ queryKey: ["rooms"] })'}</code>로 다시 요청합니다.
          </p>
          <CachedDemo />
          <p>회의실을 추가하면 머리글과 목록이 함께 3개가 됩니다. 목록 요청은 한 번 그대로입니다.</p>
        </SubSection>
      </Section>

      <Section label="성과" title="추가한 회의실이 모든 화면에 함께 나온다">
        <OutcomeTable
          columns={["각자 요청", "같은 쿼리 키"]}
          rows={[
            {
              action: "두 화면을 연다",
              results: ["같은 목록을 두 번 요청합니다", "한 번 요청해 함께 씁니다"],
            },
            {
              action: "회의실을 추가한다",
              results: ["목록만 3개가 되고 머리글은 2개입니다", "두 화면이 모두 3개가 됩니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>다른 사용자가 추가한 회의실은 바로 나오지 않습니다. 다시 요청하는 시점은 staleTime과 창 포커스 설정이 정합니다.</li>
            <li>
              키에 조건을 빠뜨리면 다른 조건의 데이터가 보입니다. 층마다 목록이 다르면 <code>{'["rooms", floor]'}</code>처럼 요청에
              쓰는 값을 모두 넣습니다.
            </li>
            <li>
              목록이 길어 나눠 받아야 하는 경우는{" "}
              <Link href="/topics/infinite-scroll/optimized" className={link}>
                02.2
              </Link>
              에서 <code>useInfiniteQuery</code>로 다뤘습니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/third-party-hooks/url-state" className={link}>
          ← 이전: 쿼리 문자열에 화면 상태 두기
        </Link>
        <Link href="/topics/lazy-and-error-boundary" className={link}>
          다음 주제: lazy와 에러 바운더리 →
        </Link>
      </PostFooter>
    </article>
  );
}
