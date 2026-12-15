import { BlastPage } from "../_components/blast-page";
import { SuppressedBadge } from "../_components/badges";

// 불일치는 그대로 두고 suppressHydrationWarning으로 숨긴 페이지
export default function SuppressPage() {
  return <BlastPage badge={<SuppressedBadge />} />;
}
