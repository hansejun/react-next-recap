"use client";

import { useEffect, useEffectEvent, useState, type ReactNode } from "react";
import { ErrorBoundary, getErrorMessage, type FallbackProps } from "react-error-boundary";
import { DEMO_TONE, DemoButton } from "@/components/live-demo";
import { dashboardStats, reportError } from "./dashboard-stats";

interface Recommendation {
  id: number;
  title: string;
  /** API 명세상 항상 배열이다. 하지만 서버가 명세를 어기면 null이 올 수 있다. */
  tags: string[];
}

const API_PATH = "/topics/error-boundary/api/recommendations";

async function fetchRecommendations(broken: boolean): Promise<Recommendation[]> {
  dashboardStats.requests += 1;
  const res = await fetch(broken ? `${API_PATH}?broken=1` : API_PATH);
  const data = await res.json();
  return data.items;
}

const widgetClass = "rounded-md border border-neutral-200 p-3 dark:border-neutral-800";

function Widget({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section data-widget className={widgetClass}>
      <div className="mb-2 flex min-h-9 items-center justify-between gap-2">
        <h4 className="text-sm font-semibold text-foreground">{title}</h4>
        {action}
      </div>
      {children}
    </section>
  );
}

function Profile() {
  return (
    <Widget title="프로필">
      <p className="text-sm">김리액트</p>
      <p className="text-xs text-neutral-600 dark:text-neutral-400">프론트엔드 개발자 · 가입 3년 차</p>
    </Widget>
  );
}

/** 사용자가 입력 중인 내용을 state로 들고 있는 위젯. 언마운트되면 입력이 사라진다. */
function Memo() {
  const [text, setText] = useState("");
  return (
    <Widget title="메모">
      <textarea
        data-memo
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="여기에 아무 내용이나 적어 두세요"
        rows={3}
        className="w-full resize-none rounded border border-neutral-300 bg-transparent p-2 text-sm outline-none focus:border-neutral-500 dark:border-neutral-700"
      />
    </Widget>
  );
}

/** 추천 글 위젯. 응답의 tags가 배열이라고 믿고 렌더링한다. */
function Recommendations({ broken }: { broken: boolean }) {
  const [items, setItems] = useState<Recommendation[] | null>(null);

  const load = async () => {
    setItems(await fetchRecommendations(broken));
  };

  // 마운트될 때 한 번 불러온다 (에러 바운더리가 초기화되어 다시 마운트될 때도 실행된다)
  const fetchOnMount = useEffectEvent(() => fetchRecommendations(broken));
  useEffect(() => {
    let ignore = false;
    void fetchOnMount().then((data) => {
      if (!ignore) setItems(data);
    });
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <Widget
      title="추천 글"
      action={
        // 처음 눌러 볼 버튼: 깨진 응답을 켠 뒤 눌러 에러를 일으킨다
        <DemoButton variant="primary" data-action="refresh" onClick={load}>
          새로고침
        </DemoButton>
      }
    >
      {items === null ? (
        <p className="text-sm text-neutral-600 dark:text-neutral-400">불러오는 중...</p>
      ) : (
        <ul className="space-y-1 text-sm">
          {items.map((item) => (
            <li key={item.id} data-recommendation>
              {item.title}{" "}
              {/* tags가 null이면 여기서 TypeError가 난다 (렌더링 중 에러) */}
              {item.tags.map((tag) => (
                <span key={tag} className="mr-1 text-xs text-neutral-600 dark:text-neutral-400">
                  #{tag}
                </span>
              ))}
            </li>
          ))}
        </ul>
      )}
    </Widget>
  );
}

/** 에러가 난 위젯 자리에 대신 보여 줄 UI */
function WidgetFallback({ error, resetErrorBoundary }: FallbackProps) {
  return (
    <section role="alert" data-fallback className={`rounded-md border p-3 ${DEMO_TONE.bad.card}`}>
      <h4 className="text-sm font-semibold text-foreground">
        <span className={`mr-2 rounded px-2 py-0.5 text-xs leading-5 font-medium ${DEMO_TONE.bad.pill}`}>폴백</span>
        추천 글을 표시하지 못했습니다
      </h4>
      <p className="mt-1 break-all font-mono text-xs text-neutral-600 dark:text-neutral-400">{getErrorMessage(error)}</p>
      <DemoButton data-action="retry" onClick={resetErrorBoundary} className="mt-2">
        다시 시도
      </DemoButton>
    </section>
  );
}

/**
 * 위젯 세 개로 이루어진 작은 앱. withBoundary에 따라 위젯을 에러 바운더리로 감쌀지 정한다.
 */
export function Dashboard({ withBoundary }: { withBoundary: boolean }) {
  const [broken, setBroken] = useState(false);

  // 위젯 하나를 감싸는 경계. 미사용 버전에서는 아무것도 감싸지 않는다.
  const guard = (widget: ReactNode) =>
    withBoundary ? (
      <ErrorBoundary FallbackComponent={WidgetFallback} onError={reportError}>
        {widget}
      </ErrorBoundary>
    ) : (
      widget
    );

  return (
    <div className="space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold text-foreground">내 대시보드</h3>
        <label className="flex items-center gap-1.5 text-xs">
          <input
            type="checkbox"
            data-action="break"
            checked={broken}
            onChange={(e) => setBroken(e.target.checked)}
          />
          추천 API가 깨진 응답을 보내게 하기
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {guard(<Profile />)}
        {guard(<Memo />)}
        <div className="sm:col-span-2">{guard(<Recommendations broken={broken} />)}</div>
      </div>
    </div>
  );
}
