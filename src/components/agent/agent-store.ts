"use client";

import { useSyncExternalStore } from "react";
// 타입만 가져온다. @a2ui는 패널을 처음 열 때만 내려받아야 하므로 여기서 값을 import하지 않는다
import type { AgentToRendererMessage } from "@a2ui/web_core/v1_0";
import {
  DEFAULT_MODEL,
  isModelId,
  type A2uiActionMessage,
  type AgentEvent,
  type AgentRequest,
  type ModelId,
  type PageContext,
} from "./protocol";

// AI 대화 상태. 목차와 글은 서로 다른 SiteShell을 쓰므로, 컴포넌트가 아니라 모듈에 두어
// 페이지를 옮겨도 대화와 받고 있던 답변이 이어지게 한다.

/** 답변을 이루는 조각. 모델이 쓴 순서대로 쌓인다 */
export type AnswerPart =
  | { type: "text"; text: string }
  /** A2UI 화면 하나. messages는 서버에서 검증을 통과한 v1.0 메시지이고, data는 독자가 바꾼 데이터 모델이다 */
  | {
      type: "surface";
      surfaceId: string;
      messages: AgentToRendererMessage[];
      data?: unknown;
      /** 독자가 이 화면에서 제출했다면 누른 버튼의 컴포넌트 id. 제출한 화면은 다시 바꾸지 못한다 */
      submittedBy?: string;
    }
  /** 거절돼서 보여 주지 못한 화면 블록 */
  | { type: "blockError"; message: string };

export type ChatMessage =
  | { id: string; role: "user"; text: string }
  | {
      id: string;
      role: "assistant";
      parts: AnswerPart[];
      status: "streaming" | "done" | "stopped" | "error";
      /** status가 error일 때 보여줄 이유 */
      error?: string;
      /** 거절된 화면을 다시 만드는 중. 받는 동안에만 켜진다 */
      retrying?: boolean;
      /** 화면 블록을 받는 중. 블록이 끝날 때까지 새 글자가 오지 않으므로 따로 알린다 */
      building?: boolean;
      /** 이 답변을 부른 버튼이 잠근 화면. 답변이 한 글자도 오지 않고 끝나면 다시 풀어 준다 */
      lockedSurface?: { answerId: string; surfaceId: string };
    };

/** 새로고침 뒤에도 이어가기 위해 sessionStorage에 남기는 값 */
interface Conversation {
  messages: ChatMessage[];
  /** Agent SDK 세션. 다음 질문에서 이 id로 대화를 이어간다 */
  sessionId?: string;
  /** 에이전트가 마지막으로 받은 페이지 */
  sentPage?: PageContext;
}

interface AgentState extends Conversation {
  open: boolean;
  draft: string;
  /** 다음 질문에 쓸 모델. 대화 도중에 바꿔도 대화는 이어진다 */
  model: ModelId;
  /** 넓게 보기. 패널을 넓혀 긴 답변과 코드, 퀴즈 화면을 한 줄에 더 많이 보여 준다 */
  wide: boolean;
}

const STORAGE_KEY = "agent-conversation";
const MODEL_KEY = "agent-model";
const WIDE_KEY = "agent-wide";
const initialState: AgentState = { open: false, draft: "", messages: [], model: DEFAULT_MODEL, wide: false };

let state = initialState;
let restored = false;
let activeRequest: AbortController | null = null;
let focusRequested = false;
const listeners = new Set<() => void>();

function setState(patch: Partial<AgentState>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useAgentState() {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => initialState,
  );
}

/** 열림 상태만 구독한다. 답변 글자가 올 때마다 사이드바까지 다시 렌더링하지 않게 한다. */
export function useAgentOpen() {
  return useSyncExternalStore(
    subscribe,
    () => state.open,
    () => false,
  );
}

