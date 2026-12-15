import { POSTED_ISO } from "../_components/constants";
import { PostCard } from "../_components/post-card";
import { PostedAtFixed } from "../_components/posted-at-fixed";

export default function Page() {
  return (
    <PostCard>
      <PostedAtFixed iso={POSTED_ISO} />
    </PostCard>
  );
}
