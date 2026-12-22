import Link from "next/link";
import { Callout, CodeBlock, PostHeader, Section } from "@/components/post";
import { Term } from "@/components/term";
import { CycleDiagram } from "./_components/cycle-diagram";
import { FlowPlayer } from "./_components/flow-player";
import { asyncScenario, clickScenario } from "./state-update/_components/scenarios";

const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

// setState를 어디서 부르느냐에 따라 달라지는 것
const ORIGINS: { from: string; where: string; sliced: string; effect: string }[] = [
  { from: "클릭·키보드·입력 이벤트", where: "같은 태스크의 마이크로태스크", sliced: "아니요", effect: "커밋 직후, 페인트 전" },
  { from: "useLayoutEffect 안", where: "커밋 직후, 같은 태스크", sliced: "아니요", effect: "커밋 직후, 페인트 전" },
  { from: "스크롤·마우스 이동 이벤트", where: "Scheduler 태스크 (우선순위 높음)", sliced: "아니요", effect: "다음 태스크, 보통 페인트 뒤" },
  { from: "타이머, fetch 응답, useEffect 안", where: "Scheduler 태스크", sliced: "아니요", effect: "다음 태스크, 보통 페인트 뒤" },
  { from: "startTransition 안", where: "Scheduler 태스크 여러 개", sliced: "약 5ms마다 양보", effect: "다음 태스크, 보통 페인트 뒤" },
  { from: "flushSync 안", where: "호출한 그 자리에서 바로", sliced: "아니요", effect: "커밋 직후, 페인트 전" },
];

const PHASES: { name: string; does: string; can: string }[] = [
  { name: "렌더", does: "컴포넌트 함수를 호출해 새 결과를 계산하고 이전 결과와 비교합니다.", can: "DOM은 그대로입니다. 결과가 버려지거나 다시 실행될 수 있으므로 컴포넌트는 순수해야 합니다." },
  { name: "커밋", does: "차이를 DOM에 반영하고 ref를 연결한 뒤 useLayoutEffect를 실행합니다.", can: "중간에 나뉘지 않습니다. 새 DOM의 크기를 잴 수 있지만 화면은 아직 이전 그대로입니다." },
  { name: "useEffect", does: "구독, 요청, 로깅처럼 화면과 바로 관련 없는 일을 합니다.", can: "페인트 전에 실행될 수도 있고 뒤에 실행될 수도 있습니다. 페인트와의 순서에 의존하면 안 됩니다." },
  { name: "페인트", does: "브라우저가 스타일과 레이아웃을 계산하고 픽셀을 그립니다.", can: "React가 하는 일이 아닙니다. 메인 스레드가 비어야 실행됩니다." },
];

const PAGES = [
  { slug: "state-update", title: "11.1 상태 변경이 DOM과 화면에 반영되는 순서", question: "메시지를 보냈는데 왜 맨 아래까지 스크롤되지 않을까?" },
  { slug: "loading-paint", title: "11.2 보이지 않는 로딩 표시", question: "setLoading(true)를 불렀는데 왜 로딩이 안 보일까?" },
  { slug: "transition", title: "11.3 startTransition의 흐름", question: "무거운 표를 그리는 중에도 어떻게 버튼이 먼저 반응할까?" },
  { slug: "layout-effect", title: "11.4 useLayoutEffect의 흐름", question: "팝오버가 왜 잘못된 위치에 한 번 나타났다가 옮겨질까?" },
  { slug: "infinite-loop", title: "11.5 무한 렌더링: setState 위치별 증상과 해결", question: "어떤 무한 렌더링은 에러가 나고 어떤 것은 조용할까?" },
];

