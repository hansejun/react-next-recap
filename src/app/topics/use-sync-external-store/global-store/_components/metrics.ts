// 전역 스토어 글에서 사용하는 지표 정의 (성과 표가 사용)

export type Variant = "context" | "store";

export const METRIC = {
  widgetsPerChange: {
    name: "변경 하나에 다시 렌더된 위젯 수",
    description:
      "상태의 필드 하나가 바뀌었을 때 실제로 다시 렌더된 위젯의 수(위젯 4개 중). 그 필드를 쓰는 위젯만 렌더됐다면 1이다.",
  },
} as const;

/**
 * 측정 시나리오 (프로덕션 빌드, Playwright, 새 context 5회 반복 후 중앙값):
 * 1. /topics/use-sync-external-store/global-store 를 열고, 변형마다 "횟수 초기화"를 누른다.
 * 2. 카운터 +1(data-action="inc-<variant>")을 한 번 누른 뒤 data-stat="lastWidgets-<variant>" 값을 읽는다.
 * 3. 5회의 중앙값을 쓴다.
 */
export const MEASURED: Record<Variant, { widgetsPerChange: string }> = {
  context: { widgetsPerChange: "4개" },
  store: { widgetsPerChange: "1개" },
};

export const CHANGE: { widgetsPerChange: string } = {
  widgetsPerChange: "-75%",
};
