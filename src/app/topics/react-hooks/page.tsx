import Link from "next/link";
import { BookSource } from "@/components/book-source";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { CodeByFeatureDiagram } from "./_components/code-by-feature-diagram";

const link = "underline underline-offset-4";

export default function ReactHooksPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="React · Next.js · React 훅"
        title="React 훅"
        summary="클래스 컴포넌트에서는 구독 하나를 추가하려면 메서드 세 곳을 고쳐야 합니다. 훅은 이런 코드를 기능별로 한 곳에 모읍니다. 훅이 푸는 문제와, 책이 나온 뒤 React 18·19에서 달라진 점을 정리합니다."
      />

      <Section title="왜 필요한가">
        <p>
          훅은 함수 컴포넌트에서 state와 생명 주기 같은 React 기능을 쓰게 해 주는 함수입니다. 이름이 <code>use</code>로
          시작합니다. 훅이 나오기 전에는 state를 쓰려면 클래스 컴포넌트를 만들어야 했습니다.
        </p>
        <p>
          클래스에서는 코드가 실행 시점에 따라 나뉩니다. 배송 위치를 구독하는 기능을 예로 들면 구독을 시작하는 코드,
          주문이 바뀔 때 다시 구독하는 코드, 해제하는 코드가 서로 다른 메서드에 들어갑니다. 그 사이에는 문서 제목처럼 상관없는
          기능의 코드가 섞입니다.
        </p>
        <CodeByFeatureDiagram />
        <p>
          기능별로 모인 코드는 함수로 꺼낼 수 있습니다. 그래서 다른 컴포넌트에서도 <code>useDeliveryLocation</code>을 불러
          같은 구독을 씁니다. 클래스에서는 이 일을 HOC나 render props로 했고, 컴포넌트를 여러 겹 감싸야 했습니다.
        </p>
      </Section>

      <Section title="핵심 개념">
        <SubSection title="컴포넌트는 state를 화면으로 바꾸는 함수다">
          <p>
            함수 컴포넌트는 props와 state를 받아 화면의 모양을 돌려줍니다. 돌려준 JSX는 DOM이 아니라 무엇을 그릴지 적은
            객체입니다. state가 바뀌면 React가 함수를 다시 부르고, 이전 결과와 비교해 달라진 DOM만 바꿉니다.
          </p>
          <CodeBlock title="함수 컴포넌트의 모양" highlightLines={[2, 4]}>{`
function DeliveryCard({ orderId }: { orderId: string }) {
  const location = useDeliveryLocation(orderId); // 구독, 재구독, 해제가 모두 이 훅 안에 있다

  useEffect(() => {
    document.title = \`배송 중: \${location}\`;
  }, [location]);

  return <p>현재 위치: {location}</p>;
}
`}</CodeBlock>
          <p>
            <code>useDeliveryLocation</code>은 주문 번호를 받아 지금 위치를 돌려주는 custom hook입니다. 만드는 과정은{" "}
            <Link href="/topics/custom-hooks" className={link}>
              36 custom hook 만들기
            </Link>
            에서 다룹니다.
          </p>
        </SubSection>

        <SubSection title="훅마다 맡는 일이 다르다">
          <p>책이 장마다 하나씩 다루는 훅을 하는 일로 나누면 다섯 갈래입니다.</p>
          <OutcomeTable
            actionLabel="하려는 일"
            columns={["쓰는 훅", "다루는 글"]}
            rows={[
              {
                action: "화면에 보이는 값을 바꾼다",
                results: [
                  <>
                    <code>useState</code>, <code>useReducer</code>
                  </>,
                  <>
                    <Link href="/topics/use-state" className={link}>29</Link>,{" "}
                    <Link href="/topics/use-reducer" className={link}>30</Link>,{" "}
                    <Link href="/topics/sharing-state" className={link}>33</Link>
                  </>,
                ],
              },
              {
                action: "React 밖과 맞춘다",
                results: [
                  <>
                    <code>useEffect</code>, <code>useRef</code>
                  </>,
                  <>
                    <Link href="/topics/use-effect" className={link}>31</Link>,{" "}
                    <Link href="/topics/use-ref" className={link}>32</Link>
                  </>,
                ],
              },
              {
                action: "계산한 값과 함수를 다시 쓴다",
                results: [
                  <>
                    <code>useMemo</code>, <code>useCallback</code>
                  </>,
                  <>
                    <Link href="/topics/sharing-state/stable-callback" className={link}>33.2</Link>,{" "}
                    <Link href="/topics/use-memo" className={link}>34</Link>
                  </>,
                ],
              },
              {
                action: "멀리 있는 컴포넌트와 값을 나눈다",
                results: [
                  <code key="context">useContext</code>,
                  <Link key="35" href="/topics/context-provider" className={link}>35</Link>,
                ],
              },
              {
                action: "기다리는 동안의 화면을 정한다",
                results: [
                  <>
                    <code>use</code>, <code>useTransition</code>, <code>useDeferredValue</code>
                  </>,
                  <>
                    <Link href="/topics/suspense-data-fetching" className={link}>39</Link>,{" "}
                    <Link href="/topics/transition-and-reveal" className={link}>40</Link>
                  </>,
                ],
              },
            ]}
          />
        </SubSection>

        <SubSection title="책 이후에 달라진 점">
          <p>
            책의 본문은 React 17을 기준으로 썼고, 한국어판 부록이 React 18로 옮기는 방법을 더했습니다. 이 프로젝트에 설치된 것은
            React 19.3입니다. 책의 코드를 그대로 옮기면 동작하지 않거나 필요 없는 부분이 있습니다.
          </p>
          <OutcomeTable
            actionLabel="항목"
            columns={["책", "지금"]}
            rows={[
              {
                action: "동시성 렌더링",
                results: [
                  "실험 버전을 설치하고 앱 전체를 동시성 모드로 켭니다",
                  <>
                    정식 기능입니다. <code>startTransition</code>처럼 필요한 업데이트에만 적용합니다
                  </>,
                ],
              },
              {
                action: "Suspense로 데이터 읽기",
                results: ["실험 단계라 Promise를 던지는 함수를 직접 만듭니다", <><code>use()</code>가 Promise를 읽습니다</>],
              },
              {
                action: "실험 버전의 이름",
                results: ["다음(next)과 실험적(experimental) 채널로 부릅니다", "Canary와 Experimental 채널로 부릅니다"],
              },
              {
                action: "프로젝트 만들기",
                results: [
                  "create-react-app으로 시작합니다",
                  "create-react-app은 2025년 2월에 지원이 끝났습니다. Next.js 같은 프레임워크나 Vite로 시작합니다",
                ],
              },
              {
                action: "Context 내려 주기",
                results: [
                  <code key="old">{"<ThemeContext.Provider value={…}>"}</code>,
                  <><code>{"<ThemeContext value={…}>"}</code>로 써도 됩니다</>,
                ],
              },
            ]}
          />
          <p>
            업데이트의 우선순위를 나누는 방법은{" "}
            <Link href="/topics/concurrent" className={link}>
              01 동시성 기능
            </Link>
            에서 측정값과 함께 다뤘습니다.
          </p>
        </SubSection>
      </Section>

      <Section title="주의할 점">
        <Callout title="훅은 클래스 안에서 쓸 수 없다">
          클래스 컴포넌트를 한 번에 바꿀 필요는 없습니다. 클래스와 함수 컴포넌트는 한 트리에서 함께 동작합니다. 에러 바운더리는
          React 19에서도 클래스로만 만들 수 있어, 직접 만들지 않는다면 react-error-boundary 같은 라이브러리를 씁니다.
        </Callout>
        <Callout title="생명 주기 메서드와 훅은 일대일로 대응하지 않는다">
          <code>useEffect</code>를 <code>componentDidMount</code>의 새 이름으로 이해하면 의존성 배열을 잘못 쓰기 쉽습니다.
          effect는 &quot;언제 실행할지&quot;가 아니라 &quot;어떤 값과 맞출지&quot;를 적습니다. 자세한 내용은{" "}
          <Link href="/topics/use-effect" className={link}>
            31 useEffect
          </Link>
          에 있습니다.
        </Callout>
        <Callout title="훅이 상태 값을 공유하지는 않는다">
          두 컴포넌트가 같은 훅을 불러도 state는 컴포넌트마다 따로 생깁니다. 값을 함께 쓰려면 state를 공통 부모로 올리거나
          Context, 스토어를 씁니다. 스토어를 쓰는 방법은{" "}
          <Link href="/topics/micro-state-management" className={link}>
            17 마이크로 상태 관리
          </Link>
          부터 이어집니다.
        </Callout>
      </Section>

      <BookSource book="hooks-in-action" chapter={1} title="리액트는 진화 중이다">
        버전별 차이는 React 공식 블로그와 설치된 React 19.3에서 확인했습니다.
      </BookSource>

      <PostFooter>
        <span />
        <Link href="/topics/use-state" className={link}>
          다음 주제: useState →
        </Link>
      </PostFooter>
    </article>
  );
}