export default function RenderCycleOverviewPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="React · 렌더링 사이클"
        title="렌더링 사이클: 클릭에서 페인트까지"
        summary="React의 렌더링은 화면을 그리는 일이 아니라 DOM에서 무엇을 바꿀지 계산하는 일입니다. 화면의 픽셀이 바뀌려면 먼저 React가 렌더하고 커밋해서 DOM을 바꿔야 합니다. 그다음 브라우저가 페인트해야 합니다. 이 주제는 state 변경, 렌더와 커밋, 페인트가 이벤트 루프에서 이어지는 순서를 단계별로 보여 줍니다."
      />

      <Section title="왜 필요한가">
        <p>
          React 문서는 렌더와 커밋을 설명하고, 브라우저 문서는 이벤트 루프와 페인트를 설명합니다. 그런데 실무의 문제는 대개
          두 설명이 만나는 <strong>지점</strong>에서 생깁니다. state를 바꿨는데 DOM은 그대로이거나, DOM이 바뀌었는데 화면은 그대로인
          순간이 있기 때문입니다.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>state와 DOM 사이</strong>: 메시지를 추가하고 바로 스크롤하면 새 메시지가 빠진 높이까지만 스크롤됩니다.
          </li>
          <li>
            <strong>DOM과 화면 사이</strong>: 로딩 표시를 켰는데 화면에 한 번도 나타나지 않습니다.
          </li>
          <li>
            <strong>렌더와 렌더 사이</strong>: 팝오버가 잘못된 위치에 한 번 보였다가 올바른 위치로 이동합니다.
          </li>
        </ul>
        <p>이런 문제는 API 사용법만 외워서는 풀기 어렵습니다. 지금 코드가 실행되는 시점이 렌더, 커밋, 페인트 중 어디인지 알아야 원인과 해결책을 찾을 수 있습니다.</p>
      </Section>

      <Section title="한눈에 보기: 이벤트 루프 안의 React">
        <p>
          메인 스레드는 하나뿐입니다. JavaScript 실행, React의 렌더, 브라우저의 페인트가 모두 이 스레드에서 한 번에 하나씩
          실행됩니다. 그 순서를 정하는 것이{" "}
          <Term description="태스크를 하나 꺼내 실행하고, 마이크로태스크를 모두 비우고, 필요하면 화면을 그리는 일을 반복하는 브라우저의 구조입니다.">
            이벤트 루프
          </Term>
          입니다. 아래 도식은 태스크, 마이크로태스크, 페인트가 한 사이클에서 실행되는 순서입니다.
        </p>
        <CycleDiagram />
      </Section>

      <Section title="단계별로 따라가기">
        <p>
          아래 도식은 채팅 메시지를 하나 추가하는 상황입니다. 단계를 넘기면서 <strong>DOM</strong>과 <strong>화면</strong>이 언제
          달라지고 언제 다시 같아지는지 보세요. 두 번째 탭은 같은 setState를 네트워크 응답에서 불렀을 때입니다.
        </p>
        <FlowPlayer
          scenarios={[clickScenario, asyncScenario]}
          caption="가로는 시간 순서, 세로는 일을 하는 주체를 나타냅니다. 위쪽의 태스크·프레임 묶음은 브라우저가 작업을 나누는 단위입니다. 단계를 눌러 바로 이동할 수도 있습니다."
        />
      </Section>

      <Section title="핵심 개념: 네 단계가 하는 일">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">단계</th>
                <th className="py-2 pr-4 font-medium">하는 일</th>
                <th className="py-2 font-medium">알아 둘 점</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {PHASES.map((row) => (
                <tr key={row.name}>
                  <td className="py-3 pr-4 align-top font-medium whitespace-nowrap">{row.name}</td>
                  <td className="py-3 pr-4 align-top">{row.does}</td>
                  <td className="py-3 align-top text-neutral-600 dark:text-neutral-400">{row.can}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="핵심 개념: setState를 부른 곳이 흐름을 정한다">
        <p>
          같은 <code>setState</code>라도 어디서 불렀는지에 따라 React가 정하는 우선순위(
          <Term description="React가 업데이트의 급한 정도를 구분하는 내부 값. 같은 lane의 업데이트는 한 번의 렌더로 묶입니다.">
            lane
          </Term>
          )가 다르고, 렌더가 실행되는 자리도 달라집니다. 아래 표는 부른 곳별로 이 차이를 보여 줍니다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">부른 곳</th>
                <th className="py-2 pr-4 font-medium">렌더가 실행되는 자리</th>
                <th className="py-2 pr-4 font-medium">렌더를 나누나</th>
                <th className="py-2 font-medium">useEffect 시점</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {ORIGINS.map((row) => (
                <tr key={row.from}>
                  <td className="py-3 pr-4 align-top font-medium">{row.from}</td>
                  <td className="py-3 pr-4 align-top">{row.where}</td>
                  <td className="py-3 pr-4 align-top">{row.sliced}</td>
                  <td className="py-3 align-top text-neutral-600 dark:text-neutral-400">{row.effect}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          이 표는 공식 문서에 모두 적힌 내용이 아닙니다. 이 프로젝트가 쓰는 React 19.3의 <code>react-dom-client</code> 소스에서
          확인한 동작이며, 버전에 따라 바뀔 수 있습니다. 아래는 소스에서 렌더 시점을 정하는 부분만 줄인 코드입니다.
        </p>
        <CodeBlock title="react-dom-client: 마이크로태스크에서 하는 일 (요약)">{`
function processRootScheduleInMicrotask() {
  const lanes = getNextLanes(root);

  if (includesSyncLane(lanes)) {
    // 클릭·입력: 여기서 바로 렌더하고 커밋한다
    performSyncWorkOnRoot(root, lanes); // [!code highlight]
  } else {
    // 타이머·fetch·트랜지션: 별도의 태스크로 넘긴다
    scheduleCallback(priority, performWorkOnRootViaSchedulerTask); // [!code highlight]
  }
}
`}</CodeBlock>
      </Section>

      <Section title="주의할 점">
        <Callout title="useEffect가 항상 페인트 뒤에 실행되는 것은 아니다">
          useEffect는 페인트 뒤에 실행된다고 흔히 알려져 있지만 절반만 맞습니다. 클릭에서 시작한 업데이트라면 페인트 전에 실행됩니다(11.1의 실제 기록에서 볼 수
          있습니다). 반드시 페인트 전에 실행해야 하면 <code>useLayoutEffect</code>를 쓰고, 반드시 페인트 뒤에 실행해야 하면 페인트를 직접 기다리는 코드를
          씁니다.
        </Callout>
        <Callout title="렌더 횟수와 페인트 횟수는 다르다">
          한 프레임 안에 렌더가 여러 번 일어나면 마지막 DOM만 그려집니다. 반대로 렌더가 없어도 스크롤이나 애니메이션 때문에
          프레임은 그려집니다. 그래서 렌더가 많다고 화면이 깜빡이는 것은 아니고, 렌더가 한 번이라고 빠른 것도 아닙니다.
        </Callout>
        <Callout title="내 앱에서 직접 확인하는 방법">
          Chrome 개발자 도구의 Performance 패널로 기록하면 개발 모드의 React가 Scheduler와 Components 트랙을 함께 남깁니다.
          우선순위별 렌더, 커밋, 이펙트가 브라우저의 태스크·페인트와 같은 시간 축에 표시됩니다. 개발 모드는 StrictMode 때문에
          컴포넌트와 이펙트를 한 번씩 더 실행하므로, 횟수와 시간은 프로덕션 빌드에서 재야 합니다.
        </Callout>
      </Section>

      <Section title="실습">
        <p>
          다섯 가지 실무 상황을 같은 도식으로 확인합니다. 데모를 실행하면 클릭부터 페인트까지 실제로 일어난 일이 시간 축에
          기록됩니다.
        </p>
        <ol className="space-y-3">
          {PAGES.map((page) => (
            <li key={page.slug}>
              <Link href={`/topics/render-cycle/${page.slug}`} className="underline underline-offset-4">
                {page.title}
              </Link>
              <span className="block text-sm text-neutral-500">{page.question}</span>
            </li>
          ))}
        </ol>
      </Section>
    </article>
  );
}
