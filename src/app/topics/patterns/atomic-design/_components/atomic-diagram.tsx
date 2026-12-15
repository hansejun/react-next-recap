// 아토믹 디자인의 5단계와 의존 방향을 보여 주는 정적 도식

const PURE =
  "border-sky-400 bg-sky-50 text-sky-900 dark:border-sky-700 dark:bg-sky-950/50 dark:text-sky-200";
const DOMAIN =
  "border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200";

const LAYERS = [
  { name: "atoms", example: "Button · Input · Label", role: "더 쪼갤 수 없는 UI 조각", domain: false },
  { name: "molecules", example: "SearchField (Input + Button)", role: "atoms 몇 개를 묶은 작은 단위", domain: false },
  { name: "organisms", example: "ProductCard · Header", role: "독립된 화면 영역. 도메인 데이터를 다룬다", domain: true },
  { name: "templates", example: "상품 목록 레이아웃", role: "영역의 배치만 정한다. 실제 데이터는 없다", domain: true },
  { name: "pages", example: "실제 상품이 들어간 ProductsPage", role: "template에 진짜 데이터를 채운 결과", domain: true },
];

export function AtomicDiagram() {
  return (
    <figure className="space-y-4">
      <div className="flex gap-3">
        <div className="flex-1 space-y-1">
          {LAYERS.map((layer, index) => (
            <div key={layer.name}>
              <div className={`rounded-md border px-3 py-2 ${layer.domain ? DOMAIN : PURE}`}>
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <span className="font-mono text-sm font-semibold">
                    {index + 1}. {layer.name}
                  </span>
                  <span className="text-xs">{layer.example}</span>
                </div>
                <p className="mt-0.5 text-xs opacity-80">{layer.role}</p>
              </div>
              {index < LAYERS.length - 1 && (
                <p className="py-0.5 pl-4 text-xs text-neutral-400">▼ 조합한다</p>
              )}
            </div>
          ))}
        </div>

        <div className="flex w-24 shrink-0 flex-col items-center justify-between rounded-md border border-dashed border-neutral-300 px-2 py-2 text-center text-xs text-neutral-500 dark:border-neutral-700">
          <span>▲</span>
          <span>
            위 단계가 아래 단계를 import한다
            <br />
            <br />
            아래 단계는 위 단계를 모른다
          </span>
          <span>▲</span>
        </div>
      </div>

      <figcaption className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-neutral-500">
        <span className="flex items-center gap-1.5">
          <span className={`inline-block h-3 w-3 rounded-sm border ${PURE}`} />
          도메인을 몰라야 하는 단계 (props만 받는 순수 UI)
        </span>
        <span className="flex items-center gap-1.5">
          <span className={`inline-block h-3 w-3 rounded-sm border ${DOMAIN}`} />
          도메인 지식이 들어가도 되는 단계 (organisms 이상)
        </span>
      </figcaption>
    </figure>
  );
}
