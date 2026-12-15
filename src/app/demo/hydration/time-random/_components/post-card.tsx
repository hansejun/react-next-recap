import type { ReactNode } from "react";
import { WRONG_TIME_SCRIPT, WrongTimeStat } from "./wrong-time";

/** 모든 시간 데모가 공유하는 게시글 카드. 불일치와 상관없는 본문(article)과 작성 시각(date)을 따로 측정한다. */
export function PostCard({ children }: { children: ReactNode }) {
  return (
    <div className="space-y-3">
      <div data-probe="article" className="space-y-1">
        <h3 className="font-semibold">Next.js 캐시 정리</h3>
        <p className="text-neutral-600">서버와 브라우저가 같은 결과를 내는지 확인하는 글입니다.</p>
      </div>
      <div data-probe="date">
        <p>작성 시각: {children}</p>
      </div>
      <script dangerouslySetInnerHTML={{ __html: WRONG_TIME_SCRIPT }} />
      <p className="text-xs text-neutral-500">
        내 시간대가 아닌 시각이 보인 시간: <WrongTimeStat />
      </p>
    </div>
  );
}
