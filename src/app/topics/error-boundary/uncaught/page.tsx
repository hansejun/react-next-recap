import Link from "next/link";
import {
  Callout,
  CodeBlock,
  MeasureNote,
  OutcomeTable,
  PostFooter,
  PostHeader,
  Section,
} from "@/components/post";
import { ErrorKindsDemo } from "./_components/error-kinds-demo";

export default function ErrorBoundaryUncaughtPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="에러 바운더리 · 03.3"
        title="에러 바운더리가 잡지 못하는 에러"
        summary="에러 바운더리로 감싸도 폴백 UI가 뜨지 않는 에러가 있습니다. 이벤트 핸들러와 비동기 코드의 에러입니다. 세 가지 에러 중 렌더링 에러만 잡히던 것을, showBoundary와 트랜지션으로 모두 바운더리에 연결합니다."
      />

      <Section label="문제" title="바운더리로 감쌌는데도 폴백 UI가 뜨지 않는다">
        <p>
          아래 세 버튼은 모두 같은 에러 바운더리 안에 있고, 각각 다른 시점에 에러를 던집니다. 하나씩 눌러 보세요.
          폴백 UI가 뜨면 &quot;되돌리기&quot;로 초기화한 뒤 다음 버튼을 누르세요.
        </p>
        <ErrorKindsDemo handled={false} />
        <p>
          폴백 UI가 뜨는 것은 &quot;렌더링 중 에러&quot;뿐입니다. 나머지 둘은 에러가 났는데 화면이 그대로입니다. 사용자는
          버튼을 눌러도 아무 반응이 없고, 저장이 됐는지 안 됐는지 알 수 없습니다. 화면이 깨지는
          경우보다 눈에 덜 띄어서 더 늦게 발견됩니다.
        </p>
      </Section>

      <Section label="해결" title="원인: 에러가 React가 호출한 코드 밖에서 난다">
        <p>
          에러 바운더리는 React가 자식을 렌더링하고 커밋하는 동안 난 에러를 잡습니다. 아래 두 버튼의 코드는 그 바깥에서
          실행됩니다.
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
            <strong>이벤트 핸들러</strong>: 렌더링이 끝난 뒤 사용자 조작으로 실행됩니다. 에러가 나도 이미 그려진
            화면은 정상입니다. 그래서 React는 트리를 지우지 않고 에러를 전역 <code>error</code> 이벤트로 내보냅니다.
          </li>
          <li>
            <strong>비동기 코드</strong>: <code>await</code> 뒤나 <code>setTimeout</code> 콜백은 나중에 브라우저가
            실행합니다. 그 시점에는 React가 관여하지 않으며, 거부된 Promise는 <code>unhandledrejection</code>{" "}
            이벤트로만 확인할 수 있습니다.
          </li>
        </ul>

        <p>
          <strong>해결 1. 직접 잡아 showBoundary로 넘깁니다.</strong> <code>useErrorBoundary</code>의{" "}
          <code>showBoundary</code>에 에러를 넘기면 가장 가까운 바운더리가 렌더링 에러를 잡았을 때와 똑같이
          동작합니다. 폴백 UI가 뜨고 <code>onError</code>도 호출됩니다.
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
          <strong>해결 2. 비동기 작업을 트랜지션 안에서 실행합니다.</strong> React 19에서는{" "}
          <code>startTransition</code>에 넘긴 함수(Action)가 던진 에러를 React가 에러 바운더리로 보냅니다. 비동기
          함수도 됩니다. <code>isPending</code>으로 진행 중 상태도 함께 얻습니다. <code>useActionState</code>나
          폼의 <code>action</code>도 같은 방식으로 동작합니다.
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

        <p>같은 세 버튼을 다시 눌러 보세요. 이번에는 세 가지 모두 폴백 UI가 뜹니다.</p>
        <ErrorKindsDemo handled />

        <Callout title="핸들러 에러를 모두 바운더리로 보낼 필요는 없다">
          폴백 UI는 그 영역의 UI를 통째로 대체합니다. &quot;좋아요&quot; 요청 하나가 실패했다고 게시글 전체를 폴백 UI로
          바꾸면 과합니다. 이벤트 핸들러의 실패는 대부분 그 자리에서 해결하세요. 토스트 메시지로 알리고, 버튼을
          다시 누를 수 있게 하고, 낙관적으로 바꾼 값을 되돌립니다. <code>showBoundary</code>는 그 실패로 화면을 더
          이상 쓸 수 없게 됐을 때(필수 데이터 로드 실패, 세션 만료 등)에 씁니다.
        </Callout>
        <Callout title="그 밖에 잡지 못하는 경우">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>바운더리 자신과 폴백의 에러</strong>: 자기 자식의 에러만 잡습니다. 폴백에서 난 에러는 바깥쪽
              바운더리로 올라갑니다. 그래서 최상위에 단순한 바운더리를 하나 더 둡니다.
            </li>
            <li>
              <strong>서버 렌더링 중의 에러</strong>: 클라이언트의 바운더리는 서버에서 실행되지 않습니다. Next.js는
              서버 컴포넌트의 에러를 가장 가까운 <code>error.tsx</code>로 전달하고, 프로덕션에서는 메시지 대신{" "}
              <code>digest</code>만 넘깁니다. 이 값으로 서버 로그와 대조할 수 있습니다.
            </li>
            <li>
              <strong>바운더리 바깥의 컴포넌트</strong>: 형제나 부모의 에러는 잡지 않습니다. 모달이나 포털은 DOM
              위치가 아니라 React 트리에서의 위치를 기준으로 합니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <Section label="성과" title="이벤트 핸들러와 비동기 코드의 에러도 폴백 UI가 뜬다">
        <p>세 버튼을 하나씩 누르고 폴백 UI가 표시되는지 확인했습니다.</p>
        <OutcomeTable
          actionLabel="일으킨 에러"
          columns={["그냥 던짐", "바운더리에 연결"]}
          rows={[
            {
              action: "렌더링 중 에러",
              results: ["폴백 UI가 뜹니다", "폴백 UI가 뜨고 onError가 호출됩니다"],
            },
            {
              action: "이벤트 핸들러 에러",
              results: [
                "화면이 그대로입니다. 전역 error 이벤트로만 확인되어 사용자는 실패를 알 수 없습니다",
                "폴백 UI가 뜨고 onError가 호출됩니다",
              ],
            },
            {
              action: "비동기 에러",
              results: [
                "화면이 그대로입니다. 전역 unhandledrejection 이벤트로만 확인되어 사용자는 실패를 알 수 없습니다",
                "폴백 UI가 뜨고 onError가 호출됩니다",
              ],
            },
          ]}
        />
        <MeasureNote />
        <p>에러를 바운더리에 연결하면 사용자 안내와 에러 수집이 같은 경로(폴백 UI와 <code>onError</code>)로 모입니다.</p>
        <Callout title="개선되지 않은 것">
          연결은 자동으로 되지 않습니다. <code>try/catch</code>나 트랜지션으로 감싸지 않은 핸들러는 여전히 화면에 아무 변화 없이 실패합니다.
          빠뜨린 곳을 찾으려면 전역 <code>error</code>, <code>unhandledrejection</code> 이벤트를 에러 수집 도구에 연결해
          두세요. 이 데모의 결과 표도 그 두 이벤트를 구독해 &quot;바운더리를 거치지 않은 에러&quot;를 감지합니다.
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
