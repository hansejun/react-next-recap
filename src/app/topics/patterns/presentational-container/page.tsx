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
  { item: "장점", body: "화면을 props만으로 띄울 수 있다. 상태별 미리보기, Storybook, 화면 단위 테스트가 쉽고, 같은 화면을 다른 데이터 소스에 재사용한다." },
  { item: "단점", body: "파일과 props가 늘고 간접층이 생긴다. props를 그대로 넘기기만 하는 래퍼가 되기 쉽고, 작은 컴포넌트에는 과하다." },
  { item: "대안", body: "컴포넌트 안에 그대로 두기(작고 한 곳에서만 쓰는 경우), 훅만 분리하기, 서버 컴포넌트와 클라이언트 컴포넌트의 경계로 나누기." },
];

export default function PresentationalContainerPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="디자인 패턴 · 08.2"
        title="Presentational & Container: 데이터와 화면을 나누기"
        summary="데이터를 가져오고 상태를 다루는 쪽과 props만 받아 그리는 쪽을 나누면, 화면을 네트워크 없이 어느 상태로든 띄울 수 있다. 지금은 Container 컴포넌트 대신 Custom Hook이나 Server Component가 그 역할을 맡는다."
      />

      <Section title="한눈에 보기: 구조">
        <p>
          아는 쪽(<strong>Container</strong>)과 그리는 쪽(<strong>Presentational</strong>)을 분리한다. 화살표
          위에 흐르는 것은 데이터와 상태가 아래로 가는 props, 사용자 조작이 위로 가는 콜백이다.
        </p>
        <StructureDiagram />
      </Section>

      <Section title="언제 쓰나">
        <ul className="list-disc space-y-1 pl-5">
          <li>같은 화면을 여러 데이터 소스(목록 API, 검색 결과, 즐겨찾기)에 재사용할 때</li>
          <li>로딩 · 빈 목록 · 에러 · 정상 상태를 따로 미리 보고 싶을 때 (Storybook 같은 카탈로그, 화면 테스트)</li>
          <li>디자이너가 데이터 로직을 건드리지 않고 마크업과 스타일만 고쳐야 할 때</li>
        </ul>
        <Callout title="지금도 쓰나">
          Dan Abramov가 이 구분을 정리한 원글에 2019년에 덧붙인 말이 있다. Hooks가 생긴 뒤로는 컴포넌트를 이렇게
          나누라고 권하지 않는다는 것이다. 같은 분리를 <strong>Custom Hook</strong>이 컴포넌트 계층을 늘리지
          않고 해 준다. 그래서 지금은 로직은 훅(<code>useTeamMembers</code>), 화면은 컴포넌트로 나누는 형태가 흔하다.
          <br />
          RSC 시대에는 다시 해석된다. 서버 컴포넌트가 데이터를 가져와 클라이언트 컴포넌트에 넘기는 구조가 사실상
          Container → Presentational이고, 이 경계는 역할 분리일 뿐 아니라 <strong>번들에 무엇이 실리는지</strong>를
          정한다.
        </Callout>
      </Section>

      <Section label="문제" title="에러 화면을 보려면 서버를 고장 내야 한다">
        <p>
          팀원 목록 컴포넌트 하나가 조회, 로딩·에러 state, 필터 state, 마크업을 모두 가진다. 동작에는 문제가
          없다. 그런데 이 컴포넌트의 &quot;에러 화면&quot;이나 &quot;빈 목록 화면&quot;을 디자인 확인용으로
          띄우려면 네트워크를 그 상태로 만드는 수밖에 없다. 아래 갤러리에서 실패 같은 상태를 하나 볼 때마다 실제
          (가짜) 호출이 일어나는 것을 확인해 보자.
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
          반대쪽의 실패도 있다. 모든 컴포넌트를 의미 없이 Container/Presentational 쌍으로 쪼개면, Container는
          받은 props를 그대로 아래로 넘기기만 하는 <strong>통과용 래퍼</strong>가 된다. 데이터를 아는 쪽이 없는데
          나눈 것이다.
        </p>
        <CodeBlock title="나쁜 예: 통과용 래퍼">{`
// 조회도 state도 없다. props를 그대로 넘기기만 한다.
function ButtonContainer({ label, onClick }: ButtonProps) {
  return <ButtonView label={label} onClick={onClick} />; // [!code --]
}
`}</CodeBlock>
      </Section>

      <Section label="해결" title="로직은 훅, 화면은 props">
        <p>
          원인은 <strong>화면의 입력이 props가 아니라 호출 결과라는 점</strong>이다. 입력을 props로 바꾸면 화면은
          어떤 상태든 값만 넘겨 그릴 수 있다. 조회와 state는 <code>useTeamMembers</code> 훅이 맡고, 화면은
          status · members · filter와 콜백만 받는 <code>TeamMemberList</code>가 된다.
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
          갤러리의 두 번째 탭이 이 구조다. 네 상태가 호출 없이 한꺼번에 렌더된다. 아래는 훅과 화면을 이어 붙인
          실제 동작이다. 서버 응답을 바꿔도 화면 컴포넌트는 그대로다.
        </p>
        <ScenarioDemo />
        <p>
          <strong>RSC 버전</strong>은 Container 역할을 서버 컴포넌트가 한다. 데이터는 서버에서 받아 넘기고, 필터
          같은 상호작용만 클라이언트 컴포넌트가 가진다.
        </p>
        <CodeBlock title="app/team/page.tsx (예시)" highlightLines={[3]}>{`
// Server Component = Container: 데이터를 가져온다
export default async function TeamPage() {
  const members = await db.member.findMany();
  return <TeamMemberFilter members={members} />;
}

// team-member-filter.tsx
"use client"; // Client Component = 상호작용 UI
export function TeamMemberFilter({ members }: { members: Member[] }) {
  const [filter, setFilter] = useState<Role | "all">("all");
  // ... members.filter(...)로 그린다
}
`}</CodeBlock>
        <Callout title="번들 크기와 연결된다">
          서버 컴포넌트에서 쓴 DB 클라이언트와 데이터 가공 라이브러리는 브라우저로 가지 않는다. 클라이언트 컴포넌트에
          넘기는 props는 직렬화 가능한 값이어야 하고, 경계 아래 코드만 번들에 실린다. 그래서 어디서 나누느냐가 곧
          브라우저로 보내는 JS의 양이다.
        </Callout>
      </Section>

      <Section label="비교" title="어떤 화면 상태든 값만 넘기면 바로 띄울 수 있다">
        <p>
          같은 팀원 목록의 에러 화면을 확인하려는 코드를 나란히 놓았다. 직접 fetch하는 컴포넌트는 서버를 실패시켜야
          하고, props로 받는 화면은 값을 넘기면 끝난다. 갤러리에서 보았듯 앞쪽은 상태 네 개를 보려면 가짜 호출이
          네 번 일어나고, 뒤쪽은 호출 없이 네 상태가 한꺼번에 그려진다.
        </p>
        <CodeBlock title="에러 화면을 미리 보는 코드 비교 (예시)">{`
// 직접 fetch: 에러 화면은 호출이 실패해야만 나온다
<BadTeamList /> // [!code --]

// props로 렌더: 상태를 값으로 넘기면 호출 없이 바로 그려진다
<TeamMemberList status="error" members={[]} filter="all" onFilterChange={noop} onRetry={noop} /> // [!code ++]
`}</CodeBlock>
        <p>
          <strong>얻은 것.</strong> 로딩·빈 목록·에러·정상 네 화면을 네트워크 없이 띄울 수 있어 상태별 미리보기,
          Storybook, 화면 단위 테스트가 쉬워진다.
        </p>
        <p>
          <strong>치른 대가.</strong> 하나였던 컴포넌트가 훅과 화면 둘로 나뉘고, 화면은 props를 여럿 받는다. 아래
          &quot;개선되지 않은 것&quot;에 적은 것처럼 상태가 단순한 작은 컴포넌트에서는 이 대가가 이득보다 크다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>파일과 props가 늘었다.</strong> 하나였던 컴포넌트가 훅과 화면 둘로 나뉘었고 화면은 props를
              여럿 받는다. 이 비용은 줄지 않는다.
            </li>
            <li>
              <strong>실제 동작이 더 안전해진 것은 아니다.</strong> 같은 요청, 같은 렌더가 일어난다. 좋아진 것은
              &quot;확인하기 쉬움&quot;이다. 상태가 정상 하나뿐이고 미리볼 필요가 없는 작은 컴포넌트에서는 이
              이득이 없다.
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
          한 곳에서만 쓰고 상태가 단순한 작은 컴포넌트, props를 그대로 넘기기만 하는 래퍼가 될 때, 같은 화면을 다른
          데이터로 재사용하거나 상태별로 미리 볼 일이 없을 때는 컴포넌트 안에 그대로 두는 편이 낫다.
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
