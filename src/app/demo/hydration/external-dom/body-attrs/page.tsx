import { ExternalStatus } from "../_components/external-status";
import { markBody } from "../_components/fake-dom";
import { InlineScript } from "../_components/inline-script";
import { ArticleBlurb, ProfileCard } from "../_components/sample-areas";

// html·body에 속성을 달고 body 끝에 요소를 붙이는 확장
export default function BodyAttrsPage() {
  return (
    <div>
      <ProfileCard />
      <ArticleBlurb />
      <InlineScript fn={markBody} arg="append" />
      <ExternalStatus kind="body" label="html·body 속성과 확장이 붙인 요소" />
    </div>
  );
}
