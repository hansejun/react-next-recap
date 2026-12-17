"use client";

import { useEffect, useLayoutEffect, useState, type ComponentProps } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { A2uiSurface, MarkdownComponentContext, type MarkdownComponentProps } from "@a2ui/react";
import { MessageProcessor } from "@a2ui/web_core";
import type { SurfaceModel } from "@a2ui/web_core/state";
import { SurfaceStateContext, reactChatCatalog } from "./a2ui-components";
import { chatCatalog } from "./a2ui-catalog";
import { AgentMarkdown } from "./agent-markdown";
import { setSurfaceData, type AnswerPart } from "./agent-store";
import type { A2uiActionMessage } from "./protocol";

type SurfacePart = Extract<AnswerPart, { type: "surface" }>;

// A2UI의 Text는 Markdown을 직접 그리지 않고 앱이 준 컴포넌트에 맡긴다. 답변 글과 같은 렌더러를 쓴다
function A2uiText({ markdown }: MarkdownComponentProps) {
  return <AgentMarkdown text={markdown} />;
}

/** 버튼의 글자. 서버가 userMessage를 주지 않았을 때 대화에 보여 줄 이름으로 쓴다 */
function labelOf(surface: SurfaceModel, componentId: string) {
  const child = surface.componentsModel.get(componentId)?.properties.child;
  const text = typeof child === "string" ? surface.componentsModel.get(child)?.properties.text : undefined;
  return typeof text === "string" ? text : undefined;
}

/**
 * 화면 하나의 렌더링 상태. 화면(surface)마다 MessageProcessor를 따로 둔다.
 * 모델은 턴마다 같은 surfaceId를 쓸 수 있는데, 이렇게 하면 서로 겹칠 일이 없다.
 */
function createRuntime(part: SurfacePart) {
  // 버튼이 눌리는 시점의 최신 핸들러를 부르기 위해 바꿔 끼울 수 있게 둔다
  const handlers = { onAction: (() => {}) as (action: A2uiActionMessage, label: string) => void };
  const processor = new MessageProcessor([reactChatCatalog], (payload) => {
    const { name, surfaceId, sourceComponentId, timestamp, context, userMessage } = payload;
    const surface = processor.getSurface(surfaceId);
    const label = (surface && labelOf(surface, sourceComponentId)) ?? name;
    handlers.onAction({ version: "1.0", action: { name, surfaceId, sourceComponentId, timestamp, context, userMessage } }, label);
  });
  let fed = 0;
  let failure: string | undefined;

  const feed = (messages: SurfacePart["messages"]) => {
    // 렌더링 중에 여러 번 불려도 이미 처리한 메시지는 건너뛴다
    if (failure || messages.length <= fed) return;
    const next = messages.slice(fed);
    fed = messages.length;
    try {
      // 던지지 않고 오류 목록으로 돌려주는 방식을 쓴다. 카탈로그에 없는 컴포넌트도 여기서 걸러진다
      const [firstError] = processor.processMessagesWithErrors(next);
      if (firstError) failure = firstError.error.message;
      // 카탈로그에 없는 컴포넌트는 오류 없이 건너뛰어지므로 직접 확인한다
      for (const surface of processor.getSurfaces().values()) {
        for (const component of surface.componentsModel.values) {
          if (!chatCatalog.components.has(component.type)) failure ??= `허용되지 않은 컴포넌트: ${component.type}`;
        }
      }
    } catch (error) {
      failure = error instanceof Error ? error.message : "화면을 만들지 못했습니다.";
    }
  };

  feed(part.messages);
  // 새로고침 전에 독자가 고른 값을 되돌린다
  if (part.data !== undefined && part.data !== null && !failure) {
    try {
      processor.processMessages({
        version: "1.0",
        updateDataModel: { surfaceId: part.surfaceId, path: "/", value: part.data },
      });
    } catch {
      // 저장된 값이 맞지 않으면 서버가 준 초기값을 그대로 쓴다
    }
  }
  return {
    processor,
    feed,
    getFailure: () => failure,
    setOnAction: (onAction: (action: A2uiActionMessage, label: string) => void) => {
      handlers.onAction = onAction;
    },
  };
}

function SurfaceView({
  answerId,
  part,
  disabled,
  onAction,
}: {
  answerId: string;
  part: SurfacePart;
  disabled: boolean;
  onAction: (action: A2uiActionMessage, label: string) => void;
}) {
  const [runtime] = useState(() => createRuntime(part));
  useLayoutEffect(() => {
    runtime.setOnAction(onAction);
  });
  // 스트림으로 뒤따라 온 메시지(구성 요소·데이터 갱신)를 이어서 반영한다
  runtime.feed(part.messages);

  const surface = runtime.processor.getSurface(part.surfaceId);

  // 독자가 바꾼 값을 저장한다. 서버에는 보내지 않고, 버튼을 누를 때 context로만 전달된다
  useEffect(() => {
    if (!surface) return;
    const subscription = surface.dataModel.subscribe("/", () => {
      setSurfaceData(answerId, part.surfaceId, JSON.parse(JSON.stringify(surface.dataModel.get("/") ?? null)));
    });
    return () => subscription.unsubscribe();
  }, [answerId, part.surfaceId, surface]);

  if (runtime.getFailure() || !surface) {
    return <SurfaceError detail={runtime.getFailure()} />;
  }
  const locked = part.submittedBy !== undefined;
  // 답변을 받는 중에는 눌러도 반응하지 않게(inert) 하고, 흐리게 보여 알린다. 제출해서 잠긴 화면은 그대로 두어 고른 답이 선명하게 남는다
  const busy = disabled && !locked;
  return (
    <div
      inert={busy}
      aria-busy={busy}
      className={`agent-a2ui transition-opacity ${busy ? "opacity-50" : ""}`}
    >
      <SurfaceStateContext.Provider value={{ locked, submittedBy: part.submittedBy }}>
        <MarkdownComponentContext.Provider value={A2uiText}>
          {/* 기본 카탈로그의 컴포넌트는 웹 컴포넌트라 타입이 달라 보이지만, React 렌더러가 그대로 그린다 */}
          <A2uiSurface surface={surface as ComponentProps<typeof A2uiSurface>["surface"]} />
        </MarkdownComponentContext.Provider>
      </SurfaceStateContext.Provider>
    </div>
  );
}

function SurfaceError({ detail }: { detail?: string }) {
  return (
    <p role="alert" className="rounded-md border border-red-300 px-3 py-2 text-xs text-red-600 dark:border-red-900 dark:text-red-400">
      화면을 표시하지 못했습니다.
      {detail && <span className="mt-1 block break-words text-neutral-500">{detail}</span>}
    </p>
  );
}

/** 모델이 만든 화면 하나. 이 화면이 그리다 오류를 내도 패널의 나머지는 그대로 둔다 */
export function AnswerSurface(props: {
  answerId: string;
  part: SurfacePart;
  disabled: boolean;
  onAction: (action: A2uiActionMessage, label: string) => void;
}) {
  return (
    <ErrorBoundary fallbackRender={({ error }) => <SurfaceError detail={error instanceof Error ? error.message : undefined} />}>
      <SurfaceView {...props} />
    </ErrorBoundary>
  );
}
