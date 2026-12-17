"use client";

import { useEffect, useLayoutEffect, useRef, type KeyboardEvent } from "react";
import { AgentIcon } from "./agent-icon";
import { AnswerSurface } from "./a2ui-surface";
import { AgentMarkdown } from "./agent-markdown";
import {
  consumeFocusRequest,
  sendAction,
  sendMessage,
  setDraft,
  setModel,
  startNewConversation,
  stopAnswer,
  useAgentState,
  type ChatMessage,
} from "./agent-store";
import { MAX_MESSAGE_LENGTH, MODELS, isModelId, type A2uiActionMessage, type PageContext } from "./protocol";

const iconButton =
  "inline-flex size-9 items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-200/60 hover:text-foreground disabled:pointer-events-none disabled:opacity-40 dark:hover:bg-neutral-800";

const SUGGESTIONS = ["이 페이지의 핵심을 세 줄로 요약해 줘", "처음 배우는 사람에게 설명하듯 풀어 줘", "이해했는지 확인할 퀴즈를 내 줘"];

/**
 * 오른쪽 AI 대화 패널.
 * - 넓은 화면(xl 이상): 본문 옆에 고정된다.
 * - 좁은 화면: 본문 위를 덮는다.
 */
export function AgentPanel({
  id,
  readPage,
  onClose,
}: {
  id: string;
  /** 질문을 보내는 순간의 페이지 내용을 읽는다 */
  readPage: () => PageContext;
  onClose: () => void;
}) {
  const { messages, draft, model } = useAgentState();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  // 사용자가 위로 올려 읽고 있으면 새 글자가 와도 끌어내리지 않는다
  const followRef = useRef(true);
  const last = messages.at(-1);
  const streaming = last?.role === "assistant" && last.status === "streaming";

  useEffect(() => {
    if (consumeFocusRequest()) inputRef.current?.focus();
  }, []);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (list && followRef.current) list.scrollTop = list.scrollHeight;
  }, [messages]);

  const send = (text: string) => {
    if (streaming) return;
    followRef.current = true;
    void sendMessage(text, readPage());
    inputRef.current?.focus();
  };

  // 화면의 버튼. 답변을 받는 중에는 화면이 눌리지 않지만, 겹쳐 들어와도 한 번만 보낸다
  const sendFromSurface = (action: A2uiActionMessage, label: string, answerId: string) => {
    if (streaming) return;
    followRef.current = true;
    void sendAction(action, label, readPage(), answerId);
    // 눌린 버튼은 곧 비활성이 되어 포커스를 잃는다. 입력창으로 옮겨 키보드 흐름을 잇는다
    inputRef.current?.focus();
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // 한글 조합을 끝내는 Enter는 전송으로 치지 않는다
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    send(draft);
  };

  return (
    <aside
      id={id}
      aria-label="AI 대화"
      onKeyDown={(event) => {
        if (event.key === "Escape" && !event.nativeEvent.isComposing) onClose();
      }}
      className="fixed inset-y-0 right-0 z-30 flex h-dvh w-full flex-col border-l border-neutral-200 bg-neutral-50 shadow-xl sm:w-md 2xl:w-lg xl:sticky xl:top-0 xl:z-0 xl:shrink-0 xl:shadow-none dark:border-neutral-800 dark:bg-neutral-950"
    >
      <header className="flex h-14 shrink-0 items-center gap-1 pl-4 pr-3 xl:h-15">
        <AgentIcon className="size-4 text-neutral-500" />
        <h2 className="ml-1 flex-1 text-sm font-semibold">AI 대화</h2>
        <button
          type="button"
          aria-label="새 대화"
          title="새 대화"
          disabled={messages.length === 0}
          onClick={() => {
            startNewConversation();
            inputRef.current?.focus();
          }}
          className={iconButton}
        >
          <svg aria-hidden viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M10 4v12M4 10h12" />
          </svg>
        </button>
        <button type="button" aria-label="AI 대화 닫기" title="AI 대화 닫기" onClick={onClose} className={iconButton}>
          <svg aria-hidden viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="m5 5 10 10M15 5 5 15" />
          </svg>
        </button>
      </header>

      <div
        ref={listRef}
        onScroll={(event) => {
          const { scrollHeight, scrollTop, clientHeight } = event.currentTarget;
          followRef.current = scrollHeight - scrollTop - clientHeight < 40;
        }}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3 text-sm leading-6"
      >
        {messages.length === 0 ? (
          <div className="flex min-h-full flex-col justify-end gap-3">
            <p className="text-neutral-500">보고 있는 페이지에 대해 물어보세요. 답변에 이어서 계속 질문할 수 있습니다.</p>
            <ul className="space-y-2">
              {SUGGESTIONS.map((suggestion) => (
                <li key={suggestion}>
                  <button
                    type="button"
                    onClick={() => send(suggestion)}
                    className="w-full rounded-md border border-neutral-200 bg-background px-3 py-2 text-left transition-colors hover:bg-neutral-100 dark:border-neutral-800 dark:hover:bg-neutral-900"
                  >
                    {suggestion}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <ol className="space-y-5">
            {messages.map((message) => (
              <li key={message.id}>
                {message.role === "user" ? (
                  <Question text={message.text} />
                ) : (
                  <Answer message={message} busy={streaming} onAction={sendFromSurface} />
                )}
              </li>
            ))}
          </ol>
        )}
      </div>
      {/* 글자마다 읽으면 듣기 어려우므로 상태만 알린다 */}
      <p role="status" className="sr-only">
        {streaming ? "답변을 작성하고 있습니다" : messages.length > 0 ? "답변이 끝났습니다" : ""}
      </p>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          send(draft);
        }}
        className="shrink-0 px-4 pb-4 pt-2"
      >
        <div className="rounded-lg border border-neutral-300 bg-background focus-within:border-neutral-500 dark:border-neutral-700">
          <textarea
            ref={inputRef}
            aria-label="질문"
            placeholder="질문을 입력하세요"
            rows={1}
            maxLength={MAX_MESSAGE_LENGTH}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleInputKeyDown}
            // 16px보다 작으면 iOS가 포커스할 때 화면을 확대한다
            className="field-sizing-content block max-h-40 min-h-11 w-full resize-none bg-transparent px-3 pt-2.5 text-base leading-6 outline-none placeholder:text-neutral-400 sm:text-sm sm:leading-6"
          />
          <div className="flex items-center gap-2 py-1.5 pl-3 pr-1.5">
            <select
              aria-label="모델"
              value={model}
              onChange={(event) => isModelId(event.target.value) && setModel(event.target.value)}
              // 16px보다 작으면 iOS가 포커스할 때 화면을 확대한다
              className="h-8 min-w-0 cursor-pointer rounded-md bg-transparent py-0 pl-1.5 pr-1 text-base text-neutral-600 scheme-light-dark transition-colors hover:bg-neutral-100 hover:text-foreground sm:text-xs dark:text-neutral-400 dark:hover:bg-neutral-800"
            >
              {MODELS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
            <span className="flex-1" />
            {streaming ? (
              <button
                type="button"
                onClick={stopAnswer}
                className="h-8 shrink-0 rounded-md border border-neutral-300 px-3 text-xs font-medium transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
              >
                중지
              </button>
            ) : (
              <button
                type="submit"
                disabled={!draft.trim()}
                className="h-8 shrink-0 rounded-md bg-foreground px-3 text-xs font-medium text-background transition-opacity disabled:opacity-30"
              >
                보내기
              </button>
            )}
          </div>
        </div>
      </form>
    </aside>
  );
}

