import { TranslatableCounter } from "../_components/translatable-counter";

// 개선 후: 갱신되는 텍스트를 <span> 하나로 감싼다.
export default function TranslateSafePage() {
  return <TranslatableCounter safe />;
}
