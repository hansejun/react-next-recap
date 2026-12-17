import { PostToc } from "@/components/post-toc";
import { SiteShell } from "@/components/sidebar/site-shell";

// 모든 학습 주제 페이지에 공통으로 적용되는 레이아웃 (사이드바 + 본문 + 오른쪽 목차)
//
// 목차는 화면이 아니라 본문 영역(사이드바·AI 대화 패널을 뺀 폭)이 넓을 때만 보인다(컨테이너 쿼리).
// 본문 720px + 간격 64px + 목차 250px + 양쪽 여백 24px = 1082px가 들어가야 하므로 68rem(1088px)부터 나타난다.
// 좁을 때는 목차 칸이 없고 본문은 지금처럼 가운데(최대 768px)에 놓인다.
// 목차 칸은 CSS로 미리 자리를 잡아 두므로 목차 항목이 채워져도 본문이 움직이지 않는다.
// 목차는 화면 오른쪽 위의 AI 대화 버튼(36px)과 겹치지 않게 아래(top-16)에서 시작한다.
export default function TopicsLayout({ children }: LayoutProps<"/topics">) {
  return (
    <SiteShell>
      <div className="@container">
        <div
          data-post-root
          className="mx-auto flex w-full max-w-3xl px-6 py-10 xl:py-16 @[68rem]:max-w-[1082px]"
        >
          {/* 용어 툴팁이 오른쪽 목차 위로 겹쳐 보이도록 목차보다 위에 둔다 */}
          <div className="relative z-10 min-w-0 flex-1">{children}</div>
          <aside className="ml-16 hidden w-[250px] shrink-0 @[68rem]:block">
            <PostToc />
          </aside>
        </div>
      </div>
    </SiteShell>
  );
}
