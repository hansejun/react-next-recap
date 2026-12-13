import { MARK_SCRIPT } from "./_components/marks";
import { PerfReporter } from "./_components/perf-reporter";

// 렌더링 방식 비교 데모의 공통 레이아웃. 글 안의 iframe으로 띄우므로 목차 링크 같은 꾸밈 없이 내용만 둔다.
export default function RenderingDemoLayout({ children }: LayoutProps<"/demo/rendering">) {
  return (
    <div className="mx-auto w-full max-w-xl bg-white p-4 text-neutral-900">
      {/* 본문보다 먼저 실행되어 각 조각이 DOM에 도착한 시각을 기록한다 */}
      <script dangerouslySetInnerHTML={{ __html: MARK_SCRIPT }} />
      {children}
      <PerfReporter />
    </div>
  );
}
