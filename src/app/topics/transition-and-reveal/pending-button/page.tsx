import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { PendingDemo, SilentDemo } from "./_components/user-demos";

const link = "underline underline-offset-4";

export default function PendingButtonPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="전환과 로딩 화면 · 40.1"
        title="전환 상태를 스스로 보여 주는 버튼"
        summary="transition으로 이전 화면을 남겼더니 버튼을 눌러도 1초 동안 아무 변화가 없습니다. 눌렸는지 알 수 없어 다시 누르게 됩니다. useTransition을 버튼 안에 넣으면 쓰는 쪽 코드를 늘리지 않고 누른 버튼에 표시가 나옵니다."
      />

      <Section label="문제" title="버튼을 눌러도 1초 동안 아무 변화가 없다">
        <p>
          상세 정보가 로딩 화면으로 바뀌지 않게 하려고 상태 변경을 <code>startTransition</code>으로 감쌌습니다. 데모의 응답은 1초
          걸립니다.
        </p>
        <SilentDemo />
        <p>이전 정보는 남았지만, 요청이 진행 중인지 버튼이 고장 났는지 구분할 수 없습니다.</p>
        <CodeBlock title="transition-and-reveal/pending-button/_components/user-demos.tsx (개선 전)">{`
// fetchUser(id): 사용자 정보를 담은 Promise를 돌려준다
// setPromise: 상세 정보가 use()로 읽을 Promise를 저장하는 setter
<button onClick={() => startTransition(() => setPromise(fetchUser(id)))}>{id}</button>
`}</CodeBlock>
      </Section>

      <Section label="해결" title="useTransition을 버튼 안에 넣는다">
        <SubSection title="1. 쓰는 쪽은 할 일만 넘긴다">
          <CodeBlock title="transition-and-reveal/pending-button/_components/user-demos.tsx (개선 후)">{`
<PendingButton action={() => setPromise(fetchUser(id))}>{id}</PendingButton>
`}</CodeBlock>
          <p>
            prop 이름을 <code>onClick</code>이 아니라 <code>action</code>으로 지었습니다. React 문서는 transition 안에서 실행되는 함수를
            이 이름으로 부릅니다. 쓰는 사람은 이름을 보고 이 안의 상태 변경이 늦게 반영될 수 있다는 것을 압니다.
          </p>
        </SubSection>
        <SubSection title="2. 버튼이 자신의 isPending을 보여 준다">
          <CodeBlock title="transition-and-reveal/pending-button/_components/pending-button.tsx">{`
function PendingButton({ action, children }: {
  action: () => void | Promise<void>;
  children: ReactNode;
}) {
  const [isPending, startTransition] = useTransition(); // [!code highlight]
  return (
    <button aria-busy={isPending} onClick={() => startTransition(action)}>
      {children}
      {/* Spinner: 숨겨도 자리를 차지하는 회전 표시 */}
      <Spinner visible={isPending} />
    </button>
  );
}
`}</CodeBlock>
          <p>
            <code>useTransition</code>을 부른 버튼마다 <code>isPending</code>이 따로 있습니다. 그래서 어느 버튼을 눌렀는지 부모가
            기억하지 않아도 누른 버튼에만 표시가 나옵니다.
          </p>
          <PendingDemo />
          <p>누르자마자 그 버튼에 회전 표시가 나옵니다. 정보가 바뀌면 표시도 사라집니다.</p>
        </SubSection>
        <SubSection title="3. 저장 버튼에도 쓴다">
          <p>
            책의 버튼은 상태만 바꿀 수 있었습니다. React 19의 <code>startTransition</code>은 <code>async</code> 함수도 받아서 저장
            요청이 끝날 때까지 <code>isPending</code>이 유지됩니다.
          </p>
          <CodeBlock title="사용 예">{`
// saveUser(user): 사용자 정보를 서버에 저장한다
<PendingButton action={async () => { await saveUser(user); }}>저장</PendingButton>
`}</CodeBlock>
        </SubSection>
      </Section>

      <Section label="성과" title="누른 버튼이 바로 반응한다">
        <OutcomeTable
          columns={["startTransition만", "PendingButton"]}
          rows={[
            {
              action: "사용자를 누른다",
              results: ["1초 동안 화면이 그대로입니다", "누른 버튼에 바로 회전 표시가 나옵니다"],
            },
            {
              action: "기다리는 동안 상세 정보",
              results: ["이전 정보가 남습니다", "이전 정보가 남습니다"],
            },
            {
              action: "다른 화면에 같은 버튼을 쓴다",
              results: ["화면마다 대기 표시를 만듭니다", "버튼만 바꿔 씁니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>정보가 나오는 시각은 그대로 1초입니다. 기다린다는 사실만 알려 줍니다.</li>
            <li>
              기다리는 동안 다른 버튼을 누르면 두 버튼에 모두 표시가 나옵니다. React가 이어진 transition을 한꺼번에 끝내기
              때문입니다. 상세 정보는 마지막에 누른 사용자로 바뀝니다.
            </li>
            <li>
              몇 초씩 걸리는 화면에는 맞지 않습니다. 이전 정보를 새 정보로 착각할 수 있으므로 로딩 화면을 보여 주는 편이 낫습니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/transition-and-reveal" className={link}>
          ← 개요: 전환과 로딩 화면의 순서
        </Link>
        <Link href="/topics/transition-and-reveal/reveal-order" className={link}>
          다음: 로딩 화면이 바뀌는 순서 →
        </Link>
      </PostFooter>
    </article>
  );
}