function save() {
  const { messages, sessionId, sentPage } = state;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ messages, sessionId, sentPage } satisfies Conversation));
  } catch {
    // 저장하지 못해도 새로고침 전까지는 메모리의 대화로 동작한다
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

/** 저장된 답변 조각이 지금 형식인지 확인한다 */
function isAnswerPart(value: unknown): value is AnswerPart {
  if (!isRecord(value)) return false;
  if (value.type === "text") return typeof value.text === "string";
  if (value.type === "surface") return typeof value.surfaceId === "string" && Array.isArray(value.messages);
  return value.type === "blockError" && typeof value.message === "string";
}

/**
 * 저장된 메시지를 지금 형식으로 바꾼다. 예전에는 답변을 글자 하나(text)로 저장했다.
 * 알아볼 수 없는 메시지는 버려서, 저장된 값 때문에 패널이 깨지지 않게 한다.
 */
function normalizeMessage(raw: unknown): ChatMessage | null {
  if (!isRecord(raw) || typeof raw.id !== "string") return null;
  if (raw.role === "user") return typeof raw.text === "string" ? { id: raw.id, role: "user", text: raw.text } : null;
  if (raw.role !== "assistant") return null;
  const parts = Array.isArray(raw.parts)
    ? raw.parts.filter(isAnswerPart)
    : typeof raw.text === "string" && raw.text
      ? [{ type: "text", text: raw.text } satisfies AnswerPart]
      : [];
  // 답변을 받던 중에 새로고침했다면 그 답변은 거기서 멈춘 것이다
  const status = raw.status === "streaming" ? "stopped" : raw.status;
  if (status !== "done" && status !== "stopped" && status !== "error") return null;
  const lockedSurface =
    isRecord(raw.lockedSurface) && typeof raw.lockedSurface.answerId === "string" && typeof raw.lockedSurface.surfaceId === "string"
      ? { answerId: raw.lockedSurface.answerId, surfaceId: raw.lockedSurface.surfaceId }
      : undefined;
  return {
    id: raw.id,
    role: "assistant",
    parts,
    status,
    error: typeof raw.error === "string" ? raw.error : undefined,
    lockedSurface,
  };
}

/** 답변을 받던 중(한 글자도 오기 전)에 새로고침으로 끊긴 제출은 잠금을 푼다 */
function restoreUnlock(messages: ChatMessage[], raw: unknown[]): ChatMessage[] {
  let next = messages;
  for (const item of raw) {
    if (!isRecord(item) || item.role !== "assistant" || item.status !== "streaming") continue;
    const answer = next.find((message) => message.id === item.id);
    if (answer?.role === "assistant" && answer.parts.length === 0 && answer.lockedSurface) {
      next = unlockSurface(next, answer.lockedSurface);
    }
  }
  return next;
}

function restore(): Partial<AgentState> {
  let model = DEFAULT_MODEL;
  let wide = false;
  try {
    const savedModel = localStorage.getItem(MODEL_KEY);
    if (isModelId(savedModel)) model = savedModel;
    wide = localStorage.getItem(WIDE_KEY) === "true";
  } catch {
    // 저장소를 쓸 수 없으면 기본 모델과 기본 폭으로 시작한다
  }
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "{}");
    if (!isRecord(saved)) return { model, wide };
    return {
      model,
      wide,
      messages: restoreUnlock(
        Array.isArray(saved.messages) ? saved.messages.flatMap((message) => normalizeMessage(message) ?? []) : [],
        Array.isArray(saved.messages) ? saved.messages : [],
      ),
      sessionId: typeof saved.sessionId === "string" ? saved.sessionId : undefined,
      sentPage: isRecord(saved.sentPage) ? (saved.sentPage as unknown as PageContext) : undefined,
    };
  } catch {
    return { model, wide };
  }
}

export function openAgent() {
  focusRequested = true;
  // 처음 열 때 복원한다. 서버 HTML과 첫 렌더는 항상 빈 대화라서 hydration이 어긋나지 않는다
  const conversation = restored ? {} : restore();
  restored = true;
  setState({ ...conversation, open: true });
}

/** 넓게 보기가 켜져 있는지. 패널을 열 때 사이드바를 접을지 정하는 데 쓴다 */
export function isAgentWide() {
  return state.wide;
}

export function closeAgent() {
  setState({ open: false });
}

/** 버튼으로 열었을 때만 true. 페이지를 옮겨 패널이 다시 마운트될 때는 포커스를 뺏지 않는다. */
export function consumeFocusRequest() {
  const requested = focusRequested;
  focusRequested = false;
  return requested;
}

export function setDraft(draft: string) {
  setState({ draft });
}

export function setModel(model: ModelId) {
  setState({ model });
  try {
    localStorage.setItem(MODEL_KEY, model);
  } catch {
    // 저장하지 못해도 이번 탭에서는 선택한 모델로 동작한다
  }
}

/** 넓게 보기를 켜고 끈다. 페이지를 옮기거나 새로고침해도 유지한다 */
export function setWide(wide: boolean) {
  setState({ wide });
  try {
    localStorage.setItem(WIDE_KEY, String(wide));
  } catch {
    // 저장하지 못해도 이번 탭에서는 선택한 폭으로 동작한다
  }
}

export function stopAnswer() {
  activeRequest?.abort();
}

