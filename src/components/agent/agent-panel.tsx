"use client";

import { useEffect, useLayoutEffect, useRef, type KeyboardEvent } from "react";
import { ArrowUpIcon, Maximize2Icon, Minimize2Icon, PlusIcon, SquareIcon, XIcon } from "lucide-react";
import { collapseSidebarForWidePanel, restoreSidebarAfterWidePanel } from "@/components/sidebar/sidebar-store";
import { Button } from "@/components/ui/button";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Spinner } from "@/components/ui/spinner";
import { AgentIcon } from "./agent-icon";
import { AnswerSurface } from "./a2ui-surface";
import { AgentMarkdown } from "./agent-markdown";
import {
  consumeFocusRequest,
  sendAction,
  sendMessage,
  setDraft,
  setModel,
  setWide,
  startNewConversation,
  stopAnswer,
  useAgentState,
  type ChatMessage,
} from "./agent-store";
import { MAX_MESSAGE_LENGTH, MODELS, isModelId, type A2uiActionMessage, type PageContext } from "./protocol";

const SUGGESTIONS = ["이 페이지의 핵심을 세 줄로 요약해 줘", "처음 배우는 사람에게 설명하듯 풀어 줘", "이해했는지 확인할 퀴즈를 내 줘"];

/**
 * 오른쪽 AI 대화 패널.
 * - 넓은 화면(xl 이상): 본문 옆에 고정된다.
 * - 좁은 화면: 본문 위를 덮는다.
 * - 넓게 보기: 패널을 넓힌다. 대화와 입력창은 가운데의 읽기 좋은 폭(48rem)에 둔다.
 *   640px 미만에서는 패널이 이미 화면 전체라서 버튼을 숨긴다.
 */

