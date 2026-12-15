import { POSTED_ISO } from "../_components/constants";
import { PostCard } from "../_components/post-card";
import { PostedAtScript } from "../_components/posted-at-script";

export default function Page() {
  return (
    <PostCard>
      <PostedAtScript iso={POSTED_ISO} />
    </PostCard>
  );
}
