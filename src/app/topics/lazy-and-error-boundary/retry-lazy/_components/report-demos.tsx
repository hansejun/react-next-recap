"use client";

import { lazy, Suspense, useState, useSyncExternalStore, type ReactNode } from "react";
import { ErrorBoundary, type FallbackProps } from "react-error-boundary";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { createReportLoader, type ReportLoader } from "./report-loader";

function View({
  name,
  title,
  loader,
  retries,
  onOpen,
  isOpen,
  children,
}: {
  name: string;
  title: string;
  loader: ReportLoader;
  retries: number;
  onOpen: () => void;
  isOpen: boolean;
  children: ReactNode;
}) {
  const requests = useSyncExternalStore(loader.subscribe, loader.getRequests, () => 0);
  return (
    <LiveDemo title={title} task="'통계 열기'를 누르고, 실패하면 '다시 시도'를 누르세요. 첫 요청은 항상 실패합니다.">
      <DemoButton variant="primary" data-action={`${name}-open`} disabled={isOpen} onClick={onOpen}>
        통계 열기
      </DemoButton>
      <div className={`min-h-28 rounded-md border p-3 text-sm ${DEMO_TONE.neutral.card}`}>
        {isOpen ? children : "아직 열지 않았습니다"}
      </div>
      <p className="text-sm">
        다시 시도 <strong data-stat={`${name}-retries`}>{retries}</strong>번 · 코드 요청{" "}
        <strong data-stat={`${name}-requests`}>{requests}</strong>번
      </p>
      <DemoResult>
        {retries === 0
          ? "다시 시도한 결과가 여기에 나옵니다."
          : requests > 1
            ? "다시 시도하면서 코드를 새로 요청했습니다."
            : `다시 시도를 ${retries}번 눌렀지만 코드를 새로 요청하지 않았습니다.`}
      </DemoResult>
    </LiveDemo>
  );
}

function LoadError({ name, resetErrorBoundary }: FallbackProps & { name: string }) {
  return (
    <div role="alert" className={`space-y-2 rounded-md border p-3 ${DEMO_TONE.bad.card}`}>
      <p data-stat={`${name}-error`}>통계를 열지 못했습니다</p>
      <DemoButton data-action={`${name}-retry`} onClick={resetErrorBoundary}>
        다시 시도
      </DemoButton>
    </div>
  );
}

const sameLoader = createReportLoader();
const SameReport = lazy(sameLoader.load);

/** 다시 시도해도 처음에 만든 lazy 컴포넌트를 그대로 렌더한다 */
export function SameLazyDemo() {
  const [isOpen, setIsOpen] = useState(false);
  const [retries, setRetries] = useState(0);
  return (
    <View
      name="same"
      title="같은 lazy 컴포넌트를 다시 렌더한 경우"
      loader={sameLoader}
      retries={retries}
      isOpen={isOpen}
      onOpen={() => setIsOpen(true)}
    >
      <ErrorBoundary
        fallbackRender={(props) => <LoadError name="same" {...props} />}
        onReset={() => setRetries((prev) => prev + 1)}
      >
        <Suspense fallback={<p>통계를 불러오는 중</p>}>
          <SameReport />
        </Suspense>
      </ErrorBoundary>
    </View>
  );
}

const newLoader = createReportLoader();
const FirstReport = lazy(newLoader.load);

/** 다시 시도할 때 lazy 컴포넌트를 새로 만든다 */
export function NewLazyDemo() {
  const [Report, setReport] = useState(() => FirstReport);
  const [isOpen, setIsOpen] = useState(false);
  const [retries, setRetries] = useState(0);
  return (
    <View
      name="new"
      title="lazy 컴포넌트를 새로 만든 경우"
      loader={newLoader}
      retries={retries}
      isOpen={isOpen}
      onOpen={() => setIsOpen(true)}
    >
      <ErrorBoundary
        fallbackRender={(props) => <LoadError name="new" {...props} />}
        onReset={() => {
          setReport(() => lazy(newLoader.load));
          setRetries((prev) => prev + 1);
        }}
      >
        <Suspense fallback={<p>통계를 불러오는 중</p>}>
          <Report />
        </Suspense>
      </ErrorBoundary>
    </View>
  );
}
