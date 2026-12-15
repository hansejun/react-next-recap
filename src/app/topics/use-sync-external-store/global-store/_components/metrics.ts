// 전역 스토어 글에서 사용하는 지표 정의 (실시간 패널과 성과 표가 함께 사용)

export type Variant = "context" | "store";

export const METRIC = {
  widgetsPerChange: {
    name: "변경당 다시 렌더된 위젯 수",
    description:
      "상태의 필드 하나가 바뀌었을 때 실제로 다시 렌더된 위젯의 수(위젯 4개 중). 그 필드를 쓰는 위젯만 렌더됐다면 1이다.",
  },
  totalRenders: {
    name: "총 위젯 렌더 횟수",
    description:
      "정해진 13번의 조작(카운터 +1 10번, 이름 변경 1번, 테마 전환 1번, 외부 메시지 수신 1번) 동안 4개 위젯이 화면에 반영된 렌더의 합계.",
  },
  externalSetup: {
    name: "React 밖 갱신을 위한 연결 코드",
    description:
      "웹소켓 핸들러 같은 React 밖 코드에서 상태를 바꾸기 위해, 상태 저장소 정의 외에 따로 필요한 코드의 줄 수. 예제 코드에서 직접 센 값이다.",
  },
} as const;

/**
 * 측정 시나리오 (프로덕션 빌드, Playwright, 새 context 5회 반복 후 중앙값):
 * 1. /topics/use-sync-external-store/global-store 를 열고, 변형마다 "횟수 초기화"를 누른다.
 * 2. 카운터 +1(data-action="inc-<variant>")을 10번, 이름 변경("rename-<variant>")·테마 전환("theme-<variant>")·
 *    외부 메시지 1건("push-<variant>")을 각 1번 누른다. 조작마다 350ms 기다린다(총 13번).
 * 3. 조작이 끝난 뒤 data-stat="total-<variant>"를 읽는다. 변경당 위젯 수는 카운터 +1 한 번을 누른 뒤
 *    data-stat="lastWidgets-<variant>" 값을 읽는다.
 * 4. 5회의 중앙값을 쓴다. externalSetup은 예제 코드에서 센 값이다.
 */
export const MEASURED: Record<Variant, { widgetsPerChange: string; totalRenders: string; externalSetup: string }> = {
  context: { widgetsPerChange: "4개", totalRenders: "52회", externalSetup: "8줄" },
  store: { widgetsPerChange: "1개", totalRenders: "13회", externalSetup: "0줄" },
};

export const CHANGE: { widgetsPerChange: string; totalRenders: string; externalSetup: string } = {
  widgetsPerChange: "-75%",
  totalRenders: "-75%",
  externalSetup: "-8줄",
};
