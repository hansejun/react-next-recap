// 09.2 브라우저에만 있는 값: 글 전용 지표 정의. 데모 안에 보이는 값의 설명에 쓴다.

export const METRIC = {
  flash: {
    name: "테마 깜빡임 시간",
    description:
      "첫 페인트 이후에도 저장된 테마와 다른 화면(기본 테마, 또는 대체 화면)이 보인 시간. 첫 페인트(first-contentful-paint) 시각부터 카드의 data-theme이 저장된 값과 같아진 시각까지를 잽니다. 0ms면 처음 보이는 화면부터 맞았다는 뜻입니다.",
  },
  commits: {
    name: "카드 커밋 수",
    description:
      "테마 카드 컴포넌트가 화면에 반영(커밋)된 횟수. 하이드레이션 한 번 뒤에 상태 갱신이나 복구 렌더가 붙으면 늘어납니다.",
  },
} as const;
