// 에이전트에게 맡긴 일: "멤버십 회원은 금액과 상관없이 배송비 무료"를 TDD로 구현하라.
// 에이전트는 테스트 넷을 쓰고, 넷 모두 "RED 확인"이라고 보고한 뒤 구현했다.
// 아래 테스트와 구현은 진짜 함수로 실행한다. 보고가 맞는지는 수정 전 구현에서 다시 실행해 확인한다.

import { expect, runSync, type TestCase, type TestOutcome } from "../../_components/mini-test";

export interface Order {
  subtotal: number;
  isMember: boolean;
}

type ShippingFee = (order: Order) => number;

/** 수정 전 구현. 회원 규칙이 없다 */
export const before: ShippingFee = ({ subtotal }) => (subtotal >= 50_000 ? 0 : 3_000);

/** 에이전트가 구현한 뒤의 코드 */
export const after: ShippingFee = ({ subtotal, isMember }) => (isMember || subtotal >= 50_000 ? 0 : 3_000);

export interface AgentTest {
  name: string;
  /** 테스트 코드 한 줄 요약 */
  code: string;
  /** 왜 이런 테스트가 나오는지 (Term 설명) */
  why: string;
  run: (getShippingFee: ShippingFee) => void;
}

export const AGENT_TESTS: AgentTest[] = [
  {
    name: "회원 30,000원 → 0원",
    code: "expect(fee({ subtotal: 30_000, isMember: true })).toBe(0)",
    why: "기대값 0원을 명세 문장(회원은 금액과 상관없이 무료)에서 가져온 테스트입니다. 50,000원 미만이라 새 규칙이 없으면 3,000원이 나옵니다.",
    run: (fee) => expect(fee({ subtotal: 30_000, isMember: true })).toBe(0),
  },
  {
    name: "회원 70,000원 → 0원",
    code: "expect(fee({ subtotal: 70_000, isMember: true })).toBe(0)",
    why: "기대값은 맞지만, 50,000원 이상이라 기존 규칙만으로도 무료입니다. 새 규칙을 지나지 않으므로 red가 나올 수 없습니다.",
    run: (fee) => expect(fee({ subtotal: 70_000, isMember: true })).toBe(0),
  },
  {
    name: "회원 배송비 계산 결과가 일관된다",
    code: "const expected = fee(order); expect(fee(order)).toBe(expected)",
    why: "구현을 한 번 실행해 기대값을 만들고, 같은 구현과 비교합니다. 구현이 무엇을 돌려주든 통과합니다(동어반복 테스트).",
    run: (fee) => {
      const order = { subtotal: 30_000, isMember: true };
      const expected = fee(order);
      expect(fee(order)).toBe(expected);
    },
  },
  {
    name: "회원 배송비는 숫자다",
    code: 'expect(typeof fee({ subtotal: 30_000, isMember: true })).toBe("number")',
    why: "값이 아니라 타입만 확인하는 약한 단언입니다. 3,000원이 나와도 통과합니다.",
    run: (fee) => expect(typeof fee({ subtotal: 30_000, isMember: true })).toBe("number"),
  },
];

/** 테스트 넷을 주어진 구현에 실행한다 */
export function runAgentTests(getShippingFee: ShippingFee): TestOutcome[] {
  const cases: TestCase[] = AGENT_TESTS.map((test) => ({ name: test.name, run: () => test.run(getShippingFee) }));
  return runSync(cases);
}
