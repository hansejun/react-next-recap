import Link from "next/link";
import { Callout, PostHeader, Section } from "@/components/post";
import { Term } from "@/components/term";
import { PatternMap } from "./_components/pattern-map";

const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

// 로직 재사용 패턴 비교: 같은 문제(상태가 있는 로직 공유)를 푸는 네 가지 방법
const REUSE: { pattern: string; shape: string; strength: string; weakness: string }[] = [
  {
    pattern: "Custom Hooks",
    shape: "const x = useX()",
    strength: "트리를 늘리지 않고, 값의 출처가 코드에 드러난다",
    weakness: "렌더 위치를 정해 주지 못한다",
  },
  {
    pattern: "Render Props",
    shape: "<X>{(x) => ...}</X>",
    strength: "컴포넌트 안의 특정 위치에 그릴 것을 넘길 수 있다",
    weakness: "중첩되면 들여쓰기 피라미드, 인라인 함수로 memo가 깨진다",
  },
  {
    pattern: "HOC",
    shape: "withX(Component)",
    strength: "컴포넌트를 통째로 감싸야 하는 일(노출 추적, 실험, 에러 경계)에 맞다",
    weakness: "props가 어디서 왔는지 숨겨지고, 이름 충돌·래퍼 지옥",
  },
  {
    pattern: "Container",
    shape: "<XContainer> → <XView {...props}>",
    strength: "화면을 props만으로 미리 볼 수 있다",
    weakness: "파일과 간접층이 늘어난다. 지금은 훅·서버 컴포넌트로 대신한다",
  },
];

const PAGES = [
  { slug: "atomic-design", title: "08.1 아토믹 디자인" },
  { slug: "presentational-container", title: "08.2 Presentational & Container" },
  { slug: "fsd", title: "08.3 Feature-Sliced Design" },
  { slug: "custom-hooks", title: "08.4 Custom Hooks" },
  { slug: "compound-components", title: "08.5 Compound Components" },
  { slug: "render-props", title: "08.6 Render Props" },
  { slug: "hoc", title: "08.7 고차 컴포넌트(HOC)" },
  { slug: "memoization", title: "08.8 메모이제이션" },
  { slug: "virtualization", title: "08.9 가상화" },
  { slug: "prop-getters", title: "08.10 Props Collections & Getters" },
  { slug: "slot", title: "08.11 Slot" },
  { slug: "reducer-lifted-state", title: "08.12 Reducer & Lifted State" },
];

export default function PatternsOverviewPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="React · 디자인 패턴"
        title="React 디자인 패턴"
        summary="패턴은 반복해서 나타나는 문제에 붙인 이름이다. 이 주제는 React에서 자주 쓰는 12가지 패턴을 각각 하나의 글로 다룬다. 글마다 구조를 그림으로 보고, 나쁜 예와 좋은 예를 직접 조작해 차이를 재고, 언제 쓰고 무엇을 포기하는지(트레이드오프)를 정리한다."
      />

      <Section title="왜 필요한가">
        <p>
          React는 컴포넌트와 훅이라는 작은 부품만 준다. 폴더를 어떻게 나눌지, 로직을 어떻게 재사용할지, 컴포넌트를 쓰는 쪽에
          어디까지 맡길지는 정해 주지 않는다. 그래서 팀마다 같은 문제를 같은 방식으로 겪는다. 한 컴포넌트에 props가 30개가
          되고, 같은 로직이 세 군데 복사되고, memo를 붙였는데 빨라지지 않는다.
        </p>
        <p>
          패턴을 알면 이 문제들에 이름을 붙이고, 이미 알려진 해법과 그 비용을 비교할 수 있다. 다만 패턴은 React와 함께 변한다.
          Hooks(2019)는 로직 재사용 패턴의 판도를 바꿨고, 서버 컴포넌트와{" "}
          <Term description="빌드 시점에 컴포넌트를 분석해 memo·useMemo·useCallback에 해당하는 메모이제이션을 자동으로 넣어 주는 React 공식 컴파일러.">
            React Compiler
          </Term>
          는 지금도 바꾸고 있다. 그래서 각 글에는 &quot;지금도 쓰나&quot;를 함께 적었다.
        </p>
      </Section>

      <Section title="한눈에 보기: 무엇을 나누는 패턴인가">
        <PatternMap />
      </Section>

      <Section title="핵심 개념: 같은 문제를 푸는 다른 방법들">
        <p>
          가장 많이 겹치는 영역은 로직 재사용이다. 네 패턴 모두 &quot;상태가 있는 로직을 여러 컴포넌트가 쓰게 하기&quot;를 푼다.
          지금의 기본값은 Custom Hooks이고, 나머지는 훅으로 풀리지 않는 경우에 쓴다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">패턴</th>
                <th className="py-2 pr-4 font-medium">모양</th>
                <th className="py-2 pr-4 font-medium">강점</th>
                <th className="py-2 font-medium">약점</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {REUSE.map((row) => (
                <tr key={row.pattern}>
                  <td className="py-3 pr-4 font-medium">{row.pattern}</td>
                  <td className="py-3 pr-4 font-mono text-xs">{row.shape}</td>
                  <td className="py-3 pr-4">{row.strength}</td>
                  <td className="py-3">{row.weakness}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          컴포넌트 API 패턴(Compound, Slot, Prop Getters)은 &quot;사용하는 쪽에 제어권을 얼마나 넘길까&quot;의 다른 답이다.
          Radix UI 같은 헤드리스 라이브러리는 Compound + Slot(asChild)을, Downshift 같은 헤드리스 훅은 Prop Getters를 택했다.
        </p>
      </Section>

      <Section title="주의할 점">
        <Callout title="패턴은 목표가 아니다">
          작은 컴포넌트에 Container/Presentational, FSD 레이어, Compound API를 모두 적용하면 파일과 간접층만 늘어난다. 각 글의
          &quot;성과&quot;는 문제가 실제로 있을 때 얻는 이득이다. 문제가 보이기 전에는 가장 단순한 형태로 둔다.
        </Callout>
        <Callout title="성과 수치의 성격">
          렌더 횟수, 리마운트 횟수, DOM 노드 수처럼 브라우저에서 잰 값은 프로덕션 빌드에서 Playwright로 측정했다. 폴더 수,
          props 수, 규칙 위반 수처럼 구조에 관한 값은 예제 코드에서 센 값이다. 실제 프로젝트의 수치는 규모에 따라 다르다.
        </Callout>
      </Section>

      <Section title="실습">
        <ol className="space-y-2">
          {PAGES.map((page) => (
            <li key={page.slug}>
              <Link href={`/topics/patterns/${page.slug}`} className="underline underline-offset-4">
                {page.title}
              </Link>
            </li>
          ))}
        </ol>
      </Section>
    </article>
  );
}
