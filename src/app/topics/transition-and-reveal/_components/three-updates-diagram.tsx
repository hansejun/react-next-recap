// 사용자를 하늘에서 도윤으로 바꾼 직후, 데이터를 기다리는 동안의 화면을 세 방식으로 비교한 정적 도식

const WAYS = [
  { title: "일반 업데이트", code: "setUser(next)", list: "도윤", detail: "로딩 화면", tone: "border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40", note: "보던 정보가 사라집니다" },
  { title: "useTransition", code: "startTransition(…)", list: "하늘", detail: "하늘의 정보", tone: "border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40", note: "목록과 상세가 함께 이전 상태로 남습니다" },
  { title: "useDeferredValue", code: "useDeferredValue(user)", list: "도윤", detail: "하늘의 정보", tone: "border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40", note: "목록은 바로 바뀌고 상세만 남습니다" },
];
const USERS = ["하늘", "도윤"];

export function ThreeUpdatesDiagram() {
  return (
    <figure className="space-y-3 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      <div className="grid gap-4 lg:grid-cols-3">
        {WAYS.map((way) => (
          <div key={way.title} className="space-y-2 text-xs leading-5">
            <p className="text-sm font-semibold">{way.title}</p>
            <p className="font-mono text-[11px] text-neutral-600 dark:text-neutral-400">{way.code}</p>
            <div className="grid grid-cols-[4.5rem_1fr] gap-2">
              <ul className="space-y-1">
                {USERS.map((user) => (
                  <li
                    key={user}
                    className={`rounded border px-2 py-1 ${
                      user === way.list
                        ? "border-foreground font-semibold"
                        : "border-neutral-200 text-neutral-500 dark:border-neutral-800"
                    }`}
                  >
                    {user}
                  </li>
                ))}
              </ul>
              <p className={`flex items-center justify-center rounded border ${way.tone}`}>{way.detail}</p>
            </div>
            <p>{way.note}</p>
          </div>
        ))}
      </div>
      <figcaption className="text-xs leading-5 text-neutral-500">
        하늘의 정보를 보다가 도윤을 누른 직후의 화면입니다. 왼쪽이 사용자 목록, 오른쪽이 상세 정보입니다. 데이터가 도착하면 세 방식
        모두 도윤의 정보로 바뀝니다.
      </figcaption>
    </figure>
  );
}
