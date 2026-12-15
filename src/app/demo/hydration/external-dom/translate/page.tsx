import { wrapTextNodes } from "../_components/fake-dom";
import { InlineScript } from "../_components/inline-script";
import { ArticleBlurb, ProfileCard } from "../_components/sample-areas";

// 개선 전: 번역 확장이 하이드레이션 전에 텍스트를 <font>로 감싼다.
export default function TranslatePage() {
  return (
    <div>
      <ProfileCard />
      <ArticleBlurb />
      {/* 두 영역의 텍스트가 모두 번역된 상황 */}
      <InlineScript fn={wrapTextNodes} arg="[data-probe]" />
    </div>
  );
}
