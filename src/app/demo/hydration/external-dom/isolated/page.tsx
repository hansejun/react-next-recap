import Script from "next/script";
import { ExternalStatus } from "../_components/external-status";
import { mountBanner } from "../_components/fake-dom";
import { ArticleBlurb, ProfileCard } from "../_components/sample-areas";

// 개선 후: 서드파티가 쓸 빈 마운트 지점을 두고, 스크립트는 하이드레이션 뒤에 실행한다.
export default function IsolatedPage() {
  return (
    <div>
      <ProfileCard />
      {/* React는 이 div에 자식을 그리지 않는다. 서드파티의 전용 자리다 */}
      <div id="widget-slot" />
      <ArticleBlurb />
      <ExternalStatus kind="widget" label="서드파티 배너" />
      <Script id="chat-widget" strategy="afterInteractive">
        {`(${mountBanner.toString()})("#widget-slot")`}
      </Script>
    </div>
  );
}
