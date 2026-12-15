// 아토믹 디자인 글에서 사용하는 지표 정의 (실시간 패널과 성과 표가 함께 사용)
import { countMetrics } from "./manifest";

export const METRIC = {
  domainMixed: {
    name: "도메인 로직이 섞인 atoms·molecules",
    description:
      "API 호출, 전역 store, 정책 계산처럼 도메인 지식을 직접 아는 atoms·molecules의 수. 0이어야 하위 단계가 어느 화면에서나 그대로 재사용된다.",
  },
  reusableRatio: {
    name: "그대로 재사용 가능한 하위 컴포넌트 비율",
    description:
      "atoms·molecules 중 자기 자신과 그 아래 조합 어디에도 도메인 의존이 없어 다른 화면에 그대로 가져갈 수 있는 것의 비율.",
  },
  followedDeps: {
    name: "재사용 시 따라오는 불필요한 의존",
    description:
      "SearchField를 관리자 페이지로 가져갔을 때 함께 딸려 오는 도메인 의존(API·store·정책)의 종류 수. 관리자 페이지가 원한 적 없는 것들이다.",
  },
  duplicateVariants: {
    name: "복사해 만든 변형 atom",
    description: "Button을 variant prop 대신 별도 컴포넌트로 복사해 만든 atom의 수. 스타일을 바꿀 때 고칠 곳이 늘어난다.",
  },
} as const;

// 측정 환경: 브라우저 측정이 아니라 manifest.ts의 컴포넌트 목록(TREE)에서 직접 센 값이다. (예제 코드에서 센 값)
// 시나리오: 상품 목록 화면 예제를 bad(하위 단계에 도메인 로직이 섞인 구조)와 good(순수 UI + 상위 단계 도메인)으로
// 나누어 atoms·molecules를 센다. 데모의 트리 뷰어도 같은 TREE를 읽는다.
const bad = countMetrics("bad");
const good = countMetrics("good");
const diff = (a: number, b: number, unit: string) => `${b - a > 0 ? "+" : ""}${b - a}${unit}`;

export const MEASURED = {
  bad: {
    domainMixed: `${bad.domainMixed}개 / ${bad.lowLevelTotal}개`,
    reusableRatio: `${bad.reusableRatio}% (${bad.reusableCount}/${bad.lowLevelTotal})`,
    followedDeps: `${bad.followedDeps}개`,
    duplicateVariants: `${bad.duplicateVariants}개`,
  },
  good: {
    domainMixed: `${good.domainMixed}개 / ${good.lowLevelTotal}개`,
    reusableRatio: `${good.reusableRatio}% (${good.reusableCount}/${good.lowLevelTotal})`,
    followedDeps: `${good.followedDeps}개`,
    duplicateVariants: `${good.duplicateVariants}개`,
  },
  change: {
    domainMixed: diff(bad.domainMixed, good.domainMixed, "개"),
    reusableRatio: diff(bad.reusableRatio, good.reusableRatio, "%p"),
    followedDeps: diff(bad.followedDeps, good.followedDeps, "개"),
    duplicateVariants: diff(bad.duplicateVariants, good.duplicateVariants, "개"),
  },
};
