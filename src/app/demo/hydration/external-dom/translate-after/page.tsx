import { TranslatableCounter } from "../_components/translatable-counter";

// 개선 전: 하이드레이션 뒤에 번역되면 React가 가진 텍스트 노드가 DOM에서 빠진다.
export default function TranslateAfterPage() {
  return <TranslatableCounter safe={false} />;
}
