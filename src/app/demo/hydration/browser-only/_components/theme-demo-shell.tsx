import type { ReactNode } from "react";
import { FlashProbe } from "./flash-probe";
import { FlashStat } from "./flash-stat";
import { SavePanel } from "./save-panel";

/**
 * 테마 데모 공통 틀. 카드만 variant마다 다르다.
 * data-probe="article"은 테마와 무관한 정적 영역이다.
 */
export function ThemeDemoShell({ card, after }: { card: ReactNode; after?: ReactNode }) {
  return (
    <div className="space-y-3">
      <FlashProbe />
      <div data-probe="article">
        <h1 className="font-semibold">상품 상세</h1>
        <p className="text-xs text-neutral-500">테마와 상관없는 정적 영역입니다.</p>
      </div>
      <div data-probe="theme">{card}</div>
      {/* 인라인 스크립트는 카드 요소가 파싱된 뒤에 있어야 한다 */}
      {after}
      <SavePanel />
      <FlashStat />
    </div>
  );
}
