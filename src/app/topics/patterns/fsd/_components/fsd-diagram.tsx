// FSD의 레이어 · 슬라이스 · 세그먼트와 공개 API 규칙을 보여 주는 정적 도식

const LAYERS = [
  { name: "app", role: "앱 초기화, 프로바이더, 전역 스타일", slices: "-" },
  { name: "pages", role: "라우트 단위 화면 조립", slices: "products, cart" },
  { name: "widgets", role: "독립된 큰 UI 블록", slices: "product-card, header" },
  { name: "features", role: "사용자 행동 하나", slices: "add-to-cart, search-products" },
  { name: "entities", role: "비즈니스 대상", slices: "product, cart" },
  { name: "shared", role: "도메인을 모르는 공용 코드", slices: "ui, lib, api" },
];

const SEGMENTS = ["ui", "model", "api", "lib"];

export function FsdDiagram() {
  return (
    <figure className="space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <p className="text-xs font-medium text-neutral-500">레이어 (위에서 아래로만 import)</p>
          <div className="flex gap-2">
            <div className="min-w-0 flex-1 space-y-1">
              {LAYERS.map((layer) => (
                <div key={layer.name} className="rounded-md border border-neutral-300 px-3 py-1.5 dark:border-neutral-700">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono text-sm font-semibold">{layer.name}</span>
                    <span className="truncate text-[11px] text-neutral-400">슬라이스: {layer.slices}</span>
                  </div>
                  <p className="text-xs text-neutral-500">{layer.role}</p>
                </div>
              ))}
            </div>
            <div className="flex w-20 shrink-0 flex-col justify-between gap-2 text-center text-[11px]">
              <div className="flex flex-1 flex-col items-center justify-center rounded-md border border-emerald-400 bg-emerald-50 px-1 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200">
                <span>▼</span>
                <span>허용</span>
                <span>위 → 아래</span>
              </div>
              <div className="flex flex-1 flex-col items-center justify-center rounded-md border border-rose-400 bg-rose-50 px-1 text-rose-900 dark:border-rose-700 dark:bg-rose-950/50 dark:text-rose-200">
                <span>▲</span>
                <span>금지</span>
                <span>아래 → 위</span>
              </div>
            </div>
          </div>
          <p className="text-[11px] text-neutral-400">
            같은 레이어의 다른 슬라이스끼리도 서로 import하지 않습니다.
          </p>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-medium text-neutral-500">슬라이스 안: 세그먼트와 공개 API</p>
          <div className="rounded-md border border-neutral-300 p-3 dark:border-neutral-700">
            <p className="font-mono text-sm font-semibold">features/add-to-cart</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {SEGMENTS.map((segment) => (
                <span
                  key={segment}
                  className="rounded border border-neutral-300 px-2 py-0.5 font-mono text-xs text-neutral-600 dark:border-neutral-700 dark:text-neutral-400"
                >
                  {segment}/
                </span>
              ))}
            </div>
            <p className="mt-2 inline-block rounded border border-emerald-400 bg-emerald-50 px-2 py-0.5 font-mono text-xs font-medium text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200">
              index.ts (공개 API)
            </p>
          </div>
          <ul className="space-y-1.5 text-xs">
            <li className="rounded border border-emerald-400 bg-emerald-50 px-2 py-1 font-mono text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200">
              widgets/product-card → features/add-to-cart/index.ts ✓
            </li>
            <li className="rounded border border-rose-400 bg-rose-50 px-2 py-1 font-mono text-rose-900 dark:border-rose-700 dark:bg-rose-950/50 dark:text-rose-200">
              widgets/product-card → features/add-to-cart/model/use-add-to-cart.ts ✕ (deep import)
            </li>
            <li className="rounded border border-rose-400 bg-rose-50 px-2 py-1 font-mono text-rose-900 dark:border-rose-700 dark:bg-rose-950/50 dark:text-rose-200">
              entities/cart → features/add-to-cart ✕ (역방향)
            </li>
          </ul>
        </div>
      </div>
      <figcaption className="text-xs text-neutral-500">
        레이어는 책임의 수준, 슬라이스는 그 레이어 안의 업무 영역, 세그먼트는 슬라이스 안의 코드 종류입니다. 슬라이스는
        index.ts로만 바깥에 공개됩니다.
      </figcaption>
    </figure>
  );
}
