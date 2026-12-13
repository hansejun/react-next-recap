import Link from "next/link";
import {
  Callout,
  CodeBlock,
  MetricTable,
  PostFooter,
  PostHeader,
  Section,
  type Metric,
} from "@/components/post";
import { DashboardApp } from "../_components/dashboard-app";
import { MEASURED, MEASUREMENT_ENV, METRIC } from "../_components/metric-definitions";

// 기준 페이지이므로 '측정값'과 '목표'를 비교한다
const GOAL = {
  aliveWidgets: "2 / 3",
  memoLength: "22자",
  reports: "1건",
  recoveryRequests: "1건",
  memoAfterRecovery: "22자",
} as const;

const metrics: Metric[] = (Object.keys(GOAL) as (keyof typeof GOAL)[]).map((key) => ({
  ...METRIC[key],
  before: MEASURED.without[key],
  after: GOAL[key],
}));

export default function ErrorBoundaryWithoutPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="에러 바운더리 · 03.1"
        title="에러 바운더리 미사용: 위젯 하나가 화면 전체를 지운다"
        summary="추천 글 위젯이 예상과 다른 응답을 받아 렌더링 중에 에러를 낸다. 에러 바운더리가 없으면 React는 앱 전체를 언마운트하고, 사용자는 작성 중이던 메모까지 잃는다. 개선의 기준이 될 지표를 측정한다."
      />

      <Section label="문제" title="추천 글 하나 때문에 전부 사라진다">
        <p>아래는 위젯 세 개로 이루어진 작은 앱이다. 순서대로 해 보자.</p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>메모 위젯에 아무 내용이나 적는다.</li>
          <li>&quot;추천 API가 깨진 응답을 보내게 하기&quot;를 체크한다.</li>
          <li>추천 글의 &quot;새로고침&quot;을 누른다.</li>
        </ol>
        <p>
          추천 글만 실패했는데 프로필과 메모, 방금 누른 체크박스까지 화면에서 사라진다. 앱 안에는 복구할 버튼도
          남지 않는다. 사용자가 할 수 있는 일은 브라우저 새로고침뿐이고, 적어 둔 메모는 돌아오지 않는다.
        </p>
        <DashboardApp withBoundary={false} />
      </Section>

      <Section label="해결" title="원인 분석: 200 응답, 타입도 통과, 그런데 렌더링에서 터진다">
        <p>
          서버는 <code>tags</code>를 항상 배열로 준다고 약속했고, 타입도 그렇게 선언했다. 그런데 서버가 약속을 어기고{" "}
          <code>tags: null</code>을 보냈다. 상태 코드는 200이라 <code>fetch</code>는 성공하고, TypeScript는 런타임
          데이터를 검사하지 않는다. 에러는 데이터를 화면에 그리는 순간에야 난다.
        </p>
        <CodeBlock title="_components/dashboard.tsx" highlightLines={[10]}>{`
interface Recommendation {
  id: number;
  title: string;
  tags: string[]; // 명세상 항상 배열
}

<ul>
  {items.map((item) => (
    <li key={item.id}>
      {item.title} {item.tags.map((tag) => <span key={tag}>#{tag}</span>)}
    </li>
  ))}
</ul>
`}</CodeBlock>
        <p>
          <code>item.tags.map</code>에서 <code>TypeError: Cannot read properties of null (reading &apos;map&apos;)</code>
          이 렌더링 도중에 던져진다. 이 에러는 부모를 따라 올라가는데, 중간에 받아 줄 에러 바운더리가 없다.
        </p>
        <CodeBlock title="_components/dashboard.tsx">{`
// 위젯 세 개가 아무 경계 없이 한 트리에 있다
<div>
  <Profile />
  <Memo />
  <Recommendations broken={broken} />
</div>
`}</CodeBlock>
        <ul className="list-disc space-y-1 pl-5">
          <li>에러가 루트까지 올라가면 React는 그 루트의 트리 전체를 언마운트한다.</li>
          <li>
            Memo의 입력 내용은 컴포넌트 <code>state</code>에만 있었으므로 언마운트와 함께 사라진다.
          </li>
          <li>
            에러는 콘솔에만 찍힌다. 수집 도구를 연결하지 않았다면 개발자는 사용자가 알려 줄 때까지 모른다.
          </li>
        </ul>
        <p>
          이 데모는 대시보드를 글과 분리된 별도 루트(<code>createRoot</code>)에 띄운다. 루트의{" "}
          <code>onUncaughtError</code> 옵션으로 &quot;아무도 잡지 못한 에러&quot;를 받아 아래 안내 문구를 표시했다.
        </p>
        <CodeBlock title="_components/dashboard-app.tsx">{`
const root = createRoot(host, {
  // 어떤 에러 바운더리도 잡지 못한 에러가 루트까지 올라오면 호출된다
  onUncaughtError: (error) => { // [!code highlight]
    console.error("[잡히지 않은 에러]", error);
    setCrashed(true);
  },
});
root.render(<Dashboard withBoundary={false} />);
`}</CodeBlock>
        <Callout title="해결 방향">
          두 가지가 필요하다. 응답을 믿지 않는 방어 코드(<code>item.tags ?? []</code>나 스키마 검증)는 이 버그 하나를
          막는다. 에러 바운더리는 아직 모르는 다음 버그가 났을 때 피해 범위를 위젯 하나로 줄인다.{" "}
          <Link href="/topics/error-boundary/with-boundary" className="underline underline-offset-4">
            다음 글
          </Link>
          에서 위젯마다 바운더리를 둔다.
        </Callout>
      </Section>

      <Section label="성과" title="기준 지표 (Baseline)">
        <p>같은 시나리오를 Playwright로 재현해 측정한 값이다. 다음 글의 개선 결과와 비교하는 기준이 된다.</p>
        <MetricTable metrics={metrics} beforeLabel="측정값" afterLabel="목표" />
        <p className="text-xs text-neutral-500">측정 환경: {MEASUREMENT_ENV}</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            에러와 무관한 위젯 2개까지 사라져 사용 가능한 위젯이 0개가 됐다. 앱 루트에는 빈 컨테이너 하나(DOM 노드{" "}
            {MEASURED.without.domNodes})만 남았다.
          </li>
          <li>입력해 둔 메모 22자가 에러 직후 사라졌고, 새로고침으로 복구한 뒤에도 돌아오지 않았다.</li>
          <li>
            복구하려면 페이지 전체를 다시 받아야 한다. 문서와 스크립트를 포함해 요청 {MEASURED.without.recoveryRequests}
            이 나갔다. 측정은 localhost라 {MEASURED.without.recoveryTime}에 끝났지만, 실제 네트워크에서는 이 요청
            수만큼 느려진다.
          </li>
          <li>수집된 에러 리포트는 0건이다. 이 장애는 사용자 화면에서만 일어났다.</li>
        </ul>
      </Section>

      <PostFooter>
        <Link href="/topics/error-boundary" className="underline underline-offset-4">
          ← 에러 바운더리 개요
        </Link>
        <Link href="/topics/error-boundary/with-boundary" className="underline underline-offset-4">
          다음: react-error-boundary 사용 →
        </Link>
      </PostFooter>
    </article>
  );
}
