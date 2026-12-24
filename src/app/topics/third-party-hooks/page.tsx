import Link from "next/link";
import { BookSource } from "@/components/book-source";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { StateHomeDiagram } from "./_components/state-home-diagram";

const link = "underline underline-offset-4";

export default function ThirdPartyHooksPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="React · Next.js · 서드파티 훅"
        title="서드파티 훅"
        summary="고른 날짜는 주소에, 회의실 목록은 서버에 원본이 있습니다. 이 값을 useState로 복사하면 새로고침하거나 다른 화면에서 바꿨을 때 서로 달라집니다. 라우터와 캐시 라이브러리의 훅은 원본을 직접 읽고 바뀌면 화면을 다시 그립니다."
      />

      <Section title="왜 필요한가">
        <p>
          지금까지 만든 훅은 값의 원본이 컴포넌트 안에 있었습니다. 실제 앱의 상태는 그렇지 않은 경우가 많습니다. 주소의 날짜는
          사용자가 직접 고치거나 뒤로 가기로 바뀝니다. 서버의 목록은 다른 사용자가 바꿉니다.
        </p>
        <StateHomeDiagram />
        <p>
          주소와 서버를 직접 맞추려면 뒤로 가기, 요청 중복, 재시도, 오래된 데이터를 모두 처리해야 합니다. 라이브러리는 이 일을
          훅 안에서 대신합니다.
        </p>
      </Section>

      <Section title="핵심 개념">
        <SubSection title="주소를 읽고 바꾸는 훅">
          <p>
            책은 React Router를 씁니다. Next.js의 App Router에는 같은 일을 하는 훅이 들어 있습니다. 이 프로젝트의 예제는 Next.js로
            만들었습니다.
          </p>
          <OutcomeTable
            actionLabel="하려는 일"
            columns={["React Router (책)", "Next.js App Router"]}
            rows={[
              {
                action: "경로의 값 읽기 (/rooms/3)",
                results: [<code key="a">useParams()</code>, <code key="b">useParams()</code>],
              },
              {
                action: "쿼리 문자열 읽기 (?date=…)",
                results: [<code key="a">useSearchParams()</code>, <code key="b">useSearchParams()</code>],
              },
              {
                action: "쿼리 문자열 바꾸기",
                results: [
                  <code key="a">setSearchParams(next)</code>,
                  <>
                    <code>router.replace(url)</code>이나 <code>history.replaceState</code>
                  </>,
                ],
              },
              {
                action: "페이지 옮기기",
                results: [
                  <code key="a">{"useNavigate()"}</code>,
                  <>
                    <code>{"<Link>"}</code>와 <code>useRouter()</code>
                  </>,
                ],
              },
            ]}
          />
          <p>
            두 라이브러리의 <code>useSearchParams</code>는 이름이 같지만 돌려주는 값이 다릅니다. React Router는 값과 setter를 배열로,
            Next.js는 읽기 전용 객체 하나로 돌려줍니다.
          </p>
        </SubSection>

        <SubSection title="서버 데이터를 다루는 훅">
          <p>
            책의 React Query는 이름이 TanStack Query로 바뀌었고, 이 프로젝트에는 버전 5가 설치되어 있습니다. 쿼리 키가 같은 컴포넌트는
            같은 캐시를 읽습니다.
          </p>
          <CodeBlock title="책의 코드를 버전 5로 옮기기">{`
// fetchRooms(): 회의실 목록을 요청하는 함수
const { data, isLoading } = useQuery("rooms", fetchRooms); // [!code --]
const { data, isPending } = useQuery({ queryKey: ["rooms"], queryFn: fetchRooms }); // [!code ++]
`}</CodeBlock>
          <p>
            버전 5는 인자를 객체 하나로 받고, 키는 배열이어야 합니다. 아직 데이터가 없는 상태의 이름은 <code>loading</code>에서{" "}
            <code>pending</code>으로 바뀌었습니다.
          </p>
        </SubSection>

        <SubSection title="라이브러리의 훅을 고르는 기준">
          <ul className="list-disc space-y-1 pl-5">
            <li>직접 만들면 다뤄야 할 경우가 많은지 봅니다. 캐시와 라우팅은 여기에 해당합니다.</li>
            <li>지금 쓰는 React 버전을 지원하는지, 최근에 배포했는지 확인합니다.</li>
            <li>창 크기 재기처럼 열 줄로 끝나는 훅은 직접 만드는 편이 관리하기 쉽습니다.</li>
          </ul>
        </SubSection>
      </Section>

      <Section title="주의할 점">
        <Callout title="useSearchParams는 Suspense로 감싼다">
          Next.js가 페이지를 미리 만들 때는 쿼리 문자열을 알 수 없습니다. <code>useSearchParams</code>를 쓰는 컴포넌트를{" "}
          <code>{"<Suspense>"}</code>로 감싸면 그 부분만 브라우저에서 그리고 나머지는 미리 만듭니다.
        </Callout>
        <Callout title="주소의 값은 믿을 수 없는 입력이다">
          사용자가 <code>?date=abc</code>로 고칠 수 있습니다. 읽은 뒤 형식을 확인하고, 맞지 않으면 기본값을 씁니다.
        </Callout>
        <Callout title="캐시의 데이터를 state로 복사하지 않는다">
          <code>useQuery</code>가 돌려준 목록을 <code>useState</code>에 넣으면 캐시가 바뀌어도 화면이 그대로입니다. 걸러 낸 목록은
          렌더하면서 계산합니다. 편집 폼의 처음 값으로 쓸 때만 복사합니다.
        </Callout>
      </Section>

      <Section title="실습">
        <ol className="space-y-2">
          <li>
            <Link href="/topics/third-party-hooks/url-state" className={link}>
              37.1 쿼리 문자열에 화면 상태 두기
            </Link>
          </li>
          <li>
            <Link href="/topics/third-party-hooks/query-cache" className={link}>
              37.2 TanStack Query로 서버 데이터 함께 쓰기
            </Link>
          </li>
        </ol>
        <BookSource book="hooks-in-action" chapter={10} title="서드파티 훅 사용하기">
          React Router 코드는 이 프로젝트에서 실행하지 않았습니다. 같은 기능을 Next.js의 훅으로 만들어 확인했습니다.
        </BookSource>
      </Section>

      <PostFooter>
        <Link href="/topics/custom-hooks" className={link}>
          ← 이전 주제: custom hook 만들기
        </Link>
        <Link href="/topics/third-party-hooks/url-state" className={link}>
          다음: 쿼리 문자열에 화면 상태 두기 →
        </Link>
      </PostFooter>
    </article>
  );
}
