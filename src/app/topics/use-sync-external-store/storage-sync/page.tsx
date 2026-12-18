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
import { StorageSyncFrame } from "./_components/storage-sync-frame";
import { SyncDiagram } from "./_components/sync-diagram";

export default function StorageSyncPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="useSyncExternalStore · 10.5"
        title="localStorage 동기화: 탭 사이, 컴포넌트 사이, 서버와 브라우저 사이"
        summary="localStorage를 useState 초기값으로 읽는 흔한 훅은 같은 키를 쓰는 다른 컴포넌트도, 다른 탭도 따라오지 못하고 서버 렌더와도 어긋난다. localStorage를 외부 저장소로 보고 useSyncExternalStore로 구독하면 세 가지가 한 번에 해결된다."
      />

      <Section title="언제 쓰나">
        <p>localStorage에 둔 값을 여러 컴포넌트나 여러 탭이 같이 봐야 할 때다.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>사용자 설정: 언어, 글자 크기, 즐겨찾기, 최근 검색어. 헤더와 본문이 같은 값을 읽는다.</li>
          <li>장바구니 임시 저장: 한 탭에서 담은 상품이 다른 탭의 장바구니 개수 배지에도 보여야 한다.</li>
          <li>로그아웃을 모든 탭에 알리기: 한 탭에서 토큰 키를 지우면 나머지 탭도 곧바로 로그아웃 상태가 된다.</li>
        </ul>
        <p>
          상태 라이브러리의 persist 계열 기능도 같은 문제를 푼다. 예를 들어 Zustand의 persist 미들웨어는 스토리지에서
          값을 읽고 쓰며, 탭 사이 동기화가 필요하면 <code>storage</code> 이벤트를 직접 연결해야 한다. 이 글은 그 연결을 훅
          하나로 직접 만들어 본다.
        </p>
      </Section>

      <Section label="문제" title="위젯 B는 모르고, 다른 탭도 모르고, 서버와도 안 맞는다">
        <p>
          가장 흔한 형태의 <code>useLocalStorage</code>는 초기값으로 localStorage를 읽고, setter에서 다시 쓴다.
        </p>
        <CodeBlock
          title="demo/use-sync-external-store/storage-sync/_components/use-local-storage-bad.ts"
          highlightLines={[3, 8]}
        >{`
export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    // 서버에는 localStorage가 없어서 분기한다
    if (typeof window === "undefined") return initial; // [!code highlight]
    const raw = localStorage.getItem(key);
    return raw === null ? initial : JSON.parse(raw);
  });

  const set = (updater) => {
    const next = updater(value);
    setValue(next); // [!code highlight]
    localStorage.setItem(key, JSON.stringify(next));
  };
  return [value, set] as const;
}
`}</CodeBlock>
        <p>
          같은 키를 쓰는 두 위젯이 있다. 위젯 A는 항목을 추가하고, 위젯 B는 개수를 보여 준다. 아래 데모에서 세 가지를
          확인해 보자.
        </p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>&quot;즐겨찾기 추가&quot;를 눌러 보자. 위젯 B의 숫자는 그대로다.</li>
          <li>&quot;다른 탭에서 열기&quot;로 같은 페이지를 열고 한쪽에서 추가해 보자. 다른 탭은 그대로다.</li>
          <li>
            항목을 추가한 뒤 &quot;다시 불러오기&quot;를 눌러 보자. 하이드레이션 오류가 1건 이상 뜨고, 깜빡이는 화면을 볼
            수 있다.
          </li>
        </ol>
        <StorageSyncFrame variants={["bad"]} />
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>같은 탭의 다른 컴포넌트:</strong> 훅을 호출한 컴포넌트마다 <code>useState</code>가 따로 있다. 위젯 A가
            저장한 뒤에도 위젯 B의 state는 처음 읽은 값 그대로다. localStorage는 &quot;원본&quot;이고 각 state는 읽은 시점의 사본일
            뿐이다.
          </li>
          <li>
            <strong>다른 탭:</strong> 다른 탭은 localStorage가 바뀐 것을 아무도 알려 주지 않으니 계속 옛 값을 보여 준다.
          </li>
          <li>
            <strong>서버 렌더:</strong> 서버는 저장된 값을 모르니 <code>initial</code>로 HTML을 만든다. 브라우저의 첫 렌더는
            저장된 값으로 시작하므로 두 결과가 달라진다. <code>typeof window</code> 분기는 오류를 막을 뿐 불일치를 만든다.
            왜 이 불일치가 위험한지는{" "}
            <Link href="/topics/hydration/browser-only" className="underline underline-offset-4">
              09.2 브라우저 전용 값
            </Link>
            에서 다뤘다.
          </li>
        </ul>
      </Section>

      <Section label="해결" title="localStorage를 외부 저장소로 구독한다">
        <p>
          원인은 같다. localStorage 값을 React state로 복사한 순간, 원본이 바뀌어도 알 방법이 없다. 원본을 그대로 읽고, 바뀔
          때 알림을 받으면 된다. 이것이 <code>useSyncExternalStore</code>의 역할이다. 기본 시그니처는{" "}
          <Link href="/topics/use-sync-external-store" className="underline underline-offset-4">
            개요 글
          </Link>
          에서 설명했다.
        </p>
        <SyncDiagram />
        <CodeBlock
          title="demo/use-sync-external-store/storage-sync/_components/use-local-storage.ts"
        >{`
// 같은 탭 안의 변경을 알리는 구독자 목록
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  // 다른 탭에서 바뀐 경우
  window.addEventListener("storage", callback); // [!code highlight]
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

export function useLocalStorage<T>(key: string, initial: T) {
  const raw = useSyncExternalStore(
    subscribe,
    // 스냅샷은 파싱 전의 문자열이다
    () => localStorage.getItem(key), // [!code highlight]
    // 서버는 저장된 값을 모른다
    () => null, // [!code highlight]
  );
  const value = useMemo(() => (raw === null ? initial : JSON.parse(raw)), [raw, initial]);
  // ...
}
`}</CodeBlock>
        <CodeBlock
          title="demo/use-sync-external-store/storage-sync/_components/use-local-storage.ts"
        >{`
const setValue = (updater) => {
  const current = localStorage.getItem(key);
  const prev = current === null ? initial : JSON.parse(current);
  localStorage.setItem(key, JSON.stringify(updater(prev)));
  // storage 이벤트는 값을 바꾼 탭에는 오지 않으므로, 같은 탭은 직접 알린다
  listeners.forEach((listener) => listener()); // [!code highlight]
};
`}</CodeBlock>

        <p>세 가지가 해결되는 이유를 하나씩 보자.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>같은 탭의 다른 컴포넌트:</strong> 둘 다 같은 저장소를 읽는다. setter가 <code>listeners</code>를
            호출하면 구독 중인 모든 컴포넌트가 getSnapshot을 다시 읽고, 문자열이 달라졌으면 다시 렌더한다.
          </li>
          <li>
            <strong>다른 탭:</strong> 브라우저가 다른 탭의 변경을 <code>storage</code> 이벤트로 알려 준다. 이 이벤트는{" "}
            <strong>값을 바꾼 탭 자신에게는 발생하지 않는다.</strong> 그래서 같은 탭을 위한 <code>listeners</code>가
            따로 필요하다. 둘 중 하나만 있으면 반쪽짜리가 된다.
          </li>
          <li>
            <strong>서버와 브라우저:</strong> 하이드레이션 중에는 React가 getServerSnapshot의 결과(<code>null</code>, 즉
            기본값)를 쓴다. 서버 HTML과 같은 결과로 하이드레이션하니 불일치가 없다. 하이드레이션이 끝난 직후
            React가 getSnapshot의 결과와 비교해 다르면 저장된 값으로 다시 렌더한다.
          </li>
        </ul>
        <Callout title="스냅샷은 문자열로 둔다">
          getSnapshot이 <code>JSON.parse(localStorage.getItem(key))</code>를 반환하면 호출할 때마다 새 객체가 나온다.
          React는 <Term description="두 값이 같은 참조(원시값이면 같은 값)인지 비교하는 JavaScript 함수. 내용이 같아도 서로 다른 객체면 false다.">Object.is</Term>로
          이전 스냅샷과 비교하므로 매번 &quot;바뀌었다&quot;고 판단하고, 렌더 중이라면 무한 루프가 된다. 원시 문자열은 내용이
          같으면 같은 값이라 안전하다. 파싱은 문자열이 바뀐 때만 <code>useMemo</code>로 한다. 이 함정은{" "}
          <Link href="/topics/use-sync-external-store/snapshot-pitfalls" className="underline underline-offset-4">
            10.6 getSnapshot·subscribe 함정
          </Link>
          에서 자세히 본다.
        </Callout>

        <p>
          이번에는 개선한 버전이다. 두 위젯이 같이 바뀌고, 다른 탭에서 열어 한쪽을 바꾸면 이쪽도 바뀐다. 항목을 추가한 뒤
          다시 불러오면 하이드레이션 오류는 없다. 다만 첫 화면은 0개였다가 곧바로 저장된 개수로 바뀐다.
        </p>
        <StorageSyncFrame variants={["good"]} />
        <Callout title="첫 화면 깜빡임은 남는다">
          하이드레이션을 기본값으로 시작하므로 저장된 값이 보이기 전에 기본값이 한 번 그려진다. 이 깜빡임이 싫으면{" "}
          <Link href="/topics/hydration/browser-only" className="underline underline-offset-4">
            09.2
          </Link>
          의 방법처럼 인라인 스크립트가 HTML 파싱 중에 저장된 값을 DOM에 먼저 반영하게 해야 한다. 스크립트를 HTML에 넣는 비용이 있으니 테마처럼 첫 화면의 모양을 좌우하는 값에만 쓴다.
        </Callout>
      </Section>

      <Section label="성과" title="두 경로 모두 반영되고, 하이드레이션 오류는 사라졌다">
        <p>
          같은 키를 읽는 위젯 둘을 한 탭과 다른 탭에서 열고, 버튼을 누른 뒤 1초 안에 숫자가 바뀌는지 봤다. 저장된 항목
          3개가 있는 채로 페이지를 새로 열어 1초 동안 하이드레이션 오류도 셌다.
        </p>
        <OutcomeTable
          columns={["useState 사본", "useSyncExternalStore"]}
          rows={[
            {
              action: "위젯 A에서 즐겨찾기를 추가한다",
              results: ["같은 탭의 위젯 B 숫자가 1초가 지나도 그대로다", "위젯 B 숫자가 바로 같이 바뀐다"],
            },
            {
              action: "한 탭에서 추가하고 다른 탭을 본다",
              results: ["다른 탭의 숫자가 그대로다", "다른 탭의 숫자도 바뀐다"],
            },
            {
              action: "저장된 항목이 있는 채로 페이지를 연다",
              results: ["하이드레이션 오류가 1건 보고된다", "오류가 없다"],
            },
          ]}
        />
        <MeasureNote />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>첫 화면의 기본값 한 프레임.</strong> 불일치는 없지만 저장된 값은 하이드레이션 뒤에야 보인다. 서버가
              저장된 값을 모르기 때문에 근본적으로 피할 수 없다.
            </li>
            <li>
              <strong>같은 탭 동기화는 직접 만든 listeners에 의존한다.</strong> 코드가 <code>localStorage.setItem</code>을
              직접 부르면 같은 탭의 구독자는 알 수 없다. 쓰기는 반드시 훅의 setter를 거쳐야 한다.
            </li>
            <li>
              <strong>storage 이벤트는 같은 출처의 다른 탭에만 온다.</strong> 같은 브라우저라도 시크릿 창이나 다른 출처는
              저장소 자체가 다르다.
            </li>
          </ul>
        </Callout>
      </Section>

      <Section title="주의할 점">
        <Callout title="initial은 안정된 값으로 넘긴다">
          <code>useLocalStorage(KEY, [])</code>처럼 호출마다 새 배열을 넘기면 <code>useMemo</code>의 의존성이 매번 바뀌어
          저장된 값이 없을 때 배열 참조가 계속 바뀐다. 예제는 모듈 상수(<code>EMPTY</code>)를 넘긴다.
        </Callout>
        <Callout title="localStorage 접근은 실패할 수 있다">
          일부 브라우저의 프라이버시 모드나 저장 공간이 가득 찬 경우 <code>getItem</code>·<code>setItem</code>이 예외를
          던질 수 있고, 저장된 JSON이 손상됐으면 <code>JSON.parse</code>도 던진다. 실서비스 훅이라면 try/catch로 기본값에
          되돌려야 한다. 예제는 개념이 드러나도록 생략했다.
        </Callout>
        <Callout title="가져오는 값이 클수록 매번 읽는 비용이 든다">
          getSnapshot은 렌더마다, 그리고 알림마다 호출된다. localStorage 읽기는 동기 호출이라 값이 크면 비용이 된다. 큰
          데이터는 localStorage가 아닌 IndexedDB 같은 곳에 두고 필요한 부분만 읽는 쪽이 낫다.
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/use-sync-external-store/global-store" className="underline underline-offset-4">
          ← 이전: 직접 만드는 전역 스토어와 selector
        </Link>
        <Link href="/topics/use-sync-external-store/snapshot-pitfalls" className="underline underline-offset-4">
          다음: getSnapshot·subscribe 함정 →
        </Link>
      </PostFooter>
    </article>
  );
}
