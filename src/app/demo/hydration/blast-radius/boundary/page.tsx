import { Suspense } from "react";
import { BlastPage } from "../_components/blast-page";
import { MismatchBadge } from "../_components/badges";

// 불일치 요소만 Suspense로 감싸 피해 범위를 그 경계 안으로 줄인 페이지
export default function BoundaryPage() {
  return (
    <BlastPage
      badge={
        <Suspense fallback={null}>
          <MismatchBadge />
        </Suspense>
      }
    />
  );
}
