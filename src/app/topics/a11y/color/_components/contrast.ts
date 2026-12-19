// WCAG 2.x 명암비 계산. 두 색의 상대 휘도(relative luminance)로 (밝은 쪽 + 0.05) / (어두운 쪽 + 0.05)를 구한다.
// https://www.w3.org/TR/WCAG22/#dfn-contrast-ratio

/** "#rrggbb"를 0~1 범위의 sRGB 채널 세 개로 바꾼다 */
function parseHex(hex: string): [number, number, number] {
  const value = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16) / 255) as [number, number, number];
}

/** 화면의 sRGB 값을 빛의 세기에 비례하는 선형 값으로 되돌린다 (감마 보정 해제) */
function toLinear(channel: number) {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

/** 상대 휘도: 사람 눈이 초록을 가장 밝게, 파랑을 가장 어둡게 느끼는 비율로 더한다 */
export function luminance(hex: string) {
  const [r, g, b] = parseHex(hex).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** 1(같은 색)부터 21(검정과 흰색)까지 */
export function contrastRatio(foreground: string, background: string) {
  const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

/** WCAG 2.2의 기준값. 큰 글자는 24px 이상, 또는 굵게 18.66px(14pt) 이상이다 */
export const THRESHOLDS = [
  { id: "aa-text", label: "AA 일반 글자", criterion: "1.4.3", min: 4.5 },
  { id: "aa-large", label: "AA 큰 글자", criterion: "1.4.3", min: 3 },
  { id: "aaa-text", label: "AAA 일반 글자", criterion: "1.4.6", min: 7 },
  { id: "non-text", label: "테두리·아이콘", criterion: "1.4.11", min: 3 },
] as const;
