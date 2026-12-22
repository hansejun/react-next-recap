import Link from "next/link";
import {
  Callout,
  CodeBlock,
  PostFooter,
  PostHeader,
  Section,
} from "@/components/post";
import { ScenarioDemo } from "./_components/live-demo";
import { PreviewGallery } from "./_components/preview-gallery";
import { StructureDiagram } from "./_components/structure-diagram";

const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const TRADEOFFS = [
  { item: "장점", body: "화면을 props만 넘겨서 띄울 수 있습니다. 상태별 미리보기, Storybook, 화면 단위 테스트가 쉽고, 같은 화면을 다른 데이터 소스에 재사용할 수 있습니다." },
  { item: "단점", body: "파일과 props가 늘고 중간 계층이 생깁니다. props를 그대로 넘기기만 하는 래퍼가 되기 쉽고, 작은 컴포넌트에는 과합니다." },
  { item: "대안", body: "컴포넌트 안에 그대로 두는 방법(작고 한 곳에서만 쓰는 경우), 훅만 분리하는 방법, 서버 컴포넌트와 클라이언트 컴포넌트의 경계로 나누는 방법이 있습니다." },
];

export default function PresentationalContainerPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="디자인 패턴 · 08.2"
        title="Presentational & Container: 데이터 로직과 화면 분리하기"
        summary="Presentational & Container는 데이터를 가져오고 상태를 다루는 컴포넌트와 props만 받아 그리는 컴포넌트를 나누는 패턴입니다. 나누면 네트워크 요청 없이 화면을 어떤 상태로든 띄울 수 있습니다. 지금은 Container 컴포넌트 대신 Custom Hook이나 서버 컴포넌트가 그 역할을 맡습니다."
      />

      <Section title="한눈에 보기: 구조">
        <p>
          데이터를 다루는 <strong>Container</strong>와 화면을 그리는 <strong>Presentational</strong>을 분리합니다. 화살표를 따라 데이터와 상태는 props로 아래로 내려가고, 사용자 조작은 콜백으로 위로 올라옵니다.
        </p>
        <StructureDiagram />
      </Section>

      <Section title="언제 쓰는가">
        <ul className="list-disc space-y-1 pl-5">
          <li>같은 화면을 여러 데이터 소스(목록 API, 검색 결과, 즐겨찾기)에 재사용할 때</li>
          <li>로딩 · 빈 목록 · 에러 · 정상 상태를 따로 미리 보고 싶을 때 (Storybook, 화면 테스트)</li>
          <li>디자이너가 데이터 로직을 건드리지 않고 마크업과 스타일만 고쳐야 할 때</li>
        </ul>
        <Callout title="지금도 쓰는 패턴인가">
          Dan Abramov는 이 구분을 정리한 원글에 2019년에 덧붙였습니다. Hooks가 생긴 뒤로는 컴포넌트를 이렇게
          나누라고 권하지 않는다는 내용입니다. 같은 분리를 <strong>Custom Hook</strong>이 컴포넌트 계층을 늘리지
          않고 해 주기 때문입니다. 그래서 지금은 로직은 훅(<code>useTeamMembers</code>), 화면은 컴포넌트로 나누는 형태가 흔합니다.
          <br />
          RSC(React Server Components)에서는 이 패턴을 다르게 해석합니다. 서버 컴포넌트가 데이터를 가져와 클라이언트 컴포넌트에 넘기는 구조가 사실상
          Container → Presentational입니다. 이 경계는 역할만 나누는 것이 아니라 <strong>브라우저로 보내는 번들에 무엇이 들어가는지</strong>도
          결정합니다.
        </Callout>
      </Section>

      <Section label="문제" title="에러 화면을 보려면 서버를 실패시켜야 한다">
        <p>
          팀원 목록 컴포넌트 하나가 조회, 로딩·에러 state, 필터 state, 마크업을 모두 가집니다. 동작에는 문제가
          없습니다. 그런데 &quot;에러 화면&quot;이나 &quot;빈 목록 화면&quot;을 디자인 확인용으로
          띄우려면 서버 응답을 그 상태로 만들어야 합니다. 아래 갤러리에서 실패 같은 상태를 하나 볼 때마다 실제로
          (가짜) API 호출이 일어나는지 확인하세요.
        </p>
        <CodeBlock title="presentational-container/_components/bad-team-list.tsx">{`
export function BadTeamList() {
  const [members, setMembers] = useState<Member[] | null>(null);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState<Role | "all">("all");
  // ...

  useEffect(() => {
    // 화면 상태가 이 호출의 결과에만 달려 있다
    fetchTeam().then(setMembers).catch(() => setError(true)); // [!code highlight]
  }, []);

  // 로딩 · 에러 · 빈 목록 · 정상 마크업이 모두 이 안에 있다
  return (/* ... */);
}
`}</CodeBlock>
        <PreviewGallery />
        <p>
          반대로 지나치게 나누는 실수도 있습니다. 모든 컴포넌트를 Container/Presentational 쌍으로 쪼개면, Container는
          받은 props를 그대로 아래로 넘기기만 하는 <strong>통과용 래퍼</strong>가 됩니다. 데이터를 다루는 코드가 없는데
          컴포넌트만 나눈 셈입니다.
        </p>
        <CodeBlock title="나쁜 예: 통과용 래퍼">{`
// 조회도 state도 없다. props를 그대로 넘기기만 한다.
function ButtonContainer({ label, onClick }: ButtonProps) {
  return <ButtonView label={label} onClick={onClick} />; // [!code --]
}
`}</CodeBlock>
      </Section>

      <Section label="해결" title="로직은 훅으로, 화면은 props로 분리한다">
        <p>
          원인은 <strong>화면이 props가 아니라 API 호출 결과로 그려진다는 점</strong>입니다. 입력을 props로 바꾸면 어떤 상태든 값만 넘겨서 화면을 그릴 수 있습니다. 조회와 state는 <code>useTeamMembers</code> 훅이 맡고, 화면은
          status · members · filter와 콜백만 받는 <code>TeamMemberList</code>가 됩니다.
        </p>
        <CodeBlock title="presentational-container/_components/team-member-list.tsx" highlightLines={[2]}>{`
// Presentational: fetch도 자체 state도 없다
export function TeamMemberList({ status, members, filter, onFilterChange, onRetry }: TeamMemberListProps) {
  // ...
  return (
    <>
      {status === "loading" && <Skeleton />}
      {status === "error" && <ErrorMessage onRetry={onRetry} />}
      {/* ... */}
    </>
  );
}
`}</CodeBlock>
        <CodeBlock title="presentational-container/_components/use-team-members.ts">{`
// 로직: 조회 · 로딩/에러 · 필터 · 재시도
export function useTeamMembers() {
  const [filter, setFilter] = useState<Role | "all">("all");
  // ... fetchTeam 호출과 status 계산
  return { status, members, filter, setFilter, retry };
}

// 둘을 잇는 곳
const { status, members, filter, setFilter, retry } = useTeamMembers(); // [!code highlight]
return <TeamMemberList status={status} members={members} filter={filter} onFilterChange={setFilter} onRetry={retry} />;
`}</CodeBlock>
        <p>
          갤러리에서 <strong>props로 렌더</strong>를 고르면 이 구조를 볼 수 있습니다. 네 상태가 API 호출 없이 한꺼번에 렌더됩니다. 아래는 훅과 화면을 이어 붙인
          실제 동작입니다. 서버 응답을 바꿔도 화면 컴포넌트는 그대로입니다.
        </p>
        <ScenarioDemo />
        <p>
          <strong>RSC 버전</strong>에서는 서버 컴포넌트가 Container 역할을 합니다. 서버에서 데이터를 받아 넘기고, 필터
          같은 상호작용은 클라이언트 컴포넌트가 맡습니다.
        </p>
        <CodeBlock title="app/team/page.tsx (예시)" highlightLines={[3]}>{`
// 서버 컴포넌트 = Container: 데이터를 가져온다
export default async function TeamPage() {
  const members = await db.member.findMany();
  return <TeamMemberFilter members={members} />;
}

// team-member-filter.tsx
"use client"; // 클라이언트 컴포넌트 = 상호작용 UI
export function TeamMemberFilter({ members }: { members: Member[] }) {
  const [filter, setFilter] = useState<Role | "all">("all");
  // ... members.filter(...)로 그린다
}
`}</CodeBlock>
        <Callout title="번들 크기와 연결된다">
          서버 컴포넌트에서 쓴 DB 클라이언트와 데이터 가공 라이브러리는 브라우저로 전송되지 않습니다. 클라이언트 컴포넌트에
          넘기는 props는 직렬화할 수 있는 값이어야 하고, 클라이언트 컴포넌트 이하의 코드만 번들에 들어갑니다. 그래서 경계를 어디에 두느냐에 따라 브라우저로 보내는 JS의 양이 달라집니다.
        </Callout>
      </Section>

      <Section label="비교" title="props만 넘기면 어떤 화면 상태든 바로 띄울 수 있다">
        <p>
          같은 팀원 목록의 에러 화면을 확인하는 코드를 나란히 놓았습니다. 직접 fetch하는 컴포넌트는 서버를 실패시켜야
          합니다. props로 받는 화면은 값만 넘기면 됩니다. 갤러리에서 확인했듯이, 앞쪽은 상태 네 개를 보려면 가짜 API 호출이
          네 번 일어나고, 뒤쪽은 호출 없이 네 상태가 한꺼번에 그려집니다.
        </p>
        <CodeBlock title="에러 화면을 미리 보는 코드 비교 (예시)">{`
// 직접 fetch: 에러 화면은 호출이 실패해야만 나온다
<BadTeamList /> // [!code --]

// props로 렌더: 상태를 값으로 넘기면 호출 없이 바로 그려진다
<TeamMemberList status="error" members={[]} filter="all" onFilterChange={noop} onRetry={noop} /> // [!code ++]
`}</CodeBlock>
        <p>
          <strong>얻은 것.</strong> 로딩·빈 목록·에러·정상 네 화면을 네트워크 없이 띄울 수 있어 상태별 미리보기,
          Storybook, 화면 단위 테스트가 쉬워집니다.
        </p>
        <p>
          <strong>치른 대가.</strong> 하나였던 컴포넌트가 훅과 화면 둘로 나뉘고, 화면은 props를 여럿 받습니다. 아래
          &quot;개선되지 않은 것&quot;에 적은 것처럼 상태가 단순한 작은 컴포넌트에서는 이 대가가 이득보다 큽니다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>파일과 props가 늘었습니다.</strong> 하나였던 컴포넌트가 훅과 화면 둘로 나뉘었고 화면은 props를
              여럿 받습니다. 이 비용은 줄지 않습니다.
            </li>
            <li>
              <strong>실제 동작이 더 안전해진 것은 아닙니다.</strong> 같은 요청, 같은 렌더가 일어납니다. 좋아진 것은
              화면을 확인하기 쉽다는 점뿐입니다. 상태가 정상 하나뿐이고 미리 볼 필요가 없는 작은 컴포넌트에서는 이
              이득이 없습니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <Section title="트레이드오프">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">구분</th>
                <th className="py-2 font-medium">내용</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {TRADEOFFS.map((row) => (
                <tr key={row.item}>
                  <td className="py-3 pr-4 font-medium">{row.item}</td>
                  <td className="py-3">{row.body}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Callout title="이럴 땐 쓰지 않는다">
          다음 경우에는 컴포넌트 안에 그대로 두는 편이 낫습니다. 한 곳에서만 쓰고 상태가 단순한 작은 컴포넌트일 때, props를 그대로 넘기기만 하는 래퍼가 될 때, 같은 화면을 다른
          데이터로 재사용하거나 상태별로 미리 볼 일이 없을 때입니다.
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/patterns/atomic-design" className="underline underline-offset-4">
          ← 이전: 아토믹 디자인
        </Link>
        <Link href="/topics/patterns/fsd" className="underline underline-offset-4">
          다음: Feature-Sliced Design →
        </Link>
      </PostFooter>
    </article>
  );
}
