import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { PromiseInEventDemo, PromiseInRenderDemo } from "./_components/notice-demos";

const link = "underline underline-offset-4";

export default function UsePromisePage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="Suspense로 데이터 읽기 · 39.1"
        title="Promise를 던지는 함수에서 use()로"
        summary="use에 fetch를 바로 넘기면 공지가 끝내 나오지 않고 요청만 계속 나갑니다. 렌더할 때마다 새 Promise를 만들어 매번 처음부터 기다리기 때문입니다. Promise를 클릭할 때 한 번 만들고 state에 두면 같은 결과를 다시 읽습니다."
      />

      <Section label="문제" title="로딩이 끝나지 않고 요청이 반복된다">
        <p>공지를 읽는 컴포넌트에서 요청 함수를 불러 그 결과를 바로 <code>use</code>에 넘겼습니다.</p>
        <PromiseInRenderDemo />
        <p>
          응답은 0.5초 뒤에 도착하지만 로딩 문구가 사라지지 않습니다. 프로덕션 빌드에서도 1초에 네 번꼴로 요청이 나갔습니다. 데모는 20번
          요청하면 멈추게 했습니다. 개발 모드의 콘솔에는 캐시하지 않은 Promise를 기다렸다는
          경고가 나옵니다.
        </p>
        <CodeBlock title="suspense-data-fetching/use-promise/_components/notice-demos.tsx (개선 전)">{`
// fetchNotice(index): 공지 제목을 담은 Promise를 돌려준다
function Notice() {
  const notice = use(fetchNotice(0)); // [!code highlight]
  return <p>{notice}</p>;
}
`}</CodeBlock>
      </Section>

      <Section label="해결" title="Promise를 렌더 밖에서 만들고 다시 읽는다">
        <SubSection title="1. 요청이 반복되는 순서">
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              <code>Notice</code>를 렌더하면서 첫 번째 요청을 보냅니다.
            </li>
            <li>Promise가 대기 중이므로 React가 이 렌더 결과를 버리고 fallback을 보여 줍니다.</li>
            <li>
              응답이 오면 React가 <code>Notice</code>를 처음부터 다시 렌더합니다.
            </li>
            <li>다시 렌더하면서 두 번째 요청을 보냅니다. 새 Promise는 또 대기 중입니다.</li>
          </ol>
          <p>
            화면의 다른 state가 바뀔 때도 React는 멈춘 렌더를 다시 시도합니다. 그때마다 요청이 하나씩 더 나갑니다. 데모의 요청
            횟수는 이 영향을 피하려고 React를 거치지 않고 DOM에 직접 썼습니다.
          </p>
          <p>
            <code>Notice</code> 안에서 <code>useMemo</code>나 <code>useState</code>로 저장해도 결과가 같습니다. 처음 마운트하다가 멈춘 컴포넌트는 state와 메모도 함께
            버려집니다.
          </p>
        </SubSection>
        <SubSection title="2. 이벤트에서 만들어 부모의 state에 둔다">
          <p>
            <code>Suspense</code> 바깥에 있는 부모는 렌더를 마쳤으므로 state가 남습니다.
          </p>
          <CodeBlock title="suspense-data-fetching/use-promise/_components/notice-demos.tsx (개선 후)" highlightLines={[6]}>{`
function NoticeBoard() {
  const [promise, setPromise] = useState<Promise<string> | null>(null);

  return (
    <>
      <button onClick={() => setPromise(fetchNotice(0))}>공지 열기</button>
      <Suspense fallback={<p>공지를 불러오는 중</p>}>
        <Notice promise={promise} />
      </Suspense>
    </>
  );
}
`}</CodeBlock>
        </SubSection>
        <SubSection title="3. 읽는 쪽은 Promise를 받기만 한다">
          <CodeBlock title="suspense-data-fetching/use-promise/_components/notice-demos.tsx">{`
function Notice({ promise }: { promise: Promise<string> | null }) {
  if (!promise) return <p>아직 열지 않았습니다</p>;
  const notice = use(promise); // [!code highlight]
  return <p>{notice}</p>;
}
`}</CodeBlock>
          <p>
            <code>use</code>는 다른 훅과 달리 조건문과 반복문 안에서도 부를 수 있습니다. 값을 순서가 아니라 넘긴 Promise로 찾기
            때문입니다.
          </p>
          <PromiseInEventDemo />
          <p>공지를 열 때마다 한 번씩만 요청합니다. 글자 크기를 바꿔 다시 렌더해도 같은 Promise를 읽습니다.</p>
        </SubSection>
      </Section>

      <Section label="성과" title="누른 만큼만 요청하고 공지가 나온다">
        <OutcomeTable
          columns={["렌더할 때 생성", "클릭할 때 생성"]}
          rows={[
            {
              action: "공지를 연다",
              results: ["로딩이 끝나지 않고 요청이 반복됩니다", "한 번 요청하고 0.5초 뒤 공지가 나옵니다"],
            },
            {
              action: "공지를 연 채 다시 렌더한다",
              results: ["새로 요청합니다", "받아 둔 결과를 바로 읽습니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              다음 공지를 누르면 보던 공지가 사라지고 로딩 화면이 나옵니다. 보던 공지를 남기려면{" "}
              <Link href="/topics/transition-and-reveal/pending-button" className={link}>
                40.1
              </Link>
              처럼 transition을 씁니다.
            </li>
            <li>
              다른 컴포넌트가 같은 공지를 읽으려면 Promise를 prop으로 전달해야 합니다. 함께 쓰는 곳이 많으면{" "}
              <code>useSuspenseQuery</code>가 쿼리 키로 찾아 줍니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/suspense-data-fetching" className={link}>
          ← 개요: Suspense로 데이터 읽기
        </Link>
        <Link href="/topics/suspense-data-fetching/request-waterfall" className={link}>
          다음: 요청 워터폴 줄이기 →
        </Link>
      </PostFooter>
    </article>
  );
}
