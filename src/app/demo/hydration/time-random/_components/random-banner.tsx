"use client";

const TIPS = ["use cache로 캐시하기", "Suspense로 스트리밍하기", "Server Action으로 폼 처리하기"];

// 렌더 중에 난수를 뽑는다. 서버와 브라우저가 각자 다른 값을 뽑는다
export function RandomBanner() {
  // eslint-disable-next-line react-hooks/purity -- 의도적인 bad case: 렌더 중 Math.random()
  const tip = TIPS[Math.floor(Math.random() * TIPS.length)];

  return (
    <div data-banner data-probe="banner" className="rounded border border-neutral-300 p-2">
      추천 글: {tip}
    </div>
  );
}
