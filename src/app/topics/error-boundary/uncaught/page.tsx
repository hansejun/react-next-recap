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
import { MEASURED, METRIC } from "../_components/metric-definitions";
import { ErrorKindsDemo } from "./_components/error-kinds-demo";

const metrics: Metric[] = [
  { ...METRIC.caughtKinds, before: MEASURED.unhandled.caughtKinds, after: MEASURED.handled.caughtKinds, change: "+2개" },
  {
    ...METRIC.silentFailures,
    before: MEASURED.unhandled.silentFailures,
    after: MEASURED.handled.silentFailures,
    change: "-2개",
  },
];

export default function ErrorBoundaryUncaughtPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="에러 바운더리 · 03.3"
        title="에러 바운더리가 잡지 못하는 에러"
        summary="에러 바운더리로 감쌌는데도 폴백이 뜨지 않는 에러가 있다. 이벤트 핸들러와 비동기 코드의 에러다. 세 가지 유형 중 하나만 잡히던 것을 showBoundary와 트랜지션으로 모두 바운더리에 연결한다."
      />

      <Section label="문제" title="감쌌는데도 아무 일이 일어나지 않는다">
        <p>
          아래 세 버튼은 모두 같은 에러 바운더리 안에 있고, 각각 다른 시점에 에러를 던진다. 하나씩 눌러 보자.
          폴백이 뜨면 &quot;되돌리기&quot;로 초기화한 뒤 다음 버튼을 누른다.
        </p>
        <ErrorKindsDemo handled={false} />
        <p>
          폴백이 뜨는 것은 &quot;렌더링 중 에러&quot;뿐이다. 나머지 둘은 에러가 났는데 화면이 그대로다. 사용자는
          버튼을 눌렀는데 아무 반응이 없는 상태를 보게 되고, 저장이 됐는지 안 됐는지 알 수 없다. 화면이 깨지는
          것보다 눈에 덜 띄어서 더 늦게 발견된다.
        </p>
      </Section>

      <Section label="해결" title="원인: React가 호출한 코드가 아니다">
        <p>
          에러 바운더리는 React가 자식을 렌더링하고 커밋하는 동안 난 에러를 잡는다. 아래 두 경우는 그 바깥에서
          실행된다.
        </p>
        <CodeBlock title="uncaught/_components/error-kinds-demo.tsx">{`
<button
  onClick={() => {
    // 이벤트 핸들러는 렌더링이 아니므로 에러 바운더리가 모른다
    throw createError("event"); // [!code highlight]
  }}
/>

<button
  onClick={async () => {
    // await 뒤의 에러는 React의 호출 스택 밖에서 발생한다
    await saveToServer(); // [!code highlight]
  }}
/>
`}</CodeBlock>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>이벤트 핸들러</strong>: 렌더링이 끝난 뒤 사용자 조작으로 실행된다. 에러가 나도 이미 그려진
            화면은 유효하므로 React는 트리를 지우지 않고 에러를 전역 <code>error</code> 이벤트로 내보낸다.
          </li>
          <li>
            <strong>비동기 코드</strong>: <code>await</code> 뒤나 <code>setTimeout</code> 콜백은 나중에 브라우저가
            실행한다. 그 시점에는 React가 관여하지 않으며, 거부된 Promise는 <code>unhandledrejection</code>{" "}
            이벤트로만 드러난다.
          </li>
        </ul>

        <p>
          <strong>해결 1. 직접 잡아 showBoundary로 넘긴다.</strong> <code>useErrorBoundary</code>의{" "}
          <code>showBoundary</code>에 에러를 넘기면 가장 가까운 바운더리가 렌더링 에러를 잡았을 때와 똑같이
          동작한다. 폴백이 뜨고 <code>onError</code>도 호출된다.
        </p>
        <CodeBlock title="uncaught/_components/error-kinds-demo.tsx">{`
const { showBoundary } = useErrorBoundary();

<button
  onClick={() => {
    try {
      throw createError("event");
    } catch (error) {
      // 직접 잡아서 가장 가까운 에러 바운더리로 넘긴다
      showBoundary(error); // [!code highlight]
    }
  }}
/>
`}</CodeBlock>

        <p>
          <strong>해결 2. 비동기 작업을 트랜지션 안에서 실행한다.</strong> React 19에서는{" "}
          <code>startTransition</code>에 넘긴 함수(Action)가 던진 에러를 React가 에러 바운더리로 보낸다. 비동기
          함수여도 된다. <code>isPending</code>으로 진행 중 상태까지 함께 얻는다. <code>useActionState</code>나
          폼의 <code>action</code>도 같은 방식으로 동작한다.
        </p>
        <CodeBlock title="uncaught/_components/error-kinds-demo.tsx">{`
const [isPending, startTransition] = useTransition();

<button
  disabled={isPending}
  onClick={() => {
    // 트랜지션(Action) 안에서 던져진 에러는 React가 에러 바운더리로 보낸다
    startTransition(async () => { // [!code highlight]
      await saveToServer();
    });
  }}
/>
`}</CodeBlock>

        <p>같은 세 버튼을 다시 눌러 보자. 이번에는 세 가지 모두 폴백으로 이어진다.</p>
        <ErrorKindsDemo handled />

        <Callout title="모든 핸들러 에러를 바운더리로 보낼 필요는 없다">
          폴백은 그 영역의 UI를 통째로 대체한다. &quot;좋아요&quot; 요청 하나가 실패했다고 게시글 전체를 폴백으로
          바꾸면 과하다. 이벤트 핸들러의 실패는 대부분 그 자리에서 처리하는 것이 맞다. 토스트로 알리고, 버튼을
          다시 누를 수 있게 하고, 낙관적으로 바꾼 값을 되돌린다. <code>showBoundary</code>는 그 실패로 화면을 더
          이상 쓸 수 없게 됐을 때(필수 데이터 로드 실패, 세션 만료 등)에 쓴다.
        </Callout>
        <Callout title="그 밖에 잡지 못하는 경우">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>바운더리 자신과 폴백의 에러</strong>: 자기 자식만 잡는다. 폴백에서 난 에러는 바깥쪽
              바운더리로 올라간다. 최상위에 단순한 바운더리를 하나 더 두는 이유다.
            </li>
            <li>
              <strong>서버 렌더링 중의 에러</strong>: 클라이언트의 바운더리는 서버에서 실행되지 않는다. Next.js는
              서버 컴포넌트의 에러를 가장 가까운 <code>error.tsx</code>로 전달하고, 프로덕션에서는 메시지 대신{" "}
              <code>digest</code>만 넘겨 서버 로그와 대조하게 한다.
            </li>
            <li>
              <strong>바운더리 바깥의 컴포넌트</strong>: 형제나 부모의 에러는 잡지 않는다. 모달이나 포털은 DOM
              위치가 아니라 React 트리에서의 위치를 따른다.
            </li>
          </ul>
        </Callout>
      </Section>

      <Section label="성과" title="조용히 실패하던 두 유형을 폴백으로 연결">
        <MetricTable metrics={metrics} beforeLabel="그냥 던짐" afterLabel="바운더리에 연결" />
        <p className="text-xs text-neutral-500">
          측정 환경: macOS(Apple Silicon) · Chrome(headless) · 프로덕션 빌드 · 세 버튼을 하나씩 누르고 500ms 뒤
          폴백 UI 표시 여부 확인
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            처리 전에는 렌더링 중 에러만 폴백으로 이어졌다. 이벤트 핸들러와 비동기 에러는 전역 이벤트로만 관찰됐고
            화면은 변하지 않았다.
          </li>
          <li>
            처리 후에는 세 유형 모두 폴백이 표시되고 <code>onError</code>가 호출됐다. 사용자 안내와 에러 수집이 한
            경로로 모였다.
          </li>
        </ul>
        <Callout title="개선되지 않은 것">
          연결은 자동이 아니다. <code>try/catch</code>나 트랜지션으로 감싸지 않은 핸들러는 여전히 조용히 실패한다.
          빠뜨린 곳을 찾으려면 전역 <code>error</code>, <code>unhandledrejection</code> 이벤트를 수집 도구에 연결해
          두어야 한다. 이 데모의 결과 표도 그 두 이벤트를 구독해 &quot;바운더리 통과&quot;를 감지한다.
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/error-boundary/with-boundary" className="underline underline-offset-4">
          ← 이전: react-error-boundary 사용
        </Link>
        <Link href="/topics/error-boundary" className="underline underline-offset-4">
          에러 바운더리 개요 →
        </Link>
      </PostFooter>
    </article>
  );
}
