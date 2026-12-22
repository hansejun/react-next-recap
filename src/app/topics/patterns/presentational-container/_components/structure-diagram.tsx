// Container / Presentational의 구조와 현대적 변형 두 가지 (정적 도식)

function Box({ title, items, tone }: { title: string; items: string[]; tone: "amber" | "sky" | "neutral" }) {
  const style = {
    amber: "border-amber-400 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/50",
    sky: "border-sky-400 bg-sky-50 dark:border-sky-700 dark:bg-sky-950/50",
    neutral: "border-neutral-300 dark:border-neutral-700",
  }[tone];
  return (
    <div className={`flex-1 rounded-md border p-3 ${style}`}>
      <p className="font-mono text-sm font-semibold">{title}</p>
      <ul className="mt-1 space-y-0.5 text-xs text-neutral-600 dark:text-neutral-400">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

function Arrow({ down, up }: { down: string; up: string }) {
  return (
    <div className="flex shrink-0 flex-row items-center justify-center gap-2 text-center text-[11px] sm:w-32 sm:flex-col sm:gap-1">
      <p className="font-mono text-neutral-600 dark:text-neutral-400">{down} →</p>
      <p className="font-mono text-neutral-600 dark:text-neutral-400">← {up}</p>
    </div>
  );
}

function Row({ title, note, left, right, down, up }: {
  title: string;
  note: string;
  left: { title: string; items: string[] };
  right: { title: string; items: string[] };
  down: string;
  up: string;
}) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold">{title}</p>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
        <Box {...left} tone="amber" />
        <Arrow down={down} up={up} />
        <Box {...right} tone="sky" />
      </div>
      <p className="text-xs text-neutral-500">{note}</p>
    </div>
  );
}

export function StructureDiagram() {
  return (
    <figure className="space-y-6 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      <Row
        title="기본: Container → Presentational"
        note="Container는 데이터와 로직을 다루고 화면을 그리지 않습니다. Presentational은 화면만 그리고 데이터가 어디서 오는지 모릅니다."
        left={{ title: "Container", items: ["데이터 조회", "로딩·에러·필터 state", "이벤트 처리"] }}
        right={{ title: "Presentational", items: ["props만 받아 그림", "자체 데이터 조회 없음"] }}
        down="props (데이터·상태)"
        up="콜백 (onRetry 등)"
      />
      <Row
        title="변형 (a): Custom Hook + 컴포넌트"
        note="Container 컴포넌트 없이 훅이 그 역할을 합니다. 컴포넌트는 훅의 반환값을 props로 넘깁니다."
        left={{ title: "useTeamMembers()", items: ["조회·state·이벤트 로직", "화면을 반환하지 않음"] }}
        right={{ title: "<TeamMemberList />", items: ["status·members로 그림"] }}
        down="반환값 → props"
        up="onRetry·setFilter"
      />
      <Row
        title="변형 (b): 서버 컴포넌트 → 클라이언트 컴포넌트"
        note="서버 컴포넌트가 데이터를 가져와 넘깁니다. 직렬화할 수 있는 props만 경계를 넘고, 서버 코드와 데이터 조회 라이브러리는 번들에 포함되지 않습니다."
        left={{ title: "서버 컴포넌트", items: ["await db / fetch", "브라우저로 가지 않음"] }}
        right={{ title: "클라이언트 컴포넌트", items: ['"use client"', "상호작용·로컬 state"] }}
        down="직렬화 가능한 props"
        up="Server Action 호출"
      />
      <figcaption className="flex flex-wrap gap-4 text-xs text-neutral-500">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-amber-400 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/50" />
          데이터·로직을 다루는 쪽
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-sky-400 bg-sky-50 dark:border-sky-700 dark:bg-sky-950/50" />
          그리는 쪽
        </span>
      </figcaption>
    </figure>
  );
}
