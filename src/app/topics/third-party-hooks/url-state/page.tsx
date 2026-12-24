import Link from "next/link";
import { Suspense } from "react";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { StateFilterDemo, UrlFilterDemo } from "./_components/booking-filter";

const link = "underline underline-offset-4";

export default function UrlStatePage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="서드파티 훅 · 37.1"
        title="쿼리 문자열에 화면 상태 두기"
        summary="예약 표에서 날짜와 회의실을 골라 동료에게 링크를 보내면 동료는 처음 화면을 봅니다. 고른 값이 컴포넌트의 state에만 있기 때문입니다. 주소의 쿼리 문자열에 두면 새로고침해도 남고 링크로도 전달됩니다."
      />

      <Section label="문제" title="새로고침하면 고른 날짜와 회의실이 사라진다">
        <p>
          날짜와 회의실을 <code>useState</code>에 저장했습니다. &quot;화면 다시 열기&quot;는 새로고침처럼 state를 모두 지웁니다.
        </p>
        <StateFilterDemo />
        <p>다시 열면 8월 14일 남산으로 돌아갑니다. 주소를 복사해 보내도 고른 값은 들어 있지 않습니다.</p>
      </Section>

      <Section label="해결" title="주소를 원본으로 삼고 useSearchParams로 읽는다">
        <SubSection title="1. 쓰는 쪽은 useState와 비슷하다">
          <CodeBlock title="third-party-hooks/url-state/_components/booking-filter.tsx (개선 후)">{`
const [filter, setFilter] = useState({ date: "2026-08-14", room: "남산" }); // [!code --]
const [filter, setFilter] = useBookingFilter(); // [!code ++]
`}</CodeBlock>
        </SubSection>
        <SubSection title="2. 읽을 때 값을 확인한다">
          <CodeBlock title="third-party-hooks/url-state/_components/booking-filter.tsx">{`
interface Filter { date: string; room: string }
const DEFAULT: Filter = { date: "2026-08-14", room: "남산" };

function useBookingFilter() {
  const searchParams = useSearchParams(); // next/navigation. 주소가 바뀌면 다시 렌더한다
  const date = searchParams.get("date");
  const room = searchParams.get("room");
  // DATES, ROOMS: 고를 수 있는 값의 배열. 목록에 없는 값이면 기본값을 쓴다
  const filter: Filter = {
    date: date && DATES.includes(date) ? date : DEFAULT.date,
    room: room && ROOMS.includes(room) ? room : DEFAULT.room,
  };
  // ... setFilter는 다음 단계
  return [filter, setFilter] as const;
}
`}</CodeBlock>
          <p>
            고른 값을 state로 따로 저장하지 않습니다. 주소에서 렌더마다 읽으므로 뒤로 가기로 주소가 바뀌어도 화면이 따라옵니다.
          </p>
        </SubSection>
        <SubSection title="3. 바꿀 때는 주소를 바꾼다">
          <CodeBlock title="third-party-hooks/url-state/_components/booking-filter.tsx">{`
function setFilter(next: Filter) {
  const params = new URLSearchParams(searchParams); // 다른 파라미터는 남긴다
  params.set("date", next.date);
  params.set("room", next.room);
  window.history.replaceState(null, "", \`?\${params}\`); // [!code highlight]
}
`}</CodeBlock>
          <p>
            Next.js는 <code>history.replaceState</code>와 <code>pushState</code>를 라우터와 연결해 둡니다. 서버에 새 페이지를 요청하지
            않고 <code>useSearchParams</code>를 쓰는 컴포넌트만 바뀝니다. 서버에서 그 날짜의 데이터를 다시 읽어야 하면{" "}
            <code>router.replace</code>를 씁니다.
          </p>
          <p>
            <code>replaceState</code>는 방문 기록을 덮어쓰고, <code>pushState</code>는 새 기록을 남깁니다. 필터를 바꿀 때마다 뒤로
            가기가 쌓이는 것이 불편하면 <code>replaceState</code>를 고릅니다.
          </p>
          <Suspense fallback={<p className="min-h-80">데모를 불러오는 중입니다</p>}>
            <UrlFilterDemo />
          </Suspense>
          <p>
            고르면 이 페이지의 주소가 바뀝니다. 다시 열거나 브라우저를 새로고침해도 고른 값이 남습니다.
          </p>
        </SubSection>
      </Section>

      <Section label="성과" title="새로고침과 링크 공유 뒤에도 같은 화면이 나온다">
        <OutcomeTable
          columns={["useState", "쿼리 문자열"]}
          rows={[
            {
              action: "고르고 새로고침한다",
              results: ["처음 날짜와 회의실로 돌아갑니다", "고른 값이 남습니다"],
            },
            {
              action: "주소를 다른 사람에게 보낸다",
              results: ["받은 사람은 처음 화면을 봅니다", "받은 사람도 같은 날짜와 회의실을 봅니다"],
            },
            {
              action: "주소의 날짜를 엉뚱한 값으로 고친다",
              results: ["영향이 없습니다", "기본 날짜를 보여 줍니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>주소에는 문자열만 담습니다. 날짜와 숫자는 읽을 때마다 바꾸고 확인해야 합니다.</li>
            <li>
              Next.js가 페이지를 미리 만들 때는 이 부분이 비어 있어 fallback이 먼저 보입니다. 첫 화면부터 필요하면 페이지의{" "}
              <code>searchParams</code>를 서버에서 읽습니다.
            </li>
            <li>개인정보나 저장하지 않은 긴 글은 주소에 두지 않습니다. 방문 기록과 서버 로그에 남습니다.</li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/third-party-hooks" className={link}>
          ← 개요: 서드파티 훅
        </Link>
        <Link href="/topics/third-party-hooks/query-cache" className={link}>
          다음: TanStack Query →
        </Link>
      </PostFooter>
    </article>
  );
}
