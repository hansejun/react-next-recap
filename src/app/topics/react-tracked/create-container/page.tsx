import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { ContextSettingsDemo, TrackedSettingsDemo } from "./_components/settings-demos";

const FILE = "react-tracked/create-container/_components/settings-demos.tsx";
const link = "underline underline-offset-4";

export default function CreateContainerPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="React Tracked · 26.1"
        title="Context를 나누지 않고 렌더 줄이기"
        summary="객체 하나를 Context로 내려 주면 한 속성만 바뀌어도 읽는 컴포넌트가 모두 렌더됩니다. useContext를 createContainer의 useTracked로 바꾸면 Context를 나누지 않아도 읽은 속성이 바뀐 컴포넌트만 렌더됩니다."
      />

      <Section label="문제" title="글자 크기만 키웠는데 카드 네 개가 모두 렌더된다">
        <p>
          설정 화면에 카드가 네 개 있습니다. 상태는 <code>{"{ size, nickname }"}</code> 객체 하나입니다. 앞의 두 카드는
          속성을 하나씩 읽고, 복원 카드 두 개는 업데이트 함수만 씁니다. 네 카드는 모두 <code>useContext</code>를 감싼{" "}
          <code>useSettings()</code>를 부릅니다.
        </p>
        <CodeBlock title={FILE} highlightLines={[15]}>{`
type Settings = { size: number; nickname: string };
type SetSettings = Dispatch<SetStateAction<Settings>>;

const DEFAULT_SETTINGS = { size: 16, nickname: "민트" };
const useSettingsValue = () => useState(DEFAULT_SETTINGS);

const SettingsContext = createContext<[Settings, SetSettings] | null>(null);

function SettingsProvider({ children }: { children: ReactNode }) {
  return <SettingsContext value={useSettingsValue()}>{children}</SettingsContext>;
}

// useSettings는 useContext(SettingsContext)를 읽고, Provider가 없으면 오류를 던진다
function ContextNicknameCard() {
  const [settings, setSettings] = useSettings();
  // ... 닉네임과 "바꾸기" 버튼을 보여 준다
}
`}</CodeBlock>
        <ContextSettingsDemo />
        <p>
          +1을 누르면 네 카드가 모두 렌더됩니다. 닉네임 카드와 복원 카드는 화면에 보이는 것이 그대로입니다. Context는
          값이 새 객체인지만 비교하고, 어느 속성을 읽었는지는 보지 않기 때문입니다.
        </p>
      </Section>

      <Section label="해결" title="같은 useState를 createContainer에 넘긴다">
        <SubSection title="1. Provider와 useTracked를 만든다">
          <p>
            위 코드의 <code>useSettingsValue</code>를 그대로 <code>createContainer</code>에 넘깁니다.{" "}
            <code>createContext</code>, Provider 컴포넌트, <code>useSettings</code>는 지웁니다. 카드에서 바뀌는 것은 훅
            이름뿐입니다.
          </p>
          <CodeBlock title={FILE} highlightLines={[1, 4]}>{`
const { Provider, useTracked, useUpdate } = createContainer(useSettingsValue);

function TrackedNicknameCard() {
  const [settings, setSettings] = useTracked();
  // 렌더에서 nickname을 읽었으므로 nickname이 바뀔 때만 다시 렌더된다
  return <NicknameView nickname={settings.nickname} setSettings={setSettings} />;
}

// TrackedSettingsDemo 안. Provider가 useSettingsValue를 호출해 상태를 갖는다
<Provider>
  {/* 카드 네 개 */}
</Provider>
`}</CodeBlock>
          <p>
            <code>NicknameView</code>는 닉네임 카드의 화면을 그리는 컴포넌트입니다. 카드는 <code>memo</code>로 감싸지
            않았습니다. 상태를 가진 것은 <code>Provider</code>이고, 카드는 <code>children</code>으로 전달되므로 부모
            때문에 다시 렌더되지 않습니다.
          </p>
        </SubSection>

        <SubSection title="2. 업데이트만 하는 컴포넌트는 useUpdate를 쓴다">
          <p>복원 카드 두 개는 업데이트 함수를 꺼내는 방법만 다릅니다.</p>
          <CodeBlock title={FILE} highlightLines={[2, 7]}>{`
function SetterFromTracked() {
  const [, setSettings] = useTracked(); // 상태를 구독하지만 읽은 속성이 없다
  // ... "기본값 복원" 버튼
}

function SetterFromUpdate() {
  const setSettings = useUpdate(); // 상태를 구독하지 않는다
  // ... "기본값 복원" 버튼
}
`}</CodeBlock>
          <TrackedSettingsDemo />
          <p>
            +1을 누르면 글자 크기 카드와 복원 A 카드가 렌더됩니다. 닉네임 카드와 복원 B 카드는 렌더되지 않습니다. 복원
            A는 읽은 속성이 없어서 상태 객체가 바뀐 것만으로 렌더됩니다.
          </p>
        </SubSection>

        <SubSection title="useReducer도 같은 방식으로 넘긴다">
          <p>
            <code>createContainer</code>는 <code>[상태, 업데이트 함수]</code> 모양만 봅니다. <code>useReducer</code>를
            돌려주는 훅을 넘기면 두 번째 값이 <code>dispatch</code>가 됩니다.
          </p>
          <CodeBlock title="useReducer를 쓰는 형태" highlightLines={[9]}>{`
type Action = { type: "sizeUp" };

function reducer(state: { size: number; nickname: string }, action: Action) {
  if (action.type === "sizeUp") return { ...state, size: state.size + 1 };
  return state;
}

const useValue = () => useReducer(reducer, { size: 16, nickname: "민트" });
const { Provider, useTracked } = createContainer(useValue);
// 컴포넌트 안: const [state, dispatch] = useTracked();
`}</CodeBlock>
        </SubSection>
      </Section>

      <Section label="성과" title="읽은 속성이 바뀐 카드만 렌더된다">
        <OutcomeTable
          columns={["useContext", "createContainer"]}
          rows={[
            {
              action: "글자 크기 +1을 누른다",
              results: ["네 카드가 모두 렌더됩니다", "글자 크기 카드와 복원 A 카드가 렌더됩니다"],
            },
            {
              action: "닉네임 바꾸기를 누른다",
              results: ["네 카드가 모두 렌더됩니다", "닉네임 카드와 복원 A 카드가 렌더됩니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <code>useTracked()</code>에서 업데이트 함수만 꺼낸 복원 A 카드는 여전히 매번 렌더됩니다.{" "}
              <code>useUpdate()</code>로 바꿔야 합니다.
            </li>
            <li>
              추적 상태를 이벤트 핸들러에서 읽으면 이전 값이 나올 수 있습니다. 렌더에서 읽지 않은 속성은 바뀌어도 다시
              렌더하지 않아, 핸들러가 마지막 렌더의 객체를 읽기 때문입니다. 핸들러에서 읽은 속성은 추적 기록에도 남아
              이후 렌더가 늘 수 있습니다. 직전 값이 필요하면 업데이트 함수의 <code>prev</code>를 씁니다.
            </li>
            <li>
              Proxy는 훅을 호출한 곳마다 따로 만듭니다. 서로 다른 컴포넌트가 받은 <code>state</code>는{" "}
              <code>===</code>로 비교하면 다릅니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/react-tracked" className={link}>
          ← 개요: React Tracked
        </Link>
        <Link href="/topics/react-tracked/tracked-selector" className={link}>
          다음: 조건에 따라 읽는 값이 달라질 때 →
        </Link>
      </PostFooter>
    </article>
  );
}
