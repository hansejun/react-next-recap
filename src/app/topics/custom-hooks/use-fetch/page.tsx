import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { CopiedDemo, HookDemo } from "./_components/widget-demos";

const link = "underline underline-offset-4";

export default function UseFetchPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="custom hook · 36.2"
        title="useFetch로 요청 상태 모으기"
        summary="서버 오류가 났을 때 회의실 위젯은 실패를 알리는데 공지 위젯은 계속 '불러오는 중'입니다. 요청 코드를 복사하면서 실패 처리를 빠뜨렸기 때문입니다. 요청과 상태를 useFetch 하나로 모으면 두 위젯이 같은 방식으로 동작합니다."
      />

      <Section label="문제" title="위젯마다 실패했을 때의 화면이 다르다">
        <p>회의실 위젯의 요청 코드를 복사해 공지 위젯을 만들었습니다.</p>
        <CopiedDemo />
        <p>공지 위젯은 실패해도 &quot;불러오는 중&quot;에서 바뀌지 않습니다. 사용자는 계속 기다립니다.</p>
        <CodeBlock title="custom-hooks/use-fetch/_components/widget-demos.tsx (개선 전)">{`
// getJson(url, signal): 주소의 목록을 받아 온다. signal로 요청을 취소할 수 있다
useEffect(() => {
  const controller = new AbortController();
  getJson(url, controller.signal).then(setData, () => {}); // 실패 처리를 빠뜨렸다
  return () => controller.abort();
}, [url]);

// List: 문자열 배열을 ul로 그리는 컴포넌트
return data ? <List items={data} /> : <p>불러오는 중</p>;
`}</CodeBlock>
      </Section>

      <Section label="해결" title="주소를 받아 요청 상태를 돌려주는 훅을 만든다">
        <SubSection title="1. 쓰는 쪽">
          <p>컴포넌트는 주소를 넘기고 상태마다 무엇을 보여 줄지만 정합니다.</p>
          <CodeBlock title="custom-hooks/use-fetch/_components/widget-demos.tsx (개선 후)" highlightLines={[2]}>{`
function FetchList({ url }: { url: string }) {
  const request = useFetch(url);
  if (request.status === "loading") return <p>불러오는 중</p>;
  if (request.status === "error") return <p>{request.message}</p>;
  return <ul>{request.data.map((each) => <li key={each}>{each}</li>)}</ul>;
}
`}</CodeBlock>
        </SubSection>
        <SubSection title="2. 훅의 구현">
          <CodeBlock title="custom-hooks/use-fetch/_components/use-fetch.ts">{`
type FetchState =
  | { status: "loading" }
  | { status: "success"; data: string[] }
  | { status: "error"; message: string };

function useFetch(url: string): FetchState {
  // 어느 주소의 결과인지 함께 저장한다
  const [result, setResult] = useState<{ url: string; state: FetchState } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    getJson(url, controller.signal).then(
      (data) => setResult({ url, state: { status: "success", data } }),
      (error: Error) => setResult({ url, state: { status: "error", message: error.message } }),
    );
    return () => controller.abort();
  }, [url]);

  return result?.url === url ? result.state : { status: "loading" }; // [!code highlight]
}
`}</CodeBlock>
          <p>
            책의 <code>useFetch</code>는 effect를 시작할 때 상태를 <code>loading</code>으로 바꿉니다. 그러면 주소가 바뀐 직후 한 번은
            이전 결과로 렌더됩니다. 결과에 주소를 함께 저장하고 비교하면 주소가 바뀐 렌더부터 바로 <code>loading</code>입니다.
          </p>
          <HookDemo />
          <p>서버 오류로 요청하면 두 위젯이 모두 실패를 알립니다.</p>
        </SubSection>
        <SubSection title="3. 자주 쓰는 요청은 이름을 붙인다">
          <p>주소가 여러 컴포넌트에 흩어지지 않게 한 번 더 감쌉니다. 주소가 바뀌면 이 함수만 고칩니다.</p>
          <CodeBlock title="사용 예">{`
const useRooms = () => useFetch("/api/rooms");
`}</CodeBlock>
        </SubSection>
      </Section>

      <Section label="성과" title="모든 위젯이 실패를 같은 방식으로 알린다">
        <OutcomeTable
          columns={["코드 복사", "useFetch"]}
          rows={[
            {
              action: "서버가 실패한다",
              results: ["공지 위젯이 '불러오는 중'에 머뭅니다", "두 위젯이 실패를 알립니다"],
            },
            {
              action: "재시도를 추가한다",
              results: ["위젯마다 코드를 고칩니다", "훅 하나를 고칩니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              같은 주소를 쓰는 위젯이 둘이면 요청도 두 번 나갑니다. 훅은 받은 데이터를 공유하지 않습니다.{" "}
              <Link href="/topics/third-party-hooks/query-cache" className={link}>
                37.2
              </Link>
              의 캐시 라이브러리가 이 문제를 풉니다.
            </li>
            <li>
              화면이 나온 뒤에 요청을 시작합니다. 첫 화면에 필요한 데이터라면 Next.js의 Server Component에서 읽는 편이 빠릅니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/custom-hooks/rules-of-hooks" className={link}>
          ← 이전: 훅의 규칙
        </Link>
        <Link href="/topics/third-party-hooks" className={link}>
          다음 주제: 서드파티 훅 →
        </Link>
      </PostFooter>
    </article>
  );
}
