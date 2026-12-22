// FSD 글에서 사용하는 지표 정의 (뷰어의 용어 설명)

export const METRIC = {
  touchedFolders: {
    name: "기능 하나 수정 시 건드리는 폴더 수",
    description:
      "'장바구니 담기'에 수량 상한을 추가할 때 고쳐야 하는 파일이 흩어져 있는 폴더의 수. bad는 최상위 폴더, good는 슬라이스 폴더를 기준으로 셉니다.",
  },
  reverseImports: {
    name: "역방향 import (규칙 위반)",
    description:
      "아래 레이어가 위 레이어를 import하는 수. 예를 들어 entities가 features를 import하면 순환 의존이 생기고, 한 곳의 변경이 어디까지 영향을 주는지 알기 어려워집니다.",
  },
  deepImports: {
    name: "공개 API를 우회한 deep import",
    description:
      "다른 슬라이스의 index.ts(공개 API)를 거치지 않고 내부 파일을 직접 import하는 수. 내부 구조를 바꾸면 그 파일을 import한 코드가 깨집니다.",
  },
  deleteLocations: {
    name: "기능 삭제 시 지울 위치 수",
    description:
      "기능을 없앨 때 손대야 하는 위치의 수. 기능 파일이 있는 폴더에 그 기능을 import하던 바깥 파일을 더한 값입니다.",
  },
} as const;
