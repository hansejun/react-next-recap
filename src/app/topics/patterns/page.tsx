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
    strength: "컴포넌트 트리가 깊어지지 않고, 값이 어디서 오는지 코드에 보인다",
    weakness: "그릴 위치를 정해 줄 수 없다",
  },
  {
    pattern: "Render Props",
    shape: "<X>{(x) => ...}</X>",
    strength: "컴포넌트 안의 원하는 위치에 그릴 내용을 넘길 수 있다",
    weakness: "중첩할수록 들여쓰기가 깊어지고, 인라인 함수 때문에 memo가 효과를 잃는다",
  },
  {
    pattern: "HOC",
    shape: "withX(Component)",
    strength: "컴포넌트를 통째로 감싸야 하는 일(노출 추적, 실험, 에러 바운더리)에 맞는다",
    weakness: "props가 어디서 왔는지 보이지 않고, props 이름이 충돌하며, 래퍼가 겹겹이 쌓인다",
  },
  {
    pattern: "Container",
    shape: "<XContainer> → <XView {...props}>",
    strength: "props만 넣어서 화면을 미리 볼 수 있다",
    weakness: "파일과 중간 계층이 늘어난다. 지금은 훅과 서버 컴포넌트가 이 역할을 대신한다",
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
        summary="디자인 패턴은 반복해서 나타나는 문제와 그 해법에 붙인 이름입니다. 이 주제에서는 React에서 자주 쓰는 패턴 12가지를 글 하나씩 설명합니다. 글마다 구조를 그림으로 보여 주고, 나쁜 예와 좋은 예를 직접 조작해 차이를 측정하며, 언제 쓰고 무엇을 포기하게 되는지(트레이드오프)를 정리합니다."
      />

      <Section title="왜 필요한가">
        <p>
          React는 컴포넌트와 훅만 제공합니다. 폴더를 어떻게 나눌지, 로직을 어떻게 재사용할지, 컴포넌트를 쓰는 쪽에 어디까지 맡길지는 정해 주지 않습니다. 그래서 팀마다 비슷한 문제를 겪습니다. 한 컴포넌트의 props가 30개로 늘어나고, 같은 로직이 세 군데에 복사되고, memo를 붙여도 빨라지지 않습니다.
        </p>
        <p>
          패턴을 알면 이런 문제에 이름을 붙이고, 이미 알려진 해법과 그 비용을 비교할 수 있습니다. 다만 패턴은 React가 바뀌면 함께 바뀝니다. Hooks(2019)가 나오면서 로직 재사용에는 Custom Hooks를 쓰는 것이 기본이 되었고, 서버 컴포넌트와{" "}
          <Term description="빌드 시점에 컴포넌트를 분석해 memo·useMemo·useCallback에 해당하는 메모이제이션을 자동으로 넣어 주는 React 공식 컴파일러.">
            React Compiler
          </Term>
          도 기존 패턴의 쓰임을 계속 바꾸고 있습니다. 그래서 각 글에는 &quot;지금도 쓰는 패턴인가&quot;를 함께 적었습니다.
        </p>
      </Section>

      <Section title="한눈에 보기: 패턴이 해결하는 문제">
        <PatternMap />
      </Section>

      <Section title="핵심 개념: 같은 문제를 푸는 네 가지 방법">
        <p>
          로직 재사용은 여러 패턴이 겹치는 영역입니다. 아래 네 패턴은 모두 &quot;상태가 있는 로직을 여러 컴포넌트가 쓰게 하기&quot;를 풉니다. 지금의 기본은 Custom Hooks이고, 나머지는 훅으로 풀리지 않을 때 씁니다.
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
          컴포넌트 API 패턴(Compound, Slot, Prop Getters)은 &quot;사용하는 쪽에 제어권을 얼마나 넘길까&quot;라는 질문에 각각 다르게 답합니다. Radix UI 같은 헤드리스 라이브러리는 Compound와 Slot(asChild)을 씁니다. Downshift 같은 헤드리스 훅은 Prop Getters를 씁니다.
        </p>
      </Section>

      <Section title="주의할 점">
        <Callout title="패턴은 목표가 아니다">
          작은 컴포넌트에 Container/Presentational, FSD 레이어, Compound API를 모두 적용하면 파일과 중간 계층만 늘어납니다. 각 글의 &quot;성과&quot;는 문제가 실제로 있을 때 얻는 이득입니다. 문제가 생기기 전에는 가장 단순한 형태로 둡니다.
        </Callout>
        <Callout title="성과 수치의 성격">
          렌더 횟수, 리마운트 횟수, DOM 노드 수는 프로덕션 빌드에서 Playwright로 측정했습니다. 폴더 수, props 수, 규칙 위반 수는 예제 코드에서 직접 센 값입니다. 실제 프로젝트에서는 규모에 따라 수치가 다릅니다.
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
