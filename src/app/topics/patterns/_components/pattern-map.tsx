import Link from "next/link";

// 12개 패턴을 "무엇을 나누는가"로 묶은 지도 (정적 도식)

type Status = "current" | "changed" | "legacy";

interface PatternItem {
  slug: string;
  no: string;
  name: string;
  status: Status;
}

const GROUPS: { title: string; question: string; items: PatternItem[] }[] = [
  {
    title: "코드 구조",
    question: "파일과 폴더를 어떤 기준으로 나눌까",
    items: [
      { slug: "atomic-design", no: "08.1", name: "아토믹 디자인", status: "changed" },
      { slug: "fsd", no: "08.3", name: "Feature-Sliced Design", status: "current" },
    ],
  },
  {
    title: "로직 재사용",
    question: "상태가 있는 로직을 여러 컴포넌트가 어떻게 함께 쓸까",
    items: [
      { slug: "presentational-container", no: "08.2", name: "Presentational & Container", status: "changed" },
      { slug: "custom-hooks", no: "08.4", name: "Custom Hooks", status: "current" },
      { slug: "render-props", no: "08.6", name: "Render Props", status: "legacy" },
      { slug: "hoc", no: "08.7", name: "고차 컴포넌트(HOC)", status: "legacy" },
    ],
  },
  {
    title: "컴포넌트 API",
    question: "사용하는 쪽에 제어권을 얼마나 넘길까",
    items: [
      { slug: "compound-components", no: "08.5", name: "Compound Components", status: "current" },
      { slug: "slot", no: "08.11", name: "Slot", status: "current" },
      { slug: "prop-getters", no: "08.10", name: "Props Collections & Getters", status: "current" },
    ],
  },
  {
    title: "상태 설계",
    question: "상태를 어디에 두고 어떻게 바꿀까",
    items: [{ slug: "reducer-lifted-state", no: "08.12", name: "Reducer & Lifted State", status: "current" }],
  },
  {
    title: "성능",
    question: "같은 화면을 더 적게 렌더하려면 어떻게 할까",
    items: [
      { slug: "memoization", no: "08.8", name: "메모이제이션", status: "changed" },
      { slug: "virtualization", no: "08.9", name: "가상화", status: "current" },
    ],
  },
];

const STATUS: Record<Status, { label: string; className: string }> = {
  current: {
    label: "계속 사용",
    className: "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300",
  },
  changed: {
    label: "형태 변화",
    className: "bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300",
  },
  legacy: {
    label: "용도 축소",
    className: "bg-neutral-100 text-neutral-600 dark:bg-neutral-900 dark:text-neutral-400",
  },
};

export function PatternMap() {
  return (
    <figure className="space-y-4 rounded-lg border border-neutral-200 p-5 dark:border-neutral-800">
      <div className="grid gap-4 sm:grid-cols-2">
        {GROUPS.map((group) => (
          <section key={group.title} className="space-y-2">
            <div>
              <p className="text-sm font-semibold">{group.title}</p>
              <p className="text-xs text-neutral-500">{group.question}</p>
            </div>
            <ul className="space-y-1">
              {group.items.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/topics/patterns/${item.slug}`}
                    className="flex items-center justify-between gap-2 rounded border border-neutral-200 px-2.5 py-1.5 text-sm hover:border-neutral-400 dark:border-neutral-800 dark:hover:border-neutral-600"
                  >
                    <span>
                      <span className="mr-2 font-mono text-xs text-neutral-400">{item.no}</span>
                      {item.name}
                    </span>
                    <span className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] ${STATUS[item.status].className}`}>
                      {STATUS[item.status].label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <figcaption className="space-y-1 border-t border-neutral-200 pt-3 text-xs text-neutral-500 dark:border-neutral-800">
        <p>
          <strong>계속 사용</strong>: 지금도 같은 형태로 널리 씁니다. <strong>형태 변화</strong>: 아이디어는 그대로지만 훅, 서버
          컴포넌트, 디자인 시스템 라이브러리, React Compiler가 구현 방식을 바꿨습니다. <strong>용도 축소</strong>: 로직
          재사용은 훅이 대신하게 되었고, 그리는 위치를 제어하거나 컴포넌트를 통째로 감싸야 하는 경우(횡단 관심사)에만 씁니다.
        </p>
      </figcaption>
    </figure>
  );
}
