import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { IgnoreDemo, RaceDemo } from "./_components/week-demos";

const link = "underline underline-offset-4";

export default function ResponseRacePage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="useMemo · 34.2"
        title="늦게 도착한 응답 버리기"
        summary="예약 표를 3주차로 넘겼는데 잠시 뒤 1주차 예약으로 바뀝니다. 먼저 보낸 요청의 응답이 나중에 도착해 화면을 덮어썼기 때문입니다. effect의 cleanup에서 지난 요청을 표시해 두면 그 응답을 버릴 수 있습니다."
      />

      <Section label="문제" title="3주차를 골랐는데 1주차 예약이 나타난다">
        <p>
          주를 고르면 그 주의 예약을 요청합니다. 데모에서는 1주차 응답이 1.8초, 3주차 응답이 0.5초 뒤에 옵니다. 실제로도 데이터
          양이나 네트워크에 따라 응답 순서가 바뀝니다. 이런 상황을 응답 경합(race condition)이라고 합니다.
        </p>
        <RaceDemo />
        <p>3주차 예약이 나왔다가 1.3초쯤 뒤에 1주차로 바뀝니다. 고른 주는 여전히 3주차입니다.</p>
        <CodeBlock title="use-memo/response-race/_components/week-demos.tsx (개선 전)">{`
// getReservations(week): 그 주의 { week, rooms }를 담은 Promise를 돌려준다
const [data, setData] = useState<Reservations | null>(null);

useEffect(() => {
  getReservations(week).then(setData); // 어느 주의 응답이든 도착하면 저장한다
}, [week]);
`}</CodeBlock>
      </Section>

      <Section label="해결" title="cleanup에서 지난 요청이라고 표시한다">
        <SubSection title="1. 요청마다 ignore 변수를 만든다">
          <CodeBlock title="use-memo/response-race/_components/week-demos.tsx (개선 후)">{`
useEffect(() => {
  let ignore = false; // [!code ++]
  getReservations(week).then((next) => {
    if (!ignore) setData(next); // [!code highlight]
  });
  return () => { ignore = true; }; // [!code ++]
}, [week]);
`}</CodeBlock>
          <p>
            <code>ignore</code>는 effect를 실행할 때마다 새로 생깁니다. 응답을 받는 함수와 cleanup은 같은 실행에서 만들어진{" "}
            <code>ignore</code>를 함께 봅니다. ref에 하나만 두면 모든 요청이 같은 값을 보므로 구분할 수 없습니다.
          </p>
          <IgnoreDemo />
          <p>1주차 응답이 도착해도 표는 3주차로 남습니다.</p>
        </SubSection>
        <SubSection title="2. 주를 빠르게 넘길 때의 순서">
          <ol className="list-decimal space-y-1 pl-5">
            <li>1주차 effect가 요청을 보냅니다. 이 요청의 ignore는 false입니다.</li>
            <li>3주차로 넘기면 React가 1주차의 cleanup을 불러 그 ignore를 true로 바꿉니다.</li>
            <li>3주차 effect가 새 ignore를 만들고 요청을 보냅니다.</li>
            <li>3주차 응답은 저장하고, 나중에 온 1주차 응답은 버립니다.</li>
          </ol>
        </SubSection>
        <SubSection title="3. 요청 자체를 멈추려면 AbortController를 쓴다">
          <p>
            <code>ignore</code>는 응답을 버릴 뿐 요청을 멈추지 않습니다. <code>fetch</code>에 <code>AbortController</code>의{" "}
            <code>signal</code>을 넘기고 cleanup에서 <code>abort()</code>를 부르면 브라우저가 요청을 취소합니다. 검색처럼 요청이 잦은
            화면은{" "}
            <Link href="/topics/patterns/custom-hooks" className={link}>
              08.4 Custom Hooks
            </Link>
            에서 이 방법으로 만들었습니다.
          </p>
        </SubSection>
      </Section>

      <Section label="성과" title="고른 주의 예약만 화면에 남는다">
        <OutcomeTable
          columns={["응답이 오는 대로 저장", "지난 응답 버리기"]}
          rows={[
            {
              action: "1주차를 요청하고 바로 3주차로 넘긴다",
              results: ["3주차가 나온 뒤 1주차로 바뀝니다", "3주차가 나온 뒤 그대로입니다"],
            },
            {
              action: "응답을 기다리다 다른 화면으로 옮긴다",
              results: ["사라진 화면의 state를 바꾸려 합니다", "응답을 버립니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>새 응답이 오기 전까지 이전 주의 예약이 남아 있습니다. 로딩 표시를 하거나 표를 흐리게 만들어 알려야 합니다.</li>
            <li>
              이미 본 주로 돌아가도 다시 요청합니다. 받은 데이터를 주마다 저장하려면{" "}
              <Link href="/topics/third-party-hooks/query-cache" className={link}>
                37.2
              </Link>
              의 캐시 라이브러리를 씁니다. 이 라이브러리는 응답 경합도 함께 막습니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/use-memo/expensive-calculation" className={link}>
          ← 이전: 비용이 큰 계산
        </Link>
        <Link href="/topics/context-provider" className={link}>
          다음 주제: Context Provider →
        </Link>
      </PostFooter>
    </article>
  );
}
