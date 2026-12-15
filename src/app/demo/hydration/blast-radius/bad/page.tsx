import { BlastPage } from "../_components/blast-page";
import { MismatchBadge } from "../_components/badges";

// Suspense 경계 없이 불일치 요소를 둔 페이지. 서버 HTML 전체가 버려진다.
export default function BadPage() {
  return <BlastPage badge={<MismatchBadge />} />;
}
