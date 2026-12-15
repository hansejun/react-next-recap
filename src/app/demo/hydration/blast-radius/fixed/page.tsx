import { BlastPage } from "../_components/blast-page";
import { FixedBadge } from "../_components/badges";

// 불일치를 없앤 페이지. 경계도 필요 없다.
export default function FixedPage() {
  return <BlastPage badge={<FixedBadge />} />;
}
