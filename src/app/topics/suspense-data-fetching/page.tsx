import Link from "next/link";
import { BookSource } from "@/components/book-source";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { ReadPromiseDiagram } from "./_components/read-promise-diagram";

const link = "underline underline-offset-4";

export default function SuspenseDataFetchingPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="React · Next.js · Suspense로 데이터 읽기"
        title="Suspense로 데이터 읽기"
        summary="요청마다 로딩과 실패를 확인하는 조건문을 쓰면 컴포넌트마다 같은 코드가 반복됩니다. 렌더하면서 Promise를 읽으면 로딩은 Suspense가, 실패는 에러 바운더리가 맡습니다. 책이 직접 만든 함수는 이제 React의 use로 바꿀 수 있습니다."
      />

      <Section title="왜 필요한가">
        <p>
          <Link href="/topics/custom-hooks/use-fetch" className={link}>
            36.2의 useFetch
          </Link>
          는 요청 상태를 한곳에 모았지만, 쓰는 컴포넌트에는 상태를 확인하는 조건문이 남습니다. 데이터를 읽는 컴포넌트가 셋이면 로딩
          화면도 세 곳에서 정합니다.
        </p>
        <ReadPromiseDiagram />
        <p>
          <Link href="/topics/lazy-and-error-boundary" className={link}>
            38번 글
          </Link>
          의 <code>lazy</code>가 코드를 기다리는 방식과 같습니다. 데이터를 읽는 컴포넌트에는 성공했을 때의 화면만 남습니다.
        </p>
      </Section>

      <Section title="핵심 개념">
        <SubSection title="책의 함수를 use로 바꾼다">
          <p>
            책은 Promise를 감싸 상태를 기록하고, 대기 중이면 그 Promise를 <code>throw</code>하는 <code>makeThrower</code>를 만들었습니다.
            React 19의 <code>use</code>는 Promise를 그대로 받습니다.
          </p>
          <CodeBlock title="책의 코드를 React 19로 옮기기">{`
// fetchNotice(): 공지를 요청해 Promise를 돌려준다
const readNotice = makeThrower(fetchNotice()); // [!code --]
const noticePromise = fetchNotice(); // [!code ++]

function Notice() {
  const notice = readNotice(); // [!code --]
  const notice = use(noticePromise); // [!code ++]
  return <p>{notice.title}</p>;
}
`}</CodeBlock>
          <p>
            Promise를 직접 <code>throw</code>하는 방식은 공식 문서에 없는 내부 동작이었습니다. 새 코드에서는 쓰지 않습니다.
          </p>
        </SubSection>

        <SubSection title="Promise를 어디서 가져오는가">
          <p>
            <code>use</code>는 요청을 시작하거나 결과를 저장하지 않습니다. 다시 렌더할 때도 같은 Promise를 넘겨야 합니다.
          </p>
          <OutcomeTable
            actionLabel="Promise를 만드는 곳"
            columns={["쓰는 경우", "다시 요청하는 방법"]}
            rows={[
              {
                action: "Server Component",
                results: ["첫 화면에 필요한 데이터", "Server Action이나 라우터로 새로 그립니다"],
              },
              {
                action: "이벤트 핸들러",
                results: ["버튼을 누른 뒤에 필요한 데이터", "새 Promise를 state에 저장합니다"],
              },
              {
                action: "TanStack Query",
                results: ["여러 화면이 함께 쓰는 데이터", "쿼리 키를 무효화합니다"],
              },
            ]}
          />
        </SubSection>

        <SubSection title="TanStack Query는 useSuspenseQuery를 쓴다">
          <p>
            책은 <code>useQuery</code>에 <code>suspense: true</code> 옵션을 켰습니다. 버전 5에서는 이 옵션이 사라지고 별도의 훅이
            생겼습니다.
          </p>
          <CodeBlock title="책의 코드를 버전 5로 옮기기">{`
// fetchUser(id): 사용자 정보를 요청하는 함수
const { data } = useQuery(["user", id], () => fetchUser(id), { suspense: true }); // [!code --]
const { data } = useSuspenseQuery({ // [!code ++]
  queryKey: ["user", id], // [!code ++]
  queryFn: () => fetchUser(id), // [!code ++]
}); // [!code ++]
`}</CodeBlock>
          <p>
            <code>useSuspenseQuery</code>의 <code>data</code>는 타입에 <code>undefined</code>가 없습니다. 요청 여부를 조건으로 정하는{" "}
            <code>enabled</code> 옵션은 쓸 수 없습니다.
          </p>
        </SubSection>

        <SubSection title="이미지도 기다릴 수 있다">
          <p>
            책은 이미지를 받는 Promise를 만들어 사용자 정보와 사진을 함께 보여 줍니다. 같은 방법을{" "}
            <Link href="/topics/suspense/resource-loading" className={link}>
              06.3
            </Link>
            에서 <code>use</code>로 만들었습니다.
          </p>
        </SubSection>
      </Section>

      <Section title="주의할 점">
        <Callout title="effect 안의 요청은 Suspense가 모른다">
          <code>useEffect</code>는 화면을 그린 뒤에 실행됩니다. 그 안에서 요청하면 React가 기다릴 Promise가 없어 fallback이 나오지
          않습니다.
        </Callout>
        <Callout title="use는 try 안에서 부르지 않는다">
          실패는 에러 바운더리로 받습니다. 실패했을 때 대신 쓸 값이 있다면 <code>{"promise.catch(() => [])"}</code>로 바꾼 Promise를
          넘깁니다.
        </Callout>
        <Callout title="첫 화면의 데이터는 서버에서 읽는다">
          브라우저에서 요청하면 JS를 받은 뒤에야 요청이 시작됩니다. Next.js에서는 Server Component가 <code>await</code>로 읽습니다. 서버에서
          시작한 Promise를 Client Component에 prop으로 넘기고, 거기서 <code>use</code>로 읽는 방법도 있습니다.
        </Callout>
      </Section>

      <Section title="실습">
        <ol className="space-y-2">
          <li>
            <Link href="/topics/suspense-data-fetching/use-promise" className={link}>
              39.1 Promise를 던지는 함수에서 use()로
            </Link>
          </li>
          <li>
            <Link href="/topics/suspense-data-fetching/request-waterfall" className={link}>
              39.2 요청 워터폴 줄이기
            </Link>
          </li>
        </ol>
        <BookSource book="hooks-in-action" chapter={12} title="데이터 읽어오기와 Suspense 통합하기">
          책을 쓸 때는 데이터를 기다리는 Suspense가 실험 기능이었습니다. <code>use</code>는 React 19에서 정식으로 추가됐습니다.
        </BookSource>
      </Section>

      <PostFooter>
        <Link href="/topics/lazy-and-error-boundary/retry-lazy" className={link}>
          ← 이전 주제: lazy와 에러 바운더리
        </Link>
        <Link href="/topics/suspense-data-fetching/use-promise" className={link}>
          다음: use()로 읽기 →
        </Link>
      </PostFooter>
    </article>
  );
}