function Question({ text }: { text: string }) {
  return (
    <p className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap break-words rounded-lg bg-neutral-200/70 px-3 py-2 dark:bg-neutral-800">
      {text}
    </p>
  );
}

function Answer({
  message,
  busy,
  onAction,
}: {
  message: Extract<ChatMessage, { role: "assistant" }>;
  busy: boolean;
  onAction: (action: A2uiActionMessage, label: string, answerId: string) => void;
}) {
  return (
    <div className="space-y-2">
      {message.parts.map((part, index) => {
        if (part.type === "text") return <AgentMarkdown key={index} text={part.text} />;
        if (part.type === "surface") {
          // 같은 모델이 턴마다 같은 surfaceId를 쓸 수 있어 답변 id를 함께 키로 쓴다
          return (
            <AnswerSurface
              key={`${message.id}:${part.surfaceId}`}
              answerId={message.id}
              part={part}
              disabled={busy}
              onAction={(action, label) => onAction(action, label, message.id)}
            />
          );
        }
        return message.retrying ? (
          <p key={index} role="status" className="animate-pulse text-xs text-neutral-500">
            화면을 다시 만드는 중…
          </p>
        ) : (
          <p key={index} className="text-xs text-neutral-500">
            화면 블록 하나를 표시하지 못했습니다.
          </p>
        );
      })}
      {message.status === "streaming" && message.parts.length === 0 && (
        <p className="animate-pulse text-neutral-500">답변을 준비하고 있습니다…</p>
      )}
      {message.status === "stopped" && <p className="text-xs text-neutral-500">답변을 중지했습니다.</p>}
      {message.status === "error" && (
        <p role="alert" className="break-words text-red-600 dark:text-red-400">
          {message.error}
        </p>
      )}
    </div>
  );
}
