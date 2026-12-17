import Link from "next/link";
import { Callout, CodeBlock, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { StoreFlowDiagram } from "./_components/store-flow-diagram";
import { TearingDiagram } from "./_components/tearing-diagram";
import { MEASURED } from "./tearing/_components/metrics";

const TEARING_LINK = "/topics/use-sync-external-store/tearing";

const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const PARAMS: { name: string; role: string; rule: string }[] = [
  {
    name: "subscribe(callback)",
    role: "스토어 변경을 구독하고, 구독 해제 함수를 돌려준다.",
    rule: "컴포넌트 밖에 선언하거나 참조를 고정한다. 참조가 바뀌면 React가 다시 구독한다.",
  },
  {
    name: "getSnapshot()",
    role: "지금 스토어의 값을 돌려준다. 렌더 중과 변경 알림 때 호출된다.",
    rule: "스토어가 그대로면 같은 값(같은 참조)을 돌려준다. 매번 새 객체를 만들면 무한 렌더가 된다.",
  },
  {
    name: "getServerSnapshot()",
    role: "서버 렌더와 하이드레이션 때 쓸 값을 돌려준다.",
    rule: "서버와 브라우저의 하이드레이션에서 같은 값이어야 한다. 서버 렌더되는 컴포넌트라면 생략할 수 없다.",
  },
];

// 쓸까 말까 판단표
const WHEN: { situation: string; choice: string; why: string }[] = [
  {
    situation: "브라우저 API 값 (온라인 상태, 미디어 쿼리, 문서 가시성)",
    choice: "useSyncExternalStore",
    why: "React 밖에서 바뀌고 변경 이벤트가 있다. 10.1",
  },
  {
    situation: "React 밖에서도 읽고 쓰는 공유 상태 (웹소켓, 타이머, 비React 코드)",
    choice: "useSyncExternalStore 스토어",
    why: "스토어를 React 밖에 두고 컴포넌트는 구독만 한다. 10.3",
  },
  {
    situation: "localStorage처럼 여러 탭·컴포넌트가 함께 보는 저장소",
    choice: "useSyncExternalStore",
    why: "storage 이벤트를 구독하고 서버 값은 getServerSnapshot으로 정한다. 10.4",
  },
  {
    situation: "상태 관리 라이브러리를 만들거나 연결할 때",
    choice: "useSyncExternalStore",
    why: "Zustand, react-redux 같은 라이브러리가 내부에서 이 훅으로 React와 연결한다.",
  },
  {
    situation: "컴포넌트가 소유한 UI 상태 (입력값, 열림 여부)",
    choice: "useState / useReducer",
    why: "외부 스토어가 아니다. React state가 더 단순하고 트랜지션도 된다.",
  },
  {
    situation: "검색어·탭처럼 트랜지션·Suspense와 엮이는 상태",
    choice: "useState + startTransition",
    why: "외부 스토어 변경은 항상 동기 렌더라 트랜지션 이점을 잃는다. 10.6",
  },
  {
    situation: "서버 데이터 캐시",
    choice: "데이터 라이브러리, Server Component",
    why: "요청·캐시·재검증까지 직접 만들 일이 아니다. 라이브러리가 내부에서 이 훅을 쓴다.",
  },
];

const PAGES = [
  { slug: "browser-api", title: "10.1 브라우저 API 구독" },
  { slug: "tearing", title: "10.2 동시성 렌더와 tearing" },
  { slug: "global-store", title: "10.3 직접 만드는 전역 스토어" },
  { slug: "storage-sync", title: "10.4 localStorage 동기화" },
  { slug: "snapshot-pitfalls", title: "10.5 getSnapshot과 subscribe의 함정" },
  { slug: "transition-limit", title: "10.6 트랜지션과 함께 쓸 때의 한계" },
];

export default function UseSyncExternalStoreOverviewPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="React · useSyncExternalStore"
        title="useSyncExternalStore: React 밖의 값을 구독하기"
        summary="React state가 아닌 값(브라우저 API, 모듈 변수 스토어, localStorage)을 렌더에 쓰려면 변경을 구독해야 한다. useSyncExternalStore는 구독, 현재 값 읽기, 서버 값을 한 계약으로 묶고, 동시성 렌더 중에도 한 화면에 서로 다른 값이 섞이지 않게 보장한다."
      />

      <Section title="왜 필요한가">
        <p>
          React 밖의 값을 쓰는 가장 흔한 방법은 <code>useState</code>에 복사해 두고 <code>useEffect</code>에서 이벤트를
          구독하는 것이다. 이 방법에는 세 가지 빈틈이 있다.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>첫 렌더는 짐작한 초기값으로 그리고, effect가 실행된 뒤에야 실제 값으로 한 번 더 그린다.</li>
          <li>렌더와 effect 사이에 값이 바뀌면 그 변경을 놓친다. 구독이 아직 없기 때문이다.</li>
          <li>
            React 18부터 렌더는 중간에 멈췄다가 이어질 수 있다(
            <Term description="startTransition, useDeferredValue로 시작한 렌더. React가 렌더를 작은 단위로 나눠 중간중간 브라우저에 양보하므로, 렌더 도중에 다른 코드가 실행될 수 있다.">
              동시성 렌더
            </Term>
            ). 그 사이 외부 값이 바뀌면 앞쪽 컴포넌트는 옛 값, 뒤쪽은 새 값으로 그려진다. 이를{" "}
            <Term description="한 번의 렌더 결과 안에서 같은 출처의 값이 컴포넌트마다 다르게 보이는 현상. 화면이 '찢어진' 것처럼 보인다고 해서 붙은 이름이다.">
              tearing
            </Term>
            이라고 한다.{" "}
            <Link href={TEARING_LINK} className="underline underline-offset-4">
              10.2
            </Link>
          </li>
        </ul>
        <p>
          외부 값에도 React state와 같은 보장을 주려고 React 18에 추가된 것이 이 훅이다. 원래는 상태 관리 라이브러리를 위한 저수준 API지만, 브라우저 API를 구독할 때도 그대로 쓸 수 있다.
        </p>
      </Section>

      <Section title="한눈에 보기: 구독과 스냅샷">
        <StoreFlowDiagram />
        <CodeBlock title="온라인 상태를 구독하는 훅">{`
// 컴포넌트 밖에 선언해 참조를 고정한다
function subscribe(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

export function useOnlineStatus() {
  return useSyncExternalStore(
    subscribe,
    // 브라우저에서 현재 값 (원시값이라 비교가 안전하다)
    () => navigator.onLine, // [!code highlight]
    // 서버 렌더와 하이드레이션에서 쓸 값
    () => true,
  );
}
`}</CodeBlock>
      </Section>

      <Section title="tearing: 한 화면에 서로 다른 값이 섞이는 문제">
        <p>
          tearing은 이 훅 때문에 생기는 문제가 아니다. 동시성 렌더 중에 외부 값을 직접 읽거나{" "}
          <code>useState</code>와 <code>useEffect</code>로 구독할 때 생기고, 이 훅이 막아 준다.
        </p>
        <SubSection title="왜 생기나">
          <p>
            동시성 렌더는 작업 사이사이에 브라우저에 양보한다. 그 사이에 타이머나 이벤트가 스토어를 바꾸면, 이미 그린
            컴포넌트는 옛 값을, 아직 그리지 않은 컴포넌트는 새 값을 읽는다. 한 번의 렌더 결과 안에 두 값이 섞인다.
          </p>
        </SubSection>
        <TearingDiagram />
        <SubSection title="어떻게 막나">
          <p>
            훅은 렌더 중에 읽은 스냅샷을 기록해 두고, 커밋하기 직전에 현재 <code>getSnapshot()</code>과 다시 비교한다.
            하나라도 다르면 그 렌더를 버리고 양보 없이 처음부터 다시 렌더한다. 양보가 없으니 그동안 스토어가 바뀔 수
            없다.
          </p>
        </SubSection>
        <SubSection title="대가">
          <p>
            다시 하는 렌더는 메인 스레드를 막는다. 10.2의 측정에서 찢어진 커밋은 {MEASURED.bad.torn}에서{" "}
            {MEASURED.good.torn}로 사라졌지만, 커밋까지 걸린 시간은 {MEASURED.bad.commitTime}에서{" "}
            {MEASURED.good.commitTime}로 늘었다.
          </p>
        </SubSection>
        <p>
          직접 재현해 보는 데모는{" "}
          <Link href={TEARING_LINK} className="underline underline-offset-4">
            10.2 동시성 렌더와 tearing
          </Link>
          에, 트랜지션과 함께 쓸 때의 한계는{" "}
          <Link href="/topics/use-sync-external-store/transition-limit" className="underline underline-offset-4">
            10.6
          </Link>
          에 있다.
        </p>
      </Section>

      <Section title="핵심 개념: 세 함수의 계약">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">인자</th>
                <th className="py-2 pr-4 font-medium">하는 일</th>
                <th className="py-2 font-medium">지켜야 할 것</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {PARAMS.map((row) => (
                <tr key={row.name}>
                  <td className="py-3 pr-4 align-top font-mono text-xs font-medium whitespace-nowrap">{row.name}</td>
                  <td className="py-3 pr-4 align-top">{row.role}</td>
                  <td className="py-3 align-top text-neutral-600 dark:text-neutral-400">{row.rule}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          React 소스(<code>react-dom-client</code>)를 보면 계약이 그대로 드러난다. 변경 알림이 오면{" "}
          <code>checkIfSnapshotChanged</code>가 <code>getSnapshot()</code>을 다시 불러 <code>Object.is</code>로 비교하고,
          달라졌을 때만 다시 렌더를 예약한다. 이 렌더는 동기 우선순위(SyncLane)다. 동시성 렌더가 끝난 뒤에는{" "}
          <code>isRenderConsistentWithExternalStores</code>로 렌더 중 읽은 값이 아직 최신인지 확인하고, 아니면 렌더를
          동기적으로 다시 한다.
        </p>
      </Section>

      <Section title="언제 쓰나, 언제 쓰지 않나">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">상황</th>
                <th className="py-2 pr-4 font-medium">선택</th>
                <th className="py-2 font-medium">이유</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {WHEN.map((row) => (
                <tr key={row.situation}>
                  <td className="py-3 pr-4 align-top">{row.situation}</td>
                  <td className="py-3 pr-4 align-top font-mono text-xs font-medium">{row.choice}</td>
                  <td className="py-3 align-top text-neutral-600 dark:text-neutral-400">{row.why}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="주의할 점">
        <Callout title="getSnapshot은 같은 값을 돌려줘야 한다">
          <code>{"() => ({ ...store })"}</code>, <code>{"() => items.filter(...)"}</code>,{" "}
          <code>{"() => JSON.parse(raw)"}</code>처럼 호출할 때마다 새 객체를 만들면, React는 매번 값이 바뀌었다고 보고
          다시 렌더한다. 결과는 무한 렌더다. 스토어가 바뀔 때만 새 객체를 만들고, getSnapshot은 그 참조를 그대로
          돌려준다(10.5).
        </Callout>
        <Callout title="스토어 변경은 항상 긴급 업데이트다">
          외부 스토어의 값을 바꾸는 코드를 <code>startTransition</code>으로 감싸도, 그 값을 구독한 컴포넌트는 동기
          우선순위로 다시 렌더된다. 입력 반응을 지키거나 Suspense fallback을 숨기는 트랜지션의 이점이 사라진다.
          트랜지션과 엮이는 상태는 React state로 둔다(10.6).
        </Callout>
        <Callout title="서버 값과 하이드레이션">
          서버에는 <code>window</code>도 <code>localStorage</code>도 없다. getServerSnapshot은 &quot;서버에서는 이렇게
          가정한다&quot;는 값이고, 하이드레이션도 그 값으로 시작한 뒤 실제 값으로 다시 렌더한다. 그 사이의 깜빡임이
          문제라면 Hydration 주제의 방법(
          <Link href="/topics/hydration/browser-only" className="underline underline-offset-4">
            09.2
          </Link>
          )을 함께 쓴다.
        </Callout>
        <Callout title="직접 만들기 전에">
          전역 상태가 필요하다면 이미 이 훅 위에 만들어진 라이브러리(Zustand, react-redux 등)가 selector, 비교 함수,
          개발 도구까지 제공한다. 이 주제에서 직접 만들어 보는 것은 원리를 이해하기 위해서다.
        </Callout>
      </Section>

      <Section title="실습">
        <p>쓰는 상황 네 가지와 주의사항 두 가지를 문제 → 해결 → 성과 순서로 측정한다.</p>
        <ol className="space-y-2">
          {PAGES.map((page) => (
            <li key={page.slug}>
              <Link href={`/topics/use-sync-external-store/${page.slug}`} className="underline underline-offset-4">
                {page.title}
              </Link>
            </li>
          ))}
        </ol>
      </Section>
    </article>
  );
}
