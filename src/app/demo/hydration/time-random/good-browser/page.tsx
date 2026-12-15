import { Suspense } from "react";
import { DATE_OPTIONS, POSTED_ISO } from "../_components/constants";
import { PostCard } from "../_components/post-card";
import { PostedAtBrowser } from "../_components/posted-at-browser";

// 서버 HTML은 fallback(고정 포맷 라벨)이고, 브라우저에서 사용자 로케일·시간대 값으로 바뀐다
export default function Page() {
  const label = new Date(POSTED_ISO).toLocaleString("en-US", { ...DATE_OPTIONS, timeZone: "UTC" });

  return (
    <PostCard>
      <Suspense
        fallback={
          <time data-posted dateTime={POSTED_ISO}>
            {label} (UTC)
          </time>
        }
      >
        <PostedAtBrowser iso={POSTED_ISO} />
      </Suspense>
    </PostCard>
  );
}