export function startNewConversation() {
  activeRequest?.abort();
  activeRequest = null;
  // 메시지를 비우면 이전 화면(surface)도 함께 사라진다
  setState({ messages: [], sessionId: undefined, sentPage: undefined });
  save();
}

/** 화면에서 독자가 데이터 모델을 바꿨을 때 (고른 값, 입력한 글). 서버로는 보내지 않고 새로고침에 대비해 저장만 한다 */
export function setSurfaceData(answerId: string, surfaceId: string, data: unknown) {
  setState({
    messages: state.messages.map((message) =>
      message.id === answerId && message.role === "assistant"
        ? {
            ...message,
            parts: message.parts.map((part) =>
              part.type === "surface" && part.surfaceId === surfaceId ? { ...part, data } : part,
            ),
          }
        : message,
    ),
  });
  save();
}

const isSamePage = (a: PageContext, b?: PageContext) => a.path === b?.path && a.text === b.text;

/** 답변 조각을 뒤에 더한다. 글은 바로 앞이 글이면 이어 붙인다 */
function appendText(parts: AnswerPart[], text: string): AnswerPart[] {
  const last = parts.at(-1);
  if (last?.type === "text") return [...parts.slice(0, -1), { type: "text", text: last.text + text }];
  return [...parts, { type: "text", text }];
}

const surfaceIdOf = (message: AgentToRendererMessage) => {
  const body = Object.values(message).find(isRecord);
  return typeof body?.surfaceId === "string" ? body.surfaceId : undefined;
};

/** 검증을 통과한 메시지를 화면(surface)별로 모은다. createSurface가 새 화면을 만들고, 나머지는 그 화면에 더해진다 */
function appendA2ui(parts: AnswerPart[], messages: AgentToRendererMessage[]): AnswerPart[] {
  let next = parts;
  for (const message of messages) {
    const surfaceId = surfaceIdOf(message);
    if (!surfaceId) continue;
    if ("createSurface" in message) {
      next = [...next, { type: "surface", surfaceId, messages: [message] }];
    } else {
      next = next.map((part) =>
        part.type === "surface" && part.surfaceId === surfaceId ? { ...part, messages: [...part.messages, message] } : part,
      );
    }
  }
  return next;
}

/** 거절된 블록이 만들다 만 화면을 지운다 */
function dropSurfaces(parts: AnswerPart[], surfaceIds: string[] = []): AnswerPart[] {
  if (surfaceIds.length === 0) return parts;
  return parts.filter((part) => !(part.type === "surface" && surfaceIds.includes(part.surfaceId)));
}

/** 다시 만든 화면을 거절된 블록 자리에 넣는다. 자리가 남지 않았다면 뒤에 붙인다 */
function fillBlockErrors(parts: AnswerPart[], messages: AgentToRendererMessage[]): AnswerPart[] {
  const surfaces = appendA2ui([], messages);
  const index = parts.findIndex((part) => part.type === "blockError");
  if (index === -1) return [...parts, ...surfaces];
  return [...parts.slice(0, index), ...surfaces, ...parts.slice(index + 1)];
}

/** 화면의 잠금을 풀어 고른 답을 유지한 채 다시 제출할 수 있게 한다 */
function unlockSurface(messages: ChatMessage[], target: { answerId: string; surfaceId: string }): ChatMessage[] {
  return messages.map((message) =>
    message.id === target.answerId && message.role === "assistant"
      ? {
          ...message,
          parts: message.parts.map((part) =>
            part.type === "surface" && part.surfaceId === target.surfaceId ? { ...part, submittedBy: undefined } : part,
          ),
        }
      : message,
  );
}

/** 질문 글을 보낸다 */
export function sendMessage(text: string, page: PageContext) {
  const message = text.trim();
  if (!message) return Promise.resolve();
  return ask({ body: { message }, bubble: message, clearDraft: true }, page);
}

/** 화면의 버튼을 눌렀을 때. 대화에는 userMessage(없으면 label)를 사용자 말풍선으로 보여 준다 */
export function sendAction(action: A2uiActionMessage, label: string, page: PageContext, answerId: string) {
  return ask({ body: { action }, bubble: action.action.userMessage || label, clearDraft: false, lock: { answerId, action } }, page);
}