// 기본 폭과 넓게 보기 폭. xl 이상에서는 본문이 너무 좁아지지 않도록 화면의 절반을 넘지 않는다
const PANEL_WIDTH = {
  normal: "sm:w-md 2xl:w-lg",
  wide: "sm:w-[min(56rem,100vw)] xl:w-[min(56rem,50vw)]",
};
// 넓게 보기에서도 한 줄이 너무 길어지지 않게 대화와 입력창의 폭을 제한한다
const COLUMN = "mx-auto w-full max-w-3xl";
// 따라가기를 멈출 때 마지막 질문 위에 남기는 여백(px)
const QUESTION_GAP = 12;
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
  const { messages, draft, model, wide } = useAgentState();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  // 사용자가 스크롤을 옮겨 읽고 있으면 새 글자가 와도 화면을 움직이지 않는다
  const followRef = useRef(true);
  // 마지막으로 코드가 옮긴 스크롤 위치
  const autoScrollRef = useRef(0);
  const last = messages.at(-1);
  const streaming = last?.role === "assistant" && last.status === "streaming";

  useEffect(() => {
    if (consumeFocusRequest()) inputRef.current?.focus();
  }, []);

  // 답변이 자라면 아래로 따라가되, 마지막 질문이 목록 맨 위에 닿으면 멈춘다.
  // 퀴즈 화면처럼 긴 답변도 첫 줄부터 읽을 수 있게 하고, 그 아래는 독자가 직접 내려 읽는다
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || !followRef.current) return;
    const bottom = list.scrollHeight - list.clientHeight;
    const question = [...list.querySelectorAll<HTMLElement>("[data-question]")].at(-1);
    const top = question
      ? question.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop - QUESTION_GAP
      : bottom;
    list.scrollTop = Math.min(bottom, top);
    // 질문이 맨 위에 닿았으면 이 답변에서는 더 따라가지 않는다
    if (bottom >= top) followRef.current = false;
    autoScrollRef.current = list.scrollTop;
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

  // 넓게 보기를 켜면 사이드바를 접고, 끄면 넓게 보기가 접은 사이드바만 다시 편다
  const toggleWide = () => {
    if (wide) restoreSidebarAfterWidePanel();
    else collapseSidebarForWidePanel();
    setWide(!wide);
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
      data-wide={wide || undefined}
      className={`fixed inset-y-0 right-0 z-30 flex h-dvh w-full flex-col border-l border-border bg-neutral-50 shadow-xl ${wide ? PANEL_WIDTH.wide : PANEL_WIDTH.normal} xl:sticky xl:top-0 xl:z-0 xl:shrink-0 xl:shadow-none dark:bg-neutral-950`}
    >
      <header className="flex h-14 shrink-0 items-center gap-1 pl-4 pr-3 xl:h-15">
        <AgentIcon className="size-4 text-muted-foreground" />
        <h2 className="ml-1 flex-1 text-sm font-semibold">AI 대화</h2>
        <Button
          variant="ghost"
          size="icon"
          aria-label="새 대화"
          title="새 대화"
          disabled={messages.length === 0}
          onClick={() => {
            startNewConversation();
            inputRef.current?.focus();
          }}
          className="text-muted-foreground"
        >
          <PlusIcon className="size-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="넓게 보기"
          aria-pressed={wide}
          title={wide ? "기본 폭으로 보기" : "넓게 보기"}
          onClick={toggleWide}
          className="text-muted-foreground max-sm:hidden"
        >
          {wide ? <Minimize2Icon className="size-4.5" /> : <Maximize2Icon className="size-4.5" />}
        </Button>
        <Button variant="ghost" size="icon" aria-label="AI 대화 닫기" title="AI 대화 닫기" onClick={onClose} className="text-muted-foreground">
          <XIcon className="size-5" />
        </Button>
      </header>

      <div
        ref={listRef}
        onScroll={(event) => {
          // 코드가 옮긴 스크롤에도 불리므로, 코드가 둔 위치에서 벗어났을 때만 독자가 옮긴 것으로 본다
          if (Math.abs(event.currentTarget.scrollTop - autoScrollRef.current) > 2) followRef.current = false;
        }}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3 text-sm leading-6"
      >
        {messages.length === 0 ? (
          <div className={`flex min-h-full flex-col justify-end gap-3 ${COLUMN}`}>
            <p className="text-muted-foreground">보고 있는 페이지에 대해 물어보세요. 답변에 이어서 계속 질문할 수 있습니다.</p>
            <ul className="space-y-2">
              {SUGGESTIONS.map((suggestion) => (
                <li key={suggestion}>
                  <button
                    type="button"
                    onClick={() => send(suggestion)}
                    className="w-full rounded-2xl border border-border bg-card px-4 py-2.5 text-left transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none"
                  >
                    {suggestion}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <ol className={`space-y-5 ${COLUMN}`}>
            {messages.map((message) => (
              <li key={message.id} data-question={message.role === "user" ? "" : undefined}>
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
        <div className={COLUMN}>
          {/* 입력 상자: 패널 배경 위에 한 단계 떠 있는 카드. 포커스되면 테두리와 링으로 알린다 */}
          <div className="rounded-3xl border border-border bg-card shadow-xs transition-[border-color,box-shadow] focus-within:border-ring/60 focus-within:ring-3 focus-within:ring-ring/15">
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
              className="field-sizing-content block max-h-40 min-h-12 w-full resize-none bg-transparent px-4 pt-3.5 text-base leading-6 outline-none placeholder:text-muted-foreground sm:text-sm sm:leading-6"
            />
            <div className="flex items-center gap-2 p-2 pl-2.5">
              <NativeSelect
                size="sm"
                aria-label="모델"
                value={model}
                onChange={(event) => isModelId(event.target.value) && setModel(event.target.value)}
                // 16px보다 작으면 iOS가 포커스할 때 화면을 확대한다
                className="min-w-0 [&_select]:cursor-pointer [&_select]:text-base [&_select]:text-muted-foreground [&_select]:hover:text-foreground sm:[&_select]:text-xs"
              >
                {MODELS.map((item) => (
                  <NativeSelectOption key={item.id} value={item.id}>
                    {item.label}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
              <span className="flex-1" />
              {streaming ? (
                <Button type="button" variant="secondary" size="icon-sm" aria-label="중지" title="중지" onClick={stopAnswer}>
                  <SquareIcon className="size-3.5 fill-current" />
                </Button>
              ) : (
                <Button type="submit" size="icon-sm" aria-label="보내기" title="보내기 (Enter)" disabled={!draft.trim()}>
                  <ArrowUpIcon />
                </Button>
              )}
            </div>
          </div>
        </div>
      </form>
    </aside>
  );
}

/**
 * 답변을 받는 동안 답변 맨 아래에 두는 진행 표시.
 * 첫 글자가 오기 전과 화면 블록을 쓰는 동안에는 새 글자가 오지 않아 멈춘 것처럼 보이므로 무엇을 기다리는지 적는다.
 */
function Progress({ message }: { message: Extract<ChatMessage, { role: "assistant" }> }) {
  const label =
    message.parts.length === 0 && !message.building
      ? "답변을 준비하고 있습니다"
      : message.building
        ? "화면을 만들고 있습니다"
        : "작성 중";
  return (
    <p className="flex items-center gap-2 text-xs text-muted-foreground">
      <Spinner aria-hidden role={undefined} aria-label={undefined} className="size-3.5" />
      {label}
    </p>
  );
}

function Question({ text }: { text: string }) {
  return (
    <p className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-secondary px-4 py-2.5 text-secondary-foreground">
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
          <p key={index} role="status" className="animate-pulse text-xs text-muted-foreground">
            화면을 다시 만드는 중…
          </p>
        ) : (
          <p key={index} className="text-xs text-muted-foreground">
            화면 블록 하나를 표시하지 못했습니다.
          </p>
        );
      })}
      {message.status === "streaming" && !message.retrying && <Progress message={message} />}
      {message.status === "stopped" && <p className="text-xs text-muted-foreground">답변을 중지했습니다.</p>}
      {message.status === "error" && (
        <p role="alert" className="break-words text-destructive">
          {message.error}
        </p>
      )}
    </div>
  );
}
