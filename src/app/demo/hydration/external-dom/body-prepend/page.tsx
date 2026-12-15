import { ExternalStatus } from "../_components/external-status";
import { markBody } from "../_components/fake-dom";
import { InlineScript } from "../_components/inline-script";
import { ArticleBlurb, ProfileCard } from "../_components/sample-areas";

// body 맨 앞(React가 그린 요소들 앞)에 요소를 끼우는 확장
export default function BodyPrependPage() {
  return (
    <div>
      <ProfileCard />
      <ArticleBlurb />
      <InlineScript fn={markBody} arg="prepend" />
      <ExternalStatus kind="body" label="html·body 속성과 확장이 붙인 요소" />
    </div>
  );
}