async function ask(
  input: {
    body: { message: string } | { action: A2uiActionMessage };
    bubble: string;
    clearDraft: boolean;
    /** 버튼을 누른 화면을 잠근다 */
    lock?: { answerId: string; action: A2uiActionMessage };
  },
  page: PageContext,
) {
  if (activeRequest) return;

  const request = new AbortController();
  activeRequest = request;
  const answerId = crypto.randomUUID();
  const { sessionId, sentPage, model } = state;

  setState({
    ...(input.clearDraft && { draft: "" }),
    messages: [
      ...state.messages.map((message) => {
        const { lock } = input;
        if (!lock || message.id !== lock.answerId || message.role !== "assistant") return message;
        const { surfaceId, sourceComponentId } = lock.action.action;
        return {
          ...message,
          parts: message.parts.map((part) =>
            part.type === "surface" && part.surfaceId === surfaceId ? { ...part, submittedBy: sourceComponentId } : part,
          ),
        };
      }),
      { id: crypto.randomUUID(), role: "user", text: input.bubble },
      {
        id: answerId,
        role: "assistant",
        parts: [],
        status: "streaming",
        lockedSurface: input.lock && { answerId: input.lock.answerId, surfaceId: input.lock.action.action.surfaceId },
      },
    ],
  });
  save();

  // 새 대화를 시작한 뒤 도착한 이벤트가 새 대화를 건드리지 않게 한다
  const isCurrent = () => activeRequest === request;
  type Answer = Extract<ChatMessage, { role: "assistant" }>;
  const updateAnswer = (update: (answer: Answer) => Partial<Answer>) =>
    setState({
      messages: state.messages.map((item) =>
        item.id === answerId && item.role === "assistant" ? { ...item, ...update(item) } : item,
      ),
    });

  // 실패하거나 중지했는데 답변이 한 글자도 오지 않았다면 잠금을 푼다. 일부라도 왔다면 잠긴 채로 둔다
  const releaseLockIfEmpty = () => {
    const answer = state.messages.find((item) => item.id === answerId);
    if (answer?.role !== "assistant" || answer.status === "done" || answer.status === "streaming") return;
    if (answer.parts.length === 0 && answer.lockedSurface) setState({ messages: unlockSurface(state.messages, answer.lockedSurface) });
  };

  try {
    const response = await fetch("/api/agent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...input.body,
        model,
        sessionId,
        page: isSamePage(page, sentPage) ? undefined : page,
      } as AgentRequest),
      signal: request.signal,
    });
    if (!response.ok || !response.body) {
      const body = (await response.json().catch(() => null)) as { message?: string } | null;
      throw new Error(body?.message ?? `요청이 실패했습니다 (${response.status}).`);
    }

    for await (const event of readEvents(response.body)) {
      if (!isCurrent()) return;
      if (event.type === "session") setState({ sessionId: event.sessionId });
      else if (event.type === "delta") updateAnswer((answer) => ({ parts: appendText(answer.parts, event.text) }));
      else if (event.type === "a2ui-building") updateAnswer(() => ({ building: true }));
      else if (event.type === "a2ui")
        updateAnswer((answer) => ({ building: false, parts: appendA2ui(answer.parts, event.messages) }));
      else if (event.type === "a2ui-error")
        updateAnswer((answer) => ({
          building: false,
          parts: [...dropSurfaces(answer.parts, event.surfaceIds), { type: "blockError", message: event.message }],
        }));
      else if (event.type === "a2ui-retry") updateAnswer(() => ({ retrying: true }));
      else if (event.type === "a2ui-fix") updateAnswer((answer) => ({ parts: fillBlockErrors(answer.parts, event.messages) }));
      else if (event.type === "error") throw new Error(event.message);
      else {
        updateAnswer(() => ({ status: "done", retrying: false, building: false }));
        setState({ sentPage: page });
        return; // 스트림이 닫히기를 기다리지 않고 바로 다음 질문을 받는다
      }
    }
  } catch (error) {
    if (!isCurrent()) return;
    if (request.signal.aborted) updateAnswer(() => ({ status: "stopped", retrying: false, building: false }));
    else
      updateAnswer(() => ({ status: "error", retrying: false, building: false, error: error instanceof Error ? error.message : String(error) }));
    releaseLockIfEmpty();
  } finally {
    if (isCurrent()) {
      // done 없이 스트림이 끝난 경우
      updateAnswer((answer) =>
        answer.status === "streaming"
          ? { status: "error", retrying: false, building: false, error: "답변이 끝나기 전에 연결이 끊겼습니다." }
          : {},
      );
      releaseLockIfEmpty();
      activeRequest = null;
      save();
    }
  }
}

/** NDJSON 스트림을 이벤트로 나눈다. 한 줄이 여러 조각으로 나뉘어 올 수 있어 줄바꿈까지 모은다. */
async function* readEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<AgentEvent> {
  const reader = body.pipeThrough(new TextDecoderStream() as TransformStream<Uint8Array, string>).getReader();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) return;
    buffer += value;
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) if (line) yield JSON.parse(line) as AgentEvent;
  }
}
