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
import { DraftDemo } from "./_components/draft-demo";

export default function KeyResetStatePage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="key · 04.3"
        title="key로 state 초기화하기"
        summary="key가 같으면 state가 유지된다는 규칙은 목록 밖에서도 적용됩니다. 대화 상대를 바꿨는데 이전 상대에게 쓰던 글이 입력창에 남는 문제를, useEffect로 지우는 대신 key로 다른 컴포넌트임을 알려 해결합니다."
      />

      <Section label="문제" title="민지에게 쓰던 글이 서준에게 간다">
        <p>
          메시지 입력창입니다. 민지에게 보낼 글을 적은 뒤 보내지 말고 대화 상대를 서준으로 바꿔 보세요. 입력창에 글이
          그대로 남아 있습니다. 이 상태에서 &quot;보내기&quot;를 누르면 민지에게 쓰던 글이 서준에게 전송됩니다.
        </p>
        <DraftDemo variants={["none"]} />
      </Section>

      <Section label="해결" title="원인: 같은 자리의 같은 컴포넌트다">
        <p>
          대화 상대를 바꿔도 <code>MessageBox</code>는 트리의 같은 자리에 있는 같은 타입의 컴포넌트입니다. React는
          props만 바뀐 같은 컴포넌트로 보고 <code>draft</code> state를 그대로 이어 줍니다. 04.1에서 index key가 자리에
          state를 남긴 것과 같은 원리입니다.
        </p>
        <CodeBlock title="reset-state/_components/draft-demo.tsx" highlightLines={[8]}>{`
function MessageBox({ contact }) {
  // contact가 바뀌어도 같은 컴포넌트이므로 draft는 유지된다
  const [draft, setDraft] = useState({ text: "", owner: contact.id });
  // ...
}

// contact만 바뀐다. MessageBox는 그대로다.
<MessageBox contact={contact} />
`}</CodeBlock>

        <p>
          <strong>흔한 해결은 useEffect로 지우는 방법입니다.</strong> 상대가 바뀌면 effect에서 state를 비웁니다. 초안은 사라지지만
          순서가 문제입니다. effect는 화면에 그려진 <strong>뒤에</strong> 실행됩니다. 즉 &quot;서준에게 보내는 메시지&quot;
          아래에 민지에게 쓰던 글이 들어 있는 화면이 먼저 한 번 반영되고, 그다음 렌더에서 지워집니다. 초기화할
          state가 늘어날 때마다 effect에 한 줄씩 추가해야 하고, 하나라도 빠뜨리면 그 값이 남습니다.
        </p>
        <CodeBlock title="reset-state/_components/draft-demo.tsx">{`
// 이전 초안이 든 화면이 한 번 그려진 다음에야 실행된다
useEffect(() => {
  setDraft({ text: "", owner: contact.id }); // [!code --]
  setSent(null); // [!code --]
}, [contact.id]);
`}</CodeBlock>

        <p>
          <strong>key로 해결하면 React가 다른 컴포넌트로 취급합니다.</strong> 상대의 id를 key로 주면,
           상대가 바뀔 때 React는
          이전 <code>MessageBox</code>를 언마운트하고 새 <code>MessageBox</code>를 마운트합니다. 모든 state가
          초깃값에서 시작하므로 무엇을 초기화할지 나열할 필요가 없습니다.
        </p>
        <CodeBlock title="reset-state/_components/draft-demo.tsx">{`
// key가 바뀌면 React는 다른 컴포넌트로 보고 새로 마운트한다 → state가 초깃값으로 시작한다
<MessageBox key={contact.id} contact={contact} /> // [!code ++]
`}</CodeBlock>
        <p>
          두 방식을 나란히 놓았습니다. 양쪽에 글을 적고 대화 상대를 바꿔 보세요. 결과 화면은 같아 보이지만 &quot;이전
          초안이 보인 렌더&quot;가 다릅니다.
        </p>
        <DraftDemo variants={["effect", "key"]} />
        <Callout title="언제 key로 초기화하나">
          이 값이 바뀌면 이 영역을 처음부터 다시 시작해야 한다고 말할 수 있을 때 key로 초기화합니다. 사용자·문서·탭이
          바뀔 때의 편집 폼, 질문이 바뀔 때의 답안 입력, 상품이 바뀔 때의 옵션 선택이 대표적입니다. 이전 글의 데모도
          key 방식을 바꿀 때 목록 전체를 <code>{"<ul key={mode}>"}</code>로 초기화합니다.
        </Callout>
      </Section>

      <Section label="비교" title="key로 초기화하면 남는 초안도, 이전 초안이 비치는 화면도 없다">
        <p>민지에게 18자를 입력한 뒤 대화 상대를 서준으로 바꾸고 입력창을 살폈습니다.</p>
        <OutcomeTable
          columns={["처리 없음", "useEffect로 초기화", "key로 초기화"]}
          rows={[
            {
              action: <>민지에게 18자를 쓴 뒤 대화 상대를 서준으로 바꾼다</>,
              results: [
                "18자가 입력창에 그대로 남아, 보내기를 누르면 서준에게 전송됩니다",
                "입력창이 비워집니다. 다만 이전 초안이 든 화면이 한 번 먼저 보인 뒤 지워집니다",
                "처음부터 빈 입력창이 나옵니다. 이전 초안이 화면에 비친 적이 없습니다",
              ],
            },
            {
              action: "전환 한 번에 입력창이 다시 렌더되는 횟수",
              results: ["렌더 1회", "렌더 2회(이전 초안 화면 + 지운 뒤 화면)", "렌더 1회(새로 마운트)"],
            },
          ]}
        />
        <MeasureNote />
        <p>이전 상대의 초안을 지우는 것이 목적이라면 key를 고릅니다. 초기화할 state를 나열할 필요가 없고 이전 초안이 화면에 비치지도 않습니다. 초기화할 값이 입력창 하나뿐이고 나머지는 유지해야 한다면, 유지할 state를 key가 걸린 컴포넌트 밖으로 옮기거나 effect로 필요한 값만 되돌립니다.</p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>초안이 보존되지는 않습니다.</strong> 민지에게 돌아와도 쓰던 글은 없습니다. key는 지울 뿐입니다.
              상대별 초안을 유지하려면 state를 <code>MessageBox</code> 밖으로 올려 상대 id별로 저장해야 합니다.
            </li>
            <li>
              <strong>전부 다시 만듭니다.</strong> 렌더 횟수는 1회지만 그 1회는 새 마운트입니다. DOM을 새로 만들고
              effect를 처음부터 다시 실행합니다. 입력창 하나에는 무시할 비용이지만, 무거운 화면 전체에 key를 걸면
              useEffect로 필요한 값만 되돌리는 것보다 비쌀 수 있습니다.
            </li>
            <li>
              <strong>일부만 초기화할 수는 없습니다.</strong> 초안은 지우고 입력창 높이 설정은 유지하고 싶다면,
              유지할 state를 key가 걸린 컴포넌트 바깥으로 옮겨야 합니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/key/stable-key" className="underline underline-offset-4">
          ← 이전: 고유 id를 key로 쓰기
        </Link>
        <Link href="/topics/key" className="underline underline-offset-4">
          key 개요 →
        </Link>
      </PostFooter>
    </article>
  );
}
