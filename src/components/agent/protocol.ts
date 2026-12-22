// 패널(브라우저)과 /api/agent(서버)가 주고받는 형식

import type { AgentToRendererMessage } from "@a2ui/web_core/v1_0";

export interface PageContext {
  path: string;
  title: string;
  /** 화면에 보이는 본문 글자 */
  text: string;
}

/** 고를 수 있는 모델. 서버는 이 목록에 없는 값을 거절한다 */
export const MODELS = [
  { id: "claude-fable-5-2", label: "Fable 5.2" },
  { id: "claude-opus-5-5", label: "Opus 5.5" },
  { id: "claude-sonnet-5-5", label: "Sonnet 5.5" },
  { id: "claude-haiku-5-5", label: "Haiku 5.5" },
] as const;

export type ModelId = (typeof MODELS)[number]["id"];

export const DEFAULT_MODEL: ModelId = "claude-sonnet-5-5";

export function isModelId(value: unknown): value is ModelId {
  return MODELS.some((model) => model.id === value);
}

/**
 * 독자가 A2UI 화면에서 한 행동 (예: 버튼 누름). A2UI v1.0의 화면 → 서버 메시지 형식이다.
 * context는 버튼에 걸어 둔 값으로, 데이터 모델의 바인딩이 이미 값으로 바뀐 상태다.
 */
export interface A2uiActionMessage {
  version: "1.0";
  action: {
    name: string;
    surfaceId: string;
    sourceComponentId: string;
    timestamp: string;
    context: Record<string, unknown>;
    /** 대화에 사용자 말로 보여 줄 문장 */
    userMessage?: string;
  };
}

/** 질문(message) 또는 A2UI 행동(action) 중 하나만 보낸다 */
export type AgentRequest = {
  /** 이어갈 대화. 없으면 새 대화를 시작한다 */
  sessionId?: string;
  model: ModelId;
  /** 지난 질문 뒤로 페이지 내용이 바뀌었을 때만 보낸다 */
  page?: PageContext;
} & ({ message: string; action?: undefined } | { action: A2uiActionMessage; message?: undefined });

/** 응답은 한 줄에 이벤트 하나씩 담은 NDJSON 스트림이다 */
export type AgentEvent =
  | { type: "session"; sessionId: string }
  | { type: "delta"; text: string }
  /** 모델이 화면(<a2ui> 블록)을 쓰기 시작했다. 블록이 끝나 a2ui나 a2ui-error가 올 때까지 글자가 오지 않는다 */
  | { type: "a2ui-building" }
  /** 검증을 통과한 A2UI 메시지. 화면(surface) 하나 이상을 만들거나 고친다 */
  | { type: "a2ui"; messages: AgentToRendererMessage[] }
  /**
   * 화면 블록 하나가 거절됐다. 뒤따르는 답변은 계속 이어진다.
   * 거절된 블록이 거절되기 전에 만든 화면(surfaceIds)은 지워서 반쪽짜리 화면이 남지 않게 한다.
   */
  | { type: "a2ui-error"; message: string; surfaceIds?: string[] }
  /** 거절된 화면을 같은 대화에서 다시 만드는 중이다. 곧 a2ui-fix나 done이 온다 */
  | { type: "a2ui-retry" }
  /** 다시 만든 화면. 거절된 블록 자리(앞에서부터 차례로)에 들어간다 */
  | { type: "a2ui-fix"; messages: AgentToRendererMessage[] }
  | { type: "done" }
  | { type: "error"; message: string };

export const MAX_MESSAGE_LENGTH = 10_000;
export const MAX_PAGE_LENGTH = 60_000;
/** A2UI 행동을 JSON으로 만들었을 때의 최대 길이 */
// 긴 문제 전문과 선택지, 서술형 답이 담긴 10문제 제출(문제당 약 2KB)을 받을 수 있게 넉넉히 둔다
export const MAX_ACTION_LENGTH = 40_000;
