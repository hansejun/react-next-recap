import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { AppStateDemo, ProviderStateDemo } from "./_components/user-demos";

const link = "underline underline-offset-4";

export default function ProviderComponentPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="Context Provider · 35.1"
        title="state를 Provider 컴포넌트로 옮기기"
        summary="사용자를 바꾸면 사용자를 읽지 않는 점검 안내까지 다시 렌더됩니다. Context가 아니라 state를 가진 App이 렌더되면서 아래를 모두 렌더하기 때문입니다. state를 children을 받는 Provider로 옮기면 값을 읽는 컴포넌트만 렌더됩니다."
      />

      <Section label="문제" title="사용자를 읽지 않는 화면도 렌더된다">
        <p>
          App이 사용자 state를 가지고 Context로 내려 줍니다. <code>UserPicker</code>와 <code>Profile</code>은 사용자를 읽고,{" "}
          <code>Notice</code>는 읽지 않습니다.
        </p>
        <AppStateDemo />
        <p>
          <code>Notice</code>의 값은 그대로인데 렌더됩니다. Context는 값을 읽는 컴포넌트에만 변경을 알리지만, App이 렌더되면 App이
          만드는 자식도 모두 렌더됩니다.
        </p>
        <CodeBlock title="context-provider/provider-component/_components/user-demos.tsx (개선 전)" highlightLines={[4, 10]}>{`
const UserContext = createContext<{ user: string; changeUser: () => void } | null>(null);

function App() {
  const [user, setUser] = useState("민지");
  const changeUser = () => setUser((prev) => (prev === "민지" ? "서준" : "민지"));
  return (
    <UserContext value={{ user, changeUser }}>
      <UserPicker />
      <Profile />
      <Notice />
    </UserContext>
  );
}
`}</CodeBlock>
      </Section>

      <Section label="해결" title="state를 가진 컴포넌트가 children을 받게 한다">
        <SubSection title="1. Provider 컴포넌트로 옮긴다">
          <CodeBlock title="context-provider/provider-component/_components/user-demos.tsx (개선 후)">{`
function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState("민지");
  const changeUser = () => setUser((prev) => (prev === "민지" ? "서준" : "민지"));
  return <UserContext value={{ user, changeUser }}>{children}</UserContext>; // [!code highlight]
}
`}</CodeBlock>
        </SubSection>
        <SubSection title="2. App은 감싸기만 한다">
          <CodeBlock title="context-provider/provider-component/_components/user-demos.tsx (개선 후)">{`
function App() {
  return (
    <UserProvider>
      <UserPicker />
      <Profile />
      <Notice />
    </UserProvider>
  );
}
`}</CodeBlock>
          <p>
            세 자식의 JSX는 App이 만듭니다. 사용자가 바뀌면 <code>UserProvider</code>만 렌더되고, 받은 <code>children</code>은 이전과 같은
            객체입니다. React는 같은 객체를 받으면 그 아래를 건너뜁니다. 값을 읽는 컴포넌트는 Context가 따로 찾아 렌더합니다.
          </p>
          <ProviderStateDemo />
          <p>
            사용자를 바꿔도 <code>Notice</code>는 렌더되지 않습니다. JSX를 위에서 만들어 넘길 때 렌더를 건너뛰는 이유는{" "}
            <Link href="/topics/local-and-global-state/lifting-content" className={link}>
              18.1
            </Link>
            에서 자세히 다룹니다.
          </p>
        </SubSection>
        <SubSection title="3. 처음 값을 불러오는 코드도 Provider에 둔다">
          <p>
            책의 예제는 사용자 목록을 불러온 뒤 첫 사용자를 고르는 일을 드롭다운이 합니다. Provider로 옮기면 드롭다운이 없는
            화면에서도 사용자가 정해집니다. Next.js라면 서버에서 읽은 사용자를 Provider에 props로 넘깁니다.
          </p>
          <CodeBlock title="사용 예: 서버에서 읽은 값으로 시작하기" highlightLines={[5]}>{`
// app/layout.tsx (Server Component). getUser()는 쿠키로 로그인 사용자를 찾는 서버 함수
export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  // UserProvider가 initialUser를 useState의 처음 값으로 쓴다
  return <UserProvider initialUser={user}>{children}</UserProvider>;
}
`}</CodeBlock>
        </SubSection>
      </Section>

      <Section label="성과" title="사용자를 읽는 컴포넌트만 렌더된다">
        <OutcomeTable
          columns={["App이 state를 가짐", "UserProvider가 state를 가짐"]}
          rows={[
            {
              action: "사용자를 바꾼다",
              results: ["Notice까지 카드 세 개가 렌더됩니다", "UserPicker와 Profile만 렌더됩니다"],
            },
            {
              action: "다른 앱에서 같은 사용자 관리가 필요하다",
              results: ["App에서 state와 함수를 골라 옮겨야 합니다", "UserProvider 파일을 가져다 감쌉니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <code>UserProvider</code>가 다른 이유로 렌더되면 <code>{"{ user, changeUser }"}</code>가 새 객체가 되어 읽는 컴포넌트가 모두
              렌더됩니다. 위쪽에 자주 바뀌는 state가 있다면 value를 <code>useMemo</code>로 유지합니다.
            </li>
            <li>
              값의 일부만 읽어도 전체가 바뀌면 렌더됩니다. 필요한 값만 구독하려면{" "}
              <Link href="/topics/context-with-subscription" className={link}>
                21 Context와 구독 함께 쓰기
              </Link>
              를 봅니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/context-provider" className={link}>
          ← 개요: Context Provider
        </Link>
        <Link href="/topics/custom-hooks" className={link}>
          다음 주제: custom hook 만들기 →
        </Link>
      </PostFooter>
    </article>
  );
}
