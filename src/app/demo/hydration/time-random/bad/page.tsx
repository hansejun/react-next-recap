import { POSTED_ISO } from "../_components/constants";
import { PostCard } from "../_components/post-card";
import { PostedAtBad } from "../_components/posted-at-bad";

// Suspense 없이 서버와 브라우저가 다른 문자열을 만든다 → 페이지 전체가 버려진다
export default function Page() {
  return (
    <PostCard>
      <PostedAtBad iso={POSTED_ISO} />
    </PostCard>
  );
}
