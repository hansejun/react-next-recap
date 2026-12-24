import Link from "next/link";
import { BookSource } from "@/components/book-source";
import { Callout, CodeBlock, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { InboxDemo } from "./_components/inbox-demo";
import { UpdateMap } from "./_components/update-map";

const link = "underline underline-offset-4";
const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 align-top dark:divide-neutral-800";

export default function ComparingStateLibrariesPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="상태 관리 · 라이브러리 비교"
        title="Zustand · Jotai · Valtio 비교"
        summary="Zustand, Jotai, Valtio는 상태를 두는 위치와 업데이트하는 방식이 다릅니다. 이 두 가지를 보면 고를 라이브러리가 좁혀집니다. 같은 알림 수를 세 라이브러리에 담고, React 밖의 함수로 바꿨을 때 어느 화면이 바뀌는지 확인할 수 있습니다."
      />

      <Section title="왜 필요한가">
        <p>
          세 라이브러리는 모두{" "}
          <a href="https://github.com/pmndrs" className={link}>
            Poimandres
          </a>
          라는 개발자 모임이 관리합니다. API가 작다는 점도 같습니다. 그래서 API 목록만 보면 무엇을 골라야 할지 알기
          어렵습니다. 차이는 상태가 어디에 있는지와 값을 어떻게 바꾸는지에서 생깁니다.
        </p>
        <p>
          렌더를 줄이는 방식(selector, atom, 속성 접근 추적)의 차이는{" "}
          <Link href="/topics/global-state-libraries" className={link}>
            전역 상태 라이브러리를 고르는 기준
          </Link>
          에서 비교했습니다.
        </p>
      </Section>

      <Section title="한눈에 보기: 상태 위치와 업데이트 방식">
        <p>
          <Term description="React 컴포넌트 밖, JavaScript 모듈의 변수에 둔 상태. 모든 컴포넌트가 unmount돼도 남습니다.">
            모듈 상태
          </Term>
          는 React 밖에 있는 값이고, 컴포넌트 상태는 컴포넌트의 생명 주기를 따르는 값입니다. 아래 표는 이 위치를 세로에,
          업데이트 방식을 가로에 놓았습니다.
        </p>
        <UpdateMap />
      </Section>

      <Section title="같은 값을 세 가지로 선언하고 읽는다">
        <p>
          아래 코드는 안 읽은 알림 수를 세 라이브러리로 선언합니다. <code>receiveNotification</code>은 훅을 쓰지 않는 일반
          함수입니다. 렌더 횟수를 기록하는 줄은 생략했습니다.
        </p>
        <CodeBlock title="comparing-state-libraries/_components/inbox-demo.tsx: 선언과 업데이트">{`
import { atom, getDefaultStore } from "jotai";
import { proxy } from "valtio";
import { create } from "zustand";

const useInboxStore = create(() => ({ unread: 0 }));
const inboxState = proxy({ unread: 0 });
const unreadAtom = atom(0); // 초깃값만 정의한다. 지금 값은 store에 있다

function receiveNotification() {
  // Zustand: 새 객체를 넘긴다
  useInboxStore.setState((prev) => ({ unread: prev.unread + 1 }));
  // Valtio: 속성에 대입한다
  inboxState.unread += 1;
  // Jotai: 어느 store의 값을 바꿀지 정해야 한다
  getDefaultStore().set(unreadAtom, (unread) => unread + 1); // [!code highlight]
}
`}</CodeBlock>
        <p>컴포넌트에서 값을 읽는 코드는 각각 한두 줄입니다.</p>
        <CodeBlock title="comparing-state-libraries/_components/inbox-demo.tsx: 읽기">{`
import { useAtomValue } from "jotai";
import { useSnapshot } from "valtio";

// ZustandCard 안에서: selector로 고른다
const unread = useInboxStore((state) => state.unread);

// ValtioCard 안에서: 스냅샷(그 시점의 읽기 전용 사본)에서 읽는다
const snap = useSnapshot(inboxState);

// JotaiDefaultCard와 JotaiProviderCard 안에서: 가장 가까운 Provider의 store에서 읽는다
const jotaiUnread = useAtomValue(unreadAtom);
`}</CodeBlock>
      </Section>

      <Section title="React 밖에서 바꾼 값은 Jotai Provider 안에 닿지 않는다">
        <p>
          Zustand와 Valtio는 모듈의 값을 바꾸므로 그 값을 읽는 컴포넌트가 바로 다시 렌더됩니다. Jotai는 값이 store에
          있습니다. store prop이 없는 <code>Provider</code>는 자기 store를 새로 만듭니다. 아래 데모의 네 번째 카드는 이런{" "}
          <code>Provider</code> 안에 있습니다.
        </p>
        <InboxDemo />
        <p>
          &quot;알림 받기&quot;와 &quot;1초 뒤에 받기&quot;는 같은 <code>receiveNotification</code>을 부릅니다. 앞의 세
          카드만 값이 늘고, 같은 <code>unreadAtom</code>을 읽는 네 번째 카드는 그대로입니다. &quot;카드 다시 만들기&quot;를
          누르면 네 번째 카드의 값만 처음으로 돌아갑니다.
        </p>
        <SubSection title="Jotai의 값을 밖에서 바꾸려면 store를 직접 만든다">
          <p>
            저자는 React 밖에서 컴포넌트 상태에 접근할 수 없다고 설명합니다. <code>Provider</code>가 만든 store는 모듈에서
            가져올 방법이 없기 때문입니다. store를 <code>createStore</code>로 만들어 <code>Provider</code>에 넘기면 밖에서도
            바꿀 수 있습니다. 대신 값이 언제 사라질지는 store를 만든 코드가 정합니다.
          </p>
          <CodeBlock title="store를 밖에서 만들어 넘기는 코드">{`
import { atom, createStore, Provider } from "jotai";

const unreadAtom = atom(0);
const inboxStore = createStore();

inboxStore.set(unreadAtom, 3); // React 밖에서 값을 쓴다

// App 컴포넌트 안. UnreadBadge는 unreadAtom을 읽는 컴포넌트다
<Provider store={inboxStore}>
  <UnreadBadge />
</Provider>
`}</CodeBlock>
          <p>
            반대로 Zustand와 Valtio에서 하위 트리마다 다른 값이 필요하면 스토어를 컴포넌트 안에서 만들어 Context로 내려
            줍니다. 구조는{" "}
            <Link href="/topics/context-with-subscription/scoped-store" className={link}>
              하위 트리마다 다른 스토어 쓰기
            </Link>
            에서 다룹니다. atom과 store의 관계는{" "}
            <Link href="/topics/jotai" className={link}>
              Jotai
            </Link>
            에서 다룹니다.
          </p>
        </SubSection>
      </Section>

      <Section title="업데이트 방식은 중첩된 값에서 차이가 커진다">
        <p>
          불변 업데이트는 기존 객체를 두고 새 객체를 만드는 방식입니다. React의 state와 같은 방식입니다. 직접 대입은 객체의
          속성을 바로 바꿉니다. 값이 깊이 들어 있을수록 불변 업데이트는 복사하는 줄이 늘어납니다.
        </p>
        <CodeBlock title="알림 설정의 소리 크기 바꾸기">{`
const initial = { settings: { sound: { volume: 5, muted: false } } };
const useSettingsStore = create(() => initial);
const settingsState = proxy(structuredClone(initial));

// Zustand의 setState (Jotai의 객체 atom도 같은 모양으로 쓴다)
useSettingsStore.setState((prev) => ({
  settings: {
    ...prev.settings,
    sound: { ...prev.settings.sound, volume: 8 },
  },
}));

// Valtio
settingsState.settings.sound.volume = 8; // [!code highlight]
`}</CodeBlock>
        <p>
          불변 업데이트는 객체의 참조만 비교해도 바뀐 것을 알 수 있습니다. Valtio는 직접 대입을 감지해 불변 스냅샷을 만드는
          일을 대신합니다. 원리는{" "}
          <Link href="/topics/valtio" className={link}>
            Valtio
          </Link>
          에서 다룹니다.
        </p>
        <p>
          Zustand와 Jotai에서도 <code>Immer</code>를 더하면 대입하는 문법을 쓸 수 있습니다. Immer는 대입한 내용으로 새 불변
          객체를 만드는 라이브러리입니다. Zustand는{" "}
          <a href="https://github.com/pmndrs/zustand#immer-middleware" className={link}>
            <code>immer</code> 미들웨어
          </a>
          를, Jotai는{" "}
          <a href="https://jotai.org/docs/extensions/immer" className={link}>
            <code>jotai-immer</code>
          </a>
          를 씁니다.
        </p>
      </Section>

      <Section title="비슷한 라이브러리와의 차이">
        <p>
          책은 세 라이브러리를 사용법이 비슷한 라이브러리와 하나씩 짝지어 비교합니다. 아래 코드는 각 라이브러리의 문서를
          기준으로 새로 썼습니다. Redux Toolkit, Recoil, MobX는 설치하지 않아 실행해 보지 않았습니다.
        </p>

        <SubSection title="Zustand와 Redux Toolkit">
          <p>
            둘 다 스토어에서 selector로 값을 읽고 불변 모델을 씁니다.{" "}
            <a href="https://redux-toolkit.js.org/tutorials/quick-start" className={link}>
              Redux Toolkit
            </a>
            은 <Term description="지금 상태와 action을 받아 다음 상태를 돌려주는 함수.">reducer</Term>를 정의하고 action을{" "}
            <code>dispatch</code>해야 값이 바뀝니다.
          </p>
          <CodeBlock title="Redux Toolkit" highlightLines={[8, 22]}>{`
import { configureStore, createSlice } from "@reduxjs/toolkit";
import { Provider, useDispatch, useSelector } from "react-redux";

const inboxSlice = createSlice({
  name: "inbox",
  initialState: { unread: 0 },
  reducers: {
    received: (state) => { state.unread += 1; },
  },
});

const store = configureStore({ reducer: { inbox: inboxSlice.reducer } });
type RootState = ReturnType<typeof store.getState>;

function InboxButton() {
  const unread = useSelector((state: RootState) => state.inbox.unread);
  const dispatch = useDispatch();
  return <button onClick={() => dispatch(inboxSlice.actions.received())}>{unread}</button>;
}

// App 컴포넌트 안
<Provider store={store}>
  <InboxButton />
</Provider>
`}</CodeBlock>
          <ul className="list-disc pl-5">
            <li>
              Redux Toolkit의 reducer 안에서는 <code>state.unread += 1</code>처럼 씁니다. Immer가 기본으로 들어 있기
              때문입니다.
            </li>
            <li>스토어는 Context로 전달합니다. 그래서 Provider에 넘기는 스토어를 실행 중에 바꿔 끼울 수 있습니다.</li>
            <li>
              Redux Toolkit은 slice 단위의 폴더 구조를 권하고, 값은 action을 <code>dispatch</code>해야만 바뀝니다. Zustand는
              구조를 정하지 않습니다.
            </li>
          </ul>
        </SubSection>

        <SubSection title="Jotai와 Recoil">
          <p>
            Recoil은 새 프로젝트에 쓰기 어렵습니다.{" "}
            <a href="https://github.com/facebookexperimental/Recoil" className={link}>
              공식 저장소
            </a>
            는 2025년 1월 1일부터 보관(archived) 상태이고 읽기만 할 수 있습니다. 마지막 릴리스는 2023년 4월의 0.7.7입니다.
          </p>
          <p>
            React 19에서는 동작하지 않습니다.{" "}
            <a href="https://github.com/facebookexperimental/Recoil/issues/2318" className={link}>
              React 19 지원 이슈
            </a>
            에는 <code>useRecoilValue</code>에서 <code>TypeError</code>가 난다는 보고가 올라와 있고, 저장소가 보관될 때까지
            닫히지 않았습니다. 0.7.7의 코드는 <code>__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED</code>라는 React 내부
            객체를 읽습니다.{" "}
            <a href="https://react.dev/blog/2024/04/25/react-19-upgrade-guide" className={link}>
              React 19는 이 이름을 바꿨고
            </a>
            , 설치된 19.3.1에는 그 속성이 없습니다.
          </p>
          <p>그래서 아래 비교는 기존 Recoil 코드를 읽거나 옮길 때 참고합니다.</p>
          <CodeBlock title="Recoil과 Jotai의 선언" highlightLines={[2, 10]}>{`
// Recoil: atom과 selector마다 고유한 key 문자열이 필요하다
const unreadState = atom({ key: "unread", default: 0 });
const hasUnreadState = selector({
  key: "hasUnread",
  get: ({ get }) => get(unreadState) > 0,
});

// Jotai: key가 없고, 파생 값도 atom으로 만든다
const unreadAtom = atom(0);
const hasUnreadAtom = atom((get) => get(unreadAtom) > 0);
`}</CodeBlock>
          <CodeBlock title="Recoil과 Jotai의 사용">{`
// useRecoilState, useRecoilValue는 "recoil", useAtom, useAtomValue는 "jotai"에서 가져온다
// Recoil: 트리를 <RecoilRoot>로 감싸야 한다
const [unread, setUnread] = useRecoilState(unreadState);
const hasUnread = useRecoilValue(hasUnreadState);

// Jotai: Provider 없이도 동작한다
const [unread, setUnread] = useAtom(unreadAtom);
const hasUnread = useAtomValue(hasUnreadAtom);
`}</CodeBlock>
          <p>
            Recoil의 key는 값을 저장소에 남길 때 항목의 이름으로 쓸 수 있습니다. Jotai의 atom은 객체 자체로 구분합니다.
            그래서 저장이 필요하면 <code>jotai/utils</code>의 <code>atomWithStorage</code>처럼 key를 따로 넘기는 도구를
            씁니다.
          </p>
        </SubSection>

        <SubSection title="Valtio와 MobX">
          <p>
            둘 다 객체에 값을 대입해 업데이트합니다. 다시 렌더할 컴포넌트를 정하는 코드가 다릅니다.{" "}
            <a href="https://mobx.js.org/react-integration.html" className={link}>
              MobX
            </a>
            는 컴포넌트를{" "}
            <Term description="컴포넌트를 받아 기능을 더한 새 컴포넌트를 돌려주는 함수. Higher-Order Component의 줄임말입니다.">
              HOC
            </Term>
            인 <code>observer</code>로 감쌉니다. Valtio는 <code>useSnapshot</code> 훅을 부릅니다.
          </p>
          <CodeBlock title="MobX" highlightLines={[12]}>{`
import { makeAutoObservable } from "mobx";
import { observer } from "mobx-react-lite";

const inbox = makeAutoObservable({
  unread: 0,
  receive() {
    this.unread += 1;
  },
});

// 렌더에서 읽은 observable 값이 바뀌면 다시 렌더한다
const InboxButton = observer(() => (
  <button onClick={() => inbox.receive()}>{inbox.unread}</button>
));
`}</CodeBlock>
          <CodeBlock title="Valtio" highlightLines={[9]}>{`
import { proxy, useSnapshot } from "valtio";

const inbox = proxy({ unread: 0 });
const receive = () => {
  inbox.unread += 1;
};

function InboxButton() {
  const snap = useSnapshot(inbox);
  return <button onClick={receive}>{snap.unread}</button>;
}
`}</CodeBlock>
          <p>
            책은 <code>observer</code>를 <code>mobx-react</code>에서 가져옵니다. 지금 MobX 문서는 함수 컴포넌트에{" "}
            <code>mobx-react-lite</code>를 안내하고, 클래스 컴포넌트까지 지원해야 하면 <code>mobx-react</code>를 씁니다.
          </p>
          <p>
            책의 MobX 예제는 클래스를 쓰지만 위처럼 객체로도 만들 수 있습니다. 저자는 <code>observer</code> 방식이 더 예측하기
            쉽고, 훅 방식이 동시성 렌더링에 더 잘 맞는다고 말합니다. 다만 집필 시점의 정보가 제한적이라 이 평가가
            앞으로도 맞을지는 보장할 수 없다고 덧붙입니다. 함수를 proxy 밖에 두면 번들러가 쓰지 않는 코드를 덜어낼
            수 있다는 점도 Valtio의 장점으로 꼽습니다.
          </p>
        </SubSection>
      </Section>

      <Section title="정리: 요구에 따라 고른다">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">필요한 것</th>
                <th className="py-2 pr-4 font-medium">먼저 볼 라이브러리</th>
                <th className="py-2 font-medium">이유</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {[
                ["React 밖에서도 값을 읽고 쓰며 불변 업데이트를 유지", "Zustand", "모듈 스토어에 getState와 setState가 있습니다"],
                ["하위 트리마다 다른 값, 작은 상태를 조합", "Jotai", "Provider마다 store가 다르고 atom끼리 파생합니다"],
                ["깊이 중첩된 객체를 자주 업데이트", "Valtio", "속성에 바로 대입합니다"],
              ].map(([need, library, reason]) => (
                <tr key={library}>
                  <td className="py-3 pr-4 font-medium text-foreground">{need}</td>
                  <td className="py-3 pr-4">{library}</td>
                  <td className="py-3">{reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="주의할 점">
        <Callout title="서버에서는 모듈 상태를 요청들이 함께 씁니다">
          Zustand의 스토어, Valtio의 <code>proxy</code>, Jotai의 기본 store는 서버 프로세스에 하나씩 있습니다. 서버에서
          사용자별 값을 쓰면 다른 요청에 보일 수 있습니다. 요청마다 다른 값은 Provider 아래에 둡니다.
        </Callout>
        <Callout title="한 앱에서 함께 쓸 수도 있습니다">
          저자는 대부분 하나면 충분하고, 모듈 상태와 컴포넌트 상태가 모두 필요하면 함께 쓰는 것도 합리적이라고 말합니다.
          다만 읽고 쓰는 방법이 두 가지가 됩니다.
        </Callout>
      </Section>

      <Section title="실습">
        <p>라이브러리마다 직접 조작하는 예제는 아래 글에 있습니다.</p>
        <ol className="space-y-2">
          {[
            ["/topics/zustand", "Zustand"],
            ["/topics/jotai", "Jotai"],
            ["/topics/valtio", "Valtio"],
            ["/topics/react-tracked", "React Tracked"],
          ].map(([href, title]) => (
            <li key={href}>
              <Link href={href} className={link}>
                {title}
              </Link>
            </li>
          ))}
        </ol>
        <BookSource chapter={11} title="세 가지 전역 상태 라이브러리의 유사점과 차이점" />
      </Section>

      <PostFooter>
        <Link href="/topics/react-tracked" className={link}>
          ← 이전 주제: React Tracked
        </Link>
      </PostFooter>
    </article>
  );
}
