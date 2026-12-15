import { Suspense } from "react";
import { BannerStat } from "../_components/banner-stat";
import { RandomBanner } from "../_components/random-banner";

// Math.random()을 쓰는 클라이언트 컴포넌트는 Suspense 안에 있어야 빌드된다. Next는 이 경계를 프리렌더하지 않고 fallback만 서버 HTML에 담는다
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
