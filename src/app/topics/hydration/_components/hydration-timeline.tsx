// 첫 문서 로드에서 하이드레이션이 일어나는 순서와, 불일치가 났을 때 React가 하는 일을 보여 주는 정적 도식

const STEPS: { title: string; detail: string; tone: "neutral" | "amber" | "emerald" }[] = [
  { title: "1. HTML 도착", detail: "서버가 렌더한 HTML을 파싱해 바로 그린다", tone: "neutral" },
  { title: "2. 보이지만 반응 없음", detail: "버튼은 보이지만 이벤트 핸들러가 없다", tone: "amber" },
  { title: "3. JS 다운로드·실행", detail: "컴포넌트 코드와 RSC 페이로드를 받는다", tone: "neutral" },
  { title: "4. 하이드레이션", detail: "컴포넌트를 다시 렌더해 기존 DOM과 짝짓고 핸들러를 붙인다", tone: "neutral" },
  { title: "5. 상호작용 가능", detail: "이제부터는 일반 클라이언트 렌더", tone: "emerald" },
];

const toneClass = {
  neutral: "border-neutral-300 bg-white dark:border-neutral-700 dark:bg-neutral-900",
  amber: "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40",
  emerald: "border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40",
};

export function HydrationTimeline() {
  return (
    <figure className="space-y-3 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      <ol className="grid gap-2 sm:grid-cols-5">
        {STEPS.map((step) => (
          <li key={step.title} className={`rounded border p-2 ${toneClass[step.tone]}`}>
            <p className="text-xs font-semibold">{step.title}</p>
            <p className="mt-1 text-[11px] leading-4 text-neutral-600 dark:text-neutral-400">{step.detail}</p>
          </li>
        ))}
      </ol>
      <figcaption className="text-xs text-neutral-500">
        2번 구간이 길수록 &quot;보이는데 눌리지 않는&quot; 시간이 길다. 4번에서 React는 DOM을 새로 만들지 않고, 이미 있는
        노드를 자기 트리의 노드와 하나씩 짝짓는다.
      </figcaption>
    </figure>
  );
}

/** 하이드레이션 중 한 노드를 비교할 때의 두 갈래 */
export function MismatchFlow() {
  return (
    <figure className="space-y-3 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      <div className="rounded border border-neutral-300 bg-white p-2 text-center text-xs dark:border-neutral-700 dark:bg-neutral-900">
        브라우저 첫 렌더 결과 ↔ 서버가 보낸 DOM 비교
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1 rounded border border-emerald-300 bg-emerald-50 p-3 dark:border-emerald-800 dark:bg-emerald-950/40">
          <p className="text-xs font-semibold">같다</p>
          <p className="text-[11px] leading-4 text-neutral-600 dark:text-neutral-400">
            기존 DOM 노드를 그대로 쓰고 이벤트 핸들러만 연결한다. 화면은 바뀌지 않는다.
          </p>
        </div>
        <div className="space-y-1 rounded border border-rose-300 bg-rose-50 p-3 dark:border-rose-800 dark:bg-rose-950/40">
          <p className="text-xs font-semibold">다르다 (텍스트·요소 구조)</p>
          <p className="text-[11px] leading-4 text-neutral-600 dark:text-neutral-400">
            하이드레이션을 포기한다. 가장 가까운 Suspense 경계의 서버 HTML을 버리고 클라이언트에서 다시 그린다. 경계가
            없으면 루트 전체. 오류는 복구 가능한 오류로 보고된다(#418).
          </p>
        </div>
      </div>
      <figcaption className="text-xs text-neutral-500">
        속성(id, className 등)만 다른 경우는 프로덕션에서 오류도 복구도 없이 서버 값이 그대로 남는다(09.5에서 측정). 조용히
        남기 때문에 더 늦게 발견된다. 어느 쪽이든 서버와 브라우저의 첫 렌더를 같게 만드는 것이 해결이다.
      </figcaption>
    </figure>
  );
}
