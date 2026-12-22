import Link from "next/link";
import {
  Callout,
  CodeBlock,
  MeasureNote,
  PostFooter,
  PostHeader,
  Section,
} from "@/components/post";
import { DashboardApp } from "../_components/dashboard-app";
export default function ErrorBoundaryWithoutPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="에러 바운더리 · 03.1"
        title="에러 바운더리 미사용: 위젯 하나가 화면 전체를 지운다"
        summary="추천 글 위젯이 명세와 다른 응답을 받아 렌더링 중에 에러를 냅니다. 에러 바운더리가 없으면 React는 앱 전체를 언마운트하고, 사용자는 작성 중이던 메모까지 잃습니다. 다음 글에서 비교할 기준이 되는 글입니다."
      />

      <Section label="문제" title="추천 글 하나 때문에 전부 사라진다">
        <p>아래는 위젯 세 개로 이루어진 작은 앱입니다. 순서대로 해 보세요.</p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>메모 위젯에 아무 내용이나 적으세요.</li>
          <li>&quot;추천 API가 깨진 응답을 보내게 하기&quot;를 체크하세요.</li>
          <li>추천 글의 &quot;새로고침&quot;을 누르세요.</li>
        </ol>
        <p>
          추천 글만 실패했는데 프로필과 메모, 방금 누른 체크박스까지 화면에서 사라집니다. 앱 안에는 복구할 버튼도
          남지 않습니다. 사용자가 할 수 있는 일은 브라우저 새로고침뿐이고, 적어 둔 메모는 돌아오지 않습니다.
        </p>
        <DashboardApp withBoundary={false} />
      </Section>

      <Section label="해결" title="원인 분석: 응답이 200이고 타입 검사도 통과했지만 렌더링 중에 에러가 난다">
        <p>
          서버는 <code>tags</code>를 항상 배열로 준다고 명세에 적었고, 타입도 그렇게 선언했습니다. 그런데 서버가 명세를 어기고{" "}
          <code>tags: null</code>을 보냈습니다. 상태 코드가 200이라 <code>fetch</code>는 성공하고, TypeScript는 런타임
          데이터를 검사하지 않습니다. 그래서 데이터를 화면에 그리는 순간에야 에러가 납니다. 아래는 추천 글을 그리는 코드입니다.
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
          이 렌더링 도중에 던져집니다. 이 에러는 부모 컴포넌트를 따라 올라가는데, 중간에 잡아 줄 에러 바운더리가 없습니다. 위젯 세 개는 아래처럼 하나의 트리에 있습니다.
        </p>
        <CodeBlock title="_components/dashboard.tsx">{`
// 위젯 세 개가 에러 바운더리 없이 한 트리에 있다
<div>
  <Profile />
  <Memo />
  <Recommendations broken={broken} />
</div>
`}</CodeBlock>
        <ul className="list-disc space-y-1 pl-5">
          <li>에러가 루트까지 올라가면 React는 그 루트의 트리 전체를 언마운트합니다.</li>
          <li>
            Memo의 입력 내용은 컴포넌트 <code>state</code>에만 있었으므로 언마운트와 함께 사라집니다.
          </li>
          <li>
            에러는 콘솔에만 찍힙니다. 에러 수집 도구를 연결하지 않았다면 개발자는 사용자가 알려 줄 때까지 모릅니다.
          </li>
        </ul>
        <p>
          이 데모는 대시보드를 글과 분리된 별도 루트(<code>createRoot</code>)에 띄웁니다. 루트의{" "}
          <code>onUncaughtError</code> 옵션으로 어떤 바운더리도 잡지 못한 에러를 받아 안내 문구를 표시합니다.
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
          방어 코드와 에러 바운더리가 모두 필요합니다. 응답을 믿지 않는 방어 코드(<code>item.tags ?? []</code>나 스키마 검증)는 이 버그 하나만
          막습니다. 에러 바운더리는 아직 모르는 다음 버그가 났을 때 피해 범위를 위젯 하나로 줄입니다.{" "}
          <Link href="/topics/error-boundary/with-boundary" className="underline underline-offset-4">
            다음 글
          </Link>
          에서 위젯마다 바운더리를 둡니다.
        </Callout>
      </Section>

      <Section label="성과" title="기준: 에러 한 번에 앱 전체와 메모가 사라졌다">
        <p>
          추천 글에서 에러를 낸 조작을 그대로 해서 확인한 결과입니다. 다음 글에서도 같은 조작으로 비교합니다.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            에러와 무관한 프로필과 메모까지 사라져 사용 가능한 위젯이 3개 중 0개가 됐습니다. 앱 루트에는 빈 컨테이너
            하나만 남았습니다.
          </li>
          <li>입력해 둔 메모 22자가 에러 직후 사라졌고, 새로고침으로 복구한 뒤에도 돌아오지 않았습니다.</li>
          <li>
            복구하려면 페이지 전체를 다시 받아야 합니다. 문서와 스크립트까지 다시 내려받으므로 네트워크가 느릴수록
            복구도 느려집니다.
          </li>
          <li>에러 리포트는 수집되지 않았습니다. 이 장애는 사용자 화면에서만 드러났고, 개발자가 볼 수 있는 기록은 남지 않았습니다.</li>
        </ul>
        <MeasureNote />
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
