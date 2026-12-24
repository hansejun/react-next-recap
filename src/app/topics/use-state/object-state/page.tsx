import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { ReplaceDemo, SpreadDemo } from "./_components/trip-demos";

const link = "underline underline-offset-4";

export default function ObjectStatePage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="useState · 29.2"
        title="객체 state: 바꾸지 않은 필드 유지하기"
        summary="숙소 예약 화면에서 요청 사항을 한 글자 입력하면 날짜와 인원이 사라집니다. setter가 이전 객체에 합치지 않고 통째로 바꾸기 때문입니다. 나머지 필드를 복사하거나 state를 나누면 남습니다."
      />

      <Section label="문제" title="요청 사항만 고쳤는데 날짜와 인원이 사라진다">
        <p>예약 정보를 객체 하나에 담고, 입력할 때 바뀐 필드만 넘깁니다.</p>
        <ReplaceDemo />
        <p>
          한 글자만 입력해도 날짜와 인원 칸이 <code>undefined</code>로 바뀝니다. 클래스 컴포넌트의 <code>this.setState</code>는 넘긴
          객체를 이전 state에 합칩니다. <code>useState</code>의 setter는 합치지 않습니다.
        </p>
        <CodeBlock title="use-state/object-state/_components/trip-demos.tsx (개선 전)">{`
interface Trip { date: string; guests: number; memo: string }

// 타입을 Partial로 넓히면 필드가 빠져도 TypeScript가 알려 주지 않는다
const [trip, setTrip] = useState<Partial<Trip>>({ date: "8월 14일", guests: 2, memo: "" });

setTrip({ memo }); // state 전체가 { memo }로 바뀐다
`}</CodeBlock>
      </Section>

      <Section label="해결" title="이전 객체를 복사한 뒤 바꿀 필드를 덮어쓴다">
        <SubSection title="1. 전개 구문으로 복사한다">
          <CodeBlock title="use-state/object-state/_components/trip-demos.tsx (개선 후)">{`
const [trip, setTrip] = useState<Trip>({ date: "8월 14일", guests: 2, memo: "" });

setTrip({ memo }); // [!code --]
setTrip((prev) => ({ ...prev, memo })); // [!code ++]
`}</CodeBlock>
          <p>
            <code>...prev</code>가 모든 필드를 새 객체로 옮기고, 뒤에 쓴 <code>memo</code>가 그 필드만 덮어씁니다. 순서를 바꿔{" "}
            <code>{"{ memo, ...prev }"}</code>로 쓰면 이전 값이 덮어써서 입력이 반영되지 않습니다.
          </p>
          <SpreadDemo />
          <p>입력해도 날짜와 인원이 그대로 남습니다.</p>
        </SubSection>
        <SubSection title="2. 따로 바뀌는 값은 state를 나눈다">
          <p>
            날짜, 인원, 요청 사항은 서로 상관없이 바뀝니다. 이럴 때는 <code>useState</code>를 세 번 부르면 복사할 필요가 없습니다.
            책도 서로 관련 없는 값은 나눠 부르는 쪽을 먼저 권합니다.
          </p>
          <CodeBlock title="사용 예">{`
const [date, setDate] = useState("8월 14일");
const [guests, setGuests] = useState(2);
const [memo, setMemo] = useState("");
`}</CodeBlock>
        </SubSection>
        <SubSection title="3. 타입으로 빠진 필드를 찾는다">
          <p>
            <code>{"useState<Trip>"}</code>처럼 모든 필드가 필요한 타입을 주면 <code>{"setTrip({ memo })"}</code>에서 타입 오류가
            납니다. 개선 전 코드는 <code>Partial</code>로 타입을 넓혀서 이 오류를 놓쳤습니다.
          </p>
        </SubSection>
      </Section>

      <Section label="비교" title="함께 저장할 값은 객체로, 따로 바뀌는 값은 나눠서 둔다">
        <OutcomeTable
          actionLabel="비교"
          columns={["객체 하나", "state 나누기"]}
          rows={[
            {
              action: "한 필드를 바꾼다",
              results: ["나머지 필드를 복사해야 합니다", "그 setter만 부릅니다"],
            },
            {
              action: "서버에 한 번에 보낸다",
              results: ["객체를 그대로 넘깁니다", "보낼 때 객체로 모읍니다"],
            },
            {
              action: "처음 값으로 되돌린다",
              results: ["처음 객체를 한 번 넘깁니다", "setter를 필드 수만큼 부릅니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              전개 구문은 한 단계만 복사합니다. <code>trip.address.city</code>처럼 안쪽 객체를 바꿀 때는 <code>address</code>도 따로
              복사해야 합니다.
            </li>
            <li>
              필드가 많고 바꾸는 경우가 여러 가지라면{" "}
              <Link href="/topics/use-reducer" className={link}>
                30 useReducer
              </Link>
              로 바꾸는 규칙을 한곳에 모으는 편이 읽기 쉽습니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/use-state/derived-value" className={link}>
          ← 이전: 파생 값
        </Link>
        <Link href="/topics/use-reducer" className={link}>
          다음 주제: useReducer →
        </Link>
      </PostFooter>
    </article>
  );
}
