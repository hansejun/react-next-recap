// 아토믹 디자인 글에서 사용하는 지표 정의 (트리 뷰어의 용어 설명)

export const METRIC = {
  followedDeps: {
    name: "재사용 시 따라오는 불필요한 의존",
    description:
      "SearchField를 관리자 페이지로 가져갔을 때 함께 딸려 오는 도메인 의존(API·store·정책)의 종류 수. 관리자 페이지가 원한 적 없는 것들이다.",
  },
} as const;
