import { RAW, VARIANT, type VariantKey } from "./metric-definitions";

// 측정값으로 그린 타임라인: 방식별로 "언제 무엇이 화면에 나타났는지"를 같은 시간축에 놓는다 (정적 도식)

const MAX_MS = 3300;
const TICKS = [0, 500, 1000, 1500, 2000, 2500, 3000];

const MARKERS = [
  { key: "fcp", label: "첫 화면 표시", className: "bg-sky-500" },
  { key: "price", label: "가격 표시", className: "bg-emerald-500" },
  { key: "reviews", label: "콘텐츠 완성", className: "bg-violet-500" },
  { key: "interactive", label: "상호작용 가능", className: "bg-amber-500" },
] as const;

const left = (value: number) => `${(value / MAX_MS) * 100}%`;

function Row({ variant }: { variant: VariantKey }) {
  const data = RAW[variant];
  // 화면에 무언가 보이는 가장 이른 시점
  const firstPaint = data.fcp;
  const complete = Math.max(data.reviews, data.price);

  return (
    <div className="grid grid-cols-[8.5rem_1fr] items-center gap-3">
      <p className="text-xs font-medium">{VARIANT[variant].label}</p>
      <div className="relative h-7 rounded bg-neutral-100 dark:bg-neutral-900">
        {/* 빈 화면 구간 */}
        <div
          className="absolute inset-y-0 left-0 rounded-l bg-neutral-300 dark:bg-neutral-700"
          style={{ width: left(firstPaint) }}
        />
        {/* 스켈레톤 등 일부만 보이는 구간 */}
        {complete > firstPaint && (
          <div
            className="absolute inset-y-0 bg-sky-100 dark:bg-sky-950"
            style={{ left: left(firstPaint), width: left(complete - firstPaint) }}
          />
        )}
        {MARKERS.map((marker) => (
          <span
            key={marker.key}
            title={`${marker.label} ${data[marker.key]}ms`}
            className={`absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white dark:border-neutral-950 ${marker.className}`}
            style={{ left: left(data[marker.key]) }}
          />
        ))}
      </div>
    </div>
  );
}

export function MeasuredTimeline({ variants }: { variants: VariantKey[] }) {
  return (
    <figure className="space-y-3 rounded-lg border border-neutral-200 p-5 dark:border-neutral-800">
      <div className="space-y-2">
        {variants.map((variant) => (
          <Row key={variant} variant={variant} />
        ))}
        <div className="grid grid-cols-[8.5rem_1fr] gap-3">
          <span />
          <div className="relative h-4 text-[10px] text-neutral-400">
            {TICKS.map((tick) => (
              <span key={tick} className="absolute -translate-x-1/2 tabular-nums" style={{ left: left(tick) }}>
                {tick / 1000}s
              </span>
            ))}
          </div>
        </div>
      </div>
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 border-t border-neutral-200 pt-4 text-xs text-neutral-500 dark:border-neutral-800">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-5 rounded-sm bg-neutral-300 dark:bg-neutral-700" />빈 화면
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-5 rounded-sm bg-sky-100 dark:bg-sky-950" />일부만 보임 (스켈레톤)
        </span>
        {MARKERS.map((marker) => (
          <span key={marker.key} className="flex items-center gap-1.5">
            <span className={`inline-block h-3 w-3 rounded-full ${marker.className}`} />
            {marker.label}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
