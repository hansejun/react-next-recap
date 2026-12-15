// FSD 글에서 사용하는 지표 정의 (실시간 패널과 성과 표가 함께 사용)
import { countMetrics } from "./manifest";

export const METRIC = {
  touchedFolders: {
    name: "기능 하나 수정 시 건드리는 폴더 수",
    description:
      "'장바구니 담기'에 수량 상한을 추가할 때 고쳐야 하는 파일이 흩어져 있는 폴더의 수. bad는 최상위 폴더, good는 슬라이스 폴더를 기준으로 센다.",
  },
  reverseImports: {
    name: "역방향 import (규칙 위반)",
    description:
      "아래 레이어가 위 레이어를 import하는 수. 예를 들어 entities가 features를 부르면 순환 의존과 예측하기 어려운 변경 전파가 생긴다.",
  },
  deepImports: {
    name: "공개 API를 우회한 deep import",
    description:
      "다른 슬라이스의 index.ts(공개 API)를 거치지 않고 내부 파일을 직접 import하는 수. 내부 구조를 바꾸면 바깥이 깨진다.",
  },
  deleteLocations: {
    name: "기능 삭제 시 지울 위치 수",
    description:
      "기능을 없앨 때 손대야 하는 위치의 수. 기능 파일이 있는 폴더에 그 기능을 import하던 바깥 파일을 더한 값이다.",
  },
} as const;

// 측정 환경: 브라우저 측정이 아니라 manifest.ts의 파일·import 목록(FILES)에서 직접 센 값이다. (예제 코드에서 센 값)
// 시나리오: 같은 쇼핑몰 앱을 타입 기준 폴더(bad)와 FSD(good)로 나누고, '장바구니 담기'(add-to-cart) 기능에 속한
// 파일의 폴더 수, 레이어 규칙 위반 import, 공개 API를 우회한 import, 삭제 시 지울 위치를 센다.
// 폴더 뷰어 데모도 같은 FILES를 읽는다.
const bad = countMetrics("bad");
const good = countMetrics("good");
const diff = (a: number, b: number) => `${b - a > 0 ? "+" : ""}${b - a}`;

type Key = keyof typeof METRIC;
const KEYS = Object.keys(METRIC) as Key[];
const pick = (counts: typeof bad, unit: string) =>
  Object.fromEntries(KEYS.map((k) => [k, `${counts[k]}${unit}`])) as Record<Key, string>;

export const MEASURED = {
  bad: pick(bad, "개"),
  good: pick(good, "개"),
  change: Object.fromEntries(KEYS.map((k) => [k, `${diff(bad[k], good[k])}개`])) as Record<Key, string>,
};
