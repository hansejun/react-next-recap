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
import { Term } from "@/components/term";
import { TearingDemo } from "./_components/tearing-demo";
import { TearingDiagram } from "../_components/tearing-diagram";

export default function TearingPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="useSyncExternalStore · 10.3"
        title="동시성 렌더와 tearing: 한 화면에 두 개의 값"
        summary="동시성 렌더는 렌더 도중 브라우저에 양보한다. 그 사이 외부 스토어가 바뀌면 앞쪽 컴포넌트는 옛 값, 뒤쪽은 새 값을 읽은 채 커밋된다. useSyncExternalStore는 이 불일치를 감지해 일관된 값만 커밋하게 만든다. 대신 그 렌더는 양보 없이 다시 실행된다."
      />

      <Section title="언제 쓰나">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>React 밖에 있는 가변 값</strong>(모듈 변수, 가변 객체, 전역 스토어)을 여러 컴포넌트가 같은 렌더에서
            읽을 때
          </li>
          <li>
            <code>startTransition</code>, <code>useDeferredValue</code>, Suspense처럼{" "}
            <strong>렌더가 중간에 양보될 수 있는 환경</strong>에서 그 값을 쓸 때
          </li>
          <li>
            상태 관리 라이브러리를 만들거나 고를 때. Redux(react-redux), Zustand는 내부에서 이 훅으로 스토어를 읽는다.
            라이브러리가 같은 문제를 이미 풀어 주었다는 뜻이다. 사용 시점과 API는{" "}
            <Link href="/topics/use-sync-external-store" className="underline underline-offset-4">
              개요 글
            </Link>
            에서 다룬다.
          </li>
        </ul>
        <Callout title="React state는 왜 안전한가">
          <p>
            <code>useState</code>의 값은 React가 관리한다. 렌더마다 React가 정한 한 시점의 값을 모든 컴포넌트에 주고,
            렌더 도중에 일어난 업데이트는 다음 렌더로 미룬다. 반면 외부 스토어는 React가 통제하지 못한다. 렌더가
            양보되는 사이에 누구든 값을 바꿀 수 있다.
          </p>
        </Callout>
      </Section>

      <Section label="문제" title="렌더가 양보되는 사이 값이 바뀌면 한 화면에 두 값이 찍힌다">
        <p>
          <Term description="한 화면(한 번의 커밋)에 같은 데이터의 서로 다른 시점의 값이 섞여 보이는 현상. 종이가 찢어진 것처럼 화면의 일부만 새 값이라는 뜻이다.">tearing</Term>
          을 직접 만들어 본다. 칸 40개가 있고 각 칸은 렌더에 4ms가 걸리는 느린 컴포넌트다. 모든 칸은 같은 외부 스토어의
          값을 읽으므로 한 화면에서는 모두 같은 값이어야 한다. 시도를 누르면 이 칸들을{" "}
          <code>startTransition</code>으로 렌더하고, 렌더가 진행되는 동안 10ms마다 스토어를 1씩 올린다. 칸의 색은 값이
          다르면 달라지므로 찢어지면 바로 보인다.
        </p>
        <TearingDemo variants={["bad"]} />
        <p>
          트랜지션 렌더는 5ms쯤 일하고 브라우저에 양보한다. 그 틈에 타이머가 스토어를 바꾸고, 렌더가 이어지면 나머지 칸은
          새 값을 읽는다. React는 외부 스토어를 추적하지 않으므로 이미 렌더한 칸을 다시 그릴 이유를 모른다. 결과적으로
          앞쪽 칸과 뒤쪽 칸의 값이 다른 채로 커밋된다.
        </p>
        <CodeBlock title="use-sync-external-store/tearing/_components/tearing-demo.tsx">{`
function BadCell() {
  slowDown(CELL_COST_MS);
  // 렌더 중에 가변 값을 직접 읽는다
  const value = counterStore.value; // [!code highlight]
  return <div data-v={value}>{value}</div>;
}
`}</CodeBlock>
        <p>
          <code>useState</code> + <code>useEffect</code>로 구독하는 흔한 방식도 마찬가지다. 렌더에서 읽는 값은 그
          순간의 값이다. 구독은 변경을 알려 줄 뿐, 한 렌더 안의 일관성은 보장하지 않는다.
        </p>
      </Section>

      <Section label="해결" title="스냅샷을 렌더 끝에서 다시 확인하고, 다르면 동기로 다시 렌더한다">
        <p>
          같은 칸을 <code>useSyncExternalStore</code>로 읽는다. 훅은 렌더 중에 <code>getSnapshot()</code>의 결과를 얻고,
          트랜지션처럼 양보 가능한 렌더에서는 &quot;이 컴포넌트가 이 값을 읽었다&quot;는 기록을 남긴다. 렌더가 끝나고
          커밋하기 직전에 React가 기록된 값들을 현재의 <code>getSnapshot()</code>과 다시 비교한다. 하나라도 달라졌으면
          방금 한 렌더를 버리고{" "}
          <Term description="양보하지 않고 끝까지 한 번에 실행하는 렌더. 그동안 메인 스레드가 막히므로 타이머도 끼어들지 못해 스토어가 바뀔 수 없다.">동기 렌더</Term>
          로 처음부터 다시 한다. 동기 렌더 중에는 타이머가 끼어들 수 없으므로 모든 칸이 같은 값을 읽는다.
        </p>
        <TearingDiagram />
        <CodeBlock title="use-sync-external-store/tearing/_components/tearing-demo.tsx">{`
function GoodCell() {
  slowDown(CELL_COST_MS);
  // subscribe, getSnapshot은 모듈 변수라 렌더마다 같은 참조다
  const value = useSyncExternalStore( // [!code highlight]
    counterStore.subscribe,
    counterStore.getSnapshot,
  );
  return <div data-v={value}>{value}</div>;
}
`}</CodeBlock>
        <p>
          이 동작은 React 소스(react-dom 개발 빌드)에서 확인할 수 있다. 마운트 시 <code>pushStoreConsistencyCheck</code>가
          읽은 값을 기록하고, 렌더가 끝나면 <code>isRenderConsistentWithExternalStores</code>가 기록된 값마다{" "}
          <code>getSnapshot()</code>을 다시 호출해 비교한다. 다르면 <code>renderRootSync</code>로 다시 렌더한다. 개발
          모드의 성능 트랙에는 이때 &quot;Teared Render&quot;라는 표시가 남는다. 다만 이 기록은 동기 레인으로 시작한
          렌더에서는 만들지 않는다. 동기 렌더는 애초에 양보하지 않아 값이 바뀔 틈이 없기 때문이다.
        </p>
        <TearingDemo variants={["good"]} />
        <p>
          20회 시도해 보면 모든 칸이 같은 값으로 커밋된다. 두 방식의 수치를 나란히 보려면 아래 성과 표를 본다.
        </p>
      </Section>

      <Section label="성과" title="찢어진 커밋은 사라졌고, 대신 렌더가 양보 없이 다시 실행된다">
        <p>
          칸 40개(칸당 4ms)를 트랜지션으로 렌더하면서 10ms마다 스토어 값을 올리는 시도를 20번 하고, 한 시도마다 커밋된
          화면의 칸 값과 커밋까지 걸린 시간을 쟀다.{" "}
          <Term description="Chrome DevTools Protocol의 Emulation.setCPUThrottlingRate. 메인 스레드 작업을 지정한 배수만큼 느리게 만든다. 렌더 중 양보가 확실히 일어나게 하려고 사용했다.">CPU는 4배 느리게</Term>{" "}
          했다.
        </p>
        <OutcomeTable
          actionLabel="20번 시도하며 본 것"
          columns={["직접 읽기", "useSyncExternalStore"]}
          rows={[
            {
              action: "커밋된 화면의 칸 값",
              results: [
                "20번 모두 칸들이 서로 다른 값으로 커밋됐다. 한 화면에 최대 10가지 값이 섞였다",
                "20번 모두 40칸이 같은 값이었다",
              ],
            },
            {
              action: "커밋까지 걸린 시간",
              results: ["168ms", "335ms. 같은 렌더를 두 번 하는 만큼 늘었다"],
            },
            {
              action: "가장 긴 Long Task",
              results: ["없었다. 5ms마다 양보했다", "167ms. 다시 하는 렌더는 양보하지 않는다"],
            },
          ]}
        />
        <MeasureNote />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>트랜지션의 이점이 사라진다.</strong> 일관성을 되찾으려고 다시 하는 렌더는 양보하지 않는다. 그
              시간 동안 메인 스레드가 막힌다. 측정에서 직접 읽기는 Long Task가 0ms였지만(5ms마다 양보), 이 훅은 한 번에
              약 167ms짜리 Long Task가 생겼다.{" "}
              <Link href="/topics/use-sync-external-store/transition-limit" className="underline underline-offset-4">
                10.7 트랜지션과 함께 쓸 때의 한계
              </Link>
              에서 자세히 다룬다.
            </li>
            <li>
              <strong>커밋까지 걸리는 시간이 약 2배가 된다</strong>(168ms → 335ms). 같은 렌더를 두 번 하는 비용이다.
              칸이 많고 느릴수록 커진다.
            </li>
            <li>
              <strong>값이 최신이 된다는 보장은 없다.</strong> 보장하는 것은 &quot;한 화면 안에서 같은 값&quot;이다.
              커밋 직후 스토어가 또 바뀌면 구독이 알려 주어 곧바로 다시 렌더된다.
            </li>
          </ul>
        </Callout>
      </Section>

      <Section title="주의할 점">
        <Callout title="양보하는 렌더 안에서만 문제가 된다">
          <p>
            모든 업데이트가 클릭·입력 같은 동기 레인이면 렌더가 양보하지 않아 tearing도 생기지 않는다. 하지만
            라이브러리나 앱 코드가 나중에 <code>startTransition</code>이나 Suspense를 쓰기 시작하면 갑자기 나타난다.
            외부 스토어를 렌더에서 읽는 코드는 처음부터 이 훅으로 쓰는 편이 안전하다.
          </p>
        </Callout>
        <Callout title="스냅샷은 같은 값이면 같은 참조여야 한다">
          <p>
            React는 <code>Object.is</code>로 스냅샷을 비교한다. <code>getSnapshot</code>이 호출마다 새 객체를 돌려주면
            항상 &quot;바뀌었다&quot;고 판단해 다시 렌더가 끝나지 않는다. 이 함정은{" "}
            <Link href="/topics/use-sync-external-store/snapshot-pitfalls" className="underline underline-offset-4">
              10.6
            </Link>
            에서 다룬다.
          </p>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/use-sync-external-store/browser-api" className="underline underline-offset-4">
          ← 이전: 브라우저 API 구독
        </Link>
        <Link href="/topics/use-sync-external-store/global-store" className="underline underline-offset-4">
          다음: 직접 만드는 전역 스토어와 selector →
        </Link>
      </PostFooter>
    </article>
  );
}
