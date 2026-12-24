import Link from "next/link";
import { BookSource } from "@/components/book-source";
import { Callout, CodeBlock, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { ZustandDiagram } from "./_components/store-diagram";

const SELECTOR = "/topics/zustand/selector";
const LIST = "/topics/zustand/immutable-list";
const SCOPED = "/topics/context-with-subscription/scoped-store";
const link = "underline underline-offset-4";
const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 align-top dark:divide-neutral-800";

export default function ZustandPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="상태 관리 · Zustand"
        title="Zustand"
        summary="컴포넌트 밖에 스토어를 두고, 상태는 새 객체로 바꾸고, 컴포넌트는 selector로 필요한 값만 구독하는 작은 라이브러리입니다. 버전 5에서는 selector가 호출마다 새 객체를 반환하면 오류가 납니다."
      />

      <Section title="왜 필요한가">
        <p>
          <Link href="/topics/module-state" className={link}>
            모듈 상태와 구독
          </Link>
          에서는 값을 담는 변수, 구독 목록, React와 연결하는 훅을 직접 만들었습니다. Zustand는 이 세 가지를{" "}
          <code>create</code> 함수 하나로 만들어 줍니다. 스토어를 모듈에 만들면 Provider 없이 어느 컴포넌트에서든 import해
          씁니다.
        </p>
        <CodeBlock title="사용 예">{`
import { create } from "zustand";

const useTimerStore = create(() => ({ seconds: 0, label: "집중" }));

function Seconds() {
  const seconds = useTimerStore((state) => state.seconds);
  return <p>{seconds}초</p>;
}

// 컴포넌트 밖에서도 값을 바꿀 수 있다
useTimerStore.setState({ seconds: 25 });
`}</CodeBlock>
        <p>
          <code>(state) =&gt; state.seconds</code>처럼 스토어에서 필요한 값을 골라내는 함수를{" "}
          <Term description="스토어의 전체 상태를 받아 컴포넌트가 쓸 값을 돌려주는 함수. 돌려준 값이 달라질 때만 컴포넌트가 다시 렌더됩니다.">
            selector
          </Term>
          라고 합니다.
        </p>
      </Section>

      <Section title="한눈에 보기: 값을 바꾸면 일어나는 일">
        <ZustandDiagram />
      </Section>

      <Section title="스토어의 구조">
        <p>
          <code>create</code>가 돌려주는 것은 React 훅입니다. 이 훅에는 React 없이 쓰는 메서드도 붙어 있습니다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[30rem] text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">API</th>
                <th className="py-2 font-medium">하는 일</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {[
                ["useStore(selector)", "selector의 결과를 읽고, 결과가 바뀌면 다시 렌더합니다"],
                ["useStore.getState()", "지금 상태를 읽습니다. 구독하지 않습니다"],
                ["useStore.setState(값 또는 함수)", "상태를 병합해 바꾸고 구독자에게 알립니다"],
                ["useStore.subscribe(콜백)", "상태가 바뀔 때마다 콜백을 호출합니다. 구독 해제 함수를 돌려줍니다"],
              ].map(([api, text]) => (
                <tr key={api}>
                  <td className="py-3 pr-4 font-mono text-foreground">{api}</td>
                  <td className="py-3">{text}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          훅은 내부에서{" "}
          <Link href="/topics/use-sync-external-store" className={link}>
            useSyncExternalStore
          </Link>
          를 씁니다. 서버 렌더와 hydration에서는 <code>setState</code>로 바꾼 값이 아니라 스토어를 만들 때의 초기 상태를
          읽습니다.
        </p>
      </Section>

      <Section title="상태는 새 객체로 바꾼다">
        <p>
          Zustand는 상태가 바뀌었는지를 객체의 참조로 판단합니다. 상태 객체를 직접 고친 뒤 같은 객체를 넘기면 스토어는
          바뀐 것이 없다고 보고 아무에게도 알리지 않습니다.
        </p>
        <CodeBlock title="직접 고치기와 새 객체로 바꾸기">{`
const state = useTimerStore.getState();
state.seconds = 10;
useTimerStore.setState(state); // [!code --]
useTimerStore.setState({ seconds: 10 }); // [!code ++]

// 이전 값이 필요하면 함수를 넘긴다
useTimerStore.setState((prev) => ({ seconds: prev.seconds + 1 }));
`}</CodeBlock>

        <SubSection title="병합은 첫 단계만 한다">
          <p>
            <code>setState</code>에는 바꿀 속성만 넘기면 됩니다. 스토어가 <code>Object.assign</code>으로 지금 상태와 합치기
            때문입니다. 중첩된 객체 안쪽은 합치지 않고 통째로 바꿉니다.
          </p>
          <CodeBlock title="중첩 객체를 바꿀 때">{`
const useSettings = create(() => ({
  sound: { volume: 5, muted: false },
  theme: "light",
}));

// theme은 남지만 sound.muted는 사라진다
useSettings.setState({ sound: { volume: 8 } }); // [!code --]

// 안쪽 객체는 직접 펼쳐서 합친다
useSettings.setState((prev) => ({ sound: { ...prev.sound, volume: 8 } })); // [!code ++]
`}</CodeBlock>
        </SubSection>
      </Section>

      <Section title="값을 바꾸는 함수를 두는 곳">
        <p>
          값을 바꾸는 함수를 액션이라고 부릅니다. 스토어 안에 둘 수도 있고 밖의 일반 함수로 둘 수도 있습니다. 공식 문서는
          스토어 안에 두는 방식을 기본으로 권합니다.
        </p>
        <CodeBlock title="스토어 안에 두기: set을 받아 함수를 상태와 함께 정의한다">{`
type Timer = { seconds: number; tick: () => void };

const useTimerStore = create<Timer>()((set) => ({
  seconds: 0,
  tick: () => set((prev) => ({ seconds: prev.seconds + 1 })), // [!code highlight]
}));

// 컴포넌트에서는 값처럼 골라 쓴다
const tick = useTimerStore((state) => state.tick);
`}</CodeBlock>
        <CodeBlock title="스토어 밖에 두기: 훅 없이 호출할 수 있다">{`
const useTimerStore = create(() => ({ seconds: 0 }));

export const tick = () =>
  useTimerStore.setState((prev) => ({ seconds: prev.seconds + 1 })); // [!code highlight]
`}</CodeBlock>
        <p>
          밖에 두면 훅을 부르지 않고 함수를 import해 쓰고, 번들러가 함수를 나눠 담기 쉽습니다. 안에 두면 값과 값을 바꾸는
          방법이 한곳에 모입니다.
        </p>
      </Section>

      <Section title="미들웨어">
        <p>
          <code>create</code>에 넘기는 함수를 감싸 기능을 더하는 것이 미들웨어입니다. <code>zustand/middleware</code>에서
          가져옵니다. <code>persist</code>는 값을 저장소에 남깁니다. <code>devtools</code>는 Redux DevTools와 연결합니다.{" "}
          <code>subscribeWithSelector</code>는 고른 값이 바뀔 때만 콜백을 부르게 합니다. 책도 이 글도 미들웨어는 자세히
          다루지 않습니다.
        </p>
      </Section>

      <Section title="버전 5에서 달라진 점">
        <p>
          책은 버전 3을 기준으로 씁니다. 이 프로젝트에는 5.1.1이 설치되어 있습니다.{" "}
          <a href="https://zustand.docs.pmnd.rs/reference/migrations/migrating-to-v5" className={link}>
            공식 마이그레이션 문서
          </a>
          에서 이 글의 코드와 관련된 변화는 세 가지입니다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">항목</th>
                <th className="py-2 pr-4 font-medium">이전</th>
                <th className="py-2 font-medium">버전 5</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              <tr>
                <td className="py-3 pr-4 font-medium text-foreground">import</td>
                <td className="py-3 pr-4">
                  <code>import create from &quot;zustand&quot;</code>
                </td>
                <td className="py-3">
                  <code>{`import { create } from "zustand"`}</code>. 기본 내보내기가 없습니다
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-foreground">새 객체를 반환하는 selector</td>
                <td className="py-3 pr-4">불필요한 렌더가 생깁니다</td>
                <td className="py-3">
                  <code>Maximum update depth exceeded</code> 오류가 날 수 있습니다. <code>useShallow</code>로 감쌉니다
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-foreground">직접 만든 비교 함수</td>
                <td className="py-3 pr-4">
                  <code>useStore(selector, shallow)</code>
                </td>
                <td className="py-3">
                  <code>zustand/traditional</code>의 <code>createWithEqualityFn</code>을 씁니다
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          두 번째 변화는{" "}
          <Link href={SELECTOR} className={link}>
            23.1
          </Link>
          에서 직접 오류를 내 보고 고칩니다.
        </p>
      </Section>

      <Section title="주의할 점">
        <Callout title="Next.js 서버에서는 모듈 스토어를 요청들이 함께 씁니다">
          Client Component도 처음에는 서버에서 렌더됩니다. 모듈에 만든 스토어는 서버 프로세스에 하나뿐이어서, 서버에서
          사용자별 값을 넣으면 다른 요청에 보일 수 있습니다. Server Component는 훅으로 스토어를 읽을 수도 없습니다. 초기값이
          요청마다 다르면 스토어를 컴포넌트 안에서 만들어 Context로 내려 줍니다. 그 구조는{" "}
          <Link href={SCOPED} className={link}>
            21.1 하위 트리마다 다른 스토어 쓰기
          </Link>
          에서 다룹니다.
        </Callout>
        <Callout title="렌더를 줄이는 일은 selector를 쓰는 사람의 몫입니다">
          <code>useStore()</code>처럼 selector 없이 부르면 어떤 속성이 바뀌어도 다시 렌더됩니다. 자동으로 읽은 속성을
          추적하는 방식과의 차이는{" "}
          <Link href="/topics/global-state-libraries" className={link}>
            전역 상태 라이브러리를 고르는 기준
          </Link>
          에서 비교합니다.
        </Callout>
        <Callout title="저자가 말하는 장단점">
          저자는 Zustand가 React와 같은 불변 업데이트 모델을 써서 단순하고 번들이 작다는 점을 장점으로 꼽습니다. 참조
          동등성을 알아야 하고 selector 코드가 늘어난다는 점은 단점으로 적습니다.
        </Callout>
      </Section>

      <Section title="실습">
        <ol className="space-y-2">
          <li>
            <Link href={SELECTOR} className={link}>
              selector와 useShallow: 필요한 값만 구독하기
            </Link>
          </li>
          <li>
            <Link href={LIST} className={link}>
              배열 상태를 불변으로 업데이트하기
            </Link>
          </li>
        </ol>
        <BookSource chapter={7} title="사용 사례 시나리오 1: Zustand" />
      </Section>

      <PostFooter>
        <Link href="/topics/global-state-libraries" className={link}>
          ← 이전 주제: 전역 상태 라이브러리를 고르는 기준
        </Link>
        <Link href={SELECTOR} className={link}>
          다음: selector와 useShallow →
        </Link>
      </PostFooter>
    </article>
  );
}
