import { LikeButton } from "./like-button";

// 하이드레이션 데모의 글 머리. 좋아요 버튼만 상호작용이 있다.
export function PostHeader() {
  return (
    <header data-mark="header" className="flex items-start justify-between gap-3">
      <div className="space-y-1">
        <h1 className="text-lg font-bold">예가체프 원두 후기 모음</h1>
        <p className="text-sm text-neutral-500">구매자 200명이 남긴 후기</p>
      </div>
      <LikeButton />
    </header>
  );
}
