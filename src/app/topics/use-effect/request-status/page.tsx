import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { ReservationDemo } from "./_components/reservation-demo";

const link = "underline underline-offset-4";

export default function RequestStatusPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="useEffect · 31.2"
        title="요청의 로딩·성공·실패 구분하기"
        summary="서버 요청이 실패했는데 화면에는 '예약이 없습니다'가 나옵니다. 받은 배열만 state에 저장하면 기다리는 중, 비어 있음, 실패가 모두 빈 배열이 됩니다. status를 함께 저장하면 상황마다 다른 화면을 보여 줄 수 있습니다."
      />

      <Section label="문제" title="요청이 실패해도 예약이 없는 것처럼 보인다">
        <p>오늘의 회의실 예약을 불러오는 카드입니다. 왼쪽은 받은 배열만, 오른쪽은 요청 상태까지 저장합니다.</p>
        <ReservationDemo />
        <p>
          서버 오류에서 왼쪽 카드는 &quot;예약이 없습니다&quot;를 보여 줍니다. 사용자는 회의실이 비었다고 생각하고 예약하려 할
          수 있습니다. 정상 응답일 때도 기다리는 0.8초 동안 같은 문구가 먼저 나옵니다.
        </p>
        <CodeBlock title="use-effect/request-status/_components/reservation-demo.tsx (개선 전)">{`
// getReservations(scenario): 예약 이름 배열을 담은 Promise를 돌려준다. 실패하면 거부된다
const [reservations, setReservations] = useState<string[]>([]);

useEffect(() => {
  // ... 늦은 응답을 버리는 ignore 생략
  getReservations(scenario)
    .then(setReservations)
    .catch(() => {}); // 실패를 화면에 알리지 않는다
}, [scenario]);

return reservations.length === 0 ? <p>예약이 없습니다</p> : /* 목록 */;
`}</CodeBlock>
      </Section>

      <Section label="해결" title="요청 상태를 status 하나로 저장한다">
        <SubSection title="1. 있을 수 있는 상태를 타입으로 적는다">
          <CodeBlock title="use-effect/request-status/_components/reservation-demo.tsx">{`
type RequestState =
  | { status: "loading" }
  | { status: "success"; reservations: string[] }
  | { status: "error"; message: string };

const [request, setRequest] = useState<RequestState>({ status: "loading" });
`}</CodeBlock>
          <p>
            <code>isLoading</code>과 <code>isError</code>를 따로 두면 둘 다 <code>true</code>인 조합이 생길 수 있습니다. status
            하나로 두면 한 번에 한 상태만 가능하고, 예약 목록은 성공했을 때만 읽을 수 있습니다.
          </p>
        </SubSection>
        <SubSection title="2. effect 안에서 async 함수를 만들어 부른다">
          <CodeBlock title="use-effect/request-status/_components/reservation-demo.tsx (개선 후)">{`
useEffect(() => {
  let ignore = false; // 화면에서 사라졌거나 조건이 바뀐 요청의 결과를 버린다
  async function load() {
    try {
      const reservations = await getReservations(scenario);
      if (!ignore) setRequest({ status: "success", reservations });
    } catch (error) {
      if (!ignore) setRequest({ status: "error", message: (error as Error).message });
    }
  }
  load();
  return () => { ignore = true; };
}, [scenario]);
`}</CodeBlock>
          <p>
            effect 함수 자체는 <code>async</code>로 만들지 않습니다. cleanup 자리에 Promise가 들어가기 때문입니다.{" "}
            <code>ignore</code>가 필요한 이유는{" "}
            <Link href="/topics/use-memo/response-race" className={link}>
              34.2 늦게 도착한 응답 버리기
            </Link>
            에서 데모로 확인합니다.
          </p>
        </SubSection>
        <SubSection title="3. 상태마다 다른 화면을 돌려준다">
          <CodeBlock title="use-effect/request-status/_components/reservation-demo.tsx">{`
if (request.status === "loading") return <p>예약을 불러오는 중입니다</p>;
if (request.status === "error") return <p role="alert">{request.message}</p>;
if (request.reservations.length === 0) return <p>예약이 없습니다</p>;
return request.reservations.map((each) => <p key={each}>{each}</p>);
`}</CodeBlock>
          <p>
            데모의 버튼은 카드의 <code>key</code>를 바꿔 새로 마운트합니다. 그래서 다시 요청할 때마다 <code>loading</code>부터
            시작합니다. key로 state를 초기화하는 방법은{" "}
            <Link href="/topics/key/reset-state" className={link}>
              04.3
            </Link>
            에서 다룹니다.
          </p>
        </SubSection>
      </Section>

      <Section label="성과" title="예약이 없을 때만 예약이 없다고 말한다">
        <OutcomeTable
          columns={["배열만 저장", "status 저장"]}
          rows={[
            {
              action: "응답을 기다린다",
              results: ["'예약이 없습니다'가 보입니다", "'예약을 불러오는 중입니다'가 보입니다"],
            },
            {
              action: "서버가 실패한다",
              results: ["'예약이 없습니다'가 그대로 남습니다", "오류 문구와 다시 시도 버튼이 나옵니다"],
            },
            {
              action: "서버가 빈 목록을 보낸다",
              results: ["'예약이 없습니다'가 보입니다", "'예약이 없습니다'가 보입니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>요청하는 컴포넌트마다 이 코드를 다시 써야 합니다. 36.2에서 custom hook으로 모읍니다.</li>
            <li>
              화면이 나온 뒤에야 요청을 시작합니다. 자식도 같은 방식이면 요청이 차례로 이어집니다. 이 문제는{" "}
              <Link href="/topics/suspense-data-fetching/request-waterfall" className={link}>
                39.2
              </Link>
              에서 다룹니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/use-effect/dependencies" className={link}>
          ← 이전: 의존성 배열과 cleanup
        </Link>
        <Link href="/topics/use-ref" className={link}>
          다음 주제: useRef →
        </Link>
      </PostFooter>
    </article>
  );
}
