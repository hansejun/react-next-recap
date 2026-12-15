import { wrapTextNodes } from "../_components/fake-dom";
import { InlineScript } from "../_components/inline-script";
import { ArticleBlurb, ProfileCard } from "../_components/sample-areas";

// 개선 후: 번역하면 안 되는 영역에 translate="no"를 달면 번역기가 건드리지 않는다.
export default function TranslateNoPage() {
  return (
    <div>
      <ProfileCard translateNo />
      <ArticleBlurb translateNo />
      <InlineScript fn={wrapTextNodes} arg="[data-probe]" />
    </div>
  );
}
