import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { OrderedDemo, SeparateDemo } from "./_components/region-demos";

const link = "underline underline-offset-4";

export default function RevealOrderPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="전환과 로딩 화면 · 40.2"
        title="로딩 화면이 바뀌는 순서 정하기"
        summary="할 일을 읽고 있는데 위쪽에 예약 목록이 나타나 읽던 줄이 아래로 밀립니다. 영역마다 Suspense를 따로 두면 도착한 순서대로 나타나기 때문입니다. 경계를 하나로 묶거나 중첩하면 자리가 바뀌지 않습니다."
      />

      <Section label="문제" title="늦게 온 예약이 할 일을 아래로 민다">
        <p>
          사용자 상세 정보에 예약과 할 일을 위아래로 두고 각각 <code>Suspense</code>로 감쌌습니다. 데모에서 할 일은 0.5초, 예약은 1.8초
          뒤에 도착합니다.
        </p>
        <SeparateDemo />
        <p>로딩 문구는 한 줄인데 예약 목록은 네 줄이어서, 바뀌는 순간 아래 내용이 밀립니다.</p>
        <CodeBlock title="transition-and-reveal/reveal-order/_components/region-demos.tsx (개선 전)">{`
// Bookings, Todos: Promise를 use()로 읽어 목록을 그린다. Loading: 한 줄짜리 로딩 문구
<Suspense fallback={<Loading>예약을 불러오는 중</Loading>}>
  <Bookings items={bookingsPromise} />
</Suspense>
<Suspense fallback={<Loading>할 일을 불러오는 중</Loading>}>
  <Todos items={todosPromise} />
</Suspense>
`}</CodeBlock>
      </Section>

      <Section label="해결" title="경계의 위치로 나타나는 순서를 정한다">
        <p>
          책은 두 경계를 <code>SuspenseList</code>로 감싸 순서를 지정합니다. 이 컴포넌트는 React 19.3의 안정 버전에 없습니다. 같은
          결과를 Suspense만으로 만듭니다.
        </p>
        <SubSection title="1. 함께 보여 줄 영역은 경계 하나로 묶는다">
          <CodeBlock title="transition-and-reveal/reveal-order/_components/region-demos.tsx" highlightLines={[1, 4]}>{`
<Suspense fallback={<Loading>예약과 할 일을 불러오는 중</Loading>}>
  <Bookings items={bookingsPromise} />
  <Todos items={todosPromise} />
</Suspense>
`}</CodeBlock>
          <p>안쪽의 어느 하나라도 기다리면 전체가 fallback입니다. 가장 늦은 영역이 도착할 때 모두 나옵니다.</p>
        </SubSection>
        <SubSection title="2. 위에서부터 보여 주려면 중첩한다">
          <CodeBlock title="transition-and-reveal/reveal-order/_components/region-demos.tsx" highlightLines={[3, 5]}>{`
<Suspense fallback={<Loading>예약을 불러오는 중</Loading>}>
  <Bookings items={bookingsPromise} />
  <Suspense fallback={<Loading>할 일을 불러오는 중</Loading>}>
    <Todos items={todosPromise} />
  </Suspense>
</Suspense>
`}</CodeBlock>
          <p>
            할 일의 경계는 예약의 경계 안에 있습니다. 예약이 기다리는 동안에는 할 일이 먼저 도착해도 바깥쪽 fallback에 가려집니다. 예약이
            먼저 오면 할 일 자리에 안쪽 fallback이 나옵니다.
          </p>
          <OrderedDemo />
          <p>
            예약이 늦으면 두 방식의 결과가 같습니다. 할 일이 늦으면 묶은 쪽은 끝까지 기다리고, 중첩한 쪽은 예약을 먼저 보여 줍니다.
          </p>
        </SubSection>
        <SubSection title="3. 요청은 함께 시작한다">
          <p>
            중첩은 화면에 나오는 순서만 정합니다. 데모는 버튼을 누를 때 두 Promise를 함께 만듭니다. 안쪽 컴포넌트가 렌더될 때 요청하면{" "}
            <Link href="/topics/suspense-data-fetching/request-waterfall" className={link}>
              39.2의 요청 워터폴
            </Link>
            이 생길 수 있습니다.
          </p>
        </SubSection>
      </Section>

      <Section label="비교" title="두 영역을 언제 읽을 수 있는지로 고른다">
        <OutcomeTable
          columns={["따로 두기", "하나로 묶기", "중첩하기"]}
          rows={[
            {
              action: "예약이 늦는다",
              results: ["할 일이 먼저 나왔다가 밀립니다", "예약이 올 때 함께 나옵니다", "예약이 올 때 함께 나옵니다"],
            },
            {
              action: "할 일이 늦는다",
              results: ["예약이 먼저 나옵니다", "할 일이 올 때까지 둘 다 볼 수 없습니다", "예약이 먼저 나옵니다"],
            },
            {
              action: "알맞은 경우",
              results: ["서로 밀지 않는 자리에 있을 때", "함께 봐야 뜻이 통할 때", "위에서부터 읽는 화면일 때"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>먼저 도착한 할 일을 일부러 늦게 보여 줍니다. 할 일이 가장 중요한 화면이라면 할 일을 위로 옮기는 편이 낫습니다.</li>
            <li>
              상세 정보 아래에 다른 내용이 있으면 그 내용은 여전히 밀립니다. fallback의 높이를 실제 내용과 비슷하게 만들면 줄일 수
              있습니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/transition-and-reveal/pending-button" className={link}>
          ← 이전: 전환 상태를 보여 주는 버튼
        </Link>
        <Link href="/notes/react-next" className={link}>
          React · Next.js 목차 →
        </Link>
      </PostFooter>
    </article>
  );
}
