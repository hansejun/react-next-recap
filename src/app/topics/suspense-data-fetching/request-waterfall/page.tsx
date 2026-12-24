import Link from "next/link";
import {
  Callout,
  CodeBlock,
  MeasureNote,
  MetricTable,
  PostFooter,
  PostHeader,
  Section,
  SubSection,
} from "@/components/post";
import { RequestWaterfall } from "./_components/request-waterfall";
import { ParallelDemo, SequentialDemo } from "./_components/user-demos";

const link = "underline underline-offset-4";

export default function RequestWaterfallPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="Suspense로 데이터 읽기 · 39.2"
        title="요청 워터폴 줄이기"
        summary="사용자를 누르면 활동 기록이 1,314ms 뒤에 나옵니다. 활동 기록 요청이 사용자 정보를 다 받은 뒤에야 시작되기 때문입니다. 클릭할 때 두 요청을 함께 시작하면 710ms로 줄어듭니다."
      />

      <Section label="문제" title="활동 기록 요청이 사용자 정보를 기다린다">
        <p>
          사용자 정보와 활동 기록을 각 컴포넌트가 <code>useSuspenseQuery</code>로 읽습니다. 활동 기록 컴포넌트는 사용자 정보 컴포넌트
          안에 있습니다.
        </p>
        <SequentialDemo />
        <p>
          활동 기록은 0.6초면 받을 수 있는데 1.3초 뒤에 나옵니다. 요청이 차례로 이어져 대기 시간이 더해지는 구조를 요청
          워터폴(request waterfall)이라고 합니다.
        </p>
        <CodeBlock title="suspense-data-fetching/request-waterfall/_components/user-demos.tsx (개선 전)">{`
// userQuery(id), activityQuery(id): 쿼리 키와 요청 함수를 담은 객체를 돌려준다
function UserPanel({ id }: { id: string }) {
  const { data: user } = useSuspenseQuery(userQuery(id)); // 받을 때까지 아래로 내려가지 않는다
  return (
    <>
      <p>{user.name}</p>
      <Suspense fallback={<p>활동 기록을 불러오는 중</p>}>
        <Activities id={id} />
      </Suspense>
    </>
  );
}

function Activities({ id }: { id: string }) {
  const { data: activities } = useSuspenseQuery(activityQuery(id)); // [!code highlight]
  return <ul>{activities.map((each) => <li key={each}>{each}</li>)}</ul>;
}
`}</CodeBlock>
      </Section>

      <Section label="해결" title="클릭할 때 두 요청을 함께 시작한다">
        <SubSection title="1. 활동 기록에 필요한 값은 이미 있다">
          <p>
            활동 기록 요청에는 사용자 정보가 아니라 <code>id</code>만 필요합니다. <code>id</code>는 클릭한 순간에 정해집니다. 화면의
            구조 때문에 기다렸을 뿐, 데이터끼리는 순서가 없습니다.
          </p>
        </SubSection>
        <SubSection title="2. 이벤트 핸들러에서 미리 요청한다">
          <CodeBlock title="suspense-data-fetching/request-waterfall/_components/user-demos.tsx (개선 후)">{`
const queryClient = useQueryClient();
const [id, setId] = useState<string | null>(null); // 고른 사용자

function selectUser(next: string) {
  queryClient.prefetchQuery(userQuery(next)); // [!code ++]
  queryClient.prefetchQuery(activityQuery(next)); // [!code ++]
  setId(next);
}
`}</CodeBlock>
          <p>
            <code>prefetchQuery</code>는 요청을 시작하고 결과를 캐시에 넣습니다. 나중에 렌더된 컴포넌트는 같은 쿼리 키로 진행 중인
            요청을 찾아 함께 기다립니다. <code>UserPanel</code>과 <code>Activities</code>는 고치지 않습니다.
          </p>
          <ParallelDemo />
          <p>두 요청이 모두 0ms 근처에서 시작하고, 사용자 정보와 활동 기록이 함께 나옵니다.</p>
        </SubSection>
        <SubSection title="3. TanStack Query 없이 하는 방법">
          <p>
            39.1처럼 클릭할 때 Promise 두 개를 만들어 state에 두고 각각 prop으로 넘깁니다. 두 컴포넌트가 <code>use</code>로 읽습니다.
          </p>
        </SubSection>
      </Section>

      <Section label="성과" title="활동 기록이 604ms 일찍 나온다">
        <p>두 도식에서 활동 기록 요청이 시작된 자리를 비교하세요.</p>
        <RequestWaterfall />
        <MetricTable
          metrics={[
            {
              name: "활동 기록이 나온 시각",
              description: "사용자를 누른 순간부터 활동 기록이 화면에 나올 때까지 걸린 시간",
              before: "1,314ms",
              after: "710ms",
              change: "-46%",
            },
          ]}
        />
        <MeasureNote />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>사용자 정보가 나오는 시각은 그대로입니다. 가장 오래 걸리는 요청보다 빨라질 수는 없습니다.</li>
            <li>
              뒤의 요청에 앞의 응답이 필요하면 이 방법을 쓸 수 없습니다. 사용자 정보에 든 팀 번호로 팀원을 요청하는 경우가
              그렇습니다. 서버에서 한 번에 묶어 응답하는 API가 필요합니다.
            </li>
            <li>
              미리 요청할 목록을 핸들러에 따로 적어야 합니다. 화면에 새 데이터를 더하면서 빠뜨리면 다시 차례로 요청합니다. 동작은
              하므로 네트워크 탭에서 확인해야 알 수 있습니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/suspense-data-fetching/use-promise" className={link}>
          ← 이전: use()로 읽기
        </Link>
        <Link href="/topics/transition-and-reveal" className={link}>
          다음 주제: 전환과 로딩 화면의 순서 →
        </Link>
      </PostFooter>
    </article>
  );
}
