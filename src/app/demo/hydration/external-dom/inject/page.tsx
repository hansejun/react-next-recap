import { ExternalStatus } from "../_components/external-status";
import { mountBanner } from "../_components/fake-dom";
import { InlineScript } from "../_components/inline-script";
import { ArticleBlurb, ProfileCard } from "../_components/sample-areas";

// 개선 전: 서드파티 스크립트가 React가 그린 영역 안에 요소를 하이드레이션 전에 삽입한다.
export default function InjectPage() {
  return (
    <div>
      <ProfileCard />
      {/* HTML을 파싱하는 도중 실행되어 profile 영역에 요소를 붙인다 */}
      <InlineScript fn={mountBanner} arg='[data-probe="profile"]' />
      <ArticleBlurb />
      <ExternalStatus kind="widget" label="서드파티 배너" />
    </div>
  );
}
