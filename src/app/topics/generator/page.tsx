import Link from "next/link";
import { Callout, CodeBlock, PostHeader, Section } from "@/components/post";
import { Term } from "@/components/term";
import { LifecycleDiagram } from "./_components/lifecycle-diagram";

const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const APIS: { api: string; role: string }[] = [
  { api: "function* / yield", role: "실행을 멈추고 값을 내보냅니다. 다시 시작하면 바로 다음 줄부터 이어서 실행됩니다." },
  { api: "it.next(value)", role: "다음 yield까지 실행합니다. 넘긴 value는 멈춰 있던 yield 식의 결과가 됩니다." },
  { api: "it.return(value)", role: "제너레이터를 끝냅니다. try...finally의 finally는 실행됩니다." },
  { api: "it.throw(error)", role: "멈춘 yield 자리에서 에러를 던집니다. 제너레이터 안의 try...catch가 받을 수 있습니다." },
  { api: "yield* other", role: "다른 이터러블의 값을 그대로 이어서 내보냅니다(위임)." },
  { api: "async function* / for await", role: "await와 yield를 함께 씁니다. 비동기로 도착하는 값의 흐름을 표현합니다." },
];

const PAGES = [
  { slug: "memoization", title: "07.1 메모이제이션과 캐싱 전략" },
  { slug: "infinite-stream", title: "07.2 무한 데이터 스트림 처리" },
  { slug: "pipeline", title: "07.3 함수 합성과 파이프라인" },
  { slug: "web-worker", title: "07.4 웹 워커 연동" },
  { slug: "trampoline", title: "07.5 트램펄린" },
  { slug: "backpressure", title: "07.6 백프레셔 관리" },
  { slug: "timeslicing", title: "07.7 시간 분할" },
];

export default function GeneratorOverviewPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="JavaScript · 제너레이터"
        title="제너레이터: 멈췄다가 이어서 실행되는 함수"
        summary="일반 함수는 한 번 호출되면 return까지 쉬지 않고 실행됩니다. 제너레이터는 yield에서 멈추고, 호출한 쪽이 원할 때 멈춘 자리부터 이어서 실행됩니다. 이 성질로 지연 계산, 무한 수열, 파이프라인, 스레드 간 스트리밍, 스택 없는 재귀, 백프레셔, 시간 분할을 구현할 수 있습니다."
      />

      <Section title="왜 필요한가">
        <p>
          일반 함수로 값을 여러 개 만드는 방법은 두 가지입니다. 하나는 전부 만들어 배열로 돌려주는 방식이고, 다른 하나는
          값이 생길 때마다 콜백을 호출하는 방식입니다. 배열 방식은 필요 없는 값까지 미리 만들고, 끝이 없는 흐름은
          표현하지 못합니다. 콜백 방식은 만드는 쪽이 속도를 정하므로, 받는 쪽이 잠깐 멈추라고 요청할 수 없습니다.
        </p>
        <p>
          제너레이터는 세 번째 방법입니다. 값을 만드는 코드는 평범한 반복문처럼 쓰고, 값을 언제 몇 개 꺼낼지는 받는 쪽이
          정합니다(
          <Term description="값을 쓰는 쪽이 필요할 때 다음 값을 요청하는 방식. 반대로 만드는 쪽이 값을 밀어 넣는 방식은 push라고 합니다.">
            pull
          </Term>{" "}
          방식). 멈춰 있는 동안에도 지역 변수와 실행 위치가 보존되므로, 상태를 따로 객체로 빼 둘 필요가 없습니다.
        </p>
      </Section>

      <Section title="한눈에 보기: next()와 yield가 주고받는 흐름">
        <LifecycleDiagram />
        <CodeBlock title="제너레이터의 기본 형태">{`
function* counter() {
  try {
    // 첫 next()에서 여기까지 실행하고 멈춘다
    const received = yield 1; // [!code highlight]
    console.log(received); // "hi"
    yield 2;
  } finally {
    console.log("정리"); // return()으로 끝내도 실행된다
  }
}

const it = counter();   // 아직 본문은 실행되지 않았다
it.next();              // { value: 1, done: false }
it.next("hi");          // "hi" 출력, { value: 2, done: false }
it.return();            // "정리" 출력, { value: undefined, done: true }
`}</CodeBlock>
      </Section>

      <Section title="핵심 개념: 이터레이터 프로토콜과 API">
        <p>
          제너레이터 객체는{" "}
          <Term description="next()를 가진 객체(이터레이터)와, 그 이터레이터를 돌려주는 [Symbol.iterator]() 메서드를 가진 객체(이터러블)가 지켜야 하는 약속. for...of, 전개 문법(...), 구조 분해가 이 약속을 따르는 모든 객체에서 동작합니다.">
            이터레이터 프로토콜
          </Term>
          을 따릅니다. 그래서 <code>for...of</code>, <code>[...it]</code>, <code>Array.from</code>이 그대로 동작합니다.{" "}
          <code>for...of</code>를 <code>break</code>로 빠져나오면 자동으로 <code>return()</code>이 호출되어 정리 코드가
          실행됩니다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">API</th>
                <th className="py-2 font-medium">하는 일</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {APIS.map((row) => (
                <tr key={row.api}>
                  <td className="py-3 pr-4 font-mono text-xs font-medium">{row.api}</td>
                  <td className="py-3">{row.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="주의할 점">
        <Callout title="이터레이터는 한 번만 쓸 수 있다">
          한 번 끝까지 꺼낸 제너레이터 객체는 다시 처음부터 돌지 않습니다. 예를 들어 <code>{"const evens = filter(...)"}</code>를
          두 번 <code>for...of</code>하면 두 번째는 비어 있습니다. 여러 번 쓰려면 제너레이터 함수를 다시 호출하거나, 꺼낸 값을
          캐시합니다(07.1).
        </Callout>
        <Callout title="지연 평가는 부수 효과의 시점을 바꾼다">
          제너레이터 본문은 값을 꺼낼 때 실행됩니다. 그래서 로그, 요청, 카운터 같은 부수 효과가 함수를 호출한 시점이 아니라
          값을 꺼낸 시점에 일어납니다. 디버깅할 때 순서가 예상과 다르게 보일 수 있습니다.
        </Callout>
        <Callout title="빠르지는 않다">
          <code>next()</code> 한 번은 일반 반복문의 한 바퀴보다 비쌉니다. 제너레이터가 이기는 경우는 계산을 덜 할 때(일찍
          멈추기, 다시 계산하지 않기)입니다. 모든 값을 어차피 다 써야 한다면 배열과 반복문이 더 빠릅니다(07.5에서
          측정합니다).
        </Callout>
        <Callout title="Iterator Helpers">
          ES2025부터 이터레이터에 <code>map</code>, <code>filter</code>, <code>take</code>, <code>drop</code>,{" "}
          <code>flatMap</code>, <code>toArray</code>가 내장되었습니다(Chrome 122+, Node 22+). 07.2·07.3에서 직접 만든 지연
          연산자를 표준 API로 대체할 수 있습니다.
        </Callout>
      </Section>

      <Section title="실습">
        <p>일곱 가지 활용 예를 문제 → 해결 → 성과 순서로 측정합니다.</p>
        <ol className="space-y-2">
          {PAGES.map((page) => (
            <li key={page.slug}>
              <Link href={`/topics/generator/${page.slug}`} className="underline underline-offset-4">
                {page.title}
              </Link>
            </li>
          ))}
        </ol>
      </Section>
    </article>
  );
}
