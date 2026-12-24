import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { DerivedFromObjectDemo, ObjectAtomDemo, SmallAtomDemo } from "./_components/profile-demos";

const link = "underline underline-offset-4";

export default function DerivedAtomPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="Jotai · 24.1"
        title="파생 atom으로 필요한 값만 읽기"
        summary="프로필 객체를 atom 하나에 담으면 나이만 바뀌어도 이름 카드가 다시 렌더됩니다. 파생 atom이 원시 값을 돌려주게 하거나 atom을 작게 나누면, 보여 주는 값과 관계있는 변경에만 렌더됩니다."
      />

      <Section label="문제" title="나이만 올렸는데 이름 카드와 도시 카드도 렌더된다">
        <p>
          카드 세 개가 <code>profileAtom</code> 하나를 읽습니다. 각 카드는 객체에서 필드 하나만 꺼내 보여 줍니다.
        </p>
        <CodeBlock title="jotai/derived-atom/_components/profile-demos.tsx" highlightLines={[4]}>{`
const profileAtom = atom({ name: "서윤", age: 29, city: "부산" });

function ObjectNameCard() {
  const { name } = useAtomValue(profileAtom); // 객체 전체를 구독한다
  // ... 렌더 횟수 기록과 카드 생략
}
`}</CodeBlock>
        <ObjectAtomDemo />
        <p>
          +1을 누르면 세 카드가 모두 렌더됩니다. 이름과 도시는 그대로입니다.
        </p>
        <SubSection title="Jotai는 atom의 값이 바뀌었는지만 본다">
          <p>
            <code>useAtomValue</code>는 atom의 값이 <code>Object.is</code> 비교로 달라지면 컴포넌트를 다시 렌더합니다.
            나이를 올리려면 새 객체를 써야 하므로 <code>profileAtom</code>의 값은 달라집니다. 어떤 필드를 꺼냈는지는
            보지 않습니다.
          </p>
        </SubSection>
      </Section>

      <Section label="해결" title="컴포넌트가 읽는 값의 단위를 atom으로 만든다">
        <SubSection title="1. 객체 atom에서 파생 atom을 만든다">
          <p>
            상태 모양을 그대로 두고 읽는 쪽에 파생 atom을 만듭니다. 아래에서 <code>profileNameAtom</code>은 문자열을,{" "}
            <code>profileIntroAtom</code>은 새 객체를 돌려줍니다.
          </p>
          <CodeBlock title="jotai/derived-atom/_components/profile-demos.tsx" highlightLines={[2, 6]}>{`
// 원시 값을 돌려준다
const profileNameAtom = atom((get) => get(profileAtom).name);
// 부를 때마다 새 객체를 돌려준다
const profileIntroAtom = atom((get) => {
  const { name, city } = get(profileAtom);
  return { name, city };
});

// 이름 카드와 소개 카드에서
const name = useAtomValue(profileNameAtom);
const intro = useAtomValue(profileIntroAtom);
`}</CodeBlock>
          <DerivedFromObjectDemo />
          <p>
            +1을 누르면 이름 카드는 렌더되지 않고 소개 카드는 렌더됩니다. 두 파생 atom 모두 다시 계산합니다. 차이는
            결과입니다. 문자열은 이전과 같지만, 객체는 내용이 같아도 새 객체입니다.
          </p>
        </SubSection>

        <SubSection title="2. atom을 작게 나누고 파생 atom으로 합친다">
          <p>
            이름, 나이, 도시를 각각 atom으로 만들고 함께 쓰는 값만 파생 atom으로 합칩니다. <code>introAtom</code>도 새
            객체를 돌려주지만 <code>ageAtom</code>은 읽지 않습니다.
          </p>
          <CodeBlock title="jotai/derived-atom/_components/profile-demos.tsx" highlightLines={[5]}>{`
const nameAtom = atom("서윤");
const ageAtom = atom(29);
const cityAtom = atom("부산");

const introAtom = atom((get) => ({ name: get(nameAtom), city: get(cityAtom) }));
const ageGroupAtom = atom((get) => \`\${Math.floor(get(ageAtom) / 10) * 10}대\`);
`}</CodeBlock>
          <SmallAtomDemo />
          <p>
            나이를 올려도 소개 카드는 렌더되지 않습니다. 파생 atom은 <code>get</code>으로 읽은 atom이 바뀔 때만 read
            함수를 다시 실행합니다. <code>ageAtom</code>은 <code>introAtom</code>의 의존성이 아니므로 객체를 새로 만들
            일이 없습니다.
          </p>
          <p>
            연령대 카드는 29에서 30이 될 때 렌더되고, 30에서 31이 될 때는 렌더되지 않습니다. <code>ageGroupAtom</code>은
            두 번 모두 다시 계산하지만 두 번째 결과는 &quot;30대&quot;로 같습니다.
          </p>
        </SubSection>
      </Section>

      <Section label="비교" title="렌더 범위는 돌려주는 값과 의존하는 atom이 정한다">
        <OutcomeTable
          columns={["객체 atom에서 읽기", "작은 atom에서 읽기"]}
          rows={[
            {
              action: "값을 그대로 읽는 이름 카드가 있을 때 나이를 올린다",
              results: ["렌더됩니다", "렌더되지 않습니다"],
            },
            {
              action: "새 객체를 돌려주는 파생 atom을 읽는 소개 카드가 있을 때 나이를 올린다",
              results: ["렌더됩니다", "렌더되지 않습니다"],
            },
            {
              action: "원시 값을 돌려주는 파생 atom을 읽는 카드가 있을 때 결과가 같은 변경을 한다",
              results: ["렌더되지 않습니다", "렌더되지 않습니다"],
            },
          ]}
        />
        <p>
          객체가 서버 응답처럼 한 덩어리로 오면 객체 atom을 두고 원시 값을 파생하는 편이 간단합니다. 필드를 따로 고치는
          일이 많으면 처음부터 작은 atom으로 나눕니다. 객체 atom에서 객체를 파생해야 하면{" "}
          <code>jotai/utils</code>의 <code>selectAtom</code>에 비교 함수를 넘기는 방법도 있습니다.
        </p>
        <p>
          selector가 새 객체를 돌려줄 때 다시 렌더되는 문제는 스토어 방식에서도 생깁니다.{" "}
          <Link href="/topics/use-sync-external-store/global-store" className={link}>
            10.4 직접 만드는 전역 스토어
          </Link>
          에서 다뤘습니다.
        </p>
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              자동으로 최적화되지는 않습니다. 어떤 값을 atom으로 만들지는 개발자가 정합니다.
            </li>
            <li>
              작게 나눌수록 atom이 늘어납니다. 여러 필드를 한 번에 바꾸려면 write 함수가 있는 atom을 더 만들어야 합니다.
            </li>
            <li>결과가 같아 렌더하지 않는 경우에도 read 함수는 실행됩니다.</li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/jotai" className={link}>
          ← 개요: Jotai
        </Link>
        <Link href="/topics/jotai/atoms-in-atom" className={link}>
          다음: 배열 항목마다 atom 두기 →
        </Link>
      </PostFooter>
    </article>
  );
}
