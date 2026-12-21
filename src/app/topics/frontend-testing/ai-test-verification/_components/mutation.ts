// 배송비 함수, 그 뮤턴트 여섯 개, AI가 짠 것 같은 테스트 묶음 세 개.
// 명세
// - 기본 배송비 3,000원
// - 상품 금액 50,000원 이상이면 기본 배송비 무료
// - 멤버십 회원은 금액과 상관없이 기본 배송비 무료
// - 도서산간은 추가 배송비 3,000원 (무료 배송이어도 붙는다)

export interface Order {
  subtotal: number;
  isMember: boolean;
  isRemote: boolean;
}

export type Fee = (order: Order) => number;

/** 화면에 보여 줄 원래 구현. 줄 번호는 아래 뮤턴트의 line과 맞춘다 */
export const SOURCE = [
  "export function getShippingFee({ subtotal, isMember, isRemote }: Order) {",
  "  let fee = 0;",
  "  if (!isMember && subtotal < 50_000) fee += 3_000;",
  "  if (isRemote) fee += 3_000;",
  "  return fee;",
  "}",
];

/** 분기 커버리지를 재려고 분기마다 표시를 남기는 원래 구현 */
export function instrumented(hit: (branch: string) => void): Fee {
  return ({ subtotal, isMember, isRemote }) => {
    let fee = 0;
    if (!isMember && subtotal < 50_000) {
      hit("기본 배송비 붙음");
      fee += 3_000;
    } else hit("기본 배송비 없음");
    if (isRemote) {
      hit("도서산간 붙음");
      fee += 3_000;
    } else hit("도서산간 없음");
    return fee;
  };
}

export const BRANCHES = ["기본 배송비 붙음", "기본 배송비 없음", "도서산간 붙음", "도서산간 없음"];

export interface Mutant {
  id: string;
  /** StrykerJS의 변이 연산자 이름 */
  operator: string;
  /** SOURCE의 줄 번호(0부터) */
  line: number;
  after: string;
  /** 이 뮤턴트가 살아남으면 놓치는 버그 */
  meaning: string;
  fn: Fee;
}

export const MUTANTS: Mutant[] = [
  {
    id: "M1",
    operator: "EqualityOperator",
    line: 2,
    after: "  if (!isMember && subtotal <= 50_000) fee += 3_000;",
    meaning: "정확히 50,000원일 때 배송비가 붙는다",
    fn: ({ subtotal, isMember, isRemote }) => (!isMember && subtotal <= 50_000 ? 3_000 : 0) + (isRemote ? 3_000 : 0),
  },
  {
    id: "M2",
    operator: "LogicalOperator",
    line: 2,
    after: "  if (!isMember || subtotal < 50_000) fee += 3_000;",
    meaning: "비회원은 금액과 상관없이 배송비가 붙는다",
    fn: ({ subtotal, isMember, isRemote }) => (!isMember || subtotal < 50_000 ? 3_000 : 0) + (isRemote ? 3_000 : 0),
  },
  {
    id: "M3",
    operator: "BooleanLiteral",
    line: 2,
    after: "  if (isMember && subtotal < 50_000) fee += 3_000;",
    meaning: "회원에게만 배송비가 붙고 비회원은 무료가 된다",
    fn: ({ subtotal, isMember, isRemote }) => (isMember && subtotal < 50_000 ? 3_000 : 0) + (isRemote ? 3_000 : 0),
  },
  {
    id: "M4",
    operator: "ConditionalExpression",
    line: 2,
    after: "  if (true) fee += 3_000;",
    meaning: "모든 주문에 배송비가 붙는다",
    fn: ({ isRemote }) => 3_000 + (isRemote ? 3_000 : 0),
  },
  {
    id: "M5",
    operator: "ConditionalExpression",
    line: 3,
    after: "  if (false) fee += 3_000;",
    meaning: "도서산간 추가 배송비가 사라진다",
    fn: ({ subtotal, isMember }) => (!isMember && subtotal < 50_000 ? 3_000 : 0),
  },
  {
    id: "M6",
    operator: "AssignmentOperator",
    line: 3,
    after: "  if (isRemote) fee -= 3_000;",
    meaning: "도서산간이면 배송비가 오히려 줄어든다",
    fn: ({ subtotal, isMember, isRemote }) => (!isMember && subtotal < 50_000 ? 3_000 : 0) - (isRemote ? 3_000 : 0),
  },
];

export interface Suite {
  id: string;
  name: string;
  /** 어떻게 만들어진 테스트인가 */
  origin: string;
  /** 입력과, 구현이 돌려준 배송비가 맞는지 판정하는 단언 */
  cases: { input: Order; assert: (fee: number) => boolean }[];
}

const order = (subtotal: number, isMember = false, isRemote = false): Order => ({ subtotal, isMember, isRemote });

// 세 묶음 모두 같은 네 분기를 지나도록 입력을 골랐다(분기 커버리지 100%)
export const SUITES: Suite[] = [
  {
    id: "weak",
    name: "약한 단언형",
    origin: "분기를 모두 지나는 입력을 골랐지만, 숫자가 나오는지만 확인한다",
    cases: [order(30_000), order(80_000, false, true), order(30_000, true), order(10_000, false, true)].map((input) => ({
      input,
      assert: (fee) => typeof fee === "number" && fee >= 0,
    })),
  },
  {
    id: "copied",
    name: "현재 출력 복사형",
    origin: "같은 입력으로 구현을 실행해 나온 값을 기대값으로 적었다",
    cases: [
      { input: order(30_000), fee: 3_000 },
      { input: order(80_000, false, true), fee: 3_000 },
      { input: order(30_000, true), fee: 0 },
      { input: order(10_000, false, true), fee: 6_000 },
    ].map(({ input, fee }) => ({ input, assert: (actual) => actual === fee })),
  },
  {
    id: "spec",
    name: "명세 기반형",
    origin: "기획서의 규칙마다 경계값(같음, 바로 아래)을 넣고 기대값을 명세에서 적었다",
    cases: [
      { input: order(49_999), fee: 3_000 },
      { input: order(50_000), fee: 0 },
      { input: order(10_000, true), fee: 0 },
      { input: order(80_000, false, true), fee: 3_000 },
      { input: order(10_000, false, true), fee: 6_000 },
    ].map(({ input, fee }) => ({ input, assert: (actual) => actual === fee })),
  },
];

/** 묶음이 이 구현에서 모두 통과하는가 */
export function passes(suite: Suite, fn: Fee) {
  return suite.cases.every((testCase) => testCase.assert(fn(testCase.input)));
}

/** 원래 구현에서 이 묶음이 지나간 분기 수 */
export function branchCoverage(suite: Suite) {
  const hits = new Set<string>();
  const fn = instrumented((branch) => hits.add(branch));
  suite.cases.forEach((testCase) => fn(testCase.input));
  return hits.size;
}
