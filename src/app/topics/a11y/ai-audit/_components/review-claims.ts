import { getRole } from "dom-accessibility-api";

// AI 리뷰어가 낸 지적과, 각 지적을 무엇으로 확인할지(근거)를 정의한다.
// 지적은 실제 모델 출력이 아니라, AI 리뷰에서 흔히 나오는 세 유형
// (맞는 지적 / 근거 없는 지적 / 사람만 판단할 수 있는 지적)을 재현하려고 직접 쓴 예시다.

/**
 * 지적을 확인하는 방법.
 * - axe: 같은 요소에서 axe-core가 이 규칙 위반을 냈는지 본다
 * - tree: 접근성 트리(역할·이름·포커스 가능 여부)를 직접 읽어 판정한다
 * - manual: 도구로 판정할 수 없다. 사람이 봐야 한다
 */
export type Evidence =
  | { kind: "axe"; rule: string }
  | { kind: "tree"; describe: string; check: (el: Element) => boolean }
  | { kind: "manual"; reason: string };

export interface Claim {
  id: string;
  /** AI가 가리킨 요소 */
  selector: string;
  /** AI가 붙인 WCAG 성공 기준 */
  wcag: string;
  /** AI의 지적 문장 */
  text: string;
  evidence: Evidence;
}

export const CLAIMS: Claim[] = [
  {
    id: "qty-label",
    selector: 'input[name="qty"]',
    wcag: "4.1.2 이름·역할·값",
    text: "수량 입력창에 label이 없어 무엇을 입력하는 필드인지 알 수 없습니다.",
    evidence: { kind: "axe", rule: "label" },
  },
  {
    id: "add-contrast",
    selector: "button.add",
    wcag: "1.4.3 명암 대비",
    text: "담기 버튼의 글자와 배경 대비가 4.5:1보다 낮습니다.",
    evidence: { kind: "axe", rule: "color-contrast" },
  },
  {
    id: "stepper-keyboard",
    selector: '[data-part="dec"]',
    wcag: "2.1.1 키보드",
    text: "− 버튼은 role=button이지만 Tab으로 이동할 수 없어 키보드로 수량을 줄일 수 없습니다.",
    evidence: {
      kind: "tree",
      describe: "역할이 button인데 tabIndex가 0 미만인지",
      check: (el) => getRole(el) === "button" && (el as HTMLElement).tabIndex < 0,
    },
  },
  {
    id: "label-mismatch",
    selector: "button.add",
    wcag: "2.5.3 이름 안의 레이블",
    text: "화면에는 “담기”인데 접근 가능한 이름은 “버튼”이라, 음성으로 “담기 눌러”라고 말하면 동작하지 않습니다.",
    evidence: { kind: "axe", rule: "label-content-name-mismatch" },
  },
  {
    id: "heading-skip",
    selector: "h2 + h4",
    wcag: "1.3.1 정보와 관계",
    text: "h2 다음에 h4가 와서 제목 수준을 건너뜁니다.",
    evidence: { kind: "axe", rule: "heading-order" },
  },
  {
    id: "alt-meaning",
    selector: "img",
    wcag: "1.1.1 텍스트가 아닌 콘텐츠",
    text: "alt=\"image\"는 사진이 무엇인지 알려 주지 않습니다.",
    evidence: { kind: "manual", reason: "alt가 있는지는 도구가 알지만, 내용이 사진과 맞는지는 사람만 판단한다" },
  },
];

export type Verdict = "confirmed" | "unfounded" | "manual";

export const VERDICT_LABEL: Record<Verdict, string> = {
  confirmed: "근거 확인",
  unfounded: "근거 없음",
  manual: "사람 확인",
};
