import { HydrationReporter } from "./_components/hydration-reporter";
import { PROBE_SCRIPT } from "./_components/probe";

// 하이드레이션 데모의 공통 레이아웃. 글 안의 iframe으로 띄우므로 꾸밈 없이 내용만 둔다.
// 데모마다 문서가 따로라서, 한 데모의 불일치가 글 전체를 다시 그리게 만들지 않는다.
export default function HydrationDemoLayout({ children }: LayoutProps<"/demo/hydration">) {
  return (
    <div className="mx-auto w-full max-w-xl bg-white p-4 text-sm text-neutral-900">
      {/* 본문보다 먼저 실행되어 하이드레이션 오류와 버려진 서버 HTML을 기록한다 */}
      <script dangerouslySetInnerHTML={{ __html: PROBE_SCRIPT }} />
      {children}
      <HydrationReporter />
    </div>
  );
}
