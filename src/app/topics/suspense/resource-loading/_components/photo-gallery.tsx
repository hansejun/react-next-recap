"use client";

import { Suspense, use, useEffect, useLayoutEffect, useRef, useState, useTransition } from "react";
import { browser } from "react-dom";
import { Term } from "@/components/term";
import { METRIC } from "../../_components/metric-definitions";
import { loadImage } from "./image-resource";

export type GalleryVariant = "plain" | "suspense" | "preload";

const PHOTOS = [
  { id: 1, title: "원두 선별", text: "결점두를 손으로 골라낸다." },
  { id: 2, title: "로스팅", text: "약배전으로 산미를 살린다." },
  { id: 3, title: "분쇄", text: "추출 직전에 중간 굵기로 간다." },
  { id: 4, title: "추출", text: "92도 물로 3분 동안 내린다." },
];

const VARIANT_LABEL: Record<GalleryVariant, string> = {
  plain: "<img>만 사용",
  suspense: "Suspense + 트랜지션",
  preload: "Suspense + 트랜지션 + 다음 사진 선캐싱",
};

// 데모마다, 다시 할 때마다 다른 주소를 써서 다른 데모가 받아 둔 캐시의 영향을 받지 않게 한다
const photoUrl = (id: number, version: string) => `/topics/suspense/api/photo?id=${id}&v=${version}`;

interface SwitchMetrics {
  /** 캡션은 바뀌었는데 사진은 아직 그려지지 않은 시간 */
  mismatch: number;
  /** 버튼을 누른 순간부터 새 사진이 보이기까지 */
  show: number;
}

/** 이미지가 디코드될 때까지 렌더를 멈추는 img */
function SuspenseImage({ src, alt, imgRef }: { src: string; alt: string; imgRef: React.Ref<HTMLImageElement> }) {
  // 서버에는 이미지를 불러올 수단이 없으므로 이 컴포넌트는 브라우저에서만 그린다 (서버 HTML에는 fallback이 들어간다)
  use(browser("이미지는 브라우저에서 불러온다"));
  // 이미지가 준비될 때까지 가장 가까운 Suspense에 기다림을 맡긴다
  use(loadImage(src));
  // eslint-disable-next-line @next/next/no-img-element -- 학습용: 이미지 로딩 시점을 직접 다룬다
  return <img ref={imgRef} src={src} alt={alt} className="h-full w-full object-cover" />;
}

function PhotoFrame() {
  return <div className="h-full w-full animate-pulse bg-neutral-100" />;
}

export function PhotoGallery({ variant }: { variant: GalleryVariant }) {
  const [index, setIndex] = useState(0);
  const [version, setVersion] = useState(1);
  const [isPending, startTransition] = useTransition();
  const [metrics, setMetrics] = useState<SwitchMetrics | null>(null);
  const clickedAt = useRef<number | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const photo = PHOTOS[index];
  const src = photoUrl(photo.id, `${variant}-${version}`);
  const usesSuspense = variant !== "plain";

  const next = () => {
    clickedAt.current = performance.now();
    const nextIndex = (index + 1) % PHOTOS.length;
    if (usesSuspense) {
      // 트랜지션: 새 사진이 준비될 때까지 지금 사진과 캡션을 그대로 둔다
      startTransition(() => setIndex(nextIndex));
    } else {
      setIndex(nextIndex);
    }
  };

  const reset = () => {
    clickedAt.current = null;
    setMetrics(null);
    setIndex(0);
    // 주소를 바꿔 브라우저 캐시를 비운 것과 같은 상태로 만든다
    setVersion((v) => v + 1);
  };

  // 선캐싱: 지금 사진이 보이면 다음 사진을 미리 받아 둔다
  useEffect(() => {
    if (variant !== "preload") return;
    const nextPhoto = PHOTOS[(index + 1) % PHOTOS.length];
    loadImage(photoUrl(nextPhoto.id, `${variant}-${version}`));
  }, [variant, index, version]);

  // 캡션이 화면에 반영된 순간, 사진도 이미 그려져 있는지 확인한다
  useLayoutEffect(() => {
    const startedAt = clickedAt.current;
    if (startedAt === null) return;
    const captionAt = performance.now();
    const done = () => {
      const imageAt = performance.now();
      setMetrics({ mismatch: Math.round(imageAt - captionAt), show: Math.round(imageAt - startedAt) });
    };
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      done();
      return;
    }
    img?.addEventListener("load", done, { once: true });
    return () => img?.removeEventListener("load", done);
  }, [index]);

  return (
    <div className="space-y-3 rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
      <p className="font-mono text-xs text-neutral-500">{VARIANT_LABEL[variant]}</p>
      <div
        className={`relative aspect-video overflow-hidden rounded bg-neutral-100 transition-opacity dark:bg-neutral-900 ${
          isPending ? "opacity-60" : ""
        }`}
      >
        {usesSuspense ? (
          <Suspense fallback={<PhotoFrame />}>
            <SuspenseImage key={src} src={src} alt={photo.title} imgRef={imgRef} />
          </Suspense>
        ) : (
          // 사진마다 새 img를 만든다 (key). 내려받는 동안 이 자리는 비어 있다.
          // eslint-disable-next-line @next/next/no-img-element -- 학습용: 이미지 로딩 시점을 직접 다룬다
          <img key={src} ref={imgRef} src={src} alt={photo.title} className="h-full w-full object-cover" />
        )}
      </div>
      <div data-caption={variant}>
        <p className="text-sm font-semibold">
          {photo.id}. {photo.title}
        </p>
        <p className="text-xs text-neutral-500">{photo.text}</p>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          data-action={`next-${variant}`}
          onClick={next}
          className="rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
        >
          다음 사진 →
        </button>
        <button type="button" onClick={reset} className="text-xs text-neutral-500 underline underline-offset-2">
          처음부터
        </button>
        {isPending && <span className="text-xs text-neutral-500">다음 사진 받는 중...</span>}
      </div>
      <dl className="grid grid-cols-2 gap-2 border-t border-neutral-200 pt-2 dark:border-neutral-800">
        <div>
          <dt className="text-xs text-neutral-500">
            <Term description={METRIC.mismatch.description}>{METRIC.mismatch.name}</Term>
          </dt>
          <dd data-mismatch={variant} className="font-mono tabular-nums">
            {metrics ? `${metrics.mismatch}ms` : "-"}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-neutral-500">
            <Term description={METRIC.photoShow.description}>{METRIC.photoShow.name}</Term>
          </dt>
          <dd data-show={variant} className="font-mono tabular-nums">
            {metrics ? `${metrics.show}ms` : "-"}
          </dd>
        </div>
      </dl>
    </div>
  );
}
