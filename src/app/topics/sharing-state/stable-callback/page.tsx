import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { InlineCallbackDemo, StableCallbackDemo } from "./_components/floor-demos";

const link = "underline underline-offset-4";

export default function StableCallbackPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="state 공유 · 33.2"
        title="effect가 의존하는 함수를 useCallback으로 유지하기"
        summary="예약 메모를 한 글자 입력할 때마다 상관없는 회의실 목록을 서버에 다시 요청합니다. 부모가 렌더할 때마다 새 함수를 만들어 자식의 effect에 넘기기 때문입니다. useCallback은 층이 바뀔 때만 새 함수를 만듭니다."
      />

      <Section label="문제" title="메모를 입력할 때마다 목록을 다시 요청한다">
        <p>
          부모는 메모와 층을 저장하고, 목록을 불러오는 함수를 자식 <code>RoomNames</code>에게 넘깁니다. 자식은 받은 함수를 effect에서
          부릅니다.
        </p>
        <InlineCallbackDemo />
        <p>
          다섯 글자를 입력하면 요청이 다섯 번 나갑니다. 목록은 이전과 같으므로 화면만 봐서는 알 수 없습니다. 실제 서비스에서는
          개발자 도구의 Network 탭에서 확인합니다.
        </p>
        <CodeBlock title="sharing-state/stable-callback/_components/floor-demos.tsx (개선 전)">{`
// 부모. fetchRooms(floor)는 그 층의 회의실 이름을 서버에서 받아 온다
const [floor, setFloor] = useState(3);
const [memo, setMemo] = useState("");
// 렌더할 때마다 새 함수가 된다
const load = () => fetchRooms(floor); // [!code highlight]

// 자식 RoomNames
useEffect(() => {
  load().then(setNames);
}, [load]); // 이전 렌더의 load와 다르면 다시 실행한다
`}</CodeBlock>
        <p>
          함수는 내용이 같아도 만들 때마다 다른 값입니다. 메모가 바뀌면 부모가 렌더되고, 자식은 새 <code>load</code>를 받아 effect를
          다시 실행합니다.
        </p>
      </Section>

      <Section label="해결" title="층이 바뀔 때만 새 함수를 만든다">
        <SubSection title="1. useCallback으로 감싼다">
          <CodeBlock title="sharing-state/stable-callback/_components/floor-demos.tsx (개선 후)">{`
const load = () => fetchRooms(floor); // [!code --]
const load = useCallback(() => fetchRooms(floor), [floor]); // [!code ++]
`}</CodeBlock>
          <p>
            <code>useCallback</code>은 의존성이 이전 렌더와 같으면 저장해 둔 함수를 돌려줍니다. 함수가 읽는 <code>floor</code>를
            의존성에 적었으므로 층을 바꾸면 새 함수가 되고, 자식은 새 층의 목록을 요청합니다.
          </p>
          <StableCallbackDemo />
          <p>메모를 입력해도 요청이 0번입니다. 층을 바꾸면 한 번 요청합니다.</p>
        </SubSection>
        <SubSection title="2. 함수를 넘기지 않아도 되는지 먼저 본다">
          <p>
            자식이 층만 알면 되는 경우 함수 대신 <code>floor</code>를 넘깁니다. 숫자는 값이 같으면 같은 의존성입니다. 자식의 effect
            안에서 함수를 만들면 <code>useCallback</code>도 필요 없습니다.
          </p>
          <CodeBlock title="사용 예">{`
function RoomNames({ floor }: { floor: number }) {
  const [names, setNames] = useState<string[]>([]);
  useEffect(() => {
    fetchRooms(floor).then(setNames);
  }, [floor]); // [!code highlight]
  return <p>{names.join(", ")}</p>;
}
`}</CodeBlock>
        </SubSection>
        <SubSection title="3. setter와 dispatch는 그대로 넘긴다">
          <p>
            React는 <code>useState</code>의 setter와 <code>useReducer</code>의 <code>dispatch</code>를 항상 같은 함수로 돌려줍니다. 감싸지
            않고 넘기면 <code>useCallback</code>이 필요 없습니다.
          </p>
        </SubSection>
      </Section>

      <Section label="성과" title="목록에 필요한 값이 바뀔 때만 요청한다">
        <OutcomeTable
          columns={["렌더마다 새 함수", "useCallback"]}
          rows={[
            {
              action: "메모를 입력한다",
              results: ["글자마다 목록을 다시 요청합니다", "요청하지 않습니다"],
            },
            {
              action: "층을 바꾼다",
              results: ["새 층의 목록을 요청합니다", "새 층의 목록을 요청합니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <code>useCallback</code>은 자식의 렌더를 막지 않습니다. 렌더까지 줄이려면 자식을 <code>memo</code>로 감싸야 합니다.{" "}
              <Link href="/topics/patterns/memoization" className={link}>
                08.8
              </Link>
              에서 측정값과 함께 비교합니다.
            </li>
            <li>의존성에 렌더마다 새로 만든 객체가 있으면 함수도 매번 새로 만들어집니다.</li>
            <li>
              React Compiler를 켠 프로젝트에서는 컴파일러가 함수를 자동으로 유지합니다. 이 프로젝트는 켜지 않았습니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/sharing-state/lift-selection" className={link}>
          ← 이전: 형제 컴포넌트의 선택 맞추기
        </Link>
        <Link href="/topics/use-memo" className={link}>
          다음 주제: useMemo →
        </Link>
      </PostFooter>
    </article>
  );
}
