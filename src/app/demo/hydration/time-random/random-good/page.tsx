import { Suspense } from "react";
import { connection } from "next/server";
import { BannerStat } from "../_components/banner-stat";

const TIPS = ["use cache로 캐시하기", "Suspense로 스트리밍하기", "Server Action으로 폼 처리하기"];

// 서버가 요청마다 한 번 고른 값이 HTML이 되고, 브라우저는 그 HTML을 그대로 쓴다
async function RandomBanner() {
  await connection();
  // eslint-disable-next-line react-hooks/purity -- 서버 컴포넌트에서 요청마다 한 번만 실행된다
  const tip = TIPS[Math.floor(Math.random() * TIPS.length)];

  return (
    <div data-banner data-probe="banner" className="rounded border border-neutral-300 p-2">
      추천 글: {tip}
    </div>
  );
}

export default function Page() {
  return (
    <div className="space-y-3">
      <div data-probe="article" className="space-y-1">
        <h3 className="font-semibold">Next.js 캐시 정리</h3>
        <p className="text-neutral-600">서버와 브라우저가 같은 결과를 내는지 확인하는 글입니다.</p>
      </div>
      <Suspense fallback={<div className="rounded border border-neutral-300 p-2">추천 글 불러오는 중</div>}>
        <RandomBanner />
      </Suspense>
      <p className="text-xs text-neutral-500">
        서버 HTML에 배너: <BannerStat />
      </p>
    </div>
  );
}
