import type { ReactNode } from "react";
import { LongList } from "./long-list";
import { SearchInput } from "./search-input";
import { TypingScript } from "./typing-script";
import { TypingStats } from "./typing-stats";

// 네 variant가 공유하는 페이지. 헤더 구석의 badge만 variant마다 다르다.
export function BlastPage({ badge }: { badge: ReactNode }) {
  return (
    <div className="space-y-3">
      <TypingScript />
      <header className="flex items-center justify-between">
        <h1 className="font-semibold">상품 검색</h1>
        {badge}
      </header>
      <SearchInput />
      <LongList />
      <TypingStats />
    </div>
  );
}
